## Context

UC07 explains UC11. The existing build flags switch from the PA4 directory to shelter pages when PR 42 is present. PR 41 restricts image optimization to static assets.

## Goals / Non-Goals

Keep the same eligibility wording on the FAQ and the adoption journey. Preserve the existing cancellation guidance. Keep server rules and optional route ownership unchanged.

## Decisions

Test both values of the shelter flag independently. In a seeded browser run, follow links with Enter, check the shelter identity and target section, and return to the initiating topic. Check both the standalone build and a temporary export containing the pending PRs.

## Risks / Trade-offs

A test that chooses its expected destination from the rendered URL can miss a broken flag. Use the presence of the route in the checkout as the independent expectation. Do not copy unrelated feature code onto this branch.
