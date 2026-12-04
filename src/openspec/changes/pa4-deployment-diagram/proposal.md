## Why

PA4 Part D (PAW-50, 5 points) asks the team to describe how the system is deployed by mapping the containers of Part C to the infrastructure that runs them, as a Mermaid diagram with a short description of each node: the hardware or cloud service, what runs on it, and the protocols between nodes. PawLink runs on a developer machine, so each container is shown on its own logical node, as the assignment allows. The assignment also warns that diagrams must match the real implementation; a deployment diagram that names a node, protocol, or port that does not exist costs grade points. The container list comes from Part C (PAW-49) and the running configuration from the integrated build (PAW-53), so this document must be written from evidence in the repository, not from assumption.

## What Changes

- Write the deployment document `docs/PA submission/PA4-2026/D-Deployment-Diagram.md` (English Markdown, with the author, reviewer, and editor line after each section heading) and its PDF.
- Draw a Mermaid deployment diagram that maps each Part C container to a node, with the software that runs there and the protocol and port on each link.
- Describe each node: hardware or service, running containers or components, and communication protocols.
- Record the environment details a reader needs to verify it: the commit, the start commands, the URL the demo opens, and the configuration files that justify each node and protocol, without secrets.
- Mark any node or protocol that is only planned as "proposed" until the integrated build proves it.

Non-goals: designing or building a cloud deployment, adding infrastructure, changing the application, or redrawing Part C diagrams.

## Capabilities

### New Capabilities

None. This is a documentation deliverable with no product behavior, so it declares `skip_specs: true`.

### Modified Capabilities

None.

## Impact

- **Deliverables**: `D-Deployment-Diagram.md` and its PDF under `docs/PA submission/PA4-2026/`, referenced from the PA4 submission and `Changes.md` where relevant.
- **Dependencies on other work**: the container names and the list from PAW-49 (Part C, Trung Hien) must be reused exactly; the final check uses the commit handed over by PAW-53.
- **Code and requirements**: none changed. HTTPS is required for a deployed system by the quality requirement NFR-05; the local demo uses HTTP, and the document says so instead of drawing a TLS link that does not exist.
- **Jira**: PAW-50 (assignee Phat-Trinh, reviewer Trung Hien).
