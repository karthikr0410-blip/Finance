# API contract outline

Base path: `/api/v1` — all endpoints require authenticated sessions except login/refresh. Authorization is enforced on the server for every customer/loan/payment read and write.

- `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`
- `GET/POST /customers`, `GET/PATCH /customers/:id`, `POST /customers/:id/assignments`
- `GET/POST /loans`, `GET /loans/:id`, `PATCH /loans/:id/terms` (manager/owner only)
- `GET /loans/:id/installments`, `POST /loans/:id/reschedule` (audited)
- `POST /payments` (idempotency key required), `POST /payments/:id/reverse` (reason required)
- `GET/POST /expenses`, `POST /daily-closings`, `GET /reports/:type`
- `POST /sync/push`, `GET /sync/pull?cursor=...`, `GET /sync/conflicts`, `POST /sync/conflicts/:id/resolve`

Payment creation must run in a DB transaction: validate staff/customer assignment, insert payment using idempotency key, allocate to oldest unpaid installments, create advance allocation for excess, update derived installment statuses, append audit log, commit. Never accept client-calculated balances as authoritative.
