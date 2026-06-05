FROM node:20-alpine AS builder

WORKDIR /app

# Prisma 需要 OpenSSL；bcrypt/sharp 等原生依赖在 Alpine 上可能需要本地编译工具。
RUN apk add --no-cache openssl python3 make g++

# 复制 package 文件
COPY package*.json ./
COPY prisma ./prisma/

# 安装依赖
RUN npm ci --no-audit --no-fund

# 生成 Prisma Client
RUN npx prisma generate

# 复制源代码
COPY . .

# 构建应用
RUN npm run build

# 生产镜像
FROM node:20-alpine

WORKDIR /app

RUN apk add --no-cache openssl

# 复制构建产物
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/package*.json ./

# 创建必要的目录
RUN mkdir -p uploads logs

# 暴露端口
EXPOSE 3001

# 启动命令：先部署迁移，再执行幂等种子数据，最后启动 API。
CMD ["sh", "-c", "npx prisma migrate deploy && npx prisma db seed && node dist/main"]
