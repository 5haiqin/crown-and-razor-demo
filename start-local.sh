#!/usr/bin/env bash
# Crown & Razor: start the local preview server (macOS / Linux).
# First run installs the dependencies, then the site opens on your network
# so you can also test it on a phone connected to the same Wi-Fi.
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")"

if ! command -v node >/dev/null 2>&1 || ! command -v npm >/dev/null 2>&1; then
  echo "Node.js was not found. Install the LTS version from https://nodejs.org and run this script again."
  exit 1
fi

if ! node -e "const [a,b]=process.versions.node.split('.').map(Number);process.exit(a>22||(a===22&&b>=12)||(a===20&&b>=19)?0:1)"; then
  echo "This project needs Node.js 20.19+ or 22.12+ (you have $(node -v))."
  echo "Install the LTS version from https://nodejs.org and run this script again."
  exit 1
fi

if [ ! -d node_modules ]; then
  echo "First run: installing dependencies, this takes a minute..."
  npm install
fi

echo "Starting Crown & Razor. Open the Local URL below on this computer,"
echo "or the Network URL on a phone connected to the same Wi-Fi. Press Ctrl+C to stop."
exec npm run dev -- --host
