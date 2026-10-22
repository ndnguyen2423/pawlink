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
- `docs/management/`: plans and reports
- `docs/requirements/`: requirements and use cases
- `docs/analysis-and-design/`: architecture and Mermaid diagrams
- `test/`: test plans, cases, and reports
- `assets/`: images referenced by project documents

## Planned branch workflow

- `main`: stable, reviewed project state
- `dev`: team integration branch
- `feature/<JIRA-KEY>-<short-name>`: work for one assigned Jira task
- Merge feature branches into `dev` through pull requests. Merge `dev` into `main` after integration is reviewed.

Application setup and run instructions will be added when the application skeleton is created.
