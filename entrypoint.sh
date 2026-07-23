#!/bin/sh
set -eu

exec npm run start -- --host 0.0.0.0 --port "${PORT:-3000}"
