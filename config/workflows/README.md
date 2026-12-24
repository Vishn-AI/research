# Staged GitHub Actions workflows

These workflow files are stored under `config/workflows/` instead of `.github/workflows/` because the GitHub integration OAuth token lacks the `workflow` scope (pushing `.github/workflows/**` returns HTTP 403 `insufficient scopes`).

To activate them, copy them into `.github/workflows/` from a local checkout using a GitHub credential with `workflow` scope and commit. `exp006.yml` is configured with `main` in its push-trigger branches; edit `on.push.branches` when installing if you want branch-only triggers.
