---
order: 3
slug: the-innovation-of-verify
title: "A new product line to $1.1M ARR in year one"
seoTitle: "Verify: AI Document Review Product Design Case Study"
description: "How I designed Verify from scratch as GlobalVision's new product line: review from days to under 10 minutes, $1.1M ARR in year one, and a 20 to 30% adoption lift on every release."
eyebrow: "Regulated SaaS · Pharma"
subtitle: "Verify was a new product line for GlobalVision: document quality control for pharmaceutical teams. I was the founding product designer, and I owned how every feature reached users."
client: "GlobalVision"
clientDesc: "Document quality control software"
clientUrl: "https://www.globalvision.co/verify-compare"
role: "Founding Product Designer"
focus: "Verify, 0 to 1"
heroVideo: "/assets/images/case-studies/verify/verify-e2e.mp4"
poster: "/assets/images/case-studies/verify/verify-e2e.webp"
stats: "$1.1M|ARR from a new product line|dollar|up:Year one ;; +20–30%|Feature adoption vs baseline|click|up:Per release ;; <10 min|Average document review time|timer|down:From days ;; 8 months|To a production release|calendar"
layout: "calm"
cardImage: "/assets/images/case-studies/verify/cover.webp"
cardClip: "/assets/images/case-studies/verify/verify-compare.mp4"
cardMeta: "GlobalVision Verify · Founding product designer"
cta: "case-study"
---

<div class="cs-tldr">
<div><p class="cs-k">The problem</p><p>Pharma teams proofread every document by hand across departments. GlobalVision needed a new product line to win that work, and new features kept shipping to users who never found them.</p></div>
<div><p class="cs-k">The decision</p><p>Design Verify from scratch around one end-to-end flow: upload, prep, compare, report. Then launch every feature where people work, with in-app announcements and in-context tours.</p></div>
<div><p class="cs-k">The impact</p><p>$1.1M ARR in year one. Review time from days to under 10 minutes. Every release lifted adoption 20 to 30% over baseline.</p></div>
</div>


<!-- loop:1 -->

## Review time went from hours to days

Pharmaceutical documents move through several review stages: Regulatory Affairs, Compliance and outside authorities.

Before Verify, that review was manual proofreading across departments. Every revision added review time, invited human error and pushed the release. As volume grew, release timelines stretched from hours into days. Teams couldn't scale quality control without adding headcount or accepting risk.

Reviewers caught the errors. They couldn't keep up with the volume.

## Design the product, then own the launch

Verify was a new product line, and I was its founding product designer. That meant defining how document inspection would be automated in a regulated environment: shaping the inspection workflow, deciding where automation could safely replace manual review, and validating that results met the trust bar of compliance and regulatory teams.

It also meant owning what happened after we shipped. There was no release strategy, so new features landed quietly and most users never found them. I took that on too.

The video above shows the full flow: upload the approved Source and the New artwork, set up the inspection, review what changed, and export a marked-up PDF.

<!-- loop:2 -->

## "Just make the software do it for me"

I sat down with five to seven reviewers from pharmaceutical regulatory and compliance teams. Three findings shaped the product.

1. **Reviewers compared documents side by side by hand,** sometimes for hours, because nothing did it for them.
2. **Compliance teams had to trust the output before acting on it.** The tool had to show its work: flag each difference and label what kind it was, so reviewers knew what to look at first.
3. **Nobody wanted to match graphics by hand.** The same request came up again and again.

<div class="cs-chat">
<div class="cs-chat__msg"><img class="cs-chat__who" src="/assets/images/case-studies/verify/avatar-reviewer.webp" width="40" height="40" alt="Reviewer:"><p>Just make the software do it for me.</p></div>
<p class="cs-chat__by">A compliance reviewer. We heard it again and again in interviews.</p>
</div>

<!-- loop:3 -->

## Bring users into the wireframes

Most teams thank people for the interview and disappear. I kept users involved from the first interviews through ideation and wireframing, so they helped shape the flow while it was still boxes and sticky notes.

![Wireflow of the OCR and inspection flow with sticky-note questions on every edge case](/wp-content/uploads/2023/11/Frame-282-2.webp "<b>Wireflows first.</b> Every edge case got a sticky note before any UI: missing text layers, OCR timeouts, errors, what happens when a selection fails.")

From there it went to Figma prototypes and small proofs of concept, and every feature was validated with end users.

## Upload, prep, compare, report

- **A linear inspection flow** that guides users through each stage.
- **A Prep step** that asks what the reviewer cares about, so results only highlight relevant errors.
- **Difference Types,** tags on every flagged difference that give reviewers the context to move faster.
- **An annotated report,** so the review ends in a document compliance can sign off on.

![Creating a report: append a summary, then the annotated PDF with numbered results](/assets/images/case-studies/verify/verify-report.mp4 "<b>The hand-off.</b> Every result and comment that wasn't discarded lands on the artwork, numbered, with a summary page in front.")

<!-- loop:4 -->

## We shipped it, then scrapped it

Graphic inspection is a major use case. These are CPG and pharma files: packaging labels, cartons and inserts. They come in different shapes and sizes and are rarely 1:1, which makes selecting and matching graphics hard.

Our MVP was a miss because it was too manual. Reviewers dragged a box around a graphic, the tool tried to auto-match it in the other file, and then they had to click again to confirm the match. Some files had 15 or more images, so that was the same drag, check and click for every single one.

![Recreation of the first version: dragging a box around each graphic on a flat pharma carton, then confirming its match on the new version, 15 times](/assets/images/case-studies/verify/verify-mvp.mp4 "<b>Version one, recreated.</b> Drag, wait for the match, click to confirm. This sample pharma carton has 15 graphics, so do it 15 times.")

The feedback was blunt: just make the software do it. So we scrapped the shipped feature and rebuilt it as fully automated matching that hands users the results directly.

![Comparison results: the removed GF badge is matched and flagged on both files, then content changes are filtered by type](/assets/images/case-studies/verify/verify-compare.mp4 "<b>Rebuilt.</b> Graphics compare finds and pairs every graphic on its own. A removed badge shows on both files. Every difference gets a type, so reviewers filter straight to content changes.")

Every feature after that followed three rules.

<div class="cs-principles cs-principles--illo">
<div><!-- cs-dots:pair --><p class="cs-k">The software does the work</p><p>If a reviewer has to match or compare by hand, the feature isn't done.</p></div>
<div><!-- cs-dots:flag --><p class="cs-k">Show the work</p><p>Every flagged difference is typed and tied to its spot on the document, so compliance can act on it.</p></div>
<div><!-- cs-dots:focus --><p class="cs-k">Only what matters</p><p>Reviewers say what they care about up front, and results show only those errors.</p></div>
</div>

## Launch it where people work

Before Verify, releases went out with a changelog and not much else.

I set up a release strategy in Chameleon and owned it. Every release opened with an in-app announcement, then an in-context tour at the exact spot the feature lived: a beacon on the new setting and one or two tips. Each tour covered only the feature that changed.

Each release lifted adoption of the new feature 20 to 30% over our baseline.

Measuring that was rough at first. Google Analytics was the only tracking we had, and it couldn't see much of what people did inside the product. So I made the case for a proper product analytics tool, so every release could be tracked against the one before it.

![My monitor and desk, with the Verify 2023.4 release announcement on screen: an animated speed gauge above the headline and two improvements](/assets/images/case-studies/verify/verify-release-real.mp4 "<b>The real one.</b> The Verify 2023.4 announcement, filmed off my monitor while I previewed it in Chameleon. {tall}")

![An in-context tour on the Prep step points to Full Page Graphics Compare, then the Inspect button, then Difference Types on the results](/assets/images/case-studies/verify/verify-tour.mp4 "<b>In context.</b> A beacon marks the new setting. Two tips explain it when you get there, then close.")

I owned the NPS tool as well as Chameleon, so a low score never just sat in a report. It opened an in-app invite: $50 for a 45-minute interview, so I could hear what wasn't working. That one invite brought in about three user interviews a week.

![A customer scores Verify a 3 on the NPS survey, an in-app invite offers $50 for a 45-minute interview, and they book it](/assets/images/case-studies/verify/verify-nps.mp4 "<b>From a low score to a conversation.</b> The invite opened right after a low score, while the problem was fresh. The invite is my original design; the survey and confirmation are recreated.")

## Teach it your brand names once

Once comparisons worked, customers asked for two things. Check a single file without uploading a second one to compare against. And stop flagging their own brand names as spelling errors on every run.

Both shipped as one loop: an inspector flags a word, an admin approves it into a shared dictionary, and the next inspection stays clean. I rebuilt the loop as a working prototype from the original design files.

![New release announcement introducing Single Document Inspections, then a file upload](/assets/images/case-studies/verify/verify-release.mp4 "<b>Launch.</b> Single File shipped the same way: an announcement on first login, straight into the new mode.")

![Prep step: spell check with dictionary selection and barcode inspection, then Inspect](/assets/images/case-studies/verify/verify-prep.mp4 "<b>Prep.</b> Turn on only the checks you need. Spell check runs against any mix of languages and custom dictionaries.")

![Results list linked to highlights on the label, with barcode details and a comment](/assets/images/case-studies/verify/verify-results.mp4 "<b>Results.</b> Every card is tied to its spot on the artwork. Barcodes decode and grade in place. Comments travel into the report.")

![An inspector sends the brand word OZO to their admin for the custom dictionary](/assets/images/case-studies/verify/verify-request.mp4 "<b>Request.</b> OZO is a brand name, not a typo. One click sends it to the admin, without leaving the inspection.") ![The admin assigns OZO to a dictionary and approves the request](/assets/images/case-studies/verify/verify-approve.mp4 "<b>Approve.</b> Requests queue for the admin, who picks the dictionary and approves. The audit trail records both steps.")

![Managing the OZO dictionary: search to add a word, then bulk upload a list](/assets/images/case-studies/verify/verify-dictionary.mp4 "<b>Manage.</b> Search doubles as add. Bulk upload takes a pasted list and skips duplicates.")

![Re-running the inspection with the OZO dictionary: brand words are no longer flagged](/assets/images/case-studies/verify/verify-reinspect.mp4 "<b>Re-inspect.</b> With the OZO dictionary selected, the brand words drop out. Only real errors are left.")

<!-- loop:5 -->

## Results

<!-- cs-dashboard -->

**Where it is now.** I was the founding designer on Verify. Today, three of the four products on [GlobalVision's homepage](https://www.globalvision.co/) carry its name. [Veralto acquired the company](https://investors.veralto.com/2026-03-31-Veralto-Announces-Acquisition-of-GlobalVision-and-the-Completion-of-300-Million-of-Share-Repurchases) in April 2026, two years after I&nbsp;left.

## What I learned

The most important design decision was making the output trustworthy enough for compliance teams to act on.

Scrapping a feature we'd already shipped is what earned trust in a regulated environment.

How people find a feature is part of the feature. I plan the launch while I design it.
