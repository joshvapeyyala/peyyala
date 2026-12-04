# Deploys

Same flow as October ([phase F](../deployment_october_2026/README.md)), for
every project:

```
push to main → GitHub Actions: lint + type-check
             → SSH as the project's user (deploy key: can only run deploy.sh)
             → deploy.sh on the server:
                 fetch → install → [dump db if migrations pending] → migrate
                 → build → switch → health check (switch back if unhealthy)
```

## What changes with many projects on one small server

| Rule | How |
|---|---|
| **One build at a time, across all projects** | `deploy.sh` waits for a shared lock (`flock /var/lock/shared-build.lock`) before installing and building. A second project's deploy waits instead of both running out of memory |
| Builds use little memory | `NODE_OPTIONS=--max-old-space-size=1024` during the build; swap covers the rest |
| Old releases cleaned | `KEEP_RELEASES=3` per project (as now): disk stays bounded |
| pnpm store shared | One pnpm store per user, pruned monthly (`pnpm store prune`) |
| Health check per project | `/api/health` on its own port; failing → back to the previous release |

## Build on the server or on GitHub

| | On the server (default) | On GitHub Actions |
|---|---|---|
| When | Pages read the database while building | The build needs no database |
| Memory on the server | Needs swap, a few minutes of load | None |
| How | `deploy.sh` as now | Build in Actions, upload the `.next` output with `rsync`, `deploy.sh` only switches |

Start every project on the server. Move one to GitHub builds if builds start
slowing the other sites.

## Rollback

`/srv/<id>/prod/deploy.sh rollback`: switches the code back. The database
stays as it is, which is why migrations follow the safe-change rule.

## Adding the deploy to a project

Listed in [03-projects.md](03-projects.md#adding-a-project), step 3–4.
