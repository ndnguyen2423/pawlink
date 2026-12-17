# PawLink demo deployment
**Performed by** Phạm Thái Minh · **Reviewed by** Đàng Trung Hiện · **Edited by** Trịnh Tấn Phát

The local demo ran on a single Windows laptop on 17 December 2026. All three listeners bind to the loopback interface. The browser only calls the PawLink Web Application.

## Runtime and data boundaries
**Performed by** Phạm Thái Minh · **Reviewed by** Trịnh Tấn Phát · **Edited by** Nguyễn Đức Nguyên

The application reads the active account, applies ownership checks and stores only the permitted display name. Submitted requests retain their original contact data. The database is a standalone Windows instance with eleven migrations and fictional seed data.

The application shares one 20-second deadline across both inference calls. If inference fails or the output is invalid, users can continue at `/discover`. Credentials and account data stay outside the model messages.

Chrome connected to the Next.js application on port 3000. The application used PostgreSQL 18.6 on port 55473 for persistent data and llama.cpp b13368 on port 18082 for local inference with Qwen3 4B.
