# Application source

The product implementation is planned for PA2. This folder documents the agreed starting point without claiming that a runnable application already exists.

The proposed Next.js layout is:

```text
src/
  app/                    # Next.js routes and presentation entry points
  modules/                # PawLink business capabilities
    pet/
    adoption/
    intake/
    appointment/
    matching/
  shared/                 # Cross-domain utilities only
```

Each business module may be organized into `domain`, `application`, and `infrastructure` layers. The team will confirm module boundaries before implementing features. Domain rules should remain independent of Next.js route handlers and database details.
