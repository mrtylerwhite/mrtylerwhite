---
title: How to write a UX case study when you've lost your Figma files
seoTitle: How to Write a UX Case Study If You Lost Your Figma Files
description: No Figma files, no problem. How I rebuilt a UX case study for a site that went offline, with the Wayback Machine, Claude and a free 15 minute template.
subtitle: Every designer has a project they can't show because the files are gone. I challenged myself to bring mine back anyway.
answer: Write down the problem, your decision and what changed first, because you don't need files for that. Then recover old pages from the Wayback Machine, rebuild one flow as a working prototype, record short clips of it, and label everything you recreated.
slug: how-to-write-a-ux-case-study
date: 2026-12-30
topic: case-studies
cover: /assets/images/letters/how-to-write-a-ux-case-study.jpg
coverAlt: "A man fits the last glowing piece into a tall cracked stone page, with more broken pieces on the floor behind him"
keyword: how to write a ux case study
cta: case-study
leadMagnet: case-study
homeFeatured: true
---

I hear this from designers all the time: "I can't show my old work. I don't have the files."

The usual advice is that you should've grabbed them before you left. Thanks, super helpful. It's also a great way to hear from a lawyer, depending on what you signed.

I had the same problem. So I gave myself a challenge: take the one project I always wished I still had, and turn it into a real case study without opening a single design file.

## The project I left behind

EverydayHappy sold diapers, wipes and shampoo to new parents by subscription. I designed the ads, the landing pages, the emails and the packaging. Conversion went up 20%.

The packaging was the scary part. It was probably my first real packaging job, and our printer didn't do test prints. Their test print was the full run: ten thousand sheets, about five grand, and I had to get it right the first time.

Later we switched to a printer who'd run one sheet. My proof was an iPhone photo of it, taken at an angle, all pixelated. I'm supposed to compare that to the file on my iMac and say yep, looks great, print the rest.

After all that, I left and never thought to grab my Sketch files. The site went offline at some point after that, and for years the whole thing just felt like a loss.

I'd tried the Wayback Machine before, and it was tedious as hell. This year I went back in with Claude. It's now [a full case study](/casestudies/everydayhappy/), with videos of a store that doesn't exist anymore.

This is how to write a UX case study when all you've got left is your memory and an old URL.

## Start with what you remember

Before you go looking for screenshots, open a blank page and write down what was wrong, what you tried, what you decided and what happened after.

I remembered the landing page that won: babies and products together, with a 1‑2‑3 section. That page became the middle of the case study, and I didn't need a file to remember it.

These are the four things I'd write down first, using mine as the example:

- **The problem.** Parents had to trust a brand they'd never heard of with their baby's skin.
- **The decision.** Show the baby and the products together, and make the case in three steps.
- **What happened.** Conversion went up 20% across every funnel and the checkout.
- **What went sideways.** A shipment got held up over the FDA's label rules because the printer made a misprint.

I kept the label problem in the case study even though it's not flattering. When I read a case study where nothing went wrong, I figure they left something out.

If you're staring at the page and nothing's coming, use [The 15 Minute Case Study](/roi-case-study-template/ "roi-skill"). It's a free guide and a Claude skill I made. You paste in your messy notes and it grills you on what changed and why you made the calls you made. It won't let you hide behind "improved the user experience." You finish with a draft, and you'll know which screens you still need to find.

Prefer to do it by hand? Use my [UX case study template](/letters/ux-case-study-template/), or steal from these [UX case study examples](/letters/ux-case-study-examples/).

## Go digging in the Wayback Machine

Put the old URL into the [Wayback Machine](https://web.archive.org/) and check more than one date. Some saves are fine. Some look like the page got hit by a truck. Mine had the wording and the products, but the fonts, the background and a lot of the spacing were gone.

Don't stop at the homepage either. Type `web.archive.org/web/*/yoursite.com/*` with your old domain in it and you'll get a list of every page it saved. That's how you find the landing pages, promo pages and checkout steps nobody linked to. Then open the same page on a few different dates, because an image that's broken in March might be sitting there in June.

Grab the wording first, since that's what usually survives. Then save any image that still loads, and screenshot the whole page even if it looks awful, because Claude can still use it.

<!-- dots:lost-files | A web page made of dots falls apart, then a magnifying glass passes over the pieces and they click back into place -->

I'd completely forgotten how many versions of that landing page I made. I only remembered the winner. If you ran tests, go find the losers, because they show what you tried before you got there. And don't skip the ugly ones. The highest converting ads I've ever made looked the worst. I'm pretty sure one was in Comic Sans, and I'm not joking.

Anything that lived behind a login probably won't be in there. For that, go through your old emails, the decks you presented, app store screenshots, launch posts and help docs. Then text someone you used to work with and ask if they kept anything.

## Pick one decision and cut the rest

Once you start finding things, you'll want to show all of it. I had ads, landing pages, a store, emails, packaging, and a photo of my product shoot: two sheets of packaging board on the office carpet. If I'd shown every version of everything, you'd have closed the tab.

What parents had to get over was trusting a brand they'd never heard of with their baby's skin. So the case study follows one parent from the Facebook ad to the box at their door, and the landing page that won gets the most room.

To find yours, finish this sentence: "People weren't doing X, so I decided Y." If a screen doesn't help explain that, leave it out.

## Rebuild one flow with Claude

This was the tedious part before Claude. Give it everything you found, even a photo of a slide, and ask for a working page.

```markdown rebuild-prompt.md
These are screenshots and text from an old page I designed.
Rebuild it as a working HTML prototype.

- Keep the original wording, prices and order.
- Use sample data for anything that looks like a real customer.
- List everything you had to guess, so I can correct it.
```

Don't skip the last line of that prompt. Claude will make up whatever's missing and won't mention it unless you ask. Go through its list and correct what you remember.

It'll take a few rounds. Go one section at a time and be specific: the headline was bigger, the button was orange, there was a ribbon across the top. It's easier to remember those details when you've got a wrong version in front of you.

If working this way is new to you, I wrote about [designing without Figma](/letters/designing-without-figma/) too.

You only need one flow. For the store, I did the homepage, a kit page, the cart and checkout. Nobody hiring you or promoting you needs to see the settings page.

## Record yourself using it

Click through the prototype and screen record it. I used five clips: the landing page, the store, the mobile store and two emails. This is the store:

<figure style="margin:24px 0">
<video src="/assets/images/case-studies/everydayhappy/store.mp4" poster="/assets/images/case-studies/everydayhappy/store.webp" width="2400" height="1500" controls muted playsinline preload="none" style="display:block;width:100%;height:auto;border-radius:12px" aria-label="The rebuilt EverydayHappy store: a parent opens the Diaper Care Kit, picks a size, adds the free trial and checks out"></video>
<figcaption style="margin-top:10px;font-size:14px;line-height:1.5;color:var(--ds-color-muted)">The banners are my originals, with the type reset. The kit page, cart and checkout are recreated.</figcaption>
</figure>

Then record one where you talk. Take two or three minutes to walk through what was broken, what you decided and why. I hire designers, and right now every portfolio looks vibe coded and every resume has been through AI. It's really hard to tell who I'd actually be working with. If you explain it on video, I can tell.

You'll probably hate watching yourself. I cringed at our first podcast episodes too.

## Admit what you rebuilt

You're going to look at your old work and cringe. That's a good sign. It looks terrible because you've gotten better.

You can clean it up, but say so. My captions tell you which parts are original and which I recreated. I don't have the old dashboards either, so the case study says straight out that I can't show the baseline behind that 20%. I'd rather admit that than get caught making up a chart.

Here's how I labelled mine:

- **The landing page:** the wording and products are original. I filled in the fonts, background and spacing.
- **The cart email:** the headline, message and customer quote are original. The images were lost, so I redesigned the layout.
- **The mobile store:** the offers and prices are original. The screens are redrawn for a newer iPhone.

That's one line per caption, so there's no reason to skip it.

If the work was confidential, check what you signed before you post any of it.

## What if the numbers are gone too?

I get asked this one a lot. "How do I show the value of my work if I never had access to the analytics?"

Use a benchmark. Your product isn't a unique little snowflake. Plenty of companies have shipped the same checkout or onboarding you did, and some of them published what changed. Find a source you trust, link to it, and say what that kind of feature usually moves.

Then be really clear that it's a benchmark. "Features like this usually improve sign ups" is fair. "I improved sign ups by 30%" when you got the 30 from a blog post is lying, and somebody's going to ask you where it came from.

You can also ask. Message the PM or the marketer you worked with and see what they remember. If all they've got is a rough number, use it and say it's rough.

## Bonus: now make the Figma file

If you still want a Figma file, you can make one from the prototype. I didn't do this one for EverydayHappy, but I've taken other sites I built with Claude into Figma, and it's a perfect fit here.

Import the finished prototype as editable layers. You'll be renaming layers and rebuilding components for a bit. It's still faster than redrawing every screen from a blurry screenshot.

## Save your work while you still have access

You're probably working on something right now that you'll want to show in five years.

When you ship it, take ten minutes. Screenshot the before and the after, and screenshot the dashboard while you still have a login. Write down what was broken, what you decided and what changed. Ask what you're allowed to keep, and get the answer in writing. I'm not telling you to walk out with the company's files.

I didn't do any of this at EverydayHappy, which is why I had to go through all of the above.

## Write your UX case study in 15 minutes

You probably thought of a project while you were reading this. Take five minutes and write down everything you remember about it. Paste that into [The 15 Minute Case Study](/roi-case-study-template/ "roi-skill"), answer the questions it throws at you, and you'll have a case study you can show your manager or put on your site. It's free, and you don't need a single file to start.

## UX case study FAQ

### How do you write a UX case study without Figma files?

Start with the problem, the decision you made and what changed. Then recover what you can from the Wayback Machine, old emails and decks, rebuild the one flow that shows your decision, and label it as recreated.

### How long should a UX case study be?

Five to seven minutes to read is plenty for most projects. I put a short summary at the top of mine, with the problem, the decision and the impact, for anyone who only has a minute.

### Is it OK to recreate old designs for a case study?

Yes, if you say so. Put it in the caption, keep the original wording where you have it, and don't add results you can't back up.

### Can you write a case study about work under an NDA?

Check what you signed first, and ask if you're not sure. If you get the go-ahead, use sample data, leave out anything that was never public, and write about the decision more than the screens.

### What if you don't have the numbers anymore?

Say that. Use what you can stand behind, like the goal you were given or the result you were told, and be clear about what's missing. There's more on this in my letter on [the ROI of design](/letters/roi-of-design/).
