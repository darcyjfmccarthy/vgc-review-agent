#!/bin/sh
set -eu

mkdir -p "${VGC_COACH_DATA_DIR:-/app/data}" "${VGC_COACH_REPORTS_DIR:-/app/reports}"

if [ "$#" -eq 0 ]; then
  exec tail -f /dev/null
fi

exec "$@"
