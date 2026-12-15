## Context

Facts checked in the repository at `dev` (`0f69359`) that this document may rely on, each to be re-verified at the integration commit:

- One full-stack Next.js 16 application in `apps/web` (Node.js 24, React 19), started with `pnpm dev` (development server) or `next start` after `pnpm build`, serving on port 3000 by default.
- PostgreSQL 18 runs as the `postgres` service in `docker-compose.yml` (image `postgres:18.6-alpine3.24`), published on `127.0.0.1:5432` with a named volume and a health check. The application connects with `pg` through `DATABASE_URL` (`apps/web/src/shared/db/pool.ts`).
- No other server, queue, cache, object store, or external service is called by the application. The AI matching group is not implemented. Jira and GitHub are development tools, not nodes the application talks to.
- There is no cloud deployment and no TLS configuration; the demo is local over HTTP.

The container names come from Part C (PAW-49). Until they are published, the names below are working names marked "proposed".

## Goals / Non-Goals

**Goals:** a deployment diagram and node descriptions that match the real configuration and can be traced to files and commands.

**Non-Goals:** target-state cloud architecture, scaling, or CI/CD diagrams.

## Decisions

### D1. Node set
Because the whole system runs on one machine, each container is shown on a separate logical node:
- **Client device**: a web browser (Chrome, Edge, Safari; the browsers listed in the quality requirement).
- **Application server**: a Node.js process running the Next.js application (the web application container, including pages, Server Actions, and route handlers).
- **Database server**: a Docker container running PostgreSQL 18 with a persistent volume.

### D2. Protocols
- Browser to application: HTTP on port 3000 for the local demo. If the demo is served through a TLS proxy, that configuration must be shown and cited; otherwise the link is labelled HTTP and the document states that HTTPS is a requirement for deployed traffic (NFR-05) that the local setup does not satisfy.
- Application to database: PostgreSQL wire protocol over TCP on port 5432 through `node-postgres`, without TLS on the local loopback.
No WebSocket, message broker, or third-party HTTP calls are drawn because none exist.

### D3. Proposed diagram (to be verified)
```mermaid
flowchart LR
  subgraph clientNode["Node: Client device"]
    Browser["Web browser<br/>Chrome / Edge / Safari"]
  end
  subgraph appNode["Node: Application server (local Node.js 24 process)"]
    Web["Container: Web application<br/>Next.js 16, React 19, TypeScript"]
  end
  subgraph dbNode["Node: Database server (Docker container, postgres:18.6-alpine)"]
    DB[("Container: PostgreSQL 18 database<br/>volume pawlink_postgres_data")]
  end
  Browser -- "HTTP :3000" --> Web
  Web -- "PostgreSQL protocol over TCP :5432 (node-postgres)" --> DB
```
Names and counts of containers follow Part C once it is published; a mismatch is fixed here, not in Part C.

### D4. Evidence for every element
Each node, port, and protocol cites its source: `docker-compose.yml`, `apps/web/package.json` scripts, `.env.example` keys (names only, no values), and the commit. The document lists the start commands in order: `pnpm install`, `pnpm db:up`, `pnpm db:migrate`, `pnpm db:seed`, `pnpm build`, `pnpm start`.

### D5. Document layout
English Markdown with Mermaid; after each section heading one line states who performed, reviewed, and edited it; sections: purpose and scope, environment and commit, deployment diagram, node descriptions (hardware or service, running containers or components, protocols), traceability table, limitations (local only, HTTP, no cloud). A PDF is generated from the Markdown.

### D6. Status labels
Anything not yet proven by the integrated build carries the label "proposed" until it is checked; the final version removes the labels only after verification at the PAW-53 commit.

### D7. Deployed topology (decided 2026-12-04, supersedes the HTTP-only part of D2 and the diagram of D3)
The team stated that PawLink is deployed on one Amazon EC2 instance behind Cloudflare. The document therefore shows two diagrams: the deployed system (browser, Cloudflare over HTTPS 443, a TLS reverse proxy on the EC2 instance, the Next.js process on :3000, Docker PostgreSQL on the same instance, loopback :5432) and the local setup that was verified directly (HTTP :3000, PostgreSQL :5432). Part C containers are the Web application and the PostgreSQL database (PAW-49 was migrated to the same author on 2026-12-04); Cloudflare and the reverse proxy are infrastructure, not containers. Because the repository holds no infrastructure code, the traceability table labels each row "Verified" or "Deployment plan", and instance type, region, proxy product, and the public address stay "Unknown" until taken from the real deployment.

## Risks / Trade-offs

- [The diagram drifts from the code] → Verify at the integration commit and record the commit; recheck after any change to `docker-compose.yml` or the start scripts.
- [Container names differ from Part C] → Reuse the Part C list verbatim; confirm with its author before submission.
- [Over-describing infrastructure that does not exist] → Draw only what the repository shows; state limitations plainly.

## Migration Plan

Documentation only. No rollout; the files are added under `docs/PA submission/PA4-2026/`.

## Open Questions

- Resolved: the deployed system is behind Cloudflare with HTTPS (D7). Remaining unknowns are listed in the document's limitations.
