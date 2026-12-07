#!/usr/bin/env bash
# 好机友热点站 · VPS 一键安装脚本（Docker Compose + opencode Go）
# 用法：
#   curl -fsSL https://raw.githubusercontent.com/choksta/haojay-hotspot/main/deploy/install.sh \
#     | bash -s -- --key oc_sk_xxx --domain your.domain.com
# 参数：
#   --key       必填，opencode API Key（oc_sk_...）
#   --domain    可选，站点域名（仅用于提示 HTTPS 配置）
#   --model     可选，默认 hy4-flash
#   --site-url  可选，站点完整地址（默认 http://服务器IP:3000）
#   --admin-password 可选，后台密码（默认随机生成并打印）
set -euo pipefail

OPENCODE_KEY="${OPENCODE_KEY:-}"
DOMAIN="${DOMAIN:-}"
MODEL="${MODEL:-hy4-flash}"
SITE_URL="${SITE_URL:-}"
ADMIN_PASSWORD="${ADMIN_PASSWORD:-}"
BRANCH="${BRANCH:-main}"
REPO_URL="${REPO_URL:-https://github.com/choksta/haojay-hotspot.git}"
INSTALL_DIR="${INSTALL_DIR:-/opt/haojay-hotspot}"

while [[ $# -gt 0 ]]; do
  case "$1" in
    --key) OPENCODE_KEY="$2"; shift 2;;
    --domain) DOMAIN="$2"; shift 2;;
    --model) MODEL="$2"; shift 2;;
    --admin-password) ADMIN_PASSWORD="$2"; shift 2;;
    --site-url) SITE_URL="$2"; shift 2;;
    --dir) INSTALL_DIR="$2"; shift 2;;
    -h|--help) sed -n '2,10p' "$0"; exit 0;;
    *) echo "未知参数: $1"; exit 1;;
  esac
done

if [[ -z "$OPENCODE_KEY" ]]; then
  echo "错误：缺少 --key（opencode API Key）"; exit 1
fi
if [[ $EUID -ne 0 ]]; then
  echo "请以 root 运行（或用 sudo）"; exit 1
fi

echo "==> [1/7] 安装系统依赖"
if command -v apt-get >/dev/null 2>&1; then
  export DEBIAN_FRONTEND=noninteractive
  apt-get update -qq
  apt-get install -y -qq curl git ca-certificates openssl >/dev/null
elif command -v yum >/dev/null 2>&1; then
  yum install -y -q curl git ca-certificates openssl
else
  echo "不支持的发行版（仅测试过 Debian/Ubuntu 与 CentOS/RHEL）"; exit 1
fi

if ! command -v docker >/dev/null 2>&1; then
  echo "==> [2/7] 安装 Docker"
  curl -fsSL https://get.docker.com | sh
  systemctl enable --now docker
else
  echo "==> [2/7] Docker 已安装，跳过"
fi
if ! docker compose version >/dev/null 2>&1; then
  echo "缺少 docker compose 插件，请升级 Docker 到 24+"; exit 1
fi

echo "==> [3/7] 获取项目"
if [[ -d "$INSTALL_DIR/.git" ]]; then
  cd "$INSTALL_DIR" && git fetch --all -q && git reset --hard "origin/$BRANCH" -q
else
  git clone -q "$REPO_URL" "$INSTALL_DIR"
  cd "$INSTALL_DIR" && git checkout -q "$BRANCH"
fi
cd "$INSTALL_DIR"

echo "==> [4/7] 生成 .env"
[[ -f .env ]] || cp .env.example .env
rand() { openssl rand -hex 24; }
set_env() {
  local key="$1" val="$2"
  if grep -qE "^${key}=" .env; then
    sed -i "s|^${key}=.*|${key}=${val}|" .env
  else
    echo "${key}=${val}" >> .env
  fi
}
[[ -n "$ADMIN_PASSWORD" ]] || ADMIN_PASSWORD="$(rand)"
set_env ADMIN_PASSWORD "$ADMIN_PASSWORD"
set_env SESSION_SECRET "$(rand)"
set_env IMG_PROXY_SIGN_SECRET "$(rand)"
set_env POSTGRES_PASSWORD "$(rand)"
set_env OPENCODE_API_KEY "$OPENCODE_KEY"
set_env OPENCODE_BASE_URL "https://opencode.ai/inference/go/openai/v1"
# 容器内经代理访问 opencode Go；代理注入 x-opencode-session 头
set_env LLM_BASE_URL "http://llm-proxy:8317/v1"
set_env LLM_API_KEY "$OPENCODE_KEY"
set_env LLM_MODEL "$MODEL"
# hy4-flash 是推理模型，必须给足推理额度，否则输出为空
set_env LLM_REASONING_TOKENS "4000"
set_env COLLECT_ENABLED "true"
set_env MODEL_CALLS_ENABLED "true"
if [[ -n "$SITE_URL" ]]; then set_env SITE_URL "$SITE_URL"; fi
# 海外信源在国内 VPS 常被墙；如需要请手动填 EGRESS_PROXY_URL

echo "==> [5/7] 启动 LLM 代理并验证"
docker compose -f docker-compose.yml -f docker-compose.llmproxy.yml up -d --build llm-proxy
for i in $(seq 1 15); do
  if docker compose -f docker-compose.yml -f docker-compose.llmproxy.yml exec -T llm-proxy node -e "fetch('http://127.0.0.1:8317/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))" >/dev/null 2>&1; then break; fi
  sleep 1
done
echo "    代理健康检查："$(docker compose -f docker-compose.yml -f docker-compose.llmproxy.yml exec -T llm-proxy node -e "fetch('http://127.0.0.1:8317/health').then(r=>console.log(r.status)).catch(e=>console.log('FAIL'))" 2>/dev/null | tr -d '\r')

echo "==> [6/7] 数据库迁移 + 信源导入"
docker compose -f docker-compose.yml -f docker-compose.llmproxy.yml up -d db
sleep 5
docker compose -f docker-compose.yml -f docker-compose.llmproxy.yml run --rm setup

echo "==> [7/7] 启动全部服务"
docker compose -f docker-compose.yml -f docker-compose.llmproxy.yml up -d --build

echo ""
echo "✅ 部署完成"
echo "   项目目录：$INSTALL_DIR"
echo "   管理员密码：$ADMIN_PASSWORD"
echo "   后台地址：${SITE_URL:-http://服务器IP:3000}/admin"
echo ""
echo "常用命令："
echo "   cd $INSTALL_DIR"
echo "   docker compose -f docker-compose.yml -f docker-compose.llmproxy.yml logs -f worker"
echo "   docker compose -f docker-compose.yml -f docker-compose.llmproxy.yml restart"
if [[ -n "$DOMAIN" ]]; then
  echo ""
  echo "域名 $DOMAIN 解析到本机后，按 docs/deploy.md「配域名和 HTTPS」启用 Caddy："
  echo "   docker compose -f docker-compose.yml -f docker-compose.llmproxy.yml --profile https up -d --build"
fi
