# Business Requirements Document (BRD)
## SmartElectro Assistant: Sales and Store Management Chatbot for Shahmeer Electronics

| Field | Value |
|---|---|
| Document ID | BRD-SEA-001 |
| Version | 0.2 (Implementation-aligned draft) |
| Date | 2026-12-17 |
| Project type | Final Year Project, Department of Software Engineering, University of Gujrat |
| Development | Solo developer |
| Supervisor | Mr. Adeel Shahzad |
| Business owner | Shahmeer Electronics (Mr. Tayyab Shamsher) |
| Status | Draft for supervisor and store-owner review |

> **Note (Roman Urdu):** Jahan "TBD" likha hai, wahan store owner se asli maloomat leni hain. Proposal mein wo figures maujood nahi.

---

## 1. Executive Summary
Shahmeer Electronics sells electronic appliances. Customers ask repeated questions (price, model, stock, warranty, installments) and the owner needs quick, reliable views of sales, expenses, profit and installment balances. SmartElectro Assistant provides a multilingual chatbot (English, Urdu, Punjabi, including Roman Urdu and Roman Punjabi) on a web application and WhatsApp, backed by one shared set of business records. It also gives the owner a dashboard and authenticated chat access to reports.

## 2. Business Background and Problem Statement
### 2.1 Background
Buying an appliance involves comparing models, confirming stock, understanding warranty and often arranging installments. Customers expect answers in their own language and channel (WhatsApp is the dominant channel in Pakistan).

### 2.2 Problems to solve
| # | Problem | Business impact |
|---|---|---|
| P1 | Customer questions are answered manually and repeatedly | Staff time lost; slow or inconsistent replies |
| P2 | Stock, price and policy answers may differ between staff/channels | Customer distrust; wrong quotes |
| P3 | Language barrier: customers write in Urdu, Punjabi and Roman script | Lost sales; misunderstandings |
| P4 | Orders, payments and installments tracked separately | Errors, duplicates, overselling |
| P5 | Owner lacks quick view of sales, expenses, profit, receivables | Slow decisions; weak control of cash and stock |
| P6 | No searchable history of conversations and orders | Disputes hard to resolve |

_Current-state baseline (daily inquiries, order volume, staff count, current tools): **TBD** from store._

## 3. Business Opportunity and Vision
Make store information and ordering available through ordinary conversation, while giving the owner one consistent record of products, stock, orders and payments across web and WhatsApp.

### 3.1 Implementation status at 2026-12-17
Catalog, products, inventory, orders, policies/installments, audit, registration, login, email verification and Gemini-backed chat have implementation. WhatsApp, JazzCash, worker jobs, full analytics, CSV reconciliation and real-data import remain planned.

## 4. Business Goals and Objectives
| ID | Business objective | Success measure (from proposal Sec. 1.4) |
|---|---|---|
| BO-1 | Provide customer web app, WhatsApp bot and owner dashboard | All three channels demonstrated end to end |
| BO-2 | Understand English, Urdu, Punjabi, Roman Urdu, Roman Punjabi | ≥85% intent and field extraction per writing form (50 unseen requests each) |
| BO-3 | Give accurate product, stock, price and store answers | ≥95% correct on 100 checks; zero invented prices/stock |
| BO-4 | Process orders, COD, online payment, approved installments | 30 documented scenarios pass |
| BO-5 | Keep records consistent | 0 duplicate orders/payments in 30 replay tests; no overselling in 10 race tests |
| BO-6 | Give owner trustworthy analytics | Report totals match reference workbook over ≥20 datasets |
| BO-7 | Protect sensitive data | 40 role/access tests pass |
| BO-8 | Be responsive and usable | ≥95% of text requests within 8 s; ≥8/10 testers finish search+order unaided |

## 5. Scope
### 5.1 In scope
- Customer web application (browse, search, compare, cart, checkout, order tracking, account, invoices).
- WhatsApp bot via Meta Cloud API.
- Shared multilingual conversation service with saved history and staff takeover.
- Owner dashboard and staff access with role-based permissions.
- Product, variant and inventory management; CSV import with validation.
- Orders, cash on delivery, one online gateway (JazzCash first), cancellations, returns, refunds.
- Installment plans, applications (staff-approved), schedules and collections.
- Business analytics: sales, costs/profit, stock, payments/installments, customers/channels; export.
- Optional: voice message understanding (only after text workflows are stable).

### 5.2 Out of scope
Additional branches, native mobile apps, custom model training, automated credit approval, statutory accounting and tax filing, direct control of multiple courier systems, voice output, telephone calling, more than one gateway.

## 6. Stakeholders
| Stakeholder | Role | Interest |
|---|---|---|
| Store owner (Shahmeer Electronics) | Business sponsor, primary report user | Sales growth, control of stock/cash, accurate profit |
| Sales/inventory staff | Daily operators | Less repetitive work, clear fulfillment tasks |
| Customers | End users | Fast accurate answers, easy ordering, installment options |
| Solo developer | Design, implementation, testing, and handover | Deliver accepted prototype on time |
| Supervisor (Mr. Adeel Shahzad) | Academic approver | Quality, evidence, schedule adherence |
| External providers | Meta (WhatsApp), JazzCash, Gemini API, Brevo | Terms, limits, onboarding |

## 7. High-Level Business Requirements
| ID | Business requirement | Objective | Priority |
|---|---|---|---|
| BR-01 | Customers can get product, price, availability, warranty and store information through chat and web in supported languages | BO-2, BO-3 | Must |
| BR-02 | Customers can place orders through web or WhatsApp with explicit confirmation | BO-4 | Must |
| BR-03 | The business can accept cash on delivery and online payment | BO-4 | Must |
| BR-04 | The business can offer staff-approved installments with schedules and collections | BO-4 | Must |
| BR-05 | The owner can manage products, prices, costs, stock, expenses, orders | BO-1 | Must |
| BR-06 | The owner can view and ask for sales, expense, profit, stock and installment reports | BO-6 | Must |
| BR-07 | Stock and payment records must stay consistent across both channels | BO-5 | Must |
| BR-08 | Only authorized people may see costs, profit and other customers' data | BO-7 | Must |
| BR-09 | Staff can take over a conversation and the system keeps full history | BO-1 | Must |
| BR-10 | The system supports returns and refunds linked to the original sale | BO-4 | Must |
| BR-11 | The system must keep working acceptably when AI or payment providers fail | BO-8 | Should |
| BR-12 | Customers may send voice messages | BO-2 | Could |
| BR-13 | Real store data can be imported and reconciled | BO-6 | Should |

## 8. Business Rules
| ID | Rule |
|---|---|
| BRL-01 | A sale is recognized when an order is delivered or collected. |
| BRL-02 | Net sales = fulfilled merchandise value after discounts and approved returns, excluding taxes and pass-through delivery charges. |
| BRL-03 | Cost of goods sold uses moving weighted average; each order line keeps a cost snapshot. |
| BRL-04 | Gross profit = net sales − COGS; net operating profit deducts recorded operating expenses and fees. |
| BRL-05 | Orders require customer confirmation after a full summary. |
| BRL-06 | Payment is marked paid only after backend verification, never from a browser redirect or screenshot. |
| BRL-07 | Installment deposit + scheduled installments = agreed total; rounding goes to the last installment. |
| BRL-08 | Returned goods re-enter sellable stock only after staff inspection. |
| BRL-09 | The bot must never invent a price or stock quantity; it clarifies or hands off. |
| BRL-10 | Money is in PKR; reporting uses Asia/Karachi time. |
| BRL-11 | Claiming to be the owner in a chat grants no privileges. |

## 9. Assumptions, Constraints, Dependencies
**Assumptions:** mock data available for development; real store data obtainable later; store agrees to reporting rules; service affordability and budget are confirmed before enabling paid usage.
**Constraints:** 24-week schedule for one solo developer; one branch; one gateway; one WhatsApp business integration; no fixed provider prices assumed.
**Dependencies:** Meta WhatsApp Business onboarding; JazzCash merchant sandbox and later live credentials; Gemini API access and quota; Brevo account and verified sender; managed PostgreSQL and hosting.

## 10. Risks
| ID | Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|---|
| R1 | WhatsApp/gateway onboarding is slow | Med | High | Start Weeks 1–3; recorded-event testing; report live readiness separately |
| R2 | Real store data is poor or late | Med | High | Agree CSV format; mock fixtures stay demoable; reconciliation report |
| R3 | Roman spelling and product-name variation | High | Med | Store-specific alias list; test each writing form with fluent reviewers |
| R4 | AI latency or outage | Med | Med | Timeouts, clarification/staff handoff, normal catalog/checkout fallback |
| R5 | Cost overruns for AI/WhatsApp | Med | Med | Request limits, spending ceiling, cost per 100 conversations |
| R6 | Schedule slip | Med | High | Weekly demos, use the solo plan's cut list, and drop optional voice first |
| R7 | Security or data leak | Low | High | Role checks before data access, audit events, injection tests |

## 11. Cost and Benefit Summary
**Costs:** hosting (app, worker, database, backups), AI requests, WhatsApp messaging, domain, optional transcription, gateway transaction charges (tracked separately). Exact plans chosen in Week 3. Development is handled by one solo developer. Monthly cost ceiling: **TBD**.
**Benefits (qualitative):** fewer repetitive inquiries, consistent answers, fewer stock/payment errors, faster owner decisions, better installment follow-up. Quantified benefits: **TBD** after baseline from store.

## 12. Timeline and Milestones
24 weeks: W2 scope agreed; W3 integration checks; W4 auth; W6 product/inventory; W8 customer web app; W11 conversation service; W13 WhatsApp; W16 orders/payments; W18 installments; W20 analytics; W21 integration/import; W22 evaluation; W23 handover; W24 defence.

## 13. Success Criteria
Both channels show accurate product answers, confirmed orders and authenticated owner queries; payment, stock and report reconciliation tests pass; targets in Section 4 are measured on a frozen build and documented.

## 14. Approval
| Name | Role | Signature | Date |
|---|---|---|---|
| Mr. Adeel Shahzad | Supervisor | | |
| Mr. Tayyab Shamsher | Business owner | | |
| Solo developer | Developer | | |

## 15. References
SmartElectro Assistant FYP Proposal; ISO/IEC/IEEE 29148:2018.
