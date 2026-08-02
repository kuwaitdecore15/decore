/**
 * Decore Kuwait — database seed (idempotent).
 *
 * Run with: npm run db:seed
 * Requires DATABASE_URL in .env and a migrated schema (npx prisma db push
 * or prisma migrate deploy). Content comes from src/lib/seed-data.ts — the
 * same source the runtime fallback layer uses, so DB and fallback match.
 */
import { PrismaClient, Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";
import {
  seedAdmin,
  seedGallery,
  seedHomepage,
  seedProjects,
  seedSeo,
  seedServices,
  seedSettings,
} from "../src/lib/seed-data";
import type { HomeSectionKey } from "../src/lib/content-types";

const prisma = new PrismaClient();

const staffAdmin = {
  name: "Site Staff",
  email: "staff@example.com",
  password: "Staff@123", // hashed below — change immediately in production
};

async function seedAdmins() {
  const admins = [
    { ...seedAdmin, role: "SUPER" as const },
    { ...staffAdmin, role: "STAFF" as const },
  ];
  for (const a of admins) {
    const passwordHash = await bcrypt.hash(a.password, 12);
    await prisma.admin.upsert({
      where: { email: a.email },
      update: { name: a.name, role: a.role, passwordHash },
      create: { name: a.name, email: a.email, role: a.role, passwordHash },
    });
  }
  console.log(`✓ admins (${admins.length})`);
}

async function seedServicesTable() {
  for (const s of seedServices) {
    await prisma.service.upsert({
      where: { slug: s.slug },
      update: s,
      create: s,
    });
  }
  console.log(`✓ services (${seedServices.length})`);
}

async function seedProjectsTable() {
  for (const p of seedProjects) {
    const { images, ...project } = p;
    const row = await prisma.project.upsert({
      where: { slug: p.slug },
      update: project,
      create: project,
    });
    // Re-create images deterministically for idempotency.
    await prisma.projectImage.deleteMany({ where: { projectId: row.id } });
    await prisma.projectImage.createMany({
      data: images.map((img) => ({ ...img, projectId: row.id })),
    });
  }
  console.log(`✓ projects (${seedProjects.length} with images)`);
}

async function seedGalleryTables() {
  for (const cat of seedGallery) {
    const { items, ...category } = cat;
    // GalleryCategory has no natural unique key — match on the English name.
    const existing = await prisma.galleryCategory.findFirst({
      where: { nameEn: cat.nameEn },
    });
    const row = existing
      ? await prisma.galleryCategory.update({
          where: { id: existing.id },
          data: category,
        })
      : await prisma.galleryCategory.create({ data: category });

    await prisma.galleryItem.deleteMany({ where: { categoryId: row.id } });
    await prisma.galleryItem.createMany({
      data: items.map((item) => ({ ...item, categoryId: row.id })),
    });
  }
  console.log(`✓ gallery (${seedGallery.length} categories)`);
}

async function seedHomepageContent() {
  const sections = Object.keys(seedHomepage) as HomeSectionKey[];
  for (const section of sections) {
    const content = seedHomepage[section] as unknown as Prisma.InputJsonValue;
    await prisma.homepageContent.upsert({
      where: { section },
      update: { content },
      create: { section, content },
    });
  }
  console.log(`✓ homepage content (${sections.length} sections)`);
}

async function seedSettingsTable() {
  for (const [key, value] of Object.entries(seedSettings)) {
    await prisma.websiteSetting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }
  console.log(`✓ settings (${Object.keys(seedSettings).length} keys)`);
}

async function seedSeoTable() {
  for (const s of seedSeo) {
    const { page, ...data } = s;
    await prisma.seoSetting.upsert({
      where: { page },
      update: data,
      create: { page, ...data },
    });
  }
  console.log(`✓ seo settings (${seedSeo.length} pages)`);
}

async function main() {
  console.log("Seeding Decore Kuwait…");
  await seedAdmins();
  await seedServicesTable();
  await seedProjectsTable();
  await seedGalleryTables();
  await seedHomepageContent();
  await seedSettingsTable();
  await seedSeoTable();
  console.log("Done. Default logins: admin@example.com / Admin@123 (SUPER), staff@example.com / Staff@123 (STAFF)");
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
