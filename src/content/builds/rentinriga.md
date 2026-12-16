---
title: Rent in Riga
type: project
tags: [build-log]
updated: 2026-12-16
slug: rentinriga
public: true
status: live
kind: Website
url: https://rentinrigalatvia.lv
repo:
repos: Side projects/Rent in Riga
started: 2026-11-03
tagline: An English-speaking flat-finding service for people relocating to Riga.
---

# Rent in Riga

Trading as Riga Flat Match, this is an English-speaking rental service for people moving to Riga, mostly for work in IT, who do not speak Latvian. A visitor sends one request, and we find the flat, including private-owner flats that only appear on Latvian sites. They can take a ready furnished flat from us or sign a direct lease with the owner, and we handle viewings and the contract in English. The site also teaches the basics: neighbourhoods, prices, costs and how renting works here.

## Features
- A three-step request form (your stay, your flat, your contact) that keeps your answers if you reload and confirms by email in English or Russian.
- Two ways to rent: a ready furnished flat from us, or a direct lease with the owner, with one English-speaking contact throughout.
- A neighbourhood matcher: answer four questions and see the areas that fit your budget, your commute and what you care about.
- An area explorer with a map and typical rents for eleven neighbourhoods, plus a full guide page for each one.
- A move-in cost calculator that adds up deposit, fees, the first month and heating.
- A Riga rent prices page that compares each area with the city average.
- A step-by-step guide to renting in Riga with a glossary of Latvian listing words, and tips for avoiding rental scams.
- Guides on cost of living, salaries with a take-home pay calculator, moving to Latvia and student housing, each with charts and a shareable infographic.
- A page in English and Latvian where owners can offer a flat for long-term rent.
- A page where rental agencies can apply to become partners.
- A Russian version of the homepage and privacy notice.

## Next
- [x] Rebuild the old brochure into a site that takes rental requests
- [x] Add a Russian version
- [x] Prepare an outreach kit for rental agencies
- [ ] Sign the first three partner agencies
- [ ] Test a small search ad budget to see what a request costs
- [ ] Pass requests to partners automatically once two or more have signed
- [ ] Decide the fees and show them on the site
- [ ] Add a Latvian page for partner agencies
- [ ] Refresh the salary guide when the new official wage figures come out

## Log
### 2026-12-15 · Two ways to rent, one contact in English
The site now presents a rental service rather than a matching service. We find the flat, including private-owner flats on Latvian-only sites, and the tenant picks a ready furnished flat from us or a direct lease with the owner. A shared support email and phone replaced my personal contacts, an About section introduces the two people behind it, and the confirmation email each tenant gets is now written by AI for their own request, with the standard text as a fallback.

![Two ways to rent: a ready flat from us or a direct lease with the owner](/builds/rentinriga/two-ways-to-rent.jpg)

### 2026-12-15 · Flat owners can list a flat
A new page in English and Latvian lets owners offer a flat for long-term rent in three short sections. It asks how the flat is heated, so stove or wood heating is flagged and skipped. Each flat goes straight into my flat-finding tool, which scores it next to listings from the big property sites, and "For owners" now sits in the main menu.

![The page where owners offer their flat for long-term rent](/builds/rentinriga/list-your-flat.jpg)

### 2026-11-07 · Guide charts made readable
Infographics in the guides now keep their shape and sit at a readable size on any screen.

### 2026-11-04 · Four guides for people planning a move
New guides cover the cost of living in Riga, the average salary in Latvia with a take-home pay calculator, moving to Latvia and student housing. The topics were picked from what people actually search for. Every figure has a dated source, every chart opens into a table of the numbers, and each guide has an infographic other sites can embed.

![A chart from the cost of living guide](/builds/rentinriga/cost-of-living-guide.jpg)

### 2026-11-04 · Renamed Riga Flat Match, with a logo
The brand became Riga Flat Match, because an older agency uses nearly the same name. The web address stayed the same. A logo of a house made of two matching halves came with it, along with a new share image and app icon.

### 2026-11-04 · Outreach kit for rental agencies
To sign the first partner agencies I put together a researched list of agencies, first emails and one follow-up in English and Latvian, a one-page offer and a draft partner agreement.

### 2026-11-03 · Russian version and a guide to renting
A Russian version of the homepage and privacy notice went up, built so that no English line can slip through untranslated. Requests in Russian are marked, so I answer in the right language, and every tenant now gets a confirmation email in their own language. A step-by-step guide to renting in Riga, with a glossary of Latvian listing words, went up the same day.

### 2026-11-03 · Neighbourhood guides and a matcher
Eleven neighbourhood guides and a Riga rent prices page went up, all built from one table of sourced rents. A matcher on the homepage asks four questions and suggests the areas that fit, and an area explorer shows each neighbourhood on a map with its typical rents.

![The area explorer with a map and typical rents per neighbourhood](/builds/rentinriga/neighbourhood-map.jpg)

### 2026-11-03 · Redesigned the same evening
The first design was replaced within hours: a white and blue look with a new font, and forms that use the full width on phones. A second pass added an example request card, a "searching alone vs. with us" comparison and rent bars against the Riga average.

![The homepage on a phone](/builds/rentinriga/mobile-home.jpg)

### 2026-11-03 · New site replaces the old brochure
The old WordPress brochure had no form, so it could not take a single request. The new site has a three-step request form that saves each request and alerts me within seconds, a move-in cost calculator and tips for avoiding rental scams. Old pages were retired cleanly, visits are counted without cookies, and requests are deleted after 12 months by an automatic job, as the privacy notice promises.

![The three-step request form](/builds/rentinriga/request-form.jpg)
