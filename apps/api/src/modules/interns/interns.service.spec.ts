import { ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { InternsService } from './interns.service';

const NOW = new Date('2026-12-18T00:00:00.000Z');

const ROW = {
  id: '11111111-1111-1111-1111-111111111111',
  referenceNumber: 'AZRAA/HR/INTERN/2026/014',
  fullName: 'Mahmoud Al-Aidaros',
  email: 'mahm777d@gmail.com',
  position: 'Technology Intern (Web Development)',
  university: 'Symbiosis Institute of Technology',
  location: 'Pune, Maharashtra, India',
  supervisorName: 'Mr. Godcares Chibuokem Ndubuisi',
  offerDate: new Date('2026-12-08T00:00:00.000Z'),
  startDate: new Date('2027-01-05T00:00:00.000Z'),
  endDate: new Date('2027-07-04T00:00:00.000Z'),
  status: 'offered' as const,
  statusNote: null,
  signature: '',
  signatureVersion: 1,
  createdAt: NOW,
  updatedAt: NOW,
};

describe('InternsService', () => {
  let service: InternsService;
  let prisma: {
    intern: {
      findMany: jest.Mock;
      findUnique: jest.Mock;
      create: jest.Mock;
      update: jest.Mock;
      count: jest.Mock;
    };
  };

  beforeEach(() => {
    process.env.INTERN_SIGNING_SECRET = 'test-signing-secret-value';
    prisma = {
      intern: { findMany: jest.fn(), findUnique: jest.fn(), create: jest.fn(), update: jest.fn(), count: jest.fn() },
    };
    service = new InternsService(prisma as unknown as PrismaService);
  });

  afterEach(() => {
    delete process.env.INTERN_SIGNING_SECRET;
  });

  describe('create', () => {
    it('rejects a duplicate reference number', async () => {
      prisma.intern.findUnique.mockResolvedValueOnce(ROW);
      await expect(
        service.create({ referenceNumber: ROW.referenceNumber, fullName: 'Someone Else', position: 'Intern' }),
      ).rejects.toBeInstanceOf(ConflictException);
      expect(prisma.intern.create).not.toHaveBeenCalled();
    });

    it('signs the row it creates, and the signature verifies against the stored data', async () => {
      prisma.intern.findUnique.mockResolvedValueOnce(null); // no existing reference number
      let created!: typeof ROW;
      prisma.intern.create.mockImplementation(async ({ data }: { data: typeof ROW }) => {
        created = { ...ROW, ...data };
        return created;
      });

      await service.create({
        referenceNumber: ROW.referenceNumber,
        fullName: ROW.fullName,
        position: ROW.position,
        startDate: '2027-01-05',
        endDate: '2027-07-04',
      });

      expect(created.signature).toEqual(expect.any(String));
      expect(created.signature.length).toBeGreaterThan(0);

      // Verifying the just-created row (same fields, same secret) must succeed.
      prisma.intern.findUnique.mockResolvedValueOnce(created);
      const result = await service.verifyByReferenceNumber(created.referenceNumber);
      expect(result.verified).toBe(true);
      expect(result.intern?.fullName).toBe(ROW.fullName);
      expect(result.intern).not.toHaveProperty('email');
    });
  });

  describe('verifyByReferenceNumber', () => {
    it('throws NotFoundException for an unknown reference number', async () => {
      prisma.intern.findUnique.mockResolvedValueOnce(null);
      await expect(service.verifyByReferenceNumber('AZRAA/HR/INTERN/2026/999')).rejects.toBeInstanceOf(NotFoundException);
    });

    it('reports verified: false when the stored row was altered outside the app (signature no longer matches)', async () => {
      // Signed for "Mahmoud Al-Aidaros", then the name changed directly in
      // the row without going through update() -- exactly the out-of-band
      // tamper this field exists to catch.
      prisma.intern.findUnique.mockResolvedValueOnce(null);
      let created!: typeof ROW;
      prisma.intern.create.mockImplementation(async ({ data }: { data: typeof ROW }) => {
        created = { ...ROW, ...data };
        return created;
      });
      await service.create({ referenceNumber: ROW.referenceNumber, fullName: ROW.fullName, position: ROW.position });

      const tampered = { ...created, fullName: 'Someone Else Entirely' };
      prisma.intern.findUnique.mockResolvedValueOnce(tampered);

      const result = await service.verifyByReferenceNumber(ROW.referenceNumber);
      expect(result.verified).toBe(false);
      // Still returns what the row currently says -- flagged untrustworthy, not hidden.
      expect(result.intern?.fullName).toBe('Someone Else Entirely');
    });

    it('reports verified: false if the signature was signed with a different secret', async () => {
      prisma.intern.findUnique.mockResolvedValueOnce(null);
      let created!: typeof ROW;
      prisma.intern.create.mockImplementation(async ({ data }: { data: typeof ROW }) => {
        created = { ...ROW, ...data };
        return created;
      });
      await service.create({ referenceNumber: ROW.referenceNumber, fullName: ROW.fullName, position: ROW.position });

      process.env.INTERN_SIGNING_SECRET = 'a-different-secret-entirely';
      prisma.intern.findUnique.mockResolvedValueOnce(created);

      const result = await service.verifyByReferenceNumber(ROW.referenceNumber);
      expect(result.verified).toBe(false);
    });
  });

  describe('update', () => {
    it('re-signs so the stored signature matches the new field values', async () => {
      prisma.intern.findUnique.mockResolvedValueOnce(ROW); // existing lookup inside update()
      let updated!: typeof ROW;
      prisma.intern.update.mockImplementation(async ({ data }: { data: Partial<typeof ROW> }) => {
        updated = { ...ROW, ...data };
        return updated;
      });

      await service.update(ROW.id, { status: 'active' });

      prisma.intern.findUnique.mockResolvedValueOnce(updated);
      const result = await service.verifyByReferenceNumber(ROW.referenceNumber);
      expect(result.verified).toBe(true);
      expect(result.intern?.status).toBe('active');
    });

    it('throws NotFoundException for an unknown id', async () => {
      prisma.intern.findUnique.mockResolvedValueOnce(null);
      await expect(service.update('does-not-exist', { status: 'active' })).rejects.toBeInstanceOf(NotFoundException);
    });
  });
});
