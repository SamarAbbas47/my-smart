# Software Requirements Specification (SRS)
## SmartElectro Assistant for Shahmeer Electronics
Structured following ISO/IEC/IEEE 29148:2018

| Field | Value |
|---|---|
| Document ID | SRS-SEA-001 |
| Version | 0.2 (Implementation-aligned draft) |
| Date | 2026-12-17 |
| Authoring/development | Solo developer |
| Supervisor | Mr. Adeel Shahzad |
| Related | BRD-SEA-001, PRD-SEA-001 |

> **Note (Roman Urdu):** Har requirement ka unique ID hai (FR-xxx, NFR-xxx) taake test aur traceability asaan ho. "shall" ka matlab mandatory hai.

---

## 1. Introduction
### 1.1 Purpose
This SRS specifies the functional and non-functional requirements of SmartElectro Assistant so that developers, testers, the supervisor and the store owner share one verifiable definition of the system.

### 1.2 Scope
SmartElectro Assistant is a web application and WhatsApp bot with a shared multilingual conversation service, order and payment processing, installment management, inventory records and owner analytics for one branch of Shahmeer Electronics. Exclusions: additional branches, native apps, model training, automated credit approval, tax filing, multi-courier integration, voice output, telephone calling, more than one gateway.

### 1.3 Definitions, acronyms, abbreviations
| Term | Meaning |
|---|---|
| COD | Cash on delivery |
| SKU | Unique stock-keeping unit of a product variant |
| Variant | A sellable version of a product (model/size/colour) |
| Reservation | Temporary hold of stock for an unconfirmed-payment order |
| Available quantity | On-hand minus active reservations |
| COGS | Cost of goods sold (moving weighted average) |
| LLM | Language model (Gemini via provider adapter) |
| Tool call | A permitted application function proposed by the LLM |
| Roman Urdu / Roman Punjabi | Urdu/Punjabi written in Latin letters |
| Shahmukhi | Arabic-based script for Punjabi |
| RTL | Right-to-left text layout |
| Handoff / takeover | Staff taking over a conversation from the bot |
| PKR | Pakistani rupee |

### 1.4 References
1. SmartElectro Assistant FYP Proposal. 2. ISO/IEC/IEEE 29148:2018. 3. Meta WhatsApp Cloud API documentation. 4. JazzCash merchant/sandbox documentation. 5. Gemini API documentation. 6. BRD and PRD above.

### 1.5 Overview
Section 2 describes context; Section 3 lists requirements; Section 4 covers verification; Section 5 gives traceability; Appendices hold models and open issues.

### 1.6 Implementation status at 2026-12-17
Implemented areas include Prisma/Supabase access, Auth.js credentials, catalog, product CRUD, inventory movements, order/store operations, audit events, Brevo email, and Gemini chat. External WhatsApp/JazzCash integrations, worker jobs, project test files, CSV reconciliation, complete analytics and RTL storefront work remain to be verified or added.

---

## 2. Overall Description
### 2.1 Product Perspective
New, self-contained system integrating external services.

```mermaid
flowchart LR
  C[Customer] --> W[Web App Next.js]
  C --> WA[WhatsApp]
  O[Owner / Staff] --> D[Dashboard]
  O --> WA
  WA -->|Cloud API webhook| API
  W --> API[Application Services Node.js]
  D --> API
  API --> AI[LLM via provider adapter]
  API --> DB[(PostgreSQL via Prisma)]
  API --> PAY[JazzCash hosted payment]
  API --> MAIL[Resend email / Mailpit in dev]
  Q[Worker: jobs, retries, reminders] --> DB
  Q --> WA
  PAY -->|callback| API
```
Three logical layers: interfaces, shared application services, PostgreSQL storage. The LLM proposes a function; application code validates, authorizes and executes.

### 2.2 Product Functions (summary)
Product and store information; customer accounts; cart/checkout; order lifecycle; COD and online payment; returns and refunds; installments; inventory ledger and CSV import; expenses; analytics; multilingual chat on two channels; conversation history and staff takeover; role-based access; audit.

### 2.3 User Classes and Characteristics
| Class | Characteristics |
|---|---|
| Customer | General public; mixed technical skill; Urdu/Punjabi/English; mobile-first |
| Sales/inventory staff | Trained store employees; update stock, fulfillment, handle chats, review installments |
| Owner | Full access including costs, expenses, profit, user/role management |
| System administrator (solo developer) | Deploys, configures, restores backups |

### 2.4 Use Case Model
```mermaid
flowchart LR
  Cust((Customer)) --- UC1[Ask product/store question]
  Cust --- UC2[Place order]
  Cust --- UC3[Pay online / COD]
  Cust --- UC4[Apply for installment]
  Cust --- UC5[Track order / request return]
  Staff((Staff)) --- UC6[Manage products and stock]
  Staff --- UC7[Fulfill orders]
  Staff --- UC8[Review installments]
  Staff --- UC9[Take over conversation]
  Owner((Owner)) --- UC10[View/ask business reports]
  Owner --- UC11[Manage expenses, plans, roles]
  Owner --- UC6
  Gateway((JazzCash)) --- UC3
```
Detailed use cases are in Appendix A.

### 2.5 Operating Environment
Modern desktop and mobile browsers (Chrome, Safari, Firefox, Edge; Android and iOS); WhatsApp on smartphone; server: Node.js runtime, managed PostgreSQL, HTTPS hosting; separate Node.js worker process; dev, test and live environments with separate credentials.

### 2.6 Design and Implementation Constraints
- Stack: Next.js, React, TypeScript, Tailwind, Node.js, PostgreSQL, Prisma, Zod; Recharts; Vitest, Playwright, Postman.
- Email: Resend (production), Mailpit (development).
- WhatsApp only through Meta Cloud API; gateway behind adapter interface.
- LLM has no DB credentials and cannot produce unrestricted SQL.
- Money in fixed-precision decimal, PKR; Asia/Karachi reporting boundaries.
- Secrets only in server configuration.
- Schedule: 24 weeks, one solo developer.

### 2.7 Assumptions and Dependencies
Mock data exists for development; real data after field mapping remains open. Meta onboarding and JazzCash sandbox credentials remain open. Gemini chat is implemented using the configured API key; Brevo is the implemented email provider. Auth uses Auth.js v5 credentials with Prisma profiles.

---

## 3. Specific Requirements
Priority: **M** Must, **S** Should, **C** Could. Each requirement is atomic and verifiable by Test (T), Demonstration (D), Inspection (I) or Analysis (A).

### 3.1 External Interface Requirements
#### 3.1.1 User interfaces
| ID | Requirement | Pri | Ver |
|---|---|---|---|
| EI-001 | The web UI shall be responsive from phone to desktop widths. | M | D |
| EI-002 | The web UI shall render Urdu and Punjabi (Shahmukhi) text right-to-left. | M | D |
| EI-003 | The checkout summary shall show model, quantity, price, discounts, delivery charge and total before confirmation. | M | D |
| EI-004 | The owner dashboard shall present reports as tables and charts with the reporting period and last-updated time. | M | D |

#### 3.1.2 Software interfaces
| ID | Requirement | Pri | Ver |
|---|---|---|---|
| EI-010 | The system shall receive and send WhatsApp messages through Meta Cloud API. | M | T |
| EI-011 | The system shall verify the authenticity of every incoming WhatsApp webhook before processing. | M | T |
| EI-012 | The system shall integrate JazzCash through an adapter interface using its sandbox in development. | M | T |
| EI-013 | The system shall call the LLM through a provider adapter that exposes only approved tools. | M | I |
| EI-014 | The system shall send email through Resend in production and Mailpit in development. | S | D |
| EI-015 | The system shall access PostgreSQL only through Prisma-managed schema and migrations. | M | I |
| EI-016 | (Optional) The system may call a speech-to-text service for voice messages. | C | D |

#### 3.1.3 Hardware and communications interfaces
| ID | Requirement | Pri | Ver |
|---|---|---|---|
| EI-020 | All external communication shall use HTTPS. | M | I |
| EI-021 | No custom hardware shall be required. | M | I |

### 3.2 Functional Requirements
#### 3.2.1 Accounts, roles, access
| ID | Requirement | Pri | Ver |
|---|---|---|---|
| FR-001 | The system shall allow customers to register, sign in and manage contact and delivery details. | M | T |
| FR-002 | The system shall define roles customer, sales staff and owner with separate permissions. | M | T |
| FR-003 | The system shall check role and record permission before returning or changing any protected record. | M | T |
| FR-004 | The system shall restrict purchase costs, expenses and profit to authorized roles. | M | T |
| FR-005 | The system shall prevent a customer from viewing another customer's records. | M | T |
| FR-006 | The system shall link a WhatsApp identity to an account only after verification from an authenticated session. | M | T |
| FR-007 | The system shall allow a linked WhatsApp identity to be revoked, after which it has no account access. | M | T |
| FR-008 | The system shall require a recent verified session for sensitive owner reports. | M | T |
| FR-009 | The system shall not grant extra privileges because a message claims the sender is the owner. | M | T |
| FR-010 | The system shall record audit events for important changes (price, cost, stock adjustment, role, installment decision, refund). | S | I |

#### 3.2.2 Catalog and store information
| ID | Requirement | Pri | Ver |
|---|---|---|---|
| FR-020 | The system shall store each sellable variant with unique SKU, brand, model, specifications, price, purchase cost and stock status. | M | I |
| FR-021 | The system shall let customers browse, search, filter by category and brand, and compare models. | M | D |
| FR-022 | The system shall display price, specifications, warranty and availability for each variant. | M | D |
| FR-023 | The system shall let staff maintain store timings, location, delivery coverage, return policy and FAQs, and use them in answers. | M | D |
| FR-024 | The system shall let staff manage product images. | S | D |
| FR-025 | The system shall maintain a store-specific alias list for product names and spelling variants. | M | I |

#### 3.2.3 Inventory
| ID | Requirement | Pri | Ver |
|---|---|---|---|
| FR-030 | The system shall record stock changes only as inventory movements (opening, receipt, reservation, sale, approved adjustment, inspected return) with source transaction and actor. | M | I |
| FR-031 | The system shall compute available quantity as on-hand minus active reservations. | M | T |
| FR-032 | The system shall support low-stock thresholds and alerts and identify slow-moving products. | S | T |
| FR-033 | The system shall import products and stock from CSV, validating required fields, duplicate SKUs and invalid quantities. | S | T |
| FR-034 | The system shall show a preview of errors and accepted rows before committing an import. | S | D |
| FR-035 | The system shall produce a reconciliation report (record counts, stock quantities, opening balances) for the first real import. | S | D |
| FR-036 | The system shall keep mock and real datasets separate. | M | I |
| FR-037 | Later price or cost changes shall not alter values recorded on earlier sales. | M | T |

#### 3.2.4 Conversation service
| ID | Requirement | Pri | Ver |
|---|---|---|---|
| FR-040 | The system shall understand English, Urdu, Roman Urdu, Punjabi (Shahmukhi) and Roman Punjabi text. | M | T |
| FR-041 | The system shall use one shared conversation service for web and WhatsApp. | M | I |
| FR-042 | The system shall identify the user's intent, resolve product names and carry context between turns. | M | T |
| FR-043 | The system shall obtain structured product, stock and financial answers from database queries and descriptive answers from staff-maintained text. | M | T |
| FR-044 | The system shall ask a clarifying question when a product or request is ambiguous, and shall not substitute a price or availability for an unidentified item. | M | T |
| FR-045 | The system shall not state a price, stock quantity or report figure that is absent from the records; it shall clarify or refer to staff. | M | T |
| FR-046 | The system shall validate all tool-call arguments and check permissions before executing a tool. | M | T |
| FR-047 | The system shall not give the LLM database credentials or allow unrestricted SQL. | M | I |
| FR-048 | The system shall reject requests for owner-only data or another customer's records, including attempts to override instructions. | M | T |
| FR-049 | The system shall use bounded timeouts for AI calls and on failure offer clarification, staff handoff or normal catalog/checkout screens. | M | T |
| FR-050 | The system shall record the model and prompt version used for each AI response. | S | I |

#### 3.2.5 WhatsApp and history
| ID | Requirement | Pri | Ver |
|---|---|---|---|
| FR-060 | The system shall deduplicate WhatsApp messages by message identifier. | M | T |
| FR-061 | The system shall use a durable job queue for outbound messages with retries and delivery-status updates. | M | T |
| FR-062 | The system shall store messages with timestamp, channel, delivery state and related order references. | M | I |
| FR-063 | The system shall combine web and WhatsApp histories only after verified account linking. | M | T |
| FR-064 | The system shall let staff take over a conversation, pause bot replies and return it to the bot. | M | D |
| FR-065 | The system shall provide retention settings, access permissions and a deletion process for conversation data. | S | D |
| FR-066 | Conversation history shall persist across sign-ins. | M | T |

#### 3.2.5a Optional voice
| ID | Requirement | Pri | Ver |
|---|---|---|---|
| FR-070 | If implemented, the system shall transcribe customer voice messages and pass the text into the same conversation and confirmation flow. | C | D |
| FR-071 | If implemented, the system shall show the interpreted order details for confirmation before creating an order. | C | D |

#### 3.2.6 Orders
| ID | Requirement | Pri | Ver |
|---|---|---|---|
| FR-080 | The system shall collect item, quantity, contact, delivery or pickup choice and payment preference, then present a final summary. | M | T |
| FR-081 | The system shall create an order only after explicit customer confirmation. | M | T |
| FR-082 | On confirmation the system shall recheck current price and stock, reserve units in one database transaction and return a unique order number. | M | T |
| FR-083 | The system shall prevent overselling when two customers compete for the last unit; exactly one reservation shall succeed. | M | T |
| FR-084 | The system shall support order states: pending payment/approval, confirmed, processing, dispatched, delivered, cancelled, returned. | M | T |
| FR-085 | The system shall let staff record delivery updates or an external tracking reference. | M | D |
| FR-086 | The system shall let customers view status, history and invoice/receipt, and request cancellation or return. | M | D |
| FR-087 | The system shall release expired reservations. | M | T |
| FR-088 | The system shall return goods to sellable stock only after staff inspection records them as suitable. | M | T |
| FR-089 | The system shall store price and cost snapshots on each order line. | M | I |

#### 3.2.7 Payments
| ID | Requirement | Pri | Ver |
|---|---|---|---|
| FR-100 | The system shall support cash on delivery. | M | T |
| FR-101 | The system shall support one online gateway (JazzCash first) through a hosted payment flow and an order-linked checkout URL on both channels. | M | T |
| FR-102 | The system shall mark an order paid only after verifying notification or transaction status, amount, currency and order reference. | M | T |
| FR-103 | The system shall not change payment status from a browser redirect or customer screenshot alone. | M | T |
| FR-104 | The system shall process duplicate payment callbacks idempotently using unique external event IDs; one verified payment and one matching balance shall result. | M | T |
| FR-105 | The system shall show a clear status for failed or abandoned payments and release the reservation on expiry. | M | T |
| FR-106 | For a late payment against an expired reservation the system shall recheck stock and require staff resolution before fulfillment. | S | T |
| FR-107 | The system shall track refund requests, partial refunds, gateway references and settlement status. | M | T |
| FR-108 | The system shall link each return and refund to the original sale and reconcile sales value, cost, stock disposition and customer balance. | M | T |
| FR-109 | The system shall not collect or store card details. | M | I |
| FR-110 | During a provider outage the system shall show actual pending/failed state, retry eligible jobs without duplicates and preserve a staff handoff route. | M | T |

#### 3.2.8 Installments
| ID | Requirement | Pri | Ver |
|---|---|---|---|
| FR-120 | The system shall let the owner configure installment plans (total price, deposit, number of installments, due dates). | M | D |
| FR-121 | The system shall let customers view plans and submit an application through web or WhatsApp. | M | D |
| FR-122 | The system shall let staff review eligibility and documents and approve or reject applications. | M | D |
| FR-123 | The system shall store application documents in private storage accessible only to authorized roles. | M | T |
| FR-124 | After approval the system shall create a repayment schedule where deposit plus installments equals the contract total, with rounding in the final installment. | M | T |
| FR-125 | The system shall record deposits and collections, allocate partial payments and show outstanding and overdue balances. | M | T |
| FR-126 | A later collection shall reduce the receivable and shall not create a second sale. | M | T |
| FR-127 | The system shall keep reminders, receipts, cancellations and balance adjustments auditable. | S | I |
| FR-128 | The chatbot shall explain stored plan terms and application status. | M | T |

#### 3.2.9 Expenses and analytics
| ID | Requirement | Pri | Ver |
|---|---|---|---|
| FR-140 | The system shall let authorized users record dated operating expenses by category. | M | T |
| FR-141 | The system shall provide daily, weekly, monthly and custom-date reports filterable by product, category, brand, payment method and channel. | M | T |
| FR-142 | The system shall report net sales, fulfilled orders, average order value, trends, best sellers, category/brand performance, cancellations and returns. | M | T |
| FR-143 | The system shall recognize a sale on delivery or collection. | M | T |
| FR-144 | Net sales shall equal fulfilled merchandise value after discounts and approved returns, excluding separately recorded taxes and pass-through delivery charges. | M | T |
| FR-145 | The system shall compute COGS using moving weighted average and report gross profit, gross margin, expenses by category and net operating profit without double-deducting inventory cost. | M | T |
| FR-146 | The system shall report on-hand, reserved and available units, stock movement, inventory value and fast/slow movers. | M | T |
| FR-147 | The system shall report receipts by method, refunds, pending settlements, installment deposits, collections, outstanding balances and overdue aging. | M | T |
| FR-148 | The system shall report channel counts, inquiry volume, unresolved conversations, staff handoffs and verified repeat customers. | S | T |
| FR-149 | The dashboard and the authenticated owner chat shall use the same reporting queries. | M | I |
| FR-150 | The owner shall be able to view charts, inspect supporting records and export tabular results. | M | D |
| FR-151 | Cash received, sales and outstanding balances shall be displayed separately. | M | T |

### 3.3 Usability Requirements
| ID | Requirement | Pri | Ver |
|---|---|---|---|
| NFR-U01 | At least 8 of 10 representative testers shall complete product search and order submission without developer assistance. | M | T |
| NFR-U02 | The bot shall present the order summary in the language the customer used. | S | D |
| NFR-U03 | Error and pending states shall be shown in plain language with the next step. | S | I |

### 3.4 Performance Requirements
| ID | Requirement | Pri | Ver |
|---|---|---|---|
| NFR-P01 | At least 95% of ordinary text requests shall be answered within 8 seconds on the controlled setup, measured with 100 requests per channel and up to 10 concurrent users; provider delays reported separately. | M | T |
| NFR-P02 | The system shall support at least 10 concurrent users on the controlled setup. | M | T |

### 3.5 Accuracy Requirements
| ID | Requirement | Pri | Ver |
|---|---|---|---|
| NFR-A01 | Intent and required-field extraction shall be ≥85% correct separately for English, Urdu, Roman Urdu, Punjabi (Shahmukhi) and Roman Punjabi, using 50 unseen requests per form. | M | T |
| NFR-A02 | Product, availability and store-policy answers shall be ≥95% correct on 100 checks, with zero invented prices or stock quantities in missing-data cases. | M | T |
| NFR-A03 | Report totals shall match an independent reference workbook across at least 20 datasets (discounts, returns, expenses, partial collections, overdue installments). | M | T |
| NFR-A04 | (Optional voice) ≥80% task completion per spoken language on 20 consented recordings. | C | T |

### 3.6 Reliability, Availability, Recovery
| ID | Requirement | Pri | Ver |
|---|---|---|---|
| NFR-R01 | Zero duplicate orders or payment postings in 30 replayed-event tests. | M | T |
| NFR-R02 | Zero overselling in 10 controlled last-unit tests. | M | T |
| NFR-R03 | Scheduled database backups shall exist and one successful restore shall be demonstrated. | M | D |
| NFR-R04 | Queued messages shall be recovered after a service interruption. | M | T |
| NFR-R05 | The system shall continue basic catalog and checkout when AI is unavailable. | M | T |

### 3.7 Security Requirements
| ID | Requirement | Pri | Ver |
|---|---|---|---|
| NFR-S01 | The system shall pass 40 role and record-access tests (customer isolation, owner queries, revoked WhatsApp links). | M | T |
| NFR-S02 | Provider credentials shall remain in server configuration and not in the repository or client. | M | I |
| NFR-S03 | Test and live environments shall use separate credentials and datasets. | M | I |
| NFR-S04 | All inputs from clients, webhooks, LLM tool calls and CSV files shall be validated server-side. | M | T |
| NFR-S05 | Server-side authorization shall protect web, WhatsApp and worker operations; database row-level policies shall complement it where supported. | M | I |
| NFR-S06 | Personal and document data shall be stored privately with access limited by role. | M | I |

### 3.8 Logical Database Requirements
| Entity group | Key requirements |
|---|---|
| Users, roles, channel links | Roles distinguish privileges; verified WhatsApp links reference accounts and are revocable |
| Products, variants | Unique SKU; each order item references a variant |
| Inventory movements, reservations | Quantity, expiry, cost, source transaction, actor |
| Orders, items, fulfillment | Price and cost snapshots, contact, delivery status, customer-visible reference |
| Payments, refunds, installments | Provider transaction linked to order or schedule; external event IDs unique |
| Expenses, reporting views | Dated expenses; views reconcile with sales, inventory and payments |
| Conversations, messages, jobs | Channel history, delivery state, retries, handoff state |
| Policies, audit events | FAQs, hours, fulfillment rules; important changes logged |

| ID | Requirement | Pri | Ver |
|---|---|---|---|
| DR-001 | Monetary values shall use fixed-precision decimal in PKR. | M | I |
| DR-002 | Timestamps shall be stored in UTC and report boundaries computed in Asia/Karachi. | M | T |
| DR-003 | External payment and message event IDs shall be unique. | M | I |
| DR-004 | Schema changes shall be applied through versioned Prisma migrations. | M | I |

### 3.9 Design Constraints
See Section 2.6. Additional: gateway code behind an adapter; business logic only in shared services; prompt and model versions pinned after the Week 3 checks.

### 3.10 Software System Attributes
**Maintainability:** typed interfaces, documented setup, migrations, mock data and import instructions (NFR-M01 shall: a solo developer can set up the system from the handover guide). **Portability:** runs on any host supporting Node.js and PostgreSQL. **Testability:** every financial calculation has unit tests; webhook retries, timeouts and concurrent orders can be simulated.

### 3.11 Other Requirements
| ID | Requirement | Pri | Ver |
|---|---|---|---|
| OR-001 | The developer shall track API usage cost, apply request limits and a monthly spending ceiling, and measure cost per 100 test conversations. | S | A |
| OR-002 | Handover shall include source code, migrations, mock data, import instructions, configuration examples without secrets, test results, final report, and customer and owner guides. | M | I |

---

## 4. Verification
| Method | Use |
|---|---|
| Test (T) | Unit (Vitest), end-to-end (Playwright), API/webhook (Postman), reference-workbook reconciliation |
| Demonstration (D) | Weekly supervisor demos, final demonstration |
| Inspection (I) | Code, schema, configuration review |
| Analysis (A) | Cost and measurement review |

Evaluation uses a seeded catalog of at least 200 variants and 1,000 mock sales lines plus expenses and installment records, with held-out language sets labelled by fluent Urdu and Punjabi reviewers. An evidence sheet per scenario records initial records, messages, expected changes, actual result and build version.

### 4.1 Validation scenarios
| Scenario | Related requirements |
|---|---|
| Ambiguous product request | FR-044, FR-045 |
| Two orders for the final unit | FR-082, FR-083, NFR-R02 |
| Repeated payment notification | FR-102, FR-104, NFR-R01 |
| Return with partial refund | FR-107, FR-108 |
| Installment paid across two months | FR-125, FR-126 |
| Customer requests owner information | FR-004, FR-048, FR-009 |
| Temporary provider outage | FR-049, FR-110, NFR-R05 |

---

## 5. Traceability (Business → Product → System)
| BRD | PRD features | SRS requirements |
|---|---|---|
| BR-01 | F-01, F-02, F-06, F-20 to F-23 | FR-021–025, FR-040–050 |
| BR-02 | F-04, F-30, F-31 | FR-080–089 |
| BR-03 | F-32, F-33 | FR-100–110 |
| BR-04 | F-40 to F-44 | FR-120–128 |
| BR-05 | F-51 to F-55 | FR-020–037, FR-140 |
| BR-06 | F-60 to F-66 | FR-141–151 |
| BR-07 | F-30, F-33 | FR-030–031, FR-082–083, FR-104, NFR-R01, NFR-R02 |
| BR-08 | F-50, F-12, F-66 | FR-001–010, FR-048, NFR-S01–S06 |
| BR-09 | F-24, F-56 | FR-062–066 |
| BR-10 | F-34 | FR-088, FR-107–108 |
| BR-11 | F-23 | FR-049, FR-110, NFR-R05 |
| BR-12 | F-14 | FR-070–071, EI-016, NFR-A04 |
| BR-13 | F-53 | FR-033–036 |

---

## Appendix A: Key Use Cases
**UC-01 Ask product question.** Actor: Customer. Pre: none. Flow: 1 customer sends question in any supported language; 2 system detects intent; 3 resolves product via aliases; 4 queries catalog and stock; 5 replies with variants, price, availability. Alt: ambiguous model → ask to choose; no record → refer to staff. Post: message saved.

**UC-02 Place order.** Actor: Customer. Pre: product selected. Flow: 1 bot/web collects quantity, contact, delivery/pickup, payment; 2 system rechecks price and stock; 3 shows summary; 4 customer confirms; 5 system reserves stock in a transaction and issues order number; 6 payment path follows (COD, online, installment). Alt: stock gone → show current availability; customer declines → no order.

**UC-03 Pay online.** Actors: Customer, JazzCash. Flow: 1 system sends order-linked hosted checkout URL; 2 customer pays; 3 provider callback arrives; 4 system verifies amount, currency, reference and event ID; 5 order marked paid once. Alt: failure/abandon → status shown, reservation released at expiry; duplicate callback → ignored; late payment → stock recheck and staff resolution.

**UC-04 Apply for installment.** Actors: Customer, Staff. Flow: 1 customer views plan and applies; 2 staff reviews eligibility and documents; 3 approve or reject; 4 on approval, schedule created; 5 deposit and collections recorded. Alt: rejection → customer informed.

**UC-05 Owner report via WhatsApp.** Actor: Owner. Pre: WhatsApp linked and recent verified session. Flow: 1 owner asks, e.g. "Is mahine ka profit dikhao"; 2 system checks identity and role; 3 LLM proposes report tool; 4 system validates and runs the shared report query; 5 reply with figures, period, last-updated time. Alt: no verified session → ask to verify; unauthorized user → refuse.

**UC-06 Staff takeover.** Actor: Staff. Flow: 1 staff opens inbox; 2 takes over; bot paused; 3 staff replies; 4 returns to bot.

**UC-07 Return and refund.** Actors: Customer, Staff. Flow: 1 customer requests return; 2 staff approves; 3 goods inspected; 4 suitable goods return to stock; 5 refund recorded and linked to original sale; reports adjusted.

## Appendix B: Open Issues (TBD)
| # | Issue |
|---|---|
| 1 | Auth provider (resolved: Auth.js v5 credentials + Prisma; no provider switch pending) |
| 2 | Which staff may see costs/profit |
| 3 | Delivery charge rules and coverage |
| 4 | Installment eligibility criteria and required documents |
| 5 | Reservation expiry duration |
| 6 | Chat retention period |
| 7 | Hosting provider and spending ceiling |
| 8 | Gemini model choice after multilingual benchmark |
| 9 | Store-specific alias list content and reviewers |
