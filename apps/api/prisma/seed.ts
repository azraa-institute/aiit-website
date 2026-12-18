import { randomUUID } from 'node:crypto';
import { PrismaClient, type Prisma } from '@prisma/client';
import { DOMAINS } from './seed-data/domains';
import { CATEGORIES } from './seed-data/categories';
import { COURSES, type CourseSeed } from './seed-data/courses';
import { ASSIGNMENTS } from './seed-data/assignments';
import { INTERNS } from './seed-data/interns';
import { signIntern } from '../src/modules/interns/interns.crypto';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  const domainIdBySlug = new Map<string, string>();
  for (const domain of DOMAINS) {
    const record = await prisma.courseDomain.upsert({
      where: { slug: domain.slug },
      create: domain,
      update: domain,
    });
    domainIdBySlug.set(domain.slug, record.id);
  }

  const categoryIdByKey = new Map<string, string>();
  for (const category of CATEGORIES) {
    const domainId = category.domainSlug ? (domainIdBySlug.get(category.domainSlug) ?? null) : null;
    const existing = await prisma.courseCategory.findFirst({ where: { name: category.name } });
    const record = existing
      ? await prisma.courseCategory.update({ where: { id: existing.id }, data: { domainId } })
      : await prisma.courseCategory.create({ data: { name: category.name, domainId } });
    categoryIdByKey.set(category.key, record.id);
  }

  for (const course of COURSES) {
    const categoryId = categoryIdByKey.get(course.categoryKey);
    if (!categoryId) {
      throw new Error(`Seed error: unknown category key "${course.categoryKey}" for course "${course.slug}".`);
    }
    const domainId = course.domainSlug ? (domainIdBySlug.get(course.domainSlug) ?? null) : null;

    const data = toCourseData(course, categoryId, domainId);
    await prisma.course.upsert({
      where: { slug: course.slug },
      create: data,
      update: data,
    });
  }

  for (const assignment of ASSIGNMENTS) {
    const course = await prisma.course.findUnique({
      where: { slug: assignment.courseSlug },
      select: { id: true },
    });
    if (!course) {
      throw new Error(
        `Seed error: unknown course slug "${assignment.courseSlug}" for assignment "${assignment.title}".`,
      );
    }

    const dueAt = assignment.dueInDays !== null ? new Date(Date.now() + assignment.dueInDays * 86_400_000) : null;
    const data = {
      courseId: course.id,
      title: assignment.title,
      description: assignment.description,
      dueAt,
    };

    const existing = await prisma.assignment.findFirst({
      where: { courseId: course.id, title: assignment.title },
    });
    if (existing) {
      await prisma.assignment.update({ where: { id: existing.id }, data });
    } else {
      await prisma.assignment.create({ data });
    }
  }

  // Re-signs on every seed run (not just the first), so re-running the seed
  // after a secret rotation keeps these rows' signatures in sync -- same
  // reasoning as InternsService.update() re-signing on every write.
  for (const intern of INTERNS) {
    const existing = await prisma.intern.findUnique({ where: { referenceNumber: intern.referenceNumber } });
    const id = existing?.id ?? randomUUID();
    const signed = {
      referenceNumber: intern.referenceNumber,
      fullName: intern.fullName,
      position: intern.position,
      startDate: new Date(intern.startDate),
      endDate: new Date(intern.endDate),
      status: existing?.status ?? ('offered' as const),
    };
    const data = {
      ...signed,
      email: intern.email,
      university: intern.university,
      location: intern.location,
      supervisorName: intern.supervisorName,
      offerDate: new Date(intern.offerDate),
      signature: signIntern({ id, ...signed }),
      signatureVersion: 1,
    };
    if (existing) {
      await prisma.intern.update({ where: { id }, data });
    } else {
      await prisma.intern.create({ data: { id, ...data } });
    }
  }

  console.log(
    `Seeded ${DOMAINS.length} domains, ${CATEGORIES.length} categories, ${COURSES.length} courses, ${ASSIGNMENTS.length} assignments, ${INTERNS.length} intern records.`,
  );
}

function toCourseData(course: CourseSeed, categoryId: string, domainId: string | null) {
  return {
    slug: course.slug,
    title: course.title,
    categoryId,
    domainId,
    catalogueCategory: course.catalogueCategory,
    technologies: course.technologies as unknown as Prisma.InputJsonValue,
    summary: course.summary,
    description: course.description,
    priceUsdCents: course.priceUsdCents,
    priceWasUsdCents: course.priceWasUsdCents,
    pricing: course.pricing,
    level: course.level,
    durationHours: course.durationHours,
    durationLabel: course.durationLabel,
    rating: course.rating,
    ratingCount: course.ratingCount,
    badges: course.badges,
    instructorId: course.instructorId,
    image: course.image,
    outcomes: course.outcomes,
    requirements: course.requirements,
    audience: course.audience,
    toolsCovered: course.toolsCovered,
    certification: course.certification,
    status: course.status,
    publishedAt: course.publishedAt ? new Date(course.publishedAt) : null,
  };
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
