#!/bin/sh
set -e
# Xcode Cloud post-clone: provide Node 20+ for the RN bundle phase and install
# JS deps so react-native scripts resolve. ios/ and Podfile are committed.
if ! command -v node >/dev/null 2>&1 || [ "$(node -v | sed 's/v//;s/\..*//')" -lt 20 ]; then
  brew install node
fi
node -v
# RN's build phase resolves node via PATH; ensure a stable location.
mkdir -p /usr/local/bin
ln -sf "$(command -v node)" /usr/local/bin/node
cd "$CI_WORKSPACE/ios-app/FeasibilityLab"
npm ci
pod install --project-directory=ios
