# SK Finance — Development MVP

A responsive, installable PWA prototype using the frozen SK Finance visual direction: lavender page canvas, floating white workspace, slim navigation, rounded cards, subtle shadows, and restrained purple/coral accents.

## Run locally

Service workers require localhost or HTTPS. From this folder run:

```bash
python -m http.server 8080
```

Open `http://localhost:8080` in a modern browser. On mobile, open the same local-network/hosted URL and use the browser's Install/Add to Home Screen option.

## Implemented in this MVP

- Ten navigation areas: Dashboard, New Loan, Installment Entry, Customers, Loan Management, Expenses, Daily Closing, Reports, Staff Management, Settings & Sync.
- IndexedDB local storage for customers, loans, payments, and expenses.
- Customer registration and search.
- Loan creation with repayment amount, upfront deduction, disbursed amount, fixed/flexible mode, frequency, and installment count.
- Payment recording with receipt identifier and basic oldest-balance-first collection model; excess is not silently applied to future installments.
- Loan and customer summaries.
- Expense entry, basic closing preview, CSV export, JSON backup/restore.
- Responsive layout and cached app shell for offline reopening after first load.

## Important limitations — not production-ready

This is a frontend/local-device MVP, not a live multi-user finance system. Records are stored only in the current browser profile. Staff authentication, server-side role enforcement, customer assignments, centralized PostgreSQL database, cross-device synchronization, conflict resolution, immutable payment reversals, formal installment allocation ledger, production receipts, secure backup, and audit logging must be implemented in the backend phase before real customer/financial data is entered.

## Recommended production architecture

- Frontend: React + TypeScript + PWA (migrate this prototype UI into components)
- API: NestJS / Node.js
- Database: PostgreSQL with NUMERIC(14,2) money fields
- Local offline data: IndexedDB with a durable operation queue
- Sync: idempotent UUID-based push/pull, server validation, conflict records, and explicit resolution
- Security: server-side RBAC and customer-assignment checks, HTTPS, strong password hashing, device/session controls, audit trail, encrypted backups

## Core financial rules to preserve

1. Repayment amount, upfront deduction, and disbursed amount remain distinct.
2. Disbursed amount = repayment amount − upfront deduction.
3. Payment allocations are separate records linking payments to installments.
4. Never delete a payment silently; use audited reversals/adjustments.
5. Partial payments remain partial; excess stays as unapplied advance credit until explicitly allocated.
6. Use decimal money types, never floating point, in production.
