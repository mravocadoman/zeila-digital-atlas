---
title: The agency's own invoicing helper
type: project
tags: [build-log]
updated: 2026-12-16
slug: invoices
public: true
status: live
kind: Tool
url:
repo:
repos: Invoices
started: 2026-05-07
tagline: A private tool that writes, sends and tracks the agency's invoices and expenses.
---

# The agency's own invoicing helper

An internal tool for the agency I run. It creates client invoices in Latvian or English, sends them, tracks who has paid, and collects the agency's own expenses from email so nothing has to be typed in. It is not customer-facing; it exists to take monthly bookkeeping off my plate.

## Features
- Create invoices in two languages and send them by email from the tool.
- One click makes this month's draft invoices for every regular client.
- Keeps the exact PDF that was sent.
- Marks an invoice paid when a matching bank payment shows up.
- Reads expense invoices from the inbox and files them, ignoring duplicates.
- Weekly list of missing invoices, split between ones to chase and ones to download myself.
- Each invoice can carry the right company logo.
- Owner view and a limited view for project managers.

## Log
### 2026-12-11 · Bank payments feed in automatically
Bank transactions now flow into the tool on their own, so invoices get matched to payments without me uploading statements.

### 2026-12-09 · A limited view for project managers
Added a role that only sees one business's clients and invoices, and a feed that lets that business's own client system read invoice status.

### 2026-11-23 · Pick the logo per invoice
Each invoice can use whichever of the agency's logos fits, or none.

### 2026-11-19 · Fewer typing slips on invoices
Prices can be typed with VAT included, amounts accept a comma or a dot, and the client's company registration number now appears on the invoice.

### 2026-11-03 · Statements mark invoices paid
When a bank statement is imported, matching invoices are marked as paid automatically. The reverse-charge note on invoices now appears in the invoice's own language.

### 2026-10-20 · Invoices filed to the archive once
Issued invoices are saved to the agency's online archive folder from the app, exactly once, which ended the pile of duplicate files.

### 2026-09-06 · Weekly sweep
A weekly check lists invoices still missing, grouped by supplier and month, with the ones I have to download myself kept separate.

### 2026-09-03 · Made safe to trust
Invoice numbers are always unique, an invoice only counts as paid when fully paid, and the tool keeps the exact PDF that was sent. The monthly batch button arrived the same day, and sign-up became invite only.

### 2026-08-11 · Invoices sent to clients
The tool can email invoices straight to clients and copy line details from the previous invoice.

### 2026-08-01 · Expenses read themselves
Uploaded or emailed expense documents are read automatically, matched to bank payments and sorted by supplier, with duplicate detection so the same bill is not counted twice.

### 2026-07-26 · Expenses module
Added a place to track what the agency spends, next to what it earns.

### 2026-06-09 · Payments and clients
Payments can be recorded and edited on an invoice, and client records got more detail.

### 2026-05-07 · First version
Started as a simple screen to create invoices and preview what the client would see.
