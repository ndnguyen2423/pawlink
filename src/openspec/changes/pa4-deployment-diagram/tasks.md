## 1. Preparation

- [ ] 1.1 Confirm Jira PAW-50 is assigned to Phat-Trinh and the reviewer is Trung Hien
- [ ] 1.2 Obtain the container list and names from Part C (PAW-49); record any difference from the working names in the design
- [ ] 1.3 Record the commit and environment (operating system, Node.js 24, pnpm 10.32.1, Docker) used for the document

## 2. Evidence

- [ ] 2.1 Verify the database node from `docker-compose.yml`: image, published port, volume, health check
- [ ] 2.2 Verify the application node from the `apps/web` scripts and `next.config.js`: start commands and port
- [ ] 2.3 Verify the application-to-database connection from `shared/db/pool.ts` and the `.env.example` key names (no values in the report)
- [ ] 2.4 Check that no other network call exists (search the source for outbound HTTP, queues, caches, object storage) and record the result
- [ ] 2.5 Decide with the PM whether the demo uses HTTP or TLS and cite the configuration

## 3. Document

- [ ] 3.1 Write `docs/PA submission/PA4-2026/D-Deployment-Diagram.md` with the author, reviewer, and editor line after each section heading
- [ ] 3.2 Draw the Mermaid deployment diagram from the verified facts; each node shows its software and each link its protocol and port
- [ ] 3.3 Describe each node: hardware or service, running containers or components, protocols
- [ ] 3.4 Add the start commands, the demo URL, and the traceability table (element to file or command)
- [ ] 3.5 State limitations: local only, HTTP, no cloud, NFR-05 applies to deployed traffic

## 4. Review and delivery

- [ ] 4.1 Trung Hien reviews; Part C and D names are reconciled
- [ ] 4.2 After the PAW-53 integration commit is handed over, re-verify every element and remove the "proposed" labels only for what was proven
- [ ] 4.3 Export the PDF from the Markdown and check the diagram renders
- [ ] 4.4 Hand both files to the PA4 packager; append the AI usage record to `docs/AI-LOG.md` with real data (`Unknown` where not available)
