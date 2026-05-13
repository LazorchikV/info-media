import { PrismaClient, Role, NewsStatus } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin12345';
  const adminName = process.env.ADMIN_NAME || 'Адміністратор';

  const passwordHash = await bcrypt.hash(adminPassword, 10);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      name: adminName,
      role: Role.ADMIN,
      passwordHash,
    },
    create: {
      email: adminEmail,
      name: adminName,
      role: Role.ADMIN,
      passwordHash,
    },
  });

  const existingNews = await prisma.news.count();

  if (existingNews === 0) {
    await prisma.news.createMany({
      data: [
        {
          slug: 'persha-novyna-mvp',
          title: 'Перша новина MVP',
          excerpt: 'Це демонстраційна новина для перевірки роботи сайту.',
          content:
            'Це перша демонстраційна новина. В адмінці можна створювати, редагувати, публікувати новини та відправляти їх у Telegram/Facebook після налаштування інтеграцій.',
          category: 'Суспільство',
          status: NewsStatus.PUBLISHED,
          publishedAt: new Date(),
          authorId: admin.id,
        },
        {
          slug: 'yak-povidomyty-novynu',
          title: 'Як повідомити новину редакції',
          excerpt: 'На сайті доступна форма для повідомлення новин редакції.',
          content:
            'Користувач може залишити тему, опис події та контактні дані. Адміністратор побачить заявку в адмін-панелі та зможе взяти її в роботу.',
          category: 'Редакція',
          status: NewsStatus.PUBLISHED,
          publishedAt: new Date(),
          authorId: admin.id,
        },
      ],
    });
  }

  console.log(`Seed complete. Admin: ${adminEmail} / ${adminPassword}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
