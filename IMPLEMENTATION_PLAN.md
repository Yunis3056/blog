# 个人博客系统 - 详细实施计划

## 📋 项目概述

**项目名称**：个人博客系统（Blog System）
**架构模式**：前后端分离
**部署方式**：Docker Compose 一键部署

---

## 🏗️ 技术栈（最终确定）

### 前端
- **框架**: Next.js 15+ (App Router)
- **语言**: TypeScript 5+
- **样式**: Tailwind CSS 4 + shadcn/ui
- **Markdown编辑器**: ByteMD
- **Markdown渲染**: unified + remark-gfm + rehype-highlight
- **状态管理**: Zustand
- **HTTP客户端**: Axios + SWR
- **表单验证**: Zod + React Hook Form

### 后端
- **框架**: NestJS 10+
- **语言**: TypeScript 5+
- **ORM**: Prisma 6
- **数据库**: PostgreSQL 16
- **认证**: Passport.js + JWT
- **文件处理**: Multer + Sharp
- **API文档**: Swagger/OpenAPI
- **日志**: Winston
- **验证**: class-validator

### 基础设施
- **容器化**: Docker + Docker Compose
- **Web服务器**: Nginx
- **SSL**: Certbot + Let's Encrypt
- **缓存**: Redis (阶段3可选)
- **评论**: Giscus (GitHub Discussions)

---

## 📁 项目目录结构

```
blog/
├── frontend/                      # Next.js 前端应用
│   ├── src/
│   │   ├── app/                  # App Router 页面
│   │   │   ├── (auth)/           # 认证相关页面组
│   │   │   │   └── login/
│   │   │   ├── (admin)/          # 管理后台页面组
│   │   │   │   ├── dashboard/
│   │   │   │   ├── posts/
│   │   │   │   ├── categories/
│   │   │   │   ├── tags/
│   │   │   │   └── media/
│   │   │   ├── posts/            # 前台文章页面
│   │   │   ├── categories/       # 分类页面
│   │   │   ├── tags/             # 标签页面
│   │   │   ├── archive/          # 归档页面
│   │   │   ├── about/            # 关于页面
│   │   │   ├── layout.tsx        # 根布局
│   │   │   └── page.tsx          # 首页
│   │   ├── components/           # React 组件
│   │   │   ├── ui/               # shadcn/ui 基础组件
│   │   │   ├── layout/           # 布局组件
│   │   │   ├── post/             # 文章相关组件
│   │   │   ├── editor/           # Markdown 编辑器
│   │   │   └── common/           # 通用组件
│   │   ├── lib/                  # 工具函数
│   │   │   ├── api.ts            # API 客户端
│   │   │   ├── auth.ts           # 认证工具
│   │   │   ├── markdown.ts       # Markdown 处理
│   │   │   └── utils.ts          # 通用工具
│   │   ├── hooks/                # 自定义 Hooks
│   │   ├── store/                # Zustand 状态管理
│   │   ├── types/                # TypeScript 类型定义
│   │   └── styles/               # 全局样式
│   ├── public/                   # 静态资源
│   │   ├── images/
│   │   └── fonts/
│   ├── next.config.js
│   ├── tailwind.config.ts
│   ├── tsconfig.json
│   └── package.json
│
├── backend/                       # NestJS 后端应用
│   ├── src/
│   │   ├── modules/              # 功能模块
│   │   │   ├── auth/             # 认证模块
│   │   │   ├── users/            # 用户模块
│   │   │   ├── posts/            # 文章模块
│   │   │   ├── categories/       # 分类模块
│   │   │   ├── tags/             # 标签模块
│   │   │   ├── media/            # 媒体文件模块
│   │   │   ├── rss/              # RSS 生成模块
│   │   │   └── sitemap/          # Sitemap 生成模块
│   │   ├── common/               # 公共模块
│   │   │   ├── decorators/       # 装饰器
│   │   │   ├── filters/          # 异常过滤器
│   │   │   ├── guards/           # 守卫
│   │   │   ├── interceptors/     # 拦截器
│   │   │   ├── pipes/            # 管道
│   │   │   └── utils/            # 工具函数
│   │   ├── config/               # 配置
│   │   ├── prisma/               # Prisma
│   │   │   ├── schema.prisma
│   │   │   ├── migrations/
│   │   │   └── seed.ts
│   │   └── main.ts               # 应用入口
│   ├── uploads/                  # 上传文件存储
│   ├── logs/                     # 日志文件
│   ├── nest-cli.json
│   ├── tsconfig.json
│   └── package.json
│
├── nginx/                         # Nginx 配置
│   ├── nginx.conf                # 主配置
│   ├── ssl/                      # SSL 证书
│   └── conf.d/                   # 站点配置
│
├── scripts/                       # 部署脚本
│   ├── init.sh                   # 初始化脚本
│   ├── backup.sh                 # 数据备份脚本
│   └── deploy.sh                 # 部署脚本
│
├── docker-compose.yml            # Docker 编排文件
├── docker-compose.dev.yml        # 开发环境配置
├── docker-compose.prod.yml       # 生产环境配置
├── .env.example                  # 环境变量模板
├── .gitignore
└── README.md
```

---

## 🗄️ 数据库设计

### Prisma Schema (完整版)

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// 用户表
model User {
  id            String   @id @default(cuid())
  email         String   @unique
  username      String   @unique
  password      String   // bcrypt 哈希
  avatar        String?
  bio           String?  @db.Text
  posts         Post[]
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  @@map("users")
}

// 文章表
model Post {
  id            String     @id @default(cuid())
  title         String     @db.VarChar(255)
  slug          String     @unique
  content       String     @db.Text
  excerpt       String?    @db.VarChar(500)
  coverImage    String?
  status        PostStatus @default(DRAFT)
  publishedAt   DateTime?
  viewCount     Int        @default(0)
  author        User       @relation(fields: [authorId], references: [id], onDelete: Cascade)
  authorId      String
  categories    Category[]
  tags          Tag[]
  createdAt     DateTime   @default(now())
  updatedAt     DateTime   @updatedAt

  @@index([slug])
  @@index([status, publishedAt])
  @@index([authorId])
  @@map("posts")
}

// 文章状态枚举
enum PostStatus {
  DRAFT      // 草稿
  PUBLISHED  // 已发布
  ARCHIVED   // 已归档
}

// 分类表
model Category {
  id          String   @id @default(cuid())
  name        String   @unique
  slug        String   @unique
  description String?  @db.Text
  posts       Post[]
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@map("categories")
}

// 标签表
model Tag {
  id        String   @id @default(cuid())
  name      String   @unique
  slug      String   @unique
  posts     Post[]
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@map("tags")
}

// 媒体文件表
model Media {
  id        String   @id @default(cuid())
  filename  String
  originalName String
  path      String
  url       String
  mimeType  String
  size      Int
  width     Int?
  height    Int?
  alt       String?
  createdAt DateTime @default(now())

  @@index([createdAt])
  @@map("media")
}

// 站点配置表
model SiteConfig {
  key       String   @id
  value     String   @db.Text
  updatedAt DateTime @updatedAt

  @@map("site_configs")
}
```

### 数据库索引策略
- `posts.slug`: 文章 URL 查询
- `posts.status + publishedAt`: 已发布文章列表查询
- `posts.authorId`: 用户文章查询
- `media.createdAt`: 媒体文件时间排序

---

## 🔌 API 设计

### RESTful API 端点规划

#### 认证模块 (`/api/auth`)
```
POST   /api/auth/login          # 登录
POST   /api/auth/logout         # 登出
POST   /api/auth/refresh        # 刷新 Token
GET    /api/auth/me             # 获取当前用户信息
PUT    /api/auth/profile        # 更新个人资料
PUT    /api/auth/password       # 修改密码
```

#### 文章模块 (`/api/posts`)
```
GET    /api/posts               # 获取文章列表（分页、筛选、搜索）
GET    /api/posts/:slug         # 获取文章详情（通过 slug）
POST   /api/posts               # 创建文章（需认证）
PUT    /api/posts/:id           # 更新文章（需认证）
DELETE /api/posts/:id           # 删除文章（需认证）
PATCH  /api/posts/:id/status    # 更改文章状态（需认证）
POST   /api/posts/:id/view      # 增加阅读量
GET    /api/posts/search        # 全文搜索
```

#### 分类模块 (`/api/categories`)
```
GET    /api/categories          # 获取所有分类
GET    /api/categories/:slug    # 获取分类详情及文章列表
POST   /api/categories          # 创建分类（需认证）
PUT    /api/categories/:id      # 更新分类（需认证）
DELETE /api/categories/:id      # 删除分类（需认证）
```

#### 标签模块 (`/api/tags`)
```
GET    /api/tags                # 获取所有标签
GET    /api/tags/:slug          # 获取标签详情及文章列表
POST   /api/tags                # 创建标签（需认证）
PUT    /api/tags/:id            # 更新标签（需认证）
DELETE /api/tags/:id            # 删除标签（需认证）
```

#### 媒体模块 (`/api/media`)
```
POST   /api/media/upload        # 上传文件（需认证）
GET    /api/media               # 获取媒体文件列表（需认证）
DELETE /api/media/:id           # 删除媒体文件（需认证）
```

#### RSS/Sitemap 模块
```
GET    /api/rss                 # RSS 订阅
GET    /api/sitemap.xml         # Sitemap
```

#### 站点配置模块 (`/api/config`)
```
GET    /api/config              # 获取站点配置
PUT    /api/config              # 更新站点配置（需认证）
```

### API 响应格式标准

**成功响应**：
```json
{
  "success": true,
  "data": { /* 数据内容 */ },
  "message": "操作成功"
}
```

**分页响应**：
```json
{
  "success": true,
  "data": {
    "items": [ /* 数据列表 */ ],
    "pagination": {
      "page": 1,
      "pageSize": 10,
      "total": 100,
      "totalPages": 10
    }
  }
}
```

**错误响应**：
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "错误描述",
    "details": { /* 详细信息 */ }
  }
}
```

---

## 🔐 认证与授权设计

### JWT 认证流程
1. 用户登录 → 后端验证用户名密码
2. 验证成功 → 生成 Access Token (15分钟) + Refresh Token (7天)
3. 前端存储 Token → localStorage (Access Token) + httpOnly Cookie (Refresh Token)
4. API 请求 → Header 携带 `Authorization: Bearer <access_token>`
5. Token 过期 → 自动使用 Refresh Token 刷新

### 密码加密
- 使用 bcrypt 加密，salt rounds = 10

### API 权限控制
- 公开接口：文章列表、详情、RSS、Sitemap
- 需认证接口：所有管理操作（增删改）

---

## 🎨 前端页面设计

### 公开页面（前台）
1. **首页** (`/`)
   - 文章列表（卡片式布局）
   - 分页导航
   - 侧边栏：最新文章、标签云、分类列表

2. **文章详情页** (`/posts/[slug]`)
   - 文章标题、发布时间、分类、标签
   - Markdown 渲染内容
   - 目录导航（锚点跳转）
   - 代码高亮
   - 上一篇/下一篇导航
   - Giscus 评论区

3. **分类页** (`/categories/[slug]`)
   - 分类下的文章列表
   - 分类描述

4. **标签页** (`/tags/[slug]`)
   - 标签下的文章列表

5. **归档页** (`/archive`)
   - 按年份-月份分组的文章列表（时间轴）

6. **关于页** (`/about`)
   - 个人介绍
   - 可自定义内容

### 管理后台（需认证）

1. **登录页** (`/login`)
   - 用户名/邮箱 + 密码登录
   - 表单验证

2. **后台首页** (`/admin/dashboard`)
   - 统计数据：文章数、草稿数、总阅读量
   - 最近文章列表
   - 快速操作入口

3. **文章管理** (`/admin/posts`)
   - 文章列表（状态筛选、搜索）
   - 创建/编辑文章（Markdown 编辑器）
   - 草稿自动保存
   - 图片拖拽上传
   - 实时预览
   - 文章元数据编辑（标题、slug、分类、标签、封面图）

4. **分类管理** (`/admin/categories`)
   - 分类列表
   - 创建/编辑/删除分类

5. **标签管理** (`/admin/tags`)
   - 标签列表
   - 创建/编辑/删除标签

6. **媒体库** (`/admin/media`)
   - 媒体文件列表（网格视图）
   - 上传图片
   - 删除文件
   - 复制文件 URL

---

## 🐳 Docker 部署架构

### Docker Compose 服务配置

```yaml
# docker-compose.yml
version: '3.9'

services:
  # PostgreSQL 数据库
  postgres:
    image: postgres:16-alpine
    container_name: blog_postgres
    environment:
      POSTGRES_DB: blog
      POSTGRES_USER: blog_user
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U blog_user"]
      interval: 10s
      timeout: 5s
      retries: 5

  # Redis (可选，阶段3)
  redis:
    image: redis:7-alpine
    container_name: blog_redis
    command: redis-server --requirepass ${REDIS_PASSWORD}
    volumes:
      - redis_data:/data
    ports:
      - "6379:6379"

  # NestJS 后端
  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    container_name: blog_backend
    environment:
      DATABASE_URL: postgresql://blog_user:${DB_PASSWORD}@postgres:5432/blog
      REDIS_URL: redis://:${REDIS_PASSWORD}@redis:6379
      JWT_SECRET: ${JWT_SECRET}
      JWT_REFRESH_SECRET: ${JWT_REFRESH_SECRET}
    volumes:
      - ./backend/uploads:/app/uploads
      - ./backend/logs:/app/logs
    ports:
      - "3001:3001"
    depends_on:
      postgres:
        condition: service_healthy
    restart: unless-stopped

  # Next.js 前端
  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    container_name: blog_frontend
    environment:
      NEXT_PUBLIC_API_URL: ${API_URL}
    ports:
      - "3000:3000"
    depends_on:
      - backend
    restart: unless-stopped

  # Nginx 反向代理
  nginx:
    image: nginx:alpine
    container_name: blog_nginx
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf:ro
      - ./nginx/conf.d:/etc/nginx/conf.d:ro
      - ./nginx/ssl:/etc/nginx/ssl:ro
      - ./backend/uploads:/var/www/uploads:ro
    ports:
      - "80:80"
      - "443:443"
    depends_on:
      - frontend
      - backend
    restart: unless-stopped

volumes:
  postgres_data:
  redis_data:
```

### Dockerfile 配置

**后端 Dockerfile** (`backend/Dockerfile`):
```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
COPY prisma ./prisma/
RUN npm ci
COPY . .
RUN npx prisma generate
RUN npm run build

FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/prisma ./prisma
COPY package*.json ./
EXPOSE 3001
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/main"]
```

**前端 Dockerfile** (`frontend/Dockerfile`):
```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/public ./public
EXPOSE 3000
CMD ["npm", "start"]
```

### Nginx 配置

```nginx
# nginx/nginx.conf
user nginx;
worker_processes auto;
error_log /var/log/nginx/error.log warn;
pid /var/run/nginx.pid;

events {
    worker_connections 1024;
}

http {
    include /etc/nginx/mime.types;
    default_type application/octet-stream;

    log_format main '$remote_addr - $remote_user [$time_local] "$request" '
                    '$status $body_bytes_sent "$http_referer" '
                    '"$http_user_agent" "$http_x_forwarded_for"';

    access_log /var/log/nginx/access.log main;

    sendfile on;
    tcp_nopush on;
    tcp_nodelay on;
    keepalive_timeout 65;
    types_hash_max_size 2048;
    client_max_body_size 20M;

    gzip on;
    gzip_disable "msie6";
    gzip_vary on;
    gzip_proxied any;
    gzip_comp_level 6;
    gzip_types text/plain text/css text/xml text/javascript 
               application/json application/javascript application/xml+rss;

    include /etc/nginx/conf.d/*.conf;
}
```

```nginx
# nginx/conf.d/blog.conf
server {
    listen 80;
    server_name localhost;

    # 前端
    location / {
        proxy_pass http://frontend:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # 后端 API
    location /api {
        proxy_pass http://backend:3001;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # 上传文件静态访问
    location /uploads {
        alias /var/www/uploads;
        expires 30d;
        add_header Cache-Control "public, immutable";
    }
}
```

---

## 📋 分阶段实施计划

### 🎯 阶段 1：项目基础搭建（第 1-2 周）

#### 1.1 环境初始化
- [ ] 初始化 Git 仓库
- [ ] 创建项目目录结构
- [ ] 配置 .gitignore 和 .env.example
- [ ] 编写 README.md

#### 1.2 后端基础
- [ ] 初始化 NestJS 项目
- [ ] 配置 Prisma ORM
- [ ] 设计并创建数据库 Schema
- [ ] 配置 Winston 日志系统
- [ ] 配置 Swagger API 文档
- [ ] 实现全局异常过滤器
- [ ] 实现统一响应拦截器

#### 1.3 认证系统
- [ ] 实现用户注册（首次使用时创建管理员）
- [ ] 实现 JWT 认证策略
- [ ] 实现登录/登出接口
- [ ] 实现 Token 刷新机制
- [ ] 实现认证守卫（AuthGuard）

#### 1.4 前端基础
- [ ] 初始化 Next.js 项目（App Router）
- [ ] 配置 Tailwind CSS
- [ ] 集成 shadcn/ui 组件库
- [ ] 实现布局组件（Header、Footer、Sidebar）
- [ ] 配置 Axios + SWR
- [ ] 实现 API 客户端封装
- [ ] 实现认证状态管理（Zustand）
- [ ] 实现登录页面

---

### 🎯 阶段 2：核心功能实现（第 3-5 周）

#### 2.1 文章管理后端
- [ ] 实现文章 CRUD 接口
- [ ] 实现文章状态管理（草稿/发布/归档）
- [ ] 实现 slug 自动生成和唯一性验证
- [ ] 实现文章搜索接口（PostgreSQL 全文搜索）
- [ ] 实现文章列表分页、筛选、排序
- [ ] 实现阅读量统计

#### 2.2 分类与标签后端
- [ ] 实现分类 CRUD 接口
- [ ] 实现标签 CRUD 接口
- [ ] 实现分类/标签与文章的多对多关联

#### 2.3 媒体文件管理
- [ ] 实现文件上传接口（Multer）
- [ ] 实现图片处理（Sharp：压缩、缩略图、WebP 转换）
- [ ] 实现文件列表查询
- [ ] 实现文件删除（含物理文件清理）
- [ ] 配置文件大小和类型限制

#### 2.4 文章管理前端
- [ ] 实现后台首页（Dashboard）
- [ ] 实现文章列表页（状态筛选、搜索）
- [ ] 集成 ByteMD 编辑器
- [ ] 实现文章创建/编辑页面
- [ ] 实现 Markdown 实时预览
- [ ] 实现图片拖拽/粘贴上传
- [ ] 实现草稿自动保存（localStorage）
- [ ] 实现文章元数据编辑（标题、slug、分类、标签）
- [ ] 实现分类管理页面
- [ ] 实现标签管理页面
- [ ] 实现媒体库页面

#### 2.5 前台展示
- [ ] 实现首页文章列表
- [ ] 实现文章详情页
- [ ] 配置 Markdown 渲染器（remark + rehype）
- [ ] 实现代码高亮（highlight.js/Prism）
- [ ] 实现目录自动生成
- [ ] 实现分类页面
- [ ] 实现标签页面
- [ ] 实现文章搜索功能

---

### 🎯 阶段 3：功能完善（第 6-7 周）

#### 3.1 SEO 优化
- [ ] 实现 RSS 订阅生成
- [ ] 实现 Sitemap.xml 生成
- [ ] 实现 robots.txt
- [ ] 配置 Open Graph meta 标签
- [ ] 配置 Twitter Cards
- [ ] 实现结构化数据（JSON-LD）

#### 3.2 UI/UX 增强
- [ ] 实现深色模式切换
- [ ] 实现响应式设计优化
- [ ] 实现骨架屏加载
- [ ] 实现图片懒加载
- [ ] 实现平滑滚动
- [ ] 实现返回顶部按钮
- [ ] 优化移动端体验

#### 3.3 评论系统
- [ ] 集成 Giscus 评论组件
- [ ] 配置 GitHub Discussions 仓库
- [ ] 实现评论区深色模式适配

#### 3.4 其他页面
- [ ] 实现归档页面（时间轴）
- [ ] 实现关于页面
- [ ] 实现 404 页面
- [ ] 实现 500 错误页面

#### 3.5 性能优化
- [ ] 实现文章列表缓存（SWR）
- [ ] 配置 Next.js 图片优化
- [ ] 实现静态页面生成（ISR）
- [ ] 优化数据库查询（减少 N+1 问题）
- [ ] 配置 Redis 缓存（可选）

---

### 🎯 阶段 4：部署与运维（第 8 周）

#### 4.1 Docker 配置
- [ ] 编写后端 Dockerfile
- [ ] 编写前端 Dockerfile
- [ ] 编写 docker-compose.yml
- [ ] 配置数据卷持久化
- [ ] 配置环境变量

#### 4.2 Nginx 配置
- [ ] 配置反向代理
- [ ] 配置静态文件访问
- [ ] 配置 Gzip 压缩
- [ ] 配置缓存策略
- [ ] 配置请求限流

#### 4.3 HTTPS 配置
- [ ] 配置 Certbot
- [ ] 实现 Let's Encrypt 自动续期
- [ ] 配置 HTTPS 重定向

#### 4.4 部署脚本
- [ ] 编写初始化脚本（init.sh）
- [ ] 编写数据备份脚本（backup.sh）
- [ ] 编写部署脚本（deploy.sh）
- [ ] 配置定时备份（cron）

#### 4.5 监控与日志
- [ ] 配置 Docker 健康检查
- [ ] 配置日志轮转
- [ ] 编写监控文档
- [ ] 测试故障恢复流程

---

### 🎯 阶段 5：高级功能（按需实现）

#### 5.1 文章增强
- [ ] 数学公式支持（KaTeX）
- [ ] Mermaid 图表支持
- [ ] 文章系列/专栏功能
- [ ] 文章定时发布
- [ ] 文章版本历史

#### 5.2 数据管理
- [ ] Markdown 文件批量导入
- [ ] 数据导出功能
- [ ] 站点配置管理界面

#### 5.3 性能与搜索
- [ ] 集成 Elasticsearch 全文搜索
- [ ] 配置 CDN
- [ ] 实现预加载优化

#### 5.4 多语言支持
- [ ] 配置 i18n
- [ ] 实现多语言切换

---

## 🔑 环境变量配置

### .env.example 文件

```bash
# ========================
# 数据库配置
# ========================
DB_PASSWORD=your_postgres_password
DATABASE_URL=postgresql://blog_user:${DB_PASSWORD}@postgres:5432/blog

# ========================
# Redis 配置
# ========================
REDIS_PASSWORD=your_redis_password
REDIS_URL=redis://:${REDIS_PASSWORD}@redis:6379

# ========================
# JWT 配置
# ========================
JWT_SECRET=your_jwt_secret_key_change_in_production
JWT_REFRESH_SECRET=your_jwt_refresh_secret_key_change_in_production
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# ========================
# 应用配置
# ========================
NODE_ENV=production
API_PORT=3001
FRONTEND_PORT=3000
API_URL=http://localhost:3001

# ========================
# 文件上传配置
# ========================
UPLOAD_MAX_SIZE=10485760  # 10MB
UPLOAD_ALLOWED_TYPES=image/jpeg,image/png,image/gif,image/webp

# ========================
# 站点配置
# ========================
SITE_NAME=个人博客
SITE_URL=https://yourdomain.com
SITE_DESCRIPTION=一个个人技术博客

# ========================
# Giscus 评论配置
# ========================
NEXT_PUBLIC_GISCUS_REPO=username/repo
NEXT_PUBLIC_GISCUS_REPO_ID=your_repo_id
NEXT_PUBLIC_GISCUS_CATEGORY=Announcements
NEXT_PUBLIC_GISCUS_CATEGORY_ID=your_category_id

# ========================
# HTTPS 配置
# ========================
DOMAIN=yourdomain.com
EMAIL=your-email@example.com
```

---

## 📦 依赖包清单

### 后端 (NestJS) package.json

```json
{
  "name": "blog-backend",
  "version": "1.0.0",
  "dependencies": {
    "@nestjs/common": "^10.0.0",
    "@nestjs/core": "^10.0.0",
    "@nestjs/platform-express": "^10.0.0",
    "@nestjs/config": "^3.0.0",
    "@nestjs/jwt": "^10.0.0",
    "@nestjs/passport": "^10.0.0",
    "@nestjs/swagger": "^7.0.0",
    "@prisma/client": "^6.0.0",
    "passport": "^0.7.0",
    "passport-jwt": "^4.0.1",
    "passport-local": "^1.0.0",
    "bcrypt": "^5.1.1",
    "class-validator": "^0.14.0",
    "class-transformer": "^0.5.1",
    "multer": "^1.4.5-lts.1",
    "sharp": "^0.33.0",
    "winston": "^3.11.0",
    "helmet": "^7.1.0",
    "compression": "^1.7.4",
    "express-rate-limit": "^7.1.5"
  },
  "devDependencies": {
    "@nestjs/cli": "^10.0.0",
    "@nestjs/schematics": "^10.0.0",
    "@nestjs/testing": "^10.0.0",
    "prisma": "^6.0.0",
    "typescript": "^5.3.0",
    "@types/node": "^20.10.0",
    "@types/bcrypt": "^5.0.2",
    "@types/multer": "^1.4.11",
    "@types/passport-jwt": "^4.0.0",
    "@types/passport-local": "^1.0.38"
  }
}
```

### 前端 (Next.js) package.json

```json
{
  "name": "blog-frontend",
  "version": "1.0.0",
  "dependencies": {
    "next": "^15.0.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "typescript": "^5.3.0",
    "tailwindcss": "^4.0.0",
    "@radix-ui/react-slot": "^1.0.2",
    "class-variance-authority": "^0.7.0",
    "clsx": "^2.0.0",
    "tailwind-merge": "^2.2.0",
    "lucide-react": "^0.303.0",
    "@bytemd/react": "^1.21.0",
    "bytemd": "^1.21.0",
    "@bytemd/plugin-gfm": "^1.21.0",
    "@bytemd/plugin-highlight": "^1.21.0",
    "axios": "^1.6.2",
    "swr": "^2.2.4",
    "zustand": "^4.4.7",
    "react-hook-form": "^7.49.2",
    "zod": "^3.22.4",
    "@hookform/resolvers": "^3.3.3",
    "unified": "^11.0.4",
    "remark-parse": "^11.0.0",
    "remark-gfm": "^4.0.0",
    "remark-rehype": "^11.0.0",
    "rehype-highlight": "^7.0.0",
    "rehype-slug": "^6.0.0",
    "rehype-autolink-headings": "^7.1.0",
    "rehype-stringify": "^10.0.0",
    "@giscus/react": "^3.0.0",
    "date-fns": "^3.0.6"
  },
  "devDependencies": {
    "@types/node": "^20.10.0",
    "@types/react": "^18.2.45",
    "@types/react-dom": "^18.2.18",
    "autoprefixer": "^10.4.16",
    "postcss": "^8.4.32",
    "eslint": "^8.56.0",
    "eslint-config-next": "^15.0.0"
  }
}
```

---

## 🚀 快速开始指南

### 开发环境部署

1. **克隆仓库并初始化**
```bash
cd blog
cp .env.example .env
# 编辑 .env 文件，配置必要的环境变量
```

2. **启动后端开发服务**
```bash
cd backend
npm install
npx prisma generate
npx prisma migrate dev
npx prisma db seed  # 创建初始管理员用户
npm run start:dev
```

3. **启动前端开发服务**
```bash
cd frontend
npm install
npm run dev
```

4. **访问应用**
- 前端：http://localhost:3000
- 后端 API：http://localhost:3001
- API 文档：http://localhost:3001/api/docs

### 生产环境部署

1. **配置环境变量**
```bash
cp .env.example .env
# 编辑 .env 文件，设置生产环境配置
```

2. **启动 Docker Compose**
```bash
docker-compose up -d
```

3. **初始化数据库**
```bash
docker-compose exec backend npx prisma migrate deploy
docker-compose exec backend npx prisma db seed
```

4. **访问应用**
- 通过配置的域名访问

---

## 🔧 核心技术实现要点

### 1. Markdown 编辑器集成

**ByteMD 配置**：
```typescript
// components/editor/MarkdownEditor.tsx
import { Editor } from '@bytemd/react'
import gfm from '@bytemd/plugin-gfm'
import highlight from '@bytemd/plugin-highlight'

const plugins = [
  gfm(),
  highlight(),
]

export function MarkdownEditor({ value, onChange }) {
  return (
    <Editor
      value={value}
      plugins={plugins}
      onChange={onChange}
      uploadImages={async (files) => {
        // 上传图片到服务器
        const formData = new FormData()
        files.forEach(file => formData.append('files', file))
        const response = await axios.post('/api/media/upload', formData)
        return response.data.data.map(item => ({
          url: item.url,
          alt: item.filename,
        }))
      }}
    />
  )
}
```

### 2. 图片上传处理

**后端图片处理流程**：
```typescript
// backend/src/modules/media/media.service.ts
async uploadImage(file: Express.Multer.File) {
  // 1. 生成唯一文件名
  const filename = `${Date.now()}-${file.originalname}`
  
  // 2. 使用 Sharp 压缩和转换
  await sharp(file.buffer)
    .resize(1920, 1080, { fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 85 })
    .toFile(`./uploads/${filename}.webp`)
  
  // 3. 生成缩略图
  await sharp(file.buffer)
    .resize(400, 300, { fit: 'cover' })
    .webp({ quality: 80 })
    .toFile(`./uploads/thumbnails/${filename}.webp`)
  
  // 4. 保存到数据库
  return this.prisma.media.create({
    data: {
      filename: `${filename}.webp`,
      originalName: file.originalname,
      path: `./uploads/${filename}.webp`,
      url: `/uploads/${filename}.webp`,
      mimeType: 'image/webp',
      size: file.size,
    }
  })
}
```

### 3. PostgreSQL 全文搜索

**Prisma 扩展配置**：
```typescript
// backend/src/modules/posts/posts.service.ts
async searchPosts(keyword: string) {
  return this.prisma.$queryRaw`
    SELECT id, title, slug, excerpt, "publishedAt"
    FROM posts
    WHERE status = 'PUBLISHED'
      AND (
        to_tsvector('simple', title || ' ' || content) 
        @@ plainto_tsquery('simple', ${keyword})
      )
    ORDER BY "publishedAt" DESC
    LIMIT 20
  `
}
```

### 4. JWT 认证实现

**NestJS JWT 策略**：
```typescript
// backend/src/modules/auth/strategies/jwt.strategy.ts
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get('JWT_SECRET'),
    })
  }

  async validate(payload: any) {
    return { userId: payload.sub, username: payload.username }
  }
}
```

**前端 Axios 拦截器**：
```typescript
// frontend/src/lib/api.ts
axios.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

axios.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Token 过期，尝试刷新
      try {
        const { data } = await axios.post('/api/auth/refresh')
        localStorage.setItem('access_token', data.access_token)
        // 重试原请求
        error.config.headers.Authorization = `Bearer ${data.access_token}`
        return axios.request(error.config)
      } catch {
        // 刷新失败，跳转登录页
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)
```

### 5. SEO 优化实现

**动态 Meta 标签**：
```typescript
// frontend/src/app/posts/[slug]/page.tsx
export async function generateMetadata({ params }): Promise<Metadata> {
  const post = await fetchPost(params.slug)
  
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: 'article',
      publishedTime: post.publishedAt,
      authors: [post.author.username],
      images: [{ url: post.coverImage }],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.excerpt,
      images: [post.coverImage],
    },
  }
}
```

**RSS 生成**：
```typescript
// backend/src/modules/rss/rss.service.ts
async generateRSS() {
  const posts = await this.prisma.post.findMany({
    where: { status: 'PUBLISHED' },
    orderBy: { publishedAt: 'desc' },
    take: 20,
  })

  const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${process.env.SITE_NAME}</title>
    <link>${process.env.SITE_URL}</link>
    <description>${process.env.SITE_DESCRIPTION}</description>
    ${posts.map(post => `
    <item>
      <title>${post.title}</title>
      <link>${process.env.SITE_URL}/posts/${post.slug}</link>
      <description>${post.excerpt}</description>
      <pubDate>${new Date(post.publishedAt).toUTCString()}</pubDate>
    </item>
    `).join('')}
  </channel>
</rss>`

  return feed
}
```

---

## 📊 性能与安全策略

### 性能优化

1. **数据库优化**
   - 使用数据库索引（slug, status, publishedAt）
   - 避免 N+1 查询（Prisma include）
   - 实现查询结果缓存

2. **前端优化**
   - Next.js 增量静态生成（ISR）
   - 图片懒加载和优化（next/image）
   - 代码分割和动态导入
   - SWR 数据缓存

3. **服务器优化**
   - Nginx Gzip 压缩
   - 静态资源缓存策略
   - Redis 缓存热点数据（可选）

### 安全措施

1. **后端安全**
   - Helmet 安全头
   - CORS 配置
   - 请求频率限制（Rate Limiting）
   - XSS 防护（内容过滤）
   - SQL 注入防护（Prisma ORM）
   - 文件上传类型和大小限制

2. **前端安全**
   - JWT Token 安全存储
   - CSRF Token（Cookie SameSite）
   - 内容安全策略（CSP）
   - XSS 防护（React 自动转义）

3. **部署安全**
   - HTTPS 强制跳转
   - 环境变量隔离
   - 定期安全更新
   - 数据库访问控制

---

## 🧪 测试策略

### 后端测试
- 单元测试（Jest）：Service 层业务逻辑
- 集成测试：API 端点测试
- E2E 测试：关键业务流程

### 前端测试
- 组件测试（React Testing Library）
- 页面快照测试
- E2E 测试（Playwright）

---

## 📝 开发规范

### Git Commit 规范
```
feat: 新功能
fix: 修复 Bug
docs: 文档更新
style: 代码格式调整
refactor: 重构
test: 测试相关
chore: 构建/工具链相关
```

### 代码风格
- 使用 ESLint + Prettier
- TypeScript 严格模式
- 统一的命名规范（camelCase、PascalCase、kebab-case）

### 分支管理
```
main         # 生产环境
develop      # 开发环境
feature/*    # 功能分支
bugfix/*     # Bug 修复分支
hotfix/*     # 紧急修复分支
```

---

## 🎯 里程碑时间表

| 阶段 | 目标 | 预计时间 | 关键交付物 |
|------|------|----------|-----------|
| 阶段 1 | 项目基础搭建 | 第 1-2 周 | 认证系统、项目框架 |
| 阶段 2 | 核心功能实现 | 第 3-5 周 | 文章管理、前台展示 |
| 阶段 3 | 功能完善 | 第 6-7 周 | SEO、评论、UI 优化 |
| 阶段 4 | 部署与运维 | 第 8 周 | Docker 部署、监控 |
| 阶段 5 | 高级功能 | 按需 | 扩展功能 |

---

## ⚠️ 潜在风险与应对

### 技术风险
1. **数据库迁移失败**
   - 应对：Prisma 迁移回滚机制
   - 应对：定期数据备份

2. **图片上传占用大量存储**
   - 应对：定期清理未使用的媒体文件
   - 应对：实现图片压缩和 WebP 转换

3. **高并发访问压力**
   - 应对：引入 Redis 缓存
   - 应对：CDN 加速静态资源

### 运维风险
1. **容器崩溃**
   - 应对：Docker 健康检查和自动重启
   - 应对：监控告警机制

2. **数据丢失**
   - 应对：定时备份脚本（每日）
   - 应对：数据库持久化卷

3. **SSL 证书过期**
   - 应对：Let's Encrypt 自动续期
   - 应对：到期前提醒

---

## 📚 后续扩展方向

### 功能扩展
- 文章系列/专栏管理
- 多作者协作系统
- 文章草稿共享和协作编辑
- 邮件订阅功能
- 站内搜索联想
- 文章推荐系统

### 技术升级
- 微服务拆分（文章服务、用户服务、媒体服务）
- Elasticsearch 全文搜索引擎
- 对象存储（S3/MinIO）
- CDN 集成
- 服务监控（Prometheus + Grafana）
- 日志聚合（ELK Stack）

### 移动端
- React Native 移动应用
- PWA 渐进式 Web 应用
- 移动端优化响应式设计

---

## 🎓 学习资源

### 官方文档
- [Next.js 文档](https://nextjs.org/docs)
- [NestJS 文档](https://docs.nestjs.com)
- [Prisma 文档](https://www.prisma.io/docs)
- [Docker 文档](https://docs.docker.com)

### 参考项目
- [Ghost Blog](https://github.com/TryGhost/Ghost) - 成熟的博客平台
- [Strapi](https://github.com/strapi/strapi) - Headless CMS
- [Hexo](https://hexo.io) - 静态博客生成器

---

## 📞 支持与反馈

### 问题排查
1. 查看应用日志：`docker-compose logs -f [service_name]`
2. 检查容器状态：`docker-compose ps`
3. 重启服务：`docker-compose restart [service_name]`

### 数据备份
```bash
# 手动备份数据库
docker-compose exec postgres pg_dump -U blog_user blog > backup.sql

# 恢复数据库
docker-compose exec -T postgres psql -U blog_user blog < backup.sql
```

---

## ✅ 验收标准

### 阶段 1 验收
- [ ] 用户可以登录后台
- [ ] JWT 认证正常工作
- [ ] Swagger API 文档可访问

### 阶段 2 验收
- [ ] 可以创建、编辑、发布文章
- [ ] Markdown 编辑器正常工作
- [ ] 图片可以上传并显示
- [ ] 前台可以浏览文章列表和详情
- [ ] 搜索功能正常

### 阶段 3 验收
- [ ] RSS 订阅可用
- [ ] Sitemap 生成正常
- [ ] 深色模式可切换
- [ ] 移动端适配良好
- [ ] Giscus 评论显示正常

### 阶段 4 验收
- [ ] Docker Compose 一键启动成功
- [ ] HTTPS 证书配置完成
- [ ] 数据持久化正常
- [ ] 备份脚本可执行
- [ ] 应用稳定运行 24 小时无崩溃

---

## 🎉 总结

本实施计划提供了一个完整的、企业级的个人博客系统架构设计。通过前后端分离、Docker 容器化、完善的 SEO 优化和安全措施，确保系统的可维护性、可扩展性和稳定性。

**核心优势**：
✅ 技术栈现代化（Next.js 15 + NestJS 10 + PostgreSQL 16）
✅ 一键 Docker 部署
✅ 完整的认证和权限系统
✅ 优秀的 Markdown 编辑体验
✅ SEO 友好（SSG/ISR、RSS、Sitemap）
✅ 响应式设计 + 深色模式
✅ 性能优化和安全加固
✅ 可扩展架构（后期可添加 Redis、Elasticsearch 等）

**下一步行动**：
1. 审核并确认本实施计划
2. 开始阶段 1 的开发工作
3. 按阶段逐步推进，每个阶段完成后进行验收

---

**计划制定完成时间**：2026-06-05
**预计项目完成时间**：8 周后（约 2026-08-01）

---

*本计划将根据实际开发进度动态调整，欢迎随时提出改进建议！*
