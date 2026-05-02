#!/bin/sh
set -eu

if [ ! -d /workspace/node_modules ]; then
  npm install
fi

exec "$@"
