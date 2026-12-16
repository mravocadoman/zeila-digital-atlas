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

An internal tool for the agency I run. It creates client invoices in Latvian or English, sends them, tracks who has paid, and collects the agency's own expense invoices from email so nothing has to be typed in. It is not customer-facing; it exists to take monthly bookkeeping off my plate.

## Features
- Create invoices in Latvian or English, with the right company logo, and send them by email from the tool.
- One click makes this month's draft invoices for every regular client, copied from last month with the month names moved forward.
- Paste a client's details as plain text and the AI fills in the company, registration, VAT and bank fields.
- Prices can be typed with or without VAT, and the reverse-charge note appears in the invoice's own language.
- Keeps the exact PDF that was sent, and files every issued invoice to the online archive exactly once.
- Marks an invoice paid when a matching bank payment shows up, including part payments.
- Reads expense invoices from the inbox, including scans, files them and ignores duplicates.
- Matches bank card payments to expense invoices and lists the ones still missing.
- Weekly list of missing invoices, split between ones it is still chasing and ones I have to download myself.
- Reports with a VAT summary and a spreadsheet export, plus an accountant view.
- A weekly backup of all the data.
- Owner view, an accountant view and a limited view for project managers. Sign-up is by invitation only.

## Next
- [x] Make each month's invoices in one click instead of typing them again
- [x] A dashboard of the month's income and costs
- [x] Send issued invoices to the accountant's folder automatically
- [x] Mark payments received from bank statements
- [ ] Bring bank transactions in straight from the bank, without statements
- [ ] Pull the month's ad spend from the ad account into the invoice

## Log
### 2026-12-11 · A direct line to the bank, almost
Built the connection that brings the agency's bank transactions in four times a day, matched to invoices the same way a statement is. Rows a statement already covered are skipped, so nothing is counted twice. It sends a reminder before the bank's permission runs out, and it is waiting to be switched on.

### 2026-12-09 · A limited view for project managers
Added a role that only sees one business's clients and invoices, sharing the same invoice numbering as everyone else. That business's own client system can now read which of its invoices are sent and paid.

### 2026-11-23 · Fewer typing slips, and a logo per invoice
Prices can be typed with VAT included, amounts accept a comma or a dot, and the client's company registration number now appears on the invoice. When the AI reads a client's details it now fills the bank fields on their own. Each invoice can also use whichever of the agency's logos fits, or none.

### 2026-11-04 · Invoices go out by email
The Email button now really sends the invoice from the agency's mailbox, with the PDF attached and a copy to me, and the tool keeps the exact PDF that went out.

### 2026-11-03 · Statements mark invoices paid
When a bank statement is imported, an incoming payment is linked to its invoice on its own when the invoice number, the amount and the timing all agree. Anything less certain stays a suggestion for me to confirm. The reverse-charge note on invoices now appears in the invoice's own language.

### 2026-10-20 · Invoices filed to the archive once
Issued invoices are now saved to the agency's online archive folder from the tool, exactly once, and the folder shows a link back to each one. The next day the whole backlog was filed in one click and 167 duplicate copies left by the old mailbox sweep were cleared out.

### 2026-10-13 · Latvian invoices stop slipping through
The inbox search only knew the Latvian word for invoice written without its accents, so invoices that used the correct spelling were skipped. It now matches both spellings and the common Latvian variants, and the missed invoices were recovered.

### 2026-09-06 · Weekly sweep
A weekly check lists invoices still missing, grouped by supplier and month. Suppliers that never email an invoice are kept in a separate "download these yourself" list with a link to their portal, and processed invoice emails are now archived out of the inbox.

### 2026-09-03 · Made safe to trust
Invoice numbers are always unique, an invoice only counts as paid when fully paid, and the tool keeps the exact PDF that was sent. The monthly batch button arrived the same day, incoming bank payments can be matched to client invoices, and scanned expense invoices are now read from the image. The day before, sign-up became invitation only.

### 2026-08-20 · Backups and a duplicates check
The whole tool is now backed up to my online drive every week, and I get a message with the row counts. A page for reviewing possible duplicate expenses arrived two days earlier, and the search for missing invoices stopped re-checking ones it had already looked for in the last 30 days.

### 2026-08-11 · An email screen for invoices
Each invoice got an Email button with the recipient, subject, message and a copy to myself filled in. It only started sending for real in November.

### 2026-08-01 · Expenses read themselves
Expense invoices that arrive by email or are uploaded in bulk are read automatically, matched to bank payments and sorted by supplier, with a list of payments that still have no invoice. A view for the accountant and an access page to invite one arrived the day before. The expenses section itself started on 26 July.

### 2026-06-09 · Payments and clients
Payments can be recorded and edited on an invoice, and client records got more detail.

### 2026-05-22 · Proper PDFs and reports
Added a reports page with a VAT summary and a spreadsheet export of invoices. The day before, invoice PDFs started printing Latvian letters correctly and the AI learned to fill in a new client from pasted text.

### 2026-05-07 · First version
Started as a simple tool to keep clients, create invoices, preview what the client would see and record payments, with a searchable client picker.
