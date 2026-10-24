# PawLink

PawLink is a web application for discovering adoptable pets and supporting shelters with adoption and animal-intake workflows.

## Project status

The team has prepared the PA1 proposal, shared requirements, repository structure, and development process. Product implementation is planned for PA2.

## Planned technology stack

- Frontend: React
- Web application and backend API: Next.js with TypeScript
- Database: PostgreSQL configured with Docker Compose
- Architecture: a modular monolith informed by Domain-Driven Design (DDD)

## Repository structure

```text
src/                         # application source code
docs/
  PA submission/
    PA1-2026/                # PA1 submission files A-E, figures, and evidence
    PA2-2026/                # future PA2 submission
  management/                # planning, meeting records, and reports
  requirements/              # shared business specification and use cases
  analysis-and-design/       # architecture, diagrams, and UI design
  test/                      # test plans, cases, and reports
```

Keep each PA's submission files together in its own folder under `docs/PA submission/`, such as `docs/PA submission/PA1-2026/`; add future assignments there, such as `PA2-2026/`. Keep shared project documents in the purpose-based folders shown above. When preparing a submission, save any PDF exports beside their Markdown sources and assets. Local reference PDFs at the repository root are not project deliverables and are excluded by `.gitignore`.

## Planned branch workflow

- `main`: stable, reviewed project state
- `dev`: team integration branch
- `feature/<JIRA-KEY>-<short-name>`: work for one assigned Jira task
- `chore/<JIRA-KEY>-<short-name>`: documentation or repository maintenance for one assigned Jira task
- Merge task branches into `dev` through pull requests. Merge `dev` into `main` after integration is reviewed.

Application setup and run instructions will be added when the application skeleton is created.
