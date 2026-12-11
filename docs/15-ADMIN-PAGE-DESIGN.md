# CoolCycle Admin Page: Mission Control Design

## 1. Purpose and Product Fit

Mission Control is the private operations workspace for CoolCycle. It should help a small operations team answer four questions quickly:

1. What needs attention right now?
2. What is changing across orders, services, marketplace, customers, and payments?
3. Which actions are safe for my role to take?
4. What happened, who changed it, and how can it be reversed?

The current `/mission-control` route is a protected visual shell with placeholder metrics. This design turns it into a data-backed admin workspace while preserving the existing CoolCycle visual language. It does not treat the current passcode-only login as production-ready authorization; role-based access, MFA, audit logging, session revocation, and persistent data are prerequisites for production release.

## 2. Scope and Release Strategy

### Release 1: operational control

- Dashboard with real-time or periodically refreshed operational metrics.
- Work queues for orders, service bookings, flagged listings, refunds, and customer escalations.
- Search, filters, saved views, pagination, and bulk selection.
- Detail drawers/pages for orders, bookings, listings, customers, and payments.
- Safe status transitions with confirmation, reason capture, optimistic feedback only after server success, and undo where the transition is reversible.
- Notifications and an audit log for every privileged mutation.
- Responsive desktop, tablet, and mobile layouts with keyboard support.

### Release 2: management tools

- Product and inventory management.
- Technician assignment and service-zone management.
- Marketplace moderation rules and dispute handling.
- Customer support timeline and internal notes.
- Reports with export jobs and date-range comparison.
- Admin user, role, session, and MFA management.

### Release 3: intelligence and automation

- Anomaly detection for unusual payment, fulfillment, or moderation patterns.
- Explainable operational recommendations.
- Draft-only bulk actions that require human review.
- Scheduled reports and configurable alerts.

AI must never silently change an order, payment, booking, customer account, listing, role, or policy.

## 3. Information Architecture

Use a persistent admin shell after authentication:

```text
Mission Control
├── Overview
├── Orders
├── Service bookings
├── Marketplace moderation
├── Products and inventory
├── Customers
├── Payments and refunds
├── Notifications
├── Reports
├── Audit log
└── Settings
    ├── Team and roles
    ├── Service zones
    ├── Policies and thresholds
    └── Integrations and system health
```

The current `/mission-control` page becomes `/mission-control` with Overview as the default. Child routes should use nested layouts so authorization, breadcrumbs, status banners, and the command/search surface are shared. Avoid making every feature a modal; use a detail route for work that needs deep linking, refresh, or review by another operator.

## 4. Overview Screen

### Header

- Product mark and `Mission Control` label.
- Current admin name, role, and last-authenticated time.
- Global search command field with keyboard shortcut and accessible button label.
- System health indicator with text, not color alone.
- Notifications button with unread count.
- Sign out action.

### Metric strip

Each metric must contain a value, comparison period, timestamp, and source status. Do not display fabricated values.

| Metric | Definition | Drill-down |
| --- | --- | --- |
| Active orders | Orders not in delivered, cancelled, or refunded state | Orders filtered to active states |
| Service bookings | Bookings scheduled, assigned, en route, or in progress | Booking queue for selected date |
| Marketplace listings | Published listings currently visible to customers | Listings with current visibility |
| Customers online | Authenticated customers with recent activity in the configured window | Customer activity view |
| Gross sales | Successful captured payments for the selected period | Payments and orders |
| Refund exposure | Refunds pending or disputed | Refund queue |
| SLA risk | Work items approaching or beyond their response/fulfillment target | Prioritized queue |

Each card supports a click/tap target, keyboard activation, a text alternative for the trend, and a stale-data state. The default period is today compared with the previous equivalent period; the operator can change it to 7, 30, or 90 days.

### Work queue

The queue is the primary action surface. Sort by urgency, then age. Every row shows:

- Queue type and human-readable title.
- Stable record identifier.
- Customer or seller display name, with privacy-safe truncation where needed.
- Current status and severity.
- Created/updated timestamp in the operator's timezone plus an exact accessible datetime.
- SLA due time and whether it is breached.
- Assigned operator or technician.
- Allowed next action for the current role.

Initial queues:

- Unassigned service requests.
- Orders requiring payment or fulfillment review.
- Listings awaiting moderation.
- Refunds awaiting approval.
- Customer escalations without an owner.
- Failed notifications or provider webhooks.

### System pulse

Show provider health for Supabase, payments, maps, email/SMS, and AI. A health result includes status, last check time, latency, and a safe diagnostic message. Never expose secrets, provider tokens, raw webhook payloads, or internal stack traces.

## 5. Shared List and Detail Patterns

### List controls

- Search by ID, email, phone, customer name, SKU, or listing title according to the module.
- Filter by status, severity, owner, date range, service zone, payment state, and source.
- Sort by updated time, created time, amount, SLA due time, or relevance.
- Cursor pagination for server-backed lists; do not load an unbounded table into the browser.
- URL-backed filter state so views can be shared and refreshed.
- Saved views scoped to the admin user or team.
- Export as an asynchronous job with permission checks and an expiry time.

### Detail view

The detail page or drawer uses stable sections:

1. Identity and current state.
2. Primary facts and financial totals.
3. Timeline of customer-visible and internal events.
4. Related records.
5. Notes and attachments, if the role may access them.
6. Available actions with required reason and confirmation.
7. Audit history.

Actions must be derived from server-returned permissions, not only hidden in the UI. A hidden button is not authorization.

## 6. Domain Fields and Actions

### Orders

Fields: order ID, customer ID, customer name, line items, SKU, quantity, price, discount, tax, shipping address, fulfillment method, payment ID, payment status, order status, delivery status, tracking reference, created time, updated time, and cancellation/refund reason.

Actions: assign fulfillment owner, mark packed/shipped/delivered where valid, cancel, initiate refund, resend receipt, add internal note, and open the customer timeline. Refund and cancellation actions require a reason, server-side idempotency key, and elevated permission where configured.

### Service bookings

Fields: booking ID, customer, issue category, description, address or service zone, requested slot, confirmed slot, technician, technician location status, booking/payment status, quoted amount, notes, attachments, SLA, and event timestamps.

Actions: assign or reassign technician, propose a new slot, confirm, start, complete, cancel, mark no-show, issue credit/refund, message the customer, and add an internal note. Technician reassignment must validate zone, schedule overlap, capability, and current technician status on the server.

### Marketplace listings

Fields: listing ID, seller, title, description, category, condition, price, inventory/availability, image references, moderation status, moderation reason, published time, updated time, and report count.

Actions: approve, request changes, unpublish, restore, flag, resolve report, and contact seller. Destructive or customer-visible actions require a reason and create an immutable audit event.

### Products and inventory

Fields: product ID, SKU, name, description, category, price, compare-at price, tax class, stock quantity, reserved quantity, low-stock threshold, active status, image references, supplier reference, and timestamps.

Actions: create/edit, archive, restore, adjust inventory with adjustment reason, update threshold, and preview customer visibility. Never hard-delete a product referenced by an order.

### Customers

Fields: customer ID, display name, verified email/phone indicators, account status, consent flags, order count, service count, rewards balance, last activity, risk/support flags, and created time. Display only the minimum personal data permitted by the role.

Actions: view timeline, add internal note, resend an allowed notification, restrict/unrestrict account with reason, and create a support escalation. Do not allow operators to view or export secrets, passwords, payment card data, or unnecessary personal data.

### Payments and refunds

Fields: payment ID, order/booking ID, customer ID, provider, amount, currency, authorization/capture state, refund state, provider reference, risk result, webhook state, failure code safe for operators, and timestamps.

Actions: retry a safe provider operation, request refund, approve refund, reconcile webhook, and open provider-safe diagnostics. Financial operations must be idempotent, server-authorized, and recorded with actor, reason, amount, and provider response reference.

### Audit log

Fields: event ID, timestamp, actor admin ID, role, action, entity type, entity ID, request ID, source IP/device metadata subject to policy, before snapshot or changed fields, after snapshot or changed fields, reason, result, and failure code.

Audit entries are append-only. Sensitive values must be redacted or hashed according to the data classification policy.

## 7. Roles and Authorization

Define permissions as capabilities, not page names:

| Role | Typical capabilities |
| --- | --- |
| Support | Read customers, orders, bookings; add notes; resend approved notifications |
| Operations | Support plus assign bookings, manage fulfillment states, moderate listings |
| Finance | Read financial records; approve refunds and reconciliation actions |
| Catalog | Manage products, inventory, and listing content |
| Analyst | Read approved reporting data and export only permitted aggregates |
| Admin | Manage team, roles, settings, and all operational capabilities |

Enforce authorization in server actions/API handlers and database row-level security. Check tenant/scope, record ownership where applicable, and action-specific permissions. Sensitive actions should require recent authentication or step-up MFA.

## 8. Data and API Contract

Prefer feature-owned server modules and typed schemas using the repository's existing TypeScript and Zod dependencies. Suggested endpoints:

```text
GET    /api/admin/overview
GET    /api/admin/queues
GET    /api/admin/orders
GET    /api/admin/orders/:id
POST   /api/admin/orders/:id/actions
GET    /api/admin/bookings
GET    /api/admin/bookings/:id
POST   /api/admin/bookings/:id/actions
GET    /api/admin/listings
POST   /api/admin/listings/:id/actions
GET    /api/admin/customers/:id/timeline
GET    /api/admin/payments
POST   /api/admin/payments/:id/refunds
GET    /api/admin/audit-log
GET    /api/admin/health
```

Every response should include a request ID. Mutating requests should accept an idempotency key and return the resulting resource state. Use a consistent error shape:

```ts
type AdminError = {
  error: {
    code: string;
    message: string;
    requestId: string;
    fieldErrors?: Record<string, string[]>;
    retryable?: boolean;
  };
};
```

Do not return raw database errors or provider responses to the browser. Validate query parameters, body payloads, IDs, date ranges, sort fields, and action transitions with allowlists.

## 9. Interaction, Gestures, and Accessibility

### Desktop

- Keyboard-first command/search opens with `/` or `Ctrl/Cmd+K`, with a visible button alternative.
- `j`/`k` navigation may be added only if it does not conflict with focused form controls; always provide normal arrow/tab navigation.
- Table rows are not the only target: provide a clear focusable link or button for the primary action.
- Bulk selection requires a confirmation summary showing count, entity type, and exact action.
- Dragging should not be required for assignment. If technician or queue drag-and-drop is added, provide a select-menu alternative and announce the result.

### Touch and mobile

- Use full-width list rows with a minimum 44 by 44 CSS pixel target.
- Replace dense tables with stacked records and a filter sheet.
- Swipe gestures may reveal non-destructive secondary actions only; never make swipe the sole route to delete, refund, cancel, or unpublish.
- Use bottom sheets for filters and action confirmation, with focus trapping and an explicit close button.
- Preserve back-button behavior and URL state.

### Accessibility

- Meet WCAG 2.2 AA for keyboard access, focus visibility, contrast, reflow, labels, errors, and status announcements.
- Never communicate status by color alone; pair it with text and an icon where useful.
- Use semantic headings, landmarks, table semantics where tables remain, and `aria-live="polite"` for refresh/result announcements.
- Respect `prefers-reduced-motion`; do not animate queue movement in a way that changes reading order.
- Keep focus after dialogs, route transitions, errors, and successful mutations.
- Ensure every icon-only button has an accessible name and tooltip, while visible text remains for critical actions.

## 10. Error, Empty, and Loading States

Every module must specify these states before implementation:

- Loading: skeletons preserve the final layout; do not show a false zero.
- Empty: explain the active filter and offer a clear reset or next action.
- Stale: show the last successful timestamp and a refresh action.
- Unauthorized: explain that the role cannot perform the action without revealing restricted data.
- Not found: preserve the route context and offer navigation back to the list.
- Validation: show field-level errors adjacent to fields and a summary for screen readers.
- Conflict: explain that another operator changed the record; reload current state and require a fresh decision.
- Rate limited: show retry timing if provided, never retry destructive actions automatically.
- Provider failure: identify the affected capability, request ID, retryability, and safe fallback.
- Network failure: keep unsent form input locally in memory only, mark it unsent, and require explicit retry.
- Session expiry: preserve safe, non-sensitive route context, redirect to login, and never silently resubmit a mutation.

Use error codes such as `AUTH_REQUIRED`, `FORBIDDEN`, `VALIDATION_FAILED`, `CONFLICT`, `NOT_FOUND`, `RATE_LIMITED`, `PROVIDER_UNAVAILABLE`, and `INTERNAL_ERROR`.

## 11. Security and Privacy Requirements

The current signed cookie is a useful prototype boundary but is insufficient for production. Before enabling real admin data:

- Replace shared passcode access with named admin identities, strong authentication, MFA, login throttling, and session revocation.
- Use short-lived sessions with rotation and server-side revocation state; keep `HttpOnly`, `Secure`, and strict same-site cookie settings.
- Add CSRF protection for cookie-authenticated mutations and verify origin where appropriate.
- Apply least privilege in the API and Supabase row-level security policies.
- Log authentication, authorization failures, reads of sensitive records, exports, and all mutations.
- Redact personal data, payment details, tokens, and secrets from logs and client responses.
- Rate-limit login, search, exports, AI requests, and provider retries.
- Validate and sanitize rich text, filenames, URLs, and uploaded media. Store files in private buckets with signed, short-lived URLs.
- Use request IDs and structured logs for incident correlation; do not expose stack traces.
- Add retention, deletion, and access-review procedures for admin and audit data.

## 12. AI-Assisted Operations

Use approved, current provider documentation and standards as implementation references: Next.js and React official security guidance, Supabase Auth/RLS documentation, OWASP ASVS and API Security Top 10, WCAG 2.2, and the selected payment provider's webhook/signature documentation. Pin model/provider versions and record the source version used during implementation.

Allowed AI support:

- Summarize a customer or order timeline from already-authorized data.
- Suggest queue prioritization with visible evidence and confidence.
- Draft internal notes or customer replies for human review.
- Detect duplicate or anomalous records for investigation.

Required controls:

- Server-side authorization is evaluated before data is sent to a model.
- Minimize and redact personal and payment data; do not send secrets.
- Treat model output as untrusted text and render it safely.
- Show source records, rationale, uncertainty, and generated time.
- Require explicit human confirmation for any action.
- Log model/provider, prompt policy version, actor, input record IDs, output, approval, and resulting action without storing unnecessary sensitive text.
- Provide a non-AI path for every essential workflow.

## 13. Implementation Plan

### Phase 0: contracts and foundations

- Define database entities, enums, transitions, ownership rules, and audit schema.
- Implement named admin identity, roles, MFA, session revocation, and authorization helpers.
- Define Zod schemas, error codes, request IDs, idempotency, and pagination contracts.
- Add seed data only for local development and mark it clearly as non-production.

### Phase 1: read-only Mission Control

- Replace hard-coded metrics with `/api/admin/overview`.
- Add queues, filters, loading/error/empty states, health checks, and audit read view.
- Add unit and integration tests for authorization and query scoping.

### Phase 2: controlled mutations

- Implement one domain at a time: bookings, orders, moderation, then refunds.
- Add transition validation, confirmations, reasons, idempotency, audit events, and conflict handling.
- Add end-to-end tests for success, forbidden, expired session, duplicate request, and provider failure paths.

### Phase 3: management and reporting

- Add products/inventory, customers, exports, saved views, reports, and team settings.
- Add asynchronous export jobs with progress, expiry, and audit records.

### Phase 4: AI and operations intelligence

- Add read-only summaries and recommendations behind feature flags.
- Run privacy, prompt-injection, hallucination, abuse, latency, and cost evaluations before wider access.

## 14. Verification and Acceptance Criteria

Run the repository checks before release:

```text
npm run typecheck
npm test
npm run lint
npm run build
```

Add these admin-specific checks:

- Unauthenticated and expired sessions cannot render or fetch admin data.
- Every API handler rejects missing, malformed, or unauthorized inputs.
- Role permissions are tested server-side, including direct URL/API access.
- State transitions reject invalid predecessor states and concurrent stale updates.
- Repeating a mutation with the same idempotency key produces one effect.
- Every successful or failed privileged mutation creates the expected audit event.
- Personal, payment, provider-secret, and model-secret data is absent from client responses and logs.
- Keyboard-only and screen-reader flows cover login, navigation, search, filters, detail actions, dialogs, errors, and sign out.
- Mobile layouts work at narrow widths without horizontal scrolling or gesture-only actions.
- Reduced-motion mode disables nonessential animation.
- Provider outages show actionable degraded states and do not corrupt local record state.
- Performance budgets are agreed for initial dashboard render, list navigation, and detail loading; large lists remain paginated.

The page is production-ready only when the implementation status document no longer lists shared passcode access, missing authorization, missing audit logs, and missing persistence as outstanding gaps.