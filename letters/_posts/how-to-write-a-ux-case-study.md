---
title: How to write a UX case study when you've lost the files
seoTitle: How to Write a UX Case Study Without the Files
description: Lost your design files? Here's how I rebuilt an old project into a UX case study with the Wayback Machine, Claude and a free 15 minute template.
subtitle: I left a job without my Sketch files and the site went offline. This is how I got the case study back.
answer: Write down the problem, your decision and what changed first, because you don't need files for that. Then recover old pages from the Wayback Machine, rebuild one flow as a working prototype, record short clips of it, and label everything you recreated.
slug: how-to-write-a-ux-case-study
date: 2026-12-30
topic: case-studies
cover: /assets/images/letters/how-to-write-a-ux-case-study.jpg
coverAlt: "A man fits the last glowing piece into a tall cracked stone page, with more broken pieces on the floor behind him"
keyword: how to write a ux case study
cta: case-study
leadMagnet: case-study
---

When I left EverydayHappy, I never thought to grab my old Sketch files. I'd designed the ads, landing pages, emails and packaging for that brand, and conversion went up 20%. The site has since gone offline. I always wanted to bring that project back, and for years it just felt like a loss.

I'd tried the Wayback Machine before. It was tedious as hell. The landing page was in there with my wording and the products, but the fonts, the background and a lot of the spacing were missing.

I tried again this year with Claude, and it's now [a full case study](/casestudies/everydayhappy/) with videos of the store working. Here's how to write a UX case study for one of your old projects, even if all you have left is what you remember.

## Start with what you remember

Do this before you look for a single screenshot. Write down what was wrong, what you tried, what you decided and what happened after.

I remembered the landing page that won: babies and products together, with a 1‑2‑3 section. That became the middle of the case study.

Rough notes are fine. If you get stuck here, use [The 15 Minute Case Study](/roi-case-study-template/ "roi-skill"). It's a free guide and a Claude skill I made. You paste in your notes and it asks what changed and why you made the calls you made, before you write a sentence. You finish with a draft, and you'll know which screens you need to go find.

If you'd rather fill in a blank structure yourself, use my [UX case study template](/letters/ux-case-study-template/). There are finished ones to copy from in these [UX case study examples](/letters/ux-case-study-examples/).

## Find your old design work in the Wayback Machine

Put the old URL into the [Wayback Machine](https://web.archive.org/) and check more than one date. Some saves are more broken than others.

<!-- dots:lost-files | A web page made of dots falls apart, then a magnifying glass passes over the pieces and they click back into place -->

I'd completely forgotten how many versions of that landing page I made. I only remembered the winner. If you ran tests, the losing versions are worth finding, because they show what you tried before you got there.

It won't have much from behind a login. For that, try:

- Old emails you still have
- Decks you presented
- App store screenshots
- Launch posts and help docs
- Someone you worked with who might have kept something

## Rebuild one flow with Claude

Give Claude whatever you found: screenshots, text, even a photo of a slide. I'd use something like this.

```markdown rebuild-prompt.md
These are screenshots and text from an old page I designed.
Rebuild it as a working HTML prototype.

- Keep the original wording, prices and order.
- Use sample data for anything that looks like a real customer.
- List everything you had to guess, so I can correct it.
```

Go through that list and fix what it got wrong. One flow is plenty. For the store, I did the homepage, a kit page, the cart and checkout.

## Record short videos of the prototype

Screen record yourself clicking through it. I used five clips: the landing page, the store, the mobile store and two emails. This is the store.

<figure style="margin:24px 0">
<video src="/assets/images/case-studies/everydayhappy/store.mp4" poster="/assets/images/case-studies/everydayhappy/store.webp" width="2400" height="1500" controls muted playsinline preload="none" style="display:block;width:100%;height:auto;border-radius:12px" aria-label="The rebuilt EverydayHappy store: a parent opens the Diaper Care Kit, picks a size, adds the free trial and checks out"></video>
<figcaption style="margin-top:10px;font-size:14px;line-height:1.5;color:var(--ds-color-muted)">The banners are my originals, with the type reset. The kit page, cart and checkout are recreated.</figcaption>
</figure>

## Say what you recreated

My captions say which parts are original and which I rebuilt. I also don't have the old dashboards, so the case study says I can't show the baseline behind that 20%.

If the work was confidential, check what you signed before you post any of it.

## Bonus: turn the prototype back into a Figma file

I didn't do this one for EverydayHappy, but I've taken other sites I built with Claude into Figma, and it's a perfect fit here. Once the prototype looks right, import it into Figma as editable layers and you have a source file again. Expect to rename layers and rebuild the components. It still beats redrawing every screen from a blurry screenshot.

## Write the case study in 15 minutes

You can do the first step today, with no files at all. Pick the project, spend five minutes writing down everything you remember, and paste it into [The 15 Minute Case Study](/roi-case-study-template/ "roi-skill"). It'll push you on what changed and why, then turn your answers into a case study you can show your manager or put on your site. Add the screens when you find them.

## UX case study FAQ

### How do you write a UX case study without the original files?

Start with the problem, the decision you made and what changed. Then recover what you can from the Wayback Machine, old emails and decks, rebuild the one flow that shows your decision, and label it as recreated.

### How long should a UX case study be?

Five to seven minutes to read is plenty for most projects. I put a short summary at the top of mine, with the problem, the decision and the impact, for anyone who only has a minute.

### Is it OK to recreate old designs for a case study?

Yes, if you say so. Put it in the caption, keep the original wording where you have it, and don't add results you can't back up.

### Can you write a case study about work under an NDA?

Check what you signed first, and ask if you're not sure. If you get the go-ahead, use sample data, leave out anything that was never public, and write about the decision more than the screens.

### What if you don't have the numbers anymore?

Say that. Use what you can stand behind, like the goal you were given or the result you were told, and be clear about what's missing. There's more on this in my letter on [the ROI of design](/letters/roi-of-design/).
