#!/bin/sh
set -eu

SOURCE_FILE="config/nourishgo.env.example"
TARGET_FILE=".env.local"

if [ -f "$TARGET_FILE" ]; then
  echo "$TARGET_FILE already exists; refusing to overwrite it."
  exit 1
fi

SECRET=$(node -e "process.stdout.write(require('crypto').randomBytes(48).toString('base64url'))")
sed "s/AUTH_SECRET=GENERATE_WITH_SETUP_SCRIPT/AUTH_SECRET=$SECRET/" "$SOURCE_FILE" > "$TARGET_FILE"
chmod 600 "$TARGET_FILE"
echo "Created $TARGET_FILE with a random AUTH_SECRET."
echo "Now replace SUPER_ADMIN_PASSWORD and add provider credentials."
