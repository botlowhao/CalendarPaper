#!/bin/sh
set -eu

cd "$(dirname "$0")"

if ! command -v python3 >/dev/null 2>&1; then
  echo "未找到 python3，无法启动本地服务。请先安装 Python 3。"
  exit 1
fi

if lsof -nP -iTCP:8765 -sTCP:LISTEN >/dev/null 2>&1; then
  echo "端口 8765 已被占用，请先关闭占用该端口的服务，再重新启动。"
  exit 1
fi

python3 -m http.server 8765 --bind 127.0.0.1 &
server_pid=$!
trap 'kill "$server_pid" 2>/dev/null || true' EXIT
trap 'exit 0' INT TERM

attempt=0
until curl --fail --silent --output /dev/null --max-time 1 http://127.0.0.1:8765/; do
  if ! kill -0 "$server_pid" 2>/dev/null || [ "$attempt" -ge 20 ]; then
    echo "本地服务启动失败，请检查终端中的错误信息。"
    exit 1
  fi
  attempt=$((attempt + 1))
  sleep 0.2
done

if ! kill -0 "$server_pid" 2>/dev/null; then
  echo "本地服务启动失败，请检查端口 8765 是否已被占用。"
  exit 1
fi
echo "CalendarPaper 已启动。请保持此终端窗口打开；按 Control+C 可停止服务。"
open http://127.0.0.1:8765/
wait "$server_pid"
