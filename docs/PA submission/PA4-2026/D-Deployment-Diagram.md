# D - Deployment Diagram
**Performed by:** Trịnh Tấn Phát | **Reviewed by:** Đàng Trung Hiện | **Edited by:** Trịnh Tấn Phát

## Purpose and scope
**Performed by:** Trịnh Tấn Phát | **Reviewed by:** Đàng Trung Hiện | **Edited by:** Trịnh Tấn Phát

This document maps the containers of PawLink to the infrastructure that runs them. PawLink is deployed on one Amazon EC2 instance behind Cloudflare, and it also runs on a developer machine. Section "Deployment diagram" shows the deployed system; section "Local development setup" shows the local one, which was checked directly against the running software.

**Containers.** PawLink has two containers (the names used in Part C, section C.1): the **PawLink Web Application** (one full-stack Next.js application: pages, Server Actions, and route handlers) and the **PawLink Database** (PostgreSQL). Cloudflare and the reverse proxy are infrastructure in front of the PawLink Web Application, not containers of PawLink. The appointment and intake features added after the Part C baseline live inside these same two containers (new tables in the PawLink Database, new modules in the web application), so they add no node and no link here.

**Evidence levels.** Two kinds of statements appear below, and each row of the traceability table says which one applies.
- *Verified*: checked in this repository or against the running local system on the date and commit in "Environment and commit".
- *Deployment plan*: the team's stated production setup (EC2, Cloudflare, a TLS reverse proxy, Docker PostgreSQL on the same instance).

## Environment and commit
**Performed by:** Trịnh Tấn Phát | **Reviewed by:** Đàng Trung Hiện | **Edited by:** Trịnh Tấn Phát

| Item | Value |
| --- | --- |
| Verified at commit | `a2a079e8de1bc29780f2ac299c32575dea2dbb65` on branch `feature/PAW-52-visit-handover-appointments`, working tree clean when checked (2026-12-04, ICT)|
| Relation to Part C | Part C (PAW-49) documents the baseline `dev` at `e26364b`, before PAW-52, and says appointment components still need to be reconciled. This document is checked against the later PAW-52 code (migration `0005_appointments.sql`, modules `appointment` and `intake`). |
| Local operating system | macOS 27.3 (Darwin 27.3.0) |
| Node.js / pnpm / Docker | v24.10.0 / 10.32.1 / 29.8.0 |
| PostgreSQL (running locally) | 18.6 (image `postgres:18.6-alpine3.24`), `ssl = off`, port 5432 |
| Next.js, React, `pg` | 16.3.8, 19.2.8, 8.23.1 (`apps/web/package.json`) |
| EC2 instance type, region, reverse proxy product, security-group rules | Unknown (not in the repository; to be filled in from the real deployment) |
| EC2 operating system | Amazon Linux 2023|

## Deployment diagram
**Performed by:** Trịnh Tấn Phát | **Reviewed by:** Đàng Trung Hiện | **Edited by:** Trịnh Tấn Phát

```mermaid
flowchart LR
  subgraph clientNode["Node: Client device"]
    Browser["Web browser<br/>Chrome / Edge / Safari"]
  end
  subgraph cfNode["Node: Cloudflare (edge network, proxied DNS)"]
    CF["Cloudflare proxy<br/>TLS termination, DDoS and WAF protection"]
  end
  subgraph ec2Node["Node: Amazon EC2 instance"]
    Proxy["Reverse proxy<br/>TLS on :443"]
    Web["Container: PawLink Web Application<br/>Next.js 16, React 19, TypeScript<br/>Node.js 24 process on :3000"]
    DB[("Container: PawLink Database<br/>PostgreSQL 18 in Docker<br/>named volume")]
  end
  Browser -- "HTTPS :443" --> CF
  CF -- "HTTPS :443" --> Proxy
  Proxy -- "HTTP :3000 (localhost)" --> Web
  Web -- "PostgreSQL protocol, TCP :5432, node-postgres (localhost)" --> DB
```

Browser traffic is encrypted from the user to Cloudflare and from Cloudflare to the EC2 instance, which is what NFR-05 asks of deployed traffic. The last two links never leave the instance: the database is published on the loopback interface only.

## Node descriptions
**Performed by:** Trịnh Tấn Phát | **Reviewed by:** Đàng Trung Hiện | **Edited by:** Trịnh Tấn Phát

### Node: Client device
- **Hardware or service:** the user's own computer or phone; nothing of PawLink is installed.
- **Containers or components:** a web browser (Chrome, Edge, or Safari). It renders the server-rendered pages, runs the landing-page code (GSAP and Three.js, bundled in the application), and submits forms to Server Actions. It sends the HttpOnly session cookie `pl_session` with each request.
- **Protocols:** HTTPS on TCP 443 to Cloudflare.

### Node: Cloudflare
- **Hardware or service:** Cloudflare's edge network as a proxy in front of the site (managed service, no PawLink software).
- **Containers or components:** none of PawLink's containers. It terminates the browser's TLS connection, filters malicious traffic, and forwards requests to the origin.
- **Protocols:** accepts HTTPS from browsers; connects to the origin (the EC2 instance) over HTTPS on TCP 443.

### Node: Amazon EC2 instance
- **Hardware or service:** one Amazon EC2 virtual machine. Instance type and region: Unknown. Operating system: Amazon Linux 2023 (AL2023).
- **Containers or components:**
  - the **reverse proxy**, which terminates TLS on port 443 and forwards plain HTTP to the application on localhost (the product is not specified by the team: Unknown). It must pass the original scheme as `X-Forwarded-Proto: https`; the application sets the session cookie's `Secure` flag from that header (`apps/web/src/app/_auth/session.ts`), so without it the cookie would not be marked `Secure`.
  - the **PawLink Web Application** container: one Node.js 24 process running `next start` on port 3000.
  - the **PawLink Database** container: the Docker service `postgres` from `docker-compose.yml` (PostgreSQL 18.6, named volume, health check `pg_isready`), published on `127.0.0.1:5432` only.
- **Protocols:** accepts HTTPS on TCP 443; proxy to application over HTTP on TCP 3000 (localhost); application to database over the PostgreSQL wire protocol on TCP 5432 (localhost, without TLS because the traffic does not leave the instance).

## Local development setup
**Performed by:** Trịnh Tấn Phát | **Reviewed by:** Đàng Trung Hiện | **Edited by:** Trịnh Tấn Phát

On a developer machine there is no Cloudflare and no reverse proxy. Each container is shown on its own logical node, as the assignment allows. This is the setup that was verified directly.

```mermaid
flowchart LR
  subgraph clientLocal["Node: Client device"]
    BrowserL["Web browser"]
  end
  subgraph appLocal["Node: Application server (local Node.js 24 process)"]
    WebL["Container: PawLink Web Application<br/>Next.js 16 on :3000"]
  end
  subgraph dbLocal["Node: Database server (Docker container postgres:18.6-alpine3.24)"]
    DBL[("Container: PawLink Database<br/>PostgreSQL 18<br/>volume pawlink_pawlink_postgres_data")]
  end
  BrowserL -- "HTTP :3000 (no TLS)" --> WebL
  WebL -- "PostgreSQL protocol, TCP :5432, node-postgres (no TLS)" --> DBL
```

The local setup uses plain HTTP on `http://localhost:3000` and does not satisfy NFR-05; that is acceptable for development only.

### How to start it
In order, from the repository root, after copying `.env.example` to `.env`:

1. `pnpm install`
2. `pnpm db:up` (starts the PostgreSQL container)
3. `pnpm db:migrate` (applies the SQL migrations)
4. `pnpm db:seed` (fictional local data)
5. `pnpm build`
6. `pnpm --filter web start` (runs `next start`; `pnpm dev` runs the development server on the same port)

Demo URL locally: `http://localhost:3000` (Discover at `/discover`). The deployed address is Unknown here.

## Traceability
**Performed by:** Trịnh Tấn Phát | **Reviewed by:** Đàng Trung Hiện | **Edited by:** Trịnh Tấn Phát

| Element | Evidence level | Source or check |
| --- | --- | --- |
| Database as a Docker container, image `postgres:18.6-alpine3.24` | Verified | `docker-compose.yml` service `postgres`; `docker compose ps` showed the image and status "healthy" |
| Database port 5432, loopback only | Verified | `docker-compose.yml` `ports: 127.0.0.1:${POSTGRES_PORT:-5432}:5432`; `docker compose ps`; listening-socket check showed `127.0.0.1:5432` |
| Persistent volume | Verified | `docker-compose.yml` `volumes`; `docker volume ls` showed `pawlink_pawlink_postgres_data` (compose project `pawlink` plus the volume `pawlink_postgres_data`) |
| PostgreSQL 18, no TLS on the database link | Verified | `select version(), current_setting('ssl')` returned `PostgreSQL 18.6` and `off` |
| PawLink Web Application as one Node.js process on port 3000 | Verified | `apps/web/package.json` scripts `dev` and `start`; `next start` printed `Local: http://localhost:3000`; listening-socket check showed `node *:3000` |
| Application serves plain HTTP (TLS is not done by Next.js) | Verified | `curl -I http://localhost:3000/discover` returned `200 OK`; an HTTPS request to port 3000 got no response; no TLS option in `apps/web/next.config.js` |
| Application to database with `node-postgres` | Verified | `apps/web/src/shared/db/pool.ts` (`pg.Pool` from `DATABASE_URL`, up to 10 connections); `.env.example` key `DATABASE_URL` points at `localhost:5432` (value not reproduced) |
| Configuration keys, names only | Verified | `.env.example`: `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, `POSTGRES_PORT`, `DATABASE_URL`, `SEED_PASSWORD` |
| No other outbound call from the application | Verified | Search of `apps/web/src` (excluding tests) for `fetch(`, HTTP clients, WebSocket, brokers, caches, object storage, mail, AI providers found nothing and no absolute `http(s)://` URL |
| Session cookie `Secure` from `X-Forwarded-Proto` | Verified | `apps/web/src/app/_auth/session.ts` (`pl_session`, HttpOnly, `Secure` only when the header is `https`) |
| Amazon EC2 as the host of all three components | Deployment plan | Team statement; no infrastructure code in the repository |
| Cloudflare proxy in front, HTTPS to the browser | Deployment plan | Team statement; no Cloudflare configuration in the repository |
| TLS reverse proxy on :443 forwarding to :3000 | Deployment plan | Team statement; no proxy configuration in the repository |
| Docker PostgreSQL on the same instance | Deployment plan | Team statement; the same `docker-compose.yml` as the verified local setup |

## Limitations
**Performed by:** Trịnh Tấn Phát | **Reviewed by:** Đàng Trung Hiện | **Edited by:** Trịnh Tấn Phát

- **The deployed parts were not checked against a live environment.** EC2, Cloudflare, and the reverse proxy come from the team's deployment plan; the repository holds no configuration for them. Instance type, region, proxy product, security-group rules, and the public address are Unknown and must be filled in from the real deployment before submission.
- **Cloudflare to origin encryption** is drawn as HTTPS on 443 as the team stated; whether the certificate is validated (Cloudflare "Full (strict)" mode) is Unknown.
- **The database is a Docker container on the application's instance.** It has no replica, no managed backup, and no TLS (traffic stays on the loopback interface). It is a simple design for a course project, not a high-availability one.
- **Not drawn because they do not exist:** AI matching service, email or notification service, object storage, cache, queue, CDN for assets other than Cloudflare's proxy, WebSocket. The matching context is not implemented. Jira and GitHub are development tools, not nodes the application talks to.
- **Local setup uses HTTP** and is for development only.
