#!/bin/bash
set -e

echo "🚀 开始启动博客系统..."

SCRIPT_DIR="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"
cd "$SCRIPT_DIR"

COMPOSE_CMD=""

# 检查 Docker
if ! command -v docker &> /dev/null; then
    echo "❌ Docker 未安装，请先安装 Docker"
    exit 1
fi

if docker compose version > /dev/null 2>&1; then
    COMPOSE_CMD="docker compose"
elif command -v docker-compose > /dev/null 2>&1; then
    COMPOSE_CMD="docker-compose"
else
    echo "❌ Docker Compose 未安装，请先安装 Docker Compose"
    exit 1
fi

# 检查 .env 文件
if [ ! -f .env ]; then
    echo "⚠️  未找到 .env 文件，从模板复制..."
    cp .env.example .env
    echo "✅ 已创建 .env 文件"
    echo "⚠️  生产环境请立即修改 .env 中的 DB_PASSWORD、JWT_SECRET、JWT_REFRESH_SECRET 和 ADMIN_PASSWORD"
fi

echo "📁 准备持久化目录..."
mkdir -p backend/uploads backend/logs backups nginx/logs nginx/certbot/www nginx/certbot/conf

# 构建并启动服务
echo "🔨 构建并启动服务..."
$COMPOSE_CMD up -d --build

# 等待服务启动
echo "⏳ 等待服务启动..."
sleep 10

# 检查服务状态
echo "📊 检查服务状态..."
$COMPOSE_CMD ps

echo ""
echo "✅ 博客系统启动成功！"
echo ""
echo "📍 访问地址："
echo "   前端：http://localhost"
echo "   后端 API：http://localhost/api"
echo "   API 文档：http://localhost/api/docs"
echo ""
echo "🔐 默认管理员账户："
echo "   用户名：admin"
echo "   密码：请查看 .env 文件中的 ADMIN_PASSWORD"
echo ""
echo "📝 常用命令："
echo "   一条命令部署：docker compose up -d --build"
echo "   查看日志：docker compose logs -f"
echo "   停止服务：docker compose down"
echo "   重启服务：docker compose restart"
echo "   手动备份：scripts/backup.sh"
echo "   数据库卷：postgres_data"
echo "   上传目录：./backend/uploads"
echo "   日志目录：./backend/logs"
echo ""
