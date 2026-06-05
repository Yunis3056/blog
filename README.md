# 个人博客系统

一个基于 Next.js + NestJS 的现代化个人博客系统，支持 Markdown 编辑、Docker 一键部署。

## 🚀 技术栈

### 前端
- **Next.js 15+** - React 框架（App Router）
- **TypeScript 5+** - 类型安全
- **Tailwind CSS 3** - 样式框架
- **shadcn/ui** - UI 组件库
- **ByteMD** - Markdown 编辑器
- **Zustand** - 状态管理
- **SWR** - 数据获取

### 后端
- **NestJS 10+** - Node.js 框架
- **Prisma 5** - ORM
- **PostgreSQL 16** - 数据库
- **JWT** - 身份认证
- **Swagger** - API 文档
- **Sharp** - 图片处理

### 基础设施
- **Docker** - 容器化
- **Nginx** - 反向代理
- **Let's Encrypt** - HTTPS 证书

## ✨ 核心功能

- ✅ 在线 Markdown 编辑器（实时预览、代码高亮）
- ✅ 文章管理（草稿/发布/归档）
- ✅ 分类和标签系统
- ✅ 全文搜索
- ✅ 图片上传和自动优化
- ✅ RSS 订阅
- ✅ SEO 优化（Sitemap、Open Graph）
- ✅ 响应式设计 + 深色模式
- ✅ Giscus 评论系统
- ✅ 阅读量统计

## 📦 快速开始

### 前置要求
- Node.js 20+
- PostgreSQL 16+ (或使用 Docker)
- pnpm / npm / yarn

### 开发环境

1. **克隆仓库**
```bash
git clone <repository-url>
cd blog
```

2. **配置环境变量**
```bash
cp .env.example .env
# 编辑 .env 文件，配置数据库和 JWT 密钥
```

3. **启动后端**
```bash
cd backend
npm install
npx prisma generate
npx prisma migrate dev
npx prisma db seed
npm run start:dev
```

4. **启动前端**
```bash
cd frontend
npm install
npm run dev
```

5. **访问应用**
- 前端：http://localhost:3000
- 后端 API：http://localhost:3001
- API 文档：http://localhost:3001/api/docs

### 生产环境部署

使用 Docker Compose 一键部署：

```bash
# 配置环境变量
cp .env.example .env
# 编辑 .env 文件，至少修改 DB_PASSWORD、JWT_SECRET、JWT_REFRESH_SECRET、ADMIN_PASSWORD

# 一条命令构建并启动所有服务
docker compose up -d --build
```

也可以使用封装脚本：

```bash
./start.sh
```

后端容器启动时会自动执行 `prisma migrate deploy` 和幂等种子数据。访问 http://localhost

运维脚本：

```bash
scripts/deploy.sh                  # 构建并启动
scripts/backup.sh                  # 备份 PostgreSQL 到 backups/
scripts/restore.sh backups/xxx.gz  # 从备份恢复
scripts/init-certbot.sh            # 首次申请 HTTPS 证书
scripts/renew-certbot.sh           # 续期 HTTPS 证书并 reload Nginx
```

## 📁 项目结构

```
blog/
├── frontend/           # Next.js 前端应用
├── backend/            # NestJS 后端应用
├── nginx/              # Nginx 配置
├── scripts/            # 部署、备份、恢复、证书脚本
├── docs/               # 部署和运维文档
├── backups/            # 数据库备份目录（持久化）
├── docker-compose.yml  # Docker 编排
└── README.md
```

## 📖 文档

详细文档请查看：
- [实施计划](./IMPLEMENTATION_PLAN.md) - 完整的技术方案和开发计划
- [部署手册](./docs/deployment.md) - Docker、备份、HTTPS
- [运维手册](./docs/operations.md) - 健康检查、日志、恢复流程
- [API 文档](http://localhost:3001/api/docs) - Swagger API 文档（启动后端后访问）

## 🔐 默认管理员账户

**⚠️ 首次部署后请立即修改密码！**

- 用户名：`admin`
- 密码：在 `.env` 中配置的 `ADMIN_PASSWORD`

## 🛠️ 常用命令

### 后端
```bash
npm run start:dev      # 开发模式
npm run build          # 构建
npm run start:prod     # 生产模式
npx prisma studio      # 数据库可视化管理
npx prisma migrate dev # 创建数据库迁移
```

### 前端
```bash
npm run dev            # 开发模式
npm run build          # 构建
npm run start          # 生产模式
npm run lint           # 代码检查
```

### Docker
```bash
docker compose up -d --build       # 一条命令构建并启动所有服务
docker compose down                # 停止所有服务，不删除数据卷
docker compose logs -f [service]   # 查看日志
docker compose restart [service]   # 重启服务
```

持久化数据：
- PostgreSQL：Docker 命名卷 `postgres_data`
- 上传文件：`backend/uploads`
- 后端日志：`backend/logs`
- 备份目录：`backups`
- Nginx 日志：`nginx/logs`

## 🔧 配置说明

### 数据库配置
修改 `.env` 中的 `DATABASE_URL`：
```
DATABASE_URL=postgresql://user:password@localhost:5432/blog
```

### JWT 配置
生成随机密钥：
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

将生成的字符串设置为 `JWT_SECRET` 和 `JWT_REFRESH_SECRET`

### Giscus 评论配置
1. 访问 [giscus.app](https://giscus.app/)
2. 配置你的 GitHub 仓库
3. 获取配置参数
4. 登录后台，在“站点设置”中填写仓库、仓库 ID、分类和分类 ID
5. `.env` 中的 `NEXT_PUBLIC_GISCUS_*` 变量仅用于首次部署种子数据和构建兜底

## 📊 数据备份

### 手动备份
```bash
# 备份数据库
docker compose exec postgres pg_dump -U blog_user blog > backups/backup_$(date +%Y%m%d).sql

# 恢复数据库
docker compose exec -T postgres psql -U blog_user blog < backups/backup_20260605.sql
```

### 自动备份
配置 cron 任务运行 `scripts/backup.sh`，详细说明见 [部署手册](./docs/deployment.md)。

## 🤝 贡献指南

欢迎贡献代码！请遵循以下步骤：

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'feat: add some amazing feature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 提交 Pull Request

## 📄 开源协议

MIT License

## 🙏 致谢

- [Next.js](https://nextjs.org/)
- [NestJS](https://nestjs.com/)
- [Prisma](https://www.prisma.io/)
- [shadcn/ui](https://ui.shadcn.com/)

---

**开发状态**: 🚧 阶段 4 开发中

如有问题或建议，请提交 [Issue](../../issues)。
