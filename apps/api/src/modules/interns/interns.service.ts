import { randomUUID } from 'crypto';
import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type { CreateInternInput, Intern, InternVerificationResult, Paginated, UpdateInternInput } from '@aiit/shared';
import { PrismaService } from '../../common/prisma/prisma.service';
import { signIntern, verifyInternSignature } from './interns.crypto';

const INTERN_SELECT = {
  id: true,
  referenceNumber: true,
  fullName: true,
  email: true,
  position: true,
  university: true,
  location: true,
  supervisorName: true,
  offerDate: true,
  startDate: true,
  endDate: true,
  status: true,
  statusNote: true,
  signature: true,
  signatureVersion: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.InternSelect;

type InternRow = Prisma.InternGetPayload<{ select: typeof INTERN_SELECT }>;

@Injectable()
export class InternsService {
  constructor(private readonly prisma: PrismaService) {}

  /** @Roles('admin') at the controller. Browse-all view backing AdminInternsPage. */
  async adminList(query: { q?: string; status?: Intern['status']; page?: number; pageSize?: number }): Promise<Paginated<Intern>> {
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? 25;
    const where: Prisma.InternWhereInput = {};
    if (query.status) where.status = query.status;
    if (query.q?.trim()) {
      const q = query.q.trim();
      where.OR = [
        { fullName: { contains: q, mode: 'insensitive' } },
        { referenceNumber: { contains: q, mode: 'insensitive' } },
        { position: { contains: q, mode: 'insensitive' } },
        { email: { contains: q, mode: 'insensitive' } },
      ];
    }

    const [rows, total] = await Promise.all([
      this.prisma.intern.findMany({
        where,
        select: INTERN_SELECT,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.intern.count({ where }),
    ]);

    return { items: rows.map(toIntern), total, page, pageSize };
  }

  /** @Roles('admin') at the controller. */
  async create(input: CreateInternInput): Promise<Intern> {
    const referenceNumber = input.referenceNumber.trim();
    const existing = await this.prisma.intern.findUnique({ where: { referenceNumber } });
    if (existing) throw new ConflictException('An internship record with this reference number already exists.');

    const status = input.status ?? 'offered';
    const base = {
      referenceNumber,
      fullName: input.fullName.trim(),
      position: input.position.trim(),
      startDate: input.startDate ? new Date(input.startDate) : null,
      endDate: input.endDate ? new Date(input.endDate) : null,
      status,
    };

    // Signed against a generated id up front, rather than signing after
    // create and writing a second time, so every row that ever exists in
    // the table already carries a valid signature -- no window where an
    // unsigned (or stale-signed) row is readable.
    const id = randomUUID();
    const signature = signIntern({ id, ...base });

    const row = await this.prisma.intern.create({
      data: {
        id,
        ...base,
        email: input.email?.trim() || null,
        university: input.university?.trim() || null,
        location: input.location?.trim() || null,
        supervisorName: input.supervisorName?.trim() || null,
        offerDate: input.offerDate ? new Date(input.offerDate) : null,
        statusNote: input.statusNote?.trim() || null,
        signature,
        signatureVersion: 1,
      },
      select: INTERN_SELECT,
    });
    return toIntern(row);
  }

  /** @Roles('admin') at the controller. Re-signs on every write so the stored signature always matches the row the app itself last wrote -- see the schema comment on Intern.signature. */
  async update(id: string, input: UpdateInternInput): Promise<Intern> {
    const existing = await this.prisma.intern.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Internship record not found.');

    if (input.referenceNumber && input.referenceNumber.trim() !== existing.referenceNumber) {
      const clash = await this.prisma.intern.findUnique({ where: { referenceNumber: input.referenceNumber.trim() } });
      if (clash) throw new ConflictException('Another internship record already uses that reference number.');
    }

    const merged = {
      referenceNumber: input.referenceNumber?.trim() ?? existing.referenceNumber,
      fullName: input.fullName?.trim() ?? existing.fullName,
      position: input.position?.trim() ?? existing.position,
      startDate: input.startDate !== undefined ? (input.startDate ? new Date(input.startDate) : null) : existing.startDate,
      endDate: input.endDate !== undefined ? (input.endDate ? new Date(input.endDate) : null) : existing.endDate,
      status: input.status ?? existing.status,
    };
    const signature = signIntern({ id, ...merged });

    const row = await this.prisma.intern.update({
      where: { id },
      data: {
        ...merged,
        email: input.email !== undefined ? input.email?.trim() || null : undefined,
        university: input.university !== undefined ? input.university?.trim() || null : undefined,
        location: input.location !== undefined ? input.location?.trim() || null : undefined,
        supervisorName: input.supervisorName !== undefined ? input.supervisorName?.trim() || null : undefined,
        offerDate: input.offerDate !== undefined ? (input.offerDate ? new Date(input.offerDate) : null) : undefined,
        statusNote: input.statusNote !== undefined ? input.statusNote?.trim() || null : undefined,
        signature,
        signatureVersion: 1,
      },
      select: INTERN_SELECT,
    });
    return toIntern(row);
  }

  /**
   * Public lookup for the "type a reference number" verify page -- no auth.
   * Recomputes the HMAC from the row's *current* fields rather than trusting
   * the stored `signature` at face value: a row edited directly in the
   * database (bypassing create()/update(), which always re-sign) would be
   * found but come back `verified: false`. Email is never included in the
   * response -- see InternVerificationResult.
   */
  async verifyByReferenceNumber(referenceNumber: string): Promise<InternVerificationResult> {
    const row = await this.prisma.intern.findUnique({
      where: { referenceNumber: referenceNumber.trim() },
      select: INTERN_SELECT,
    });
    if (!row) throw new NotFoundException('No internship record found for this reference number.');

    const verified = verifyInternSignature(
      { id: row.id, referenceNumber: row.referenceNumber, fullName: row.fullName, position: row.position, startDate: row.startDate, endDate: row.endDate, status: row.status },
      row.signature,
      row.signatureVersion,
    );

    const intern = toIntern(row);
    return {
      verified,
      intern: {
        id: intern.id,
        referenceNumber: intern.referenceNumber,
        fullName: intern.fullName,
        position: intern.position,
        university: intern.university,
        location: intern.location,
        supervisorName: intern.supervisorName,
        offerDate: intern.offerDate,
        startDate: intern.startDate,
        endDate: intern.endDate,
        status: intern.status,
        statusNote: intern.statusNote,
        createdAt: intern.createdAt,
        updatedAt: intern.updatedAt,
      },
    };
  }
}

function toIntern(row: InternRow): Intern {
  const d = (v: Date | null) => (v ? v.toISOString() : null);
  return {
    id: row.id,
    referenceNumber: row.referenceNumber,
    fullName: row.fullName,
    email: row.email,
    position: row.position,
    university: row.university,
    location: row.location,
    supervisorName: row.supervisorName,
    offerDate: d(row.offerDate),
    startDate: d(row.startDate),
    endDate: d(row.endDate),
    status: row.status,
    statusNote: row.statusNote,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}
