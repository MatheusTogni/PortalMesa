#!/bin/bash

set -euo pipefail

export NVM_DIR="$HOME/.nvm"
source "$NVM_DIR/nvm.sh"
nvm use 22

echo "🚀 INICIANDO DEPLOY..."

cd ~/OficinasMesa

echo "📥 Atualizando repositório..."
git reset --hard HEAD
git clean -fd
git pull origin main

# FRONTEND
echo "📦 Buildando frontend..."
cd front
npm ci
npm run build

echo "📁 Publicando frontend..."
rm -rf /var/www/front/*
cp -a dist/. /var/www/front/

# BACKEND
echo "🔧 Buildando backend..."
cd ../back
npm ci
npm run build

echo "♻️ Atualizando backend..."
pm2 reload backend --update-env || pm2 start dist/main.js --name backend -i max

echo "💾 Salvando PM2..."
pm2 save

echo "🔄 Recarregando Nginx..."
sudo systemctl reload nginx

echo "✅ DEPLOY FINALIZADO!"