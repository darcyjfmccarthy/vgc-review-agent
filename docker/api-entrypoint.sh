#!/bin/sh
set -eu

mkdir -p "${VGC_COACH_DATA_DIR:-/app/data}" "${VGC_COACH_REPORTS_DIR:-/app/reports}"

exec "$@"
