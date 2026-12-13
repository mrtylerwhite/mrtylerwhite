---
order: 3
slug: the-innovation-of-verify
title: "Document review from days to minutes, and $1.1M ARR in year one"
seoTitle: "Verify: AI Document Review Product Design Case Study"
description: "How Verify cut pharmaceutical document review from days to under 10 minutes and helped GlobalVision reach $1.1M ARR in its first year."
eyebrow: "Regulated SaaS · Pharma"
subtitle: "Verify is a document quality control platform for pharmaceutical teams, built from scratch. I was the founding product designer."
client: "GlobalVision"
clientDesc: "Document quality control software"
role: "Founding Product Designer"
focus: "Verify, 0 to 1"
heroImage: "/wp-content/uploads/2023/11/Frame-282-2.webp"
stats: "Days → <10 min|Average document review time ;; $1.1M ARR|GlobalVision, year one ;; 8 months|To a production release"
cta: "case-study"
---

<div class="cs-tldr">
<div><p class="cs-k">The problem</p><p>Pharma teams proofread every document by hand across departments. Each revision added days, risk and another review round.</p></div>
<div><p class="cs-k">The decision</p><p>Automate the inspection and show the work, so compliance could trust it. When manual graphic matching frustrated users, we scrapped it and automated that too.</p></div>
<div><p class="cs-k">The impact</p><p>Review time from days to under 10 minutes. GlobalVision reached $1.1M ARR in year one.</p></div>
</div>

<!-- loop:1 -->

## The real constraint

Pharmaceutical documents move through several review stages: Regulatory Affairs, Compliance and outside authorities.

Before Verify, that review was manual proofreading across departments. Every revision added review time, invited human error and pushed the release. As volume grew, release timelines stretched from hours into days. Teams couldn't scale quality control without adding headcount or accepting risk.

The problem wasn't accuracy. It was speed, trust and scale.

## My role

I was the founding product designer. That meant defining how document inspection would be automated in a regulated environment: shaping the inspection workflow, deciding where automation could safely replace manual review, and validating that results met the trust bar of compliance and regulatory teams.

The goal was lower release risk without losing regulatory confidence.

<!-- loop:2 -->

## What we found

We talked directly with pharmaceutical regulatory and compliance teams. Three findings shaped the product.

1. **Reviewers compared documents side by side by hand,** sometimes for hours. The bottleneck was tooling.
2. **Compliance teams had to trust the output before acting on it.** The tool had to show its work: not just flag differences, but categorize them so reviewers could prioritize.
3. **"Just make the software do it for me"** came up again and again. Reviewers didn't want to match graphics manually at all.

![Verify research and discovery overview](/wp-content/uploads/2023/11/Rectangle-36-2.png)

<!-- loop:3,4 -->

## The decision we had to reverse

Graphic inspection is a major use case. Documents come in different shapes and sizes and are rarely 1:1, which makes selecting and matching graphics hard.

Our first version shipped a manual tool for it. Depending on the user's comfort with software, it became a major source of frustration.

![First version: manual graphic selection](/wp-content/uploads/2023/11/Rectangle-36-1.webp)

The feedback was blunt: just make the software do it. So we scrapped the shipped feature and rebuilt it as fully automated matching that hands users the results directly.

![Rebuilt version: automated graphic matching](/wp-content/uploads/2023/11/Rectangle-37.png)

That reversal set the rules for everything after it.

<div class="cs-principles">
<div><p class="cs-k"><span>01</span>The software does the work</p><p>If a reviewer has to match or compare by hand, the feature isn't done.</p></div>
<div><p class="cs-k"><span>02</span>Show the work</p><p>Every flagged difference is typed and tied to its spot on the document, so compliance can act on it.</p></div>
<div><p class="cs-k"><span>03</span>Only what matters</p><p>Reviewers say what they care about up front, and results show only those errors.</p></div>
</div>

## What shipped

- **A linear inspection flow** that guides users through each stage.
- **A Prep step** that asks what the reviewer cares about, so results only highlight relevant errors.
- **Difference Types,** tags on every flagged difference that give reviewers the context to move faster.

![Verify inspection results](/wp-content/uploads/2023/11/Rectangle-38.png)
![Verify difference types](/wp-content/uploads/2023/11/Rectangle-39.png)
![Verify review flow](/wp-content/uploads/2023/11/Rectangle-40.png)

Behind it: double diamond to define the problem, several rounds of wireframes, Figma prototypes, small proofs of concept, and validation of every feature with end users.

## After launch: one file, one dictionary

Once comparisons worked, customers asked for two things. Check a single file without uploading a second one to compare against. And stop flagging their own brand names as spelling errors on every run.

Both shipped as one loop: an inspector flags a word, an admin approves it into a shared dictionary, and the next inspection stays clean. I rebuilt the loop as a working prototype from the original design files.

![New release announcement introducing Single Document Inspections, then a file upload](/assets/images/case-studies/verify/verify-release.mp4 "<b>Launch.</b> Every release opened with an in-app announcement. There was no release strategy before, so I owned it with Chameleon, and adoption rose 20 to 30%.")

![Prep step: spell check with dictionary selection and barcode inspection, then Inspect](/assets/images/case-studies/verify/verify-prep.mp4 "<b>Prep.</b> Turn on only the checks you need. Spell check runs against any mix of languages and custom dictionaries.")

![Results list linked to highlights on the label, with barcode details and a comment](/assets/images/case-studies/verify/verify-results.mp4 "<b>Results.</b> Every card is tied to its spot on the artwork. Barcodes decode and grade in place. Comments travel into the report.")

![An inspector sends the brand word OZO to their admin for the custom dictionary](/assets/images/case-studies/verify/verify-request.mp4 "<b>Request.</b> OZO is a brand name, not a typo. One click sends it to the admin, without leaving the inspection.") ![The admin assigns OZO to a dictionary and approves the request](/assets/images/case-studies/verify/verify-approve.mp4 "<b>Approve.</b> Requests queue for the admin, who picks the dictionary and approves. The audit trail records both steps.")

![Managing the OZO dictionary: search to add a word, then bulk upload a list](/assets/images/case-studies/verify/verify-dictionary.mp4 "<b>Manage.</b> Search doubles as add. Bulk upload takes a pasted list and skips duplicates.")

![Re-running the inspection with the OZO dictionary: brand words are no longer flagged](/assets/images/case-studies/verify/verify-reinspect.mp4 "<b>Re-inspect.</b> With the OZO dictionary selected, the brand words drop out. Only real errors are left.")

[Try the interactive prototype](/prototypes/verify/)

<!-- loop:5 -->

## Results

<!-- cs-chart:the-innovation-of-verify-1 -->

- **Review time cut from days to under 10 minutes** on average.
- **Production release in 8 months.**
- **GlobalVision reached $1.1M ARR in year one,** with Verify a key part of that growth.

<!-- cs-chart:the-innovation-of-verify-2 -->

## What I learned

The most important design decision was making the output trustworthy enough for compliance teams to act on.

Being willing to scrap a shipped feature is what made the product credible in a regulated environment.
