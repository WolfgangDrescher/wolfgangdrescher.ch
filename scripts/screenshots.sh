#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

node screenshot.js https://choral.mh-freiburg.de chorale
node screenshot.js https://lassus.mh-freiburg.de lassus
