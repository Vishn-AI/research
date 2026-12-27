# Private Research Workbench

A local browser interface for the authenticated Vishn Genesis research workspace and learning runtime. It is deliberately **not publicly hosted**.

## Requirements

- Node.js 20+
- The deployed runtime URL, e.g. the Worker `workers.dev` URL from the Cloudflare dashboard
- The existing runtime admin token, supplied locally as an environment variable

## Start

PowerShell:

```powershell
$env:VISHN_RUNTIME_URL = "https://YOUR-WORKER.workers.dev"
$env:VISHN_LEARNING_ADMIN_TOKEN = "YOUR_EXISTING_TOKEN"
node workbench/server.mjs
```

Then open http://127.0.0.1:4173.

The token stays in the Node process. It is never placed in HTML, browser storage, browser JavaScript, URLs or logs. The server binds only to loopback (127.0.0.1), exposes an explicit route allowlist, limits request bodies to 100 KB and applies restrictive browser security headers. Do not expose this server to a LAN or public interface.

## Included

- Research snapshot, event-chain integrity and objective/hypothesis/source/experiment/result/finding records.
- Learning runtime status, recent sessions and capability assessments.
- Manual teacher-free assessment, scheduler tick, pause/resume and teacher-assisted acquisition.
- Session inspection and a bounded manual-lesson endpoint.
- Local proxy so the browser never receives the bearer token.

Teacher-assisted acquisition will remain unavailable until an eligible provider is configured in the runtime. The workbench does not create provider credentials or bypass provider terms.

## Test

```bash
node --test workbench/server.test.mjs
```

The UI reports runtime responses as received. A green connection indicator is not a claim of scientific validity; event-chain integrity is not proof that recorded claims are true.
