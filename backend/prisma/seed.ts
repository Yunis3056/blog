import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 开始数据库种子...');

  // 从环境变量获取管理员信息
  const adminUsername = process.env.ADMIN_USERNAME || 'admin';
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin123456';

  // 创建或复用管理员用户。不要因为管理员已存在就提前返回，后续默认数据也要保持幂等。
  const existingAdmin = await prisma.user.findFirst({
    where: {
      OR: [
        { username: adminUsername },
        { email: adminEmail },
      ],
    },
  });

  const hashedPassword = await bcrypt.hash(adminPassword, 10);
  const admin = existingAdmin ?? await prisma.user.create({
    data: {
      username: adminUsername,
      email: adminEmail,
      password: hashedPassword,
      bio: '博客管理员',
    },
  });

  console.log(`${existingAdmin ? '✅ 管理员用户已存在' : '✅ 创建管理员用户'}: ${admin.username} (${admin.email})`);

  // 创建默认分类
  const categorySeeds = [
    { name: '技术', slug: 'tech', description: '技术相关文章' },
    { name: '生活', slug: 'life', description: '生活随笔' },
    { name: '随笔', slug: 'notes', description: '个人随笔' },
  ];

  await Promise.all(
    categorySeeds.map((category) =>
      prisma.category.upsert({
        where: { slug: category.slug },
        update: {
          name: category.name,
          description: category.description,
        },
        create: category,
      }),
    ),
  );

  console.log(`✅ 默认分类已同步: ${categorySeeds.length} 个`);

  // 创建默认标签
  const tagSeeds = [
    { name: 'JavaScript', slug: 'javascript' },
    { name: 'TypeScript', slug: 'typescript' },
    { name: 'React', slug: 'react' },
    { name: 'Node.js', slug: 'nodejs' },
    { name: '数据库', slug: 'database' },
  ];

  await Promise.all(
    tagSeeds.map((tag) =>
      prisma.tag.upsert({
        where: { slug: tag.slug },
        update: {
          name: tag.name,
        },
        create: tag,
      }),
    ),
  );

  console.log(`✅ 默认标签已同步: ${tagSeeds.length} 个`);

  // 创建示例文章
  const techCategory = await prisma.category.findUnique({
    where: { slug: 'tech' },
  });

  const jsTag = await prisma.tag.findUnique({
    where: { slug: 'javascript' },
  });

  const tsTag = await prisma.tag.findUnique({
    where: { slug: 'typescript' },
  });

  if (!techCategory || !jsTag || !tsTag) {
    throw new Error('默认分类或标签同步失败，无法创建示例文章');
  }

  const welcomePost = await prisma.post.upsert({
    where: { slug: 'welcome-to-my-blog' },
    update: {
      title: '欢迎来到我的博客',
      excerpt: '欢迎来到我的博客！这是第一篇测试文章。',
      status: 'PUBLISHED',
      publishedAt: new Date(),
      authorId: admin.id,
      categories: {
        set: [{ id: techCategory.id }],
      },
      tags: {
        set: [{ id: jsTag.id }, { id: tsTag.id }],
      },
    },
    create: {
      title: '欢迎来到我的博客',
      slug: 'welcome-to-my-blog',
      content: `# 欢迎来到我的博客

这是第一篇文章，用于测试博客系统的功能。

## 关于这个博客

这个博客系统基于以下技术栈构建：

- **前端**: Next.js 15 + TypeScript
- **后端**: NestJS 10 + Prisma
- **数据库**: PostgreSQL 16
- **部署**: Docker + Nginx

## 功能特性

✨ 支持 Markdown 编辑
✨ 代码语法高亮
✨ 响应式设计
✨ 深色模式
✨ SEO 优化

## 示例代码

\`\`\`typescript
function greet(name: string): string {
  return \`Hello, \${name}!\`;
}

console.log(greet('World'));
\`\`\`

祝你使用愉快！🎉`,
      excerpt: '欢迎来到我的博客！这是第一篇测试文章。',
      status: 'PUBLISHED',
      publishedAt: new Date(),
      authorId: admin.id,
      categories: {
        connect: [{ id: techCategory.id }],
      },
      tags: {
        connect: [{ id: jsTag.id }, { id: tsTag.id }],
      },
    },
  });

  console.log(`✅ 示例文章已同步: ${welcomePost.title}`);

  // 创建站点配置
  const siteConfigSeeds = [
    { key: 'site_name', value: process.env.SITE_NAME || '个人博客' },
    { key: 'site_description', value: process.env.SITE_DESCRIPTION || '一个个人技术博客' },
    { key: 'site_url', value: process.env.SITE_URL || 'http://localhost' },
    { key: 'giscus_repo', value: process.env.NEXT_PUBLIC_GISCUS_REPO || '' },
    { key: 'giscus_repo_id', value: process.env.NEXT_PUBLIC_GISCUS_REPO_ID || '' },
    { key: 'giscus_category', value: process.env.NEXT_PUBLIC_GISCUS_CATEGORY || 'Announcements' },
    { key: 'giscus_category_id', value: process.env.NEXT_PUBLIC_GISCUS_CATEGORY_ID || '' },
  ];

  await Promise.all(
    siteConfigSeeds.map(async (config) => {
      const existing = await prisma.siteConfig.findUnique({
        where: { key: config.key },
      });

      if (!existing) {
        return prisma.siteConfig.create({ data: config });
      }

      if (!existing.value && config.value) {
        return prisma.siteConfig.update({
          where: { key: config.key },
          data: { value: config.value },
        });
      }

      return existing;
    }),
  );

  console.log(`✅ 站点配置已同步: ${siteConfigSeeds.length} 项`);

  console.log('\n🎉 数据库种子完成！');
  console.log(`\n📝 管理员账户信息：`);
  console.log(`   用户名: ${adminUsername}`);
  console.log(`   邮箱: ${adminEmail}`);
  console.log(`   密码: ${adminPassword}`);
  console.log(`\n⚠️  请在首次登录后立即修改密码！\n`);
}

main()
  .catch((e) => {
    console.error('❌ 种子数据创建失败:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
