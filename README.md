# PawLink

PawLink is a web application for discovering adoptable pets and supporting shelters with adoption and animal-intake workflows.

## Project status

The team is preparing the project proposal, requirements, repository, and development process for PA1. Product implementation has not started.

## Planned technology stack

- Frontend: React
- Web application and backend API: Next.js with TypeScript
- Database: PostgreSQL configured with Docker Compose
- Architecture: a modular monolith informed by Domain-Driven Design (DDD)

## Planned repository structure

- `src/`: application source code
- `docs/project/`: shared PawLink context, including `Luồng Đồ Án.md`
- `docs/PA1-2026/`: PA1 submission sources and supporting assets
- `docs/management/`: plans and reports
- `docs/requirements/`: requirements and use cases
- `docs/analysis-and-design/diagrams/`: editable Mermaid source diagrams
- `test/`: test plans, cases, and reports

Assignment-specific files stay in their own `docs/PA*-YEAR/` folders. Keep each final PDF beside its Markdown source and supporting assets in that folder. Generate the Moodle ZIP from the completed PA folder when all required files are ready. The course handout `PA1-2026.pdf` is a local reference and is intentionally ignored by Git.

## Planned branch workflow

- `main`: stable, reviewed project state
- `dev`: team integration branch
- `feature/<JIRA-KEY>-<short-name>`: work for one assigned Jira task
- `chore/<JIRA-KEY>-<short-name>`: documentation or repository maintenance for one assigned Jira task
- Merge task branches into `dev` through pull requests. Merge `dev` into `main` after integration is reviewed.

Application setup and run instructions will be added when the application skeleton is created.
