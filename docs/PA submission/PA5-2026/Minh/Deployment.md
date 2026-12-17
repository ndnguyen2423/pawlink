# PawLink demo deployment
**Performed by** Phạm Thái Minh with Codex assistance · **Reviewed by** Pending · **Edited by** Pending student verification

This diagram describes the local demo checked on 17 December 2026. All three listeners bind to the loopback interface. The browser only calls the PawLink Web Application.

```mermaid
flowchart TB
    accTitle: Local PawLink deployment
    accDescr: A single Windows laptop runs Chrome, Next.js, the PostgreSQL data store and a separate llama.cpp process over loopback.
    subgraph HOST["Windows demo laptop · 127.0.0.1 only"]
      direction TB
      B["<b>Chrome</b><br/>User interface"]
      W["<b>PawLink Web Application</b><br/>Next.js 16.3.8 · Node.js 24<br/>Session, matching and public access checks"]
      D[("<b>PawLink Database</b><br/>PostgreSQL 18.6<br/>Accounts, pets and requests")]
      L["<b>LLM Service</b><br/>llama.cpp · Qwen3 4B Q4_K_M<br/>Vulkan · RTX 4060 Laptop"]
      B -->|"HTTP · 3000<br/>HTML and Server Actions"| W
      W -->|"PostgreSQL · 55473<br/>Parameterized SQL"| D
      W -->|"HTTP · 18082<br/>Structured JSON"| L
    end
    classDef client fill:#EDF4F9,stroke:#42708B,color:#18384D
    classDef main fill:#193F52,stroke:#193F52,color:#FFFFFF
    classDef service fill:#FCEEDB,stroke:#AC6E28,color:#633E1F
    class B,D client
    class W main
    class L service
    style HOST fill:#FAFCFD,stroke:#BCCDD5
```

## Runtime and data boundaries
**Performed by** Phạm Thái Minh with Codex assistance · **Reviewed by** Pending · **Edited by** Pending student verification

The application reads the active account, applies ownership checks and stores only the permitted display name. Submitted requests retain their original contact data. The database is a standalone Windows instance with seven migrations and fictional seed data.

The application shares one 20-second deadline across both inference calls. If inference fails or the output is invalid, users can continue at `/discover`. Credentials and account data stay outside the model messages.

**Deployment scope** · This run used the local PostgreSQL binary and llama.cpp b13368. The PA4 Cloudflare and EC2 plan is unverified for PA5. A shared demo host would need its own runtime and private database connection. No public deployment is claimed.
