#!/bin/bash
SERVICE_NAME=$1

echo "[$SERVICE_NAME] Starting PHP server..."
php artisan serve --host=0.0.0.0 --port=80 &
SERVER_PID=$!

echo "[$SERVICE_NAME] Waiting for server to be ready..."
for i in {1..30}; do
  if curl -sf http://localhost:80/up > /dev/null 2>&1; then
    echo "[$SERVICE_NAME] Server is ready!"
    break
  fi
  sleep 2
done

echo "[$SERVICE_NAME] Registering with Consul..."
for i in {1..5}; do
  php artisan consul:register "$SERVICE_NAME" && break
  echo "[$SERVICE_NAME] Retry consul:register ($i/5)..."
  sleep 10
done

wait $SERVER_PID
