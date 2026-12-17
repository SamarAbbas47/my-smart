# Product Requirements Document (PRD)
## SmartElectro Assistant for Shahmeer Electronics

| Field | Value |
|---|---|
| Document ID | PRD-SEA-001 |
| Version | 0.2 (Implementation-aligned draft) |
| Date | 2026-12-17 |
| Product owner | Mr. Tayyab Shamsher |
| Development | Solo developer |
| Related docs | BRD-SEA-001, SRS-SEA-001, rules.md, status.md, progress.md |

> **Note (Roman Urdu):** PRD batata hai "product kya karega aur kis ke liye"; "kaise" ki tafseel SRS mein hai.

---

## 1. Product Vision
One conversational assistant that lets Shahmeer Electronics customers learn, order and pay in their own language on web or WhatsApp, and lets the owner understand the business by asking questions.

### 1.1 Implementation status at 2026-12-17
Web catalog, product administration, inventory, order pages, staff order verification, authentication, email verification, audit records and Gemini-backed chat are implemented. WhatsApp, JazzCash, worker-backed reminders, full customer checkout, complete role shells and owner analytics are not yet implemented.

## 2. Product Goals
1. Accurate, consistent answers from live catalog, stock and policy records.
2. Complete shopping journey (ask → select → confirm → pay → track) inside chat or web.
3. Trustworthy owner analytics through dashboard and authenticated chat.
4. Safe by design: the AI proposes, application code validates and executes.

## 3. Target Users and Personas
| Persona | Description | Needs | Pain today |
|---|---|---|---|
| **Customer (Hina)** | Buys appliances; writes Urdu/Roman Urdu/Punjabi; uses WhatsApp mostly | Price, availability, installment option, easy order, tracking | Waiting for staff replies; unclear installment terms |
| **Store owner (name TBD)** | Runs store, decides purchases and credit | Daily sales, profit, expenses, stock, overdue installments | Manual tallying, delayed reports |
| **Sales/Inventory staff (Bilal)** | Fulfills orders, approves installments, handles chats | Clear order queue, stock updates, takeover of chats | Repeated questions, mismatched records |
_Persona names are illustrative; confirm with the store._

## 4. Key User Scenarios
| ID | Scenario | Example |
|---|---|---|
| S1 | Product inquiry | "Haier ka 1.5 ton inverter AC available hai?" → matching variants, price, stock |
| S2 | Installment inquiry | "Eh fridge kishtan te mil sakda ae?" → plans and application process |
| S3 | Place order via WhatsApp | Bot collects item, quantity, contact, delivery, payment → summary → confirm |
| S4 | Online payment | Order-linked hosted checkout link; backend verifies callback |
| S5 | Owner report | "Pichlay mahine da munafa te kharchay dasso." → verified owner gets profit and expenses |
| S6 | Staff takeover | Staff pauses bot, replies, returns conversation to bot |
| S7 | Return with partial refund | Linked to original sale; stock inspected; balances reconciled |
| S8 | Ambiguous or missing data | Bot asks for exact model or hands off; never guesses |

## 5. Features
Priority uses MoSCoW. Release: **R1** = core text workflows (by W16), **R2** = evaluation/hardening (by W21), **R3** = optional.

### 5.1 Customer Web Application
| ID | Feature | Priority | Release |
|---|---|---|---|
| F-01 | Product browse, search, category/brand filters, comparison | Must | R1 |
| F-02 | Product detail: price, specs, warranty, availability | Must | R1 |
| F-03 | Registration, sign-in, profile, delivery details | Must | R1 |
| F-04 | Cart and checkout with full summary before confirm | Must | R1 |
| F-05 | Order tracking, history, invoice/receipt | Must | R1 |
| F-06 | Embedded chatbot with RTL for Urdu/Punjabi script | Must | R1 |
| F-07 | Store info page (timings, location, delivery, return policy) | Should | R1 |

### 5.2 WhatsApp Channel
| ID | Feature | Priority | Release |
|---|---|---|---|
| F-10 | Receive/reply via Meta Cloud API with signature check, dedupe | Must | R1 |
| F-11 | Same chat capabilities as web (inquiry, order, tracking) | Must | R1 |
| F-12 | Account linking with verification, revocable | Must | R1 |
| F-13 | Delivery-status updates, reminders, notifications | Should | R1 |
| F-14 | Voice message understanding (text reply) | Could | R3 |

### 5.3 Conversation Service
| ID | Feature | Priority | Release |
|---|---|---|---|
| F-20 | Languages: English, Urdu, Roman Urdu, Punjabi (Shahmukhi), Roman Punjabi | Must | R1 |
| F-21 | Intent detection, product resolution with alias list, context across turns | Must | R1 |
| F-22 | Controlled tool calls (search, availability, order prep, authorized reports) | Must | R1 |
| F-23 | Clarification or staff handoff when unsure | Must | R1 |
| F-24 | Saved history across web and WhatsApp (after verified link) | Must | R1 |
| F-25 | Model and prompt version recorded per turn | Should | R2 |

### 5.4 Orders and Payments
| ID | Feature | Priority | Release |
|---|---|---|---|
| F-30 | Order creation with price/stock recheck and atomic reservation | Must | R1 |
| F-31 | Lifecycle: pending, confirmed, processing, dispatched, delivered, cancelled, returned | Must | R1 |
| F-32 | Cash on delivery | Must | R1 |
| F-33 | JazzCash hosted payment with verified callbacks, idempotency | Must | R1 |
| F-34 | Cancellation, return, refund tracking | Must | R1 |
| F-35 | Reservation expiry and late-payment resolution | Should | R2 |

### 5.5 Installments
| ID | Feature | Priority | Release |
|---|---|---|---|
| F-40 | Owner-configured plans (total, deposit, count, due dates) | Must | R1 |
| F-41 | Customer application through web/WhatsApp | Must | R1 |
| F-42 | Staff review, approve/reject | Must | R1 |
| F-43 | Schedule, deposits, partial collections, overdue tracking | Must | R1 |
| F-44 | Reminders and receipts | Should | R2 |

### 5.6 Owner Dashboard and Staff
| ID | Feature | Priority | Release |
|---|---|---|---|
| F-50 | Role-based access: customer, sales staff, owner | Must | R1 |
| F-51 | Product, variant, image, price, cost management | Must | R1 |
| F-52 | Stock receipts, adjustments, low-stock alerts | Must | R1 |
| F-53 | CSV import with preview and reconciliation | Should | R1 |
| F-54 | Expense entry | Must | R1 |
| F-55 | Order queue and fulfillment updates | Must | R1 |
| F-56 | Conversation inbox with takeover/return to bot | Must | R1 |
| F-57 | Retention, access, deletion settings; audit events | Should | R2 |

### 5.7 Analytics
| ID | Feature | Priority | Release |
|---|---|---|---|
| F-60 | Sales and orders reports | Must | R1 |
| F-61 | Costs and profit (COGS, gross, net) | Must | R1 |
| F-62 | Stock and inventory value, fast/slow movers | Must | R1 |
| F-63 | Payments and installments (receipts, outstanding, overdue aging) | Must | R1 |
| F-64 | Customer/channel report (web vs WhatsApp, handoffs) | Should | R2 |
| F-65 | Filters, charts, export; same queries for dashboard and chat | Must | R1 |
| F-66 | Owner chat reports needing recent verified session | Must | R1 |

## 6. Non-Functional Product Requirements (summary)
| Area | Target |
|---|---|
| Performance | ≥95% of text requests ≤8 s (100 requests/channel, ≤10 concurrent) |
| Accuracy | ≥85% language per writing form; ≥95% product/store answers; 0 invented data |
| Reliability | Backup restore demo; queued-message recovery; retries without duplicates |
| Security | 40 role/access tests; webhook verification; secrets outside repo |
| Usability | ≥8/10 testers complete search+order unaided; responsive web |
| Maintainability | Solo-developer maintainable; migrations; documented setup |
Details in SRS.

## 7. Success Metrics
Same as acceptance targets in BRD Section 4. Additional product metrics to log: cost per 100 test conversations, handoff rate, unresolved-conversation count, clarification rate.

## 8. Assumptions and Dependencies
Mock data available; WhatsApp Business and JazzCash sandbox access obtained in Weeks 1–3; Gemini API available; Resend for email (Mailpit in dev); stack: Next.js, TypeScript, Prisma, PostgreSQL, Node worker. Auth provider is an open decision.

## 9. Out of Scope
Multi-branch, native apps, custom model training, automated credit approval, tax/statutory accounting, multi-courier control, extra gateways, voice output, phone calls.

## 10. Release Plan
| Release | Window | Content |
|---|---|---|
| R0 | W1–3 | Requirements, integration checks, test design |
| R1 | W4–16 | All Must features, both channels |
| R2 | W17–23 | Evaluation, defect fixing, Should features, release freeze and handover |
| Handover | W23 | Source, setup guide, migrations, sample data, report, guides |
| Defence | W24 | Defence preparation |
| R3 (optional) | W17–18 | Voice prototype if core is stable |

## 11. Open Questions
1. Confirmed auth implementation: Auth.js credentials provider; no open provider switch planned.
2. Which staff roles may see costs/profit?
3. Delivery charge rules and delivery coverage?
4. Installment eligibility criteria and document list?
5. Retention period for chat history?
6. Hosting provider and monthly spending ceiling?
