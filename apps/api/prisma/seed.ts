import { PrismaClient, Role, NewsStatus } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const email = (process.env.ADMIN_EMAIL || 'admin@example.com').toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD || 'admin12345';
  const name = process.env.ADMIN_NAME || 'Адміністратор';
  const passwordHash = await bcrypt.hash(password, 10);

  const admin = await prisma.user.upsert({
    where: { email },
    update: {
      name,
      role: Role.ADMIN,
    },
    create: {
      email,
      name,
      role: Role.ADMIN,
      passwordHash,
    },
  });

  const existingNews = await prisma.news.count();

  if (existingNews === 0) {
    await prisma.news.createMany({
      data: [
        {
          slug: 'yevhen-info-media-start',
          titleUk: 'Євген Інфо Медіа запускає онлайн-видання',
          titleEn: 'Yevhen Info Media launches an online media outlet',
          excerptUk: 'Перший тестовий матеріал для перевірки української та англійської версій сайту.',
          excerptEn: 'The first test article for checking Ukrainian and English website versions.',
          contentUk:
            '<p><strong>Євген Інфо Медіа</strong> — онлайн-видання для оперативної публікації новин, повідомлень від читачів та поширення матеріалів у соціальних мережах.</p><p>Адміністратор може редагувати текст, додавати медіа та публікувати матеріали.</p>',
          contentEn:
            '<p><strong>Yevhen Info Media</strong> is an online media outlet for publishing news, reader reports and sharing materials across social networks.</p><p>The administrator can edit rich text, add media and publish articles.</p>',
          category: 'Анонси',
          status: NewsStatus.PUBLISHED,
          publishedAt: new Date(),
          authorId: admin.id,
        },
        {
          slug: 'reader-news-reporting',
          titleUk: 'Читачі можуть повідомляти новини редакції',
          titleEn: 'Readers can report news to the newsroom',
          excerptUk: 'Форма “Повідомити новину” зберігає заявки в адмін-панелі та дозволяє відмічати статус обробки.',
          excerptEn: 'The “Report news” form stores submissions in the admin panel and allows processing status tracking.',
          contentUk:
            '<p>Відвідувач сайту може надіслати тему, опис події, контактні дані та посилання на медіа. Редакція бачить заявку в адмін-панелі.</p>',
          contentEn:
            '<p>A website visitor can submit a topic, event description, contact details and a media link. The newsroom can review the submission in the admin panel.</p>',
          category: 'Редакція',
          status: NewsStatus.PUBLISHED,
          publishedAt: new Date(Date.now() - 1000 * 60 * 60 * 24),
          authorId: admin.id,
        },
      ],
    });
  }

  console.log(`Seed completed. Admin: ${email} / ${password}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
