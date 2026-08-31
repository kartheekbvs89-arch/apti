#!/usr/bin/env bash
# =============================================================================
# deploy.sh — Push source to main + deploy built static files to gh-pages
#
# Usage:
#   1. Make sure you have a GitHub Personal Access Token (PAT) with `repo` scope.
#      Create one at: https://github.com/settings/tokens/new?scopes=repo
#   2. Set it as an environment variable (don't paste it into the script):
#        export GH_TOKEN=ghp_xxxxxxxxxxxxxxxxxxxx
#   3. Run this script:
#        ./deploy.sh
#
# What it does:
#   - Builds the static export (next build → out/)
#   - Pushes the source code to the `main` branch
#   - Pushes the built static files to the `gh-pages` branch (orphan commit)
# =============================================================================

set -euo pipefail

REPO_URL="https://github.com/kartheekbvs89-arch/apti.git"
REPO_AUTH_URL="https://kartheekbvs89-arch:${GH_TOKEN}@github.com/kartheekbvs89-arch/apti.git"

if [ -z "${GH_TOKEN:-}" ]; then
  echo "ERROR: GH_TOKEN is not set."
  echo "Create a PAT at https://github.com/settings/tokens/new?scopes=repo"
  echo "Then run: export GH_TOKEN=ghp_your_token_here"
  exit 1
fi

cd "$(dirname "$0")"
echo "==> Building static export..."
bun run build:pages

echo "==> Configuring git remote with token auth..."
git remote remove origin 2>/dev/null || true
git remote add origin "$REPO_AUTH_URL"

echo "==> Pushing source code to main branch..."
git add -A
git commit -m "Update source" 2>/dev/null || true
git push -u origin main

echo "==> Deploying static files to gh-pages branch..."
# Use gh-pages npm package (already installed as devDependency)
# This creates an orphan commit on gh-pages with just the out/ contents
bunx gh-pages -d out -b gh-pages -m "Deploy to GitHub Pages" -r "$REPO_AUTH_URL"

echo ""
echo "==> Done!"
echo ""
echo "Now enable GitHub Pages:"
echo "  1. Open https://github.com/kartheekbvs89-arch/apti/settings/pages"
echo "  2. Under 'Build and deployment' → Source: 'Deploy from a branch'"
echo "  3. Branch: 'gh-pages' / '(root)'"
echo "  4. Click Save"
echo ""
echo "Your site will be live at: https://kartheekbvs89-arch.github.io/apti/"
echo ""
echo "(It may take 1-2 minutes for the first deploy to propagate.)"
