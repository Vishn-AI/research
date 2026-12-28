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
- Persistent founder conversation through the same remote runtime.
- Learning-memory integrity diagnostics, including read-only recovery state.
- Read-only core-research and VIDH operational monitoring.
- Learning runtime status, recent sessions and capability assessments.
- Manual teacher-free assessment, scheduler tick, pause/resume and teacher-assisted acquisition.
- Session inspection and a bounded manual-lesson endpoint.
- Local proxy so the browser never receives the bearer token.

The local workbench is a desktop client, not the scheduler. Cloudflare Worker cron jobs run the remote research and learning schedules even when this computer is shut down. The browser UI and local proxy can be closed without stopping those remote jobs.

The founder conversation is currently evidence-grounded and limited to persisted runtime records and registered research state. It is not unrestricted language-model reasoning. If the learning event journal fails integrity verification, the runtime exposes a read-only diagnostic state and disables learning writes; this workbench never rewrites or repairs event history automatically.

Teacher-assisted acquisition will remain unavailable until an eligible provider is configured in the runtime. The workbench does not create provider credentials or bypass provider terms.

## Test

```bash
node --test workbench/server.test.mjs
```

The UI reports runtime responses as received. A green connection indicator is not a claim of scientific validity; event-chain integrity is not proof that recorded claims are true.
