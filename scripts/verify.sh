#!/usr/bin/env bash
# Local verification, required before every push (.githooks/pre-push checks it).
# Type check, lint, formatting and, if installed, a secret scan (gitleaks). On success with a clean tree,
# records the verified commit in .git/verified. The GitHub workflow runs the same checks, but only by hand.
# Enable the hook once per clone: git config core.hooksPath .githooks
set -uo pipefail
cd "$(dirname "$0")/.."
head_start=$(git rev-parse HEAD)
dirty=$(git status --porcelain)
fail=0
step() {
  echo "==> $1"; shift
  if "$@"; then echo "    ok"; else echo "    FAILED"; fail=1; fi
}
step "Type check" npm run -s typecheck
step "Lint" npm run -s lint
step "Formatting" npm run -s format:check
if command -v gitleaks >/dev/null; then
  step "Secrets (gitleaks)" gitleaks git --no-banner --log-level warn .
else
  echo "==> Secrets: gitleaks not installed, skipped"
fi
[ "$fail" -ne 0 ] && { echo "Verification FAILED"; exit 1; }
if [ -n "$dirty" ] || [ "$(git rev-parse HEAD)" != "$head_start" ]; then
  echo "All checks passed, but there are uncommitted changes: commit, then run again to allow the push."
  exit 1
fi
git rev-parse HEAD > "$(git rev-parse --git-dir)/verified"
echo "Verified $(git rev-parse --short HEAD): push allowed."
