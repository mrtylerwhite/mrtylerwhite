---
title: "Funnel analysis: how to find where you're losing customers"
seoTitle: "Funnel Analysis: How to Find Where You're Losing Customers"
socialTitle: We broke analytics. It took me 15 years to figure out why.
description: How to do a funnel analysis in 10 minutes: map every step from visit to paid, find the biggest leak, and price the fix before you buy more traffic. Free Claude skill included.
socialDescription: Every analytics tool gives you forty dashboards and none of them show where people actually go. Here's the funnel analysis view that does.
subtitle: We broke analytics. It took me 15 years to figure out why.
answer: Funnel analysis means mapping every step from first visit to paying customer, counting how many people reach each step, and finding the step where you lose the most people and money. Fix that leak first, before you buy more traffic or redesign the landing page.
slug: funnel-analysis
date: 2026-11-30
topic: case-studies
cover: /assets/images/letters/funnel-analysis.jpg
coverAlt: "A leaking funnel for a funnel analysis: amber light pours down through stacked stone basins from visitors at the top, and a crack spills most of it before it reaches paying customers at the bottom"
keyword: funnel analysis
cta: funnel-simulator
leadMagnet: funnel-simulator
---

I think we broke analytics. It took me 15 years to figure out why.

About 15 years ago I used an email tool called Bronto. It had one view I've been obsessed with ever since.

It was a tree of nodes. Every node showed how many people reached that step, every branch they took, and the conversion rate to the next one. You could see the whole breadth of the funnel on one screen and know in five seconds where the money was leaking.

Then it was gone.

Every analytics tool since, Google Analytics, Mixpanel, all of them, gave me charts and tables instead. Forty dashboards, clunky as hell, and not one of them shows where people actually go.

## What funnel analysis is supposed to show you

A funnel analysis answers one question: where are we losing people, and what is it costing us?

You map every step from first visit to paying customer. You count how many people reach each step. Then you look at the conversion rate between each pair of steps, and the biggest drop is your leak.

That's the view Bronto gave me in five seconds. Most dashboards still can't.

Last Saturday one LinkedIn post sent 357 people to my site. The week before, it was 30.

My dashboard loved it. Big spike, green arrow, everybody's happy.

Then I asked the question that actually matters. How many of those 357 people did anything? And where did the rest go?

The dashboard couldn't tell me. It could tell me which pages got views. It couldn't show me the flow: where people came in, where they went next, and where they quietly left.

That flow is the most important analytics view a product person can have right now. Almost nobody has it.

## The landing page is usually the third-best fix

You know the meeting. Numbers are down, and somebody says it: we should redesign the landing page.

It's the most visible thing, so it gets the vote. Nobody can see the rest of the funnel, so nobody can argue.

So I built the view I'd been missing. Traffic at the top, paying customers at the bottom, marketing and product on one screen.

Here's what it showed on the demo funnel I built it with. A thousand people sign up every month. Only 375 of them ever see why the product is worth paying for. The rest are gone, and the team is arguing about buttons and colors.

Then it ranks every fix by what it's worth.

Number one: three onboarding emails. About $1,400 more a month in recurring revenue, and nobody touched the design.

The landing page redesign everybody wanted? Third.

(Those are demo numbers. Yours will be different, which is the whole point of running your own funnel analysis.)

The loudest person in the room doesn't get to vote anymore. The funnel does.

<!-- offer:funnel-simulator -->

## Why funnel analysis matters more now

Building got fast. You can ship a new landing page, a new onboarding flow or a new email sequence in an afternoon.

So the expensive question moved. The hard part is picking which thing to build. If you can't see the flow, you guess. And most teams guess "more traffic" or "redesign the landing page," because those are the things they can see.

More traffic into a leaky funnel just means more leaking.

You have to [aim at what you're shooting at](/letters/builder-loop/). You can't aim at a leak you can't see.

## What a funnel analysis showed me about my own business

When I ran it on my own business, the first thing it caught was me.

A chunk of my "audience" was in Montreal. That's where I live. I'd been testing my own site and counting myself as traffic. Embarrassing as hell.

The second thing it caught was more useful. My sales weren't coming from blog traffic. They were coming from email subscribers.

That changed what I work on. Less chasing views. More work on turning visitors into subscribers.

This week gave me two live examples.

**Leak one: the spike.** That LinkedIn post brought in 357 visitors in a week, and almost all of them came on day one and day two. By Monday it was back to a trickle. One post can bring in more than a month of normal traffic, and it's gone in about 48 hours. If those people don't land somewhere they can subscribe, the spike is just a nice screenshot.

**Leak two: one extra step.** I sent a Black Friday email asking people to click the option that fit them. 259 people got it. 101 opened it. 4 clicked.

The offer was fine. I added one step, a click to choose, and the funnel lost almost everyone between "opened" and "did something."

You don't see either of those on a page-view chart. You see them the second you draw the flow.

<!-- newsletter -->

## How to do a funnel analysis in 10 minutes

You don't need a tool for a first pass. Grab a notepad.

1. **Write your steps top to bottom.** Visit, sign up, activate, pay. For a newsletter: visit, subscribe, open, click, buy. Keep it to five or six steps.
2. **Put a count next to each one.** Last 30 days. Pull it from Google Analytics, Mixpanel, Stripe, your email tool, wherever it lives. Rough is fine.
3. **Write the conversion rate between each pair.** The count at one step divided by the count at the step before it.
4. **Circle the biggest drop.** That's your leak.
5. **Do the math before you fix anything.** If that one rate moved a few points, how many more people would reach "pay"? Multiply by what a customer is worth.

If your numbers live in Mixpanel, you don't have to click through reports for step 2. Paste this into Claude with the Mixpanel connector, or into Mixpanel's own AI, and swap the brackets for your event names.

```markdown funnel-prompt.md
Pull my funnel for the last 30 days, unique users.

Steps, in order:
1. Visit: [e.g. Page Viewed on the landing page]
2. Sign up: [e.g. Sign Up Completed]
3. Activate: [the first action that shows they get it]
4. Pay: [e.g. Subscription Started]

For each step, show how many people reached it and the
conversion rate from the step before.

Exclude internal traffic: [my city, IP or email domain].

Then tell me which step has the biggest drop, and how many
more people would reach "Pay" if that one rate went up 5 points.
```

One rule before you start: take yourself out of the numbers. Filter out your own city or your own IP. I learned that one the embarrassing way.

## Funnel analysis example

<!-- figure:funnel-example -->

Here's an example with made-up numbers:

- 1,000 visitors a month
- 10% sign up: 100 people
- 40% of those activate: 40 people
- 15% of those pay: 6 customers

Double your traffic and you get 12 customers. That's usually expensive.

Or move activation from 40% to 60%, and you get 9 customers without buying a single extra visitor.

Now you know which fix deserves the next week. And you can say it in one sentence to anyone who asks why you're working on onboarding instead of ads. If you want the dollar version, I walk through [the math for one feature](/letters/roi-of-design/) here. And if you need to bring this into a planning meeting, these are the [UX metrics that make it into the exec deck](/letters/ux-metrics/).

## A free funnel analysis tool for Claude

I turned the whole thing into a free Claude skill. It's called the Funnel Simulator.

- **It maps your entire funnel as nodes.** Marketing pages, landing pages, email drip campaigns and onboarding inside the product, all on one screen.
- **It pulls your real numbers.** Connect Google Analytics, Mixpanel or Stripe, or type in what you know and skip what you don't.
- **It ranks every fix by what it's worth.** The insights tab suggests changes for your funnel, and you can apply one to see what it would do before anyone builds anything.
- **It shows the business at the bottom.** Visitors, sign-ups, activations, LTV to CAC, and what your customers are actually worth.

It's the Bronto view I've been missing for 15 years, built for your funnel. Bring it to your next planning meeting and watch the landing page debate end.

**[Get the free Funnel Simulator →](/funnel-simulator/?utm_source=site&utm_medium=letter&utm_campaign=funnel-analysis)**

Run it before you buy one more ad, write one more post or redesign one more page. Find the leak first. Then aim.

## Funnel analysis FAQ

### What is funnel analysis?

Funnel analysis is mapping every step a person takes from first visit to paying customer, counting how many people reach each step, and measuring the conversion rate between steps. The step with the biggest drop is where you're losing the most people and money.

### How do you calculate funnel conversion rate?

Divide the number of people who reached a step by the number who reached the step before it. 40 people activated out of 100 who signed up is a 40% conversion rate for that step. Your overall conversion rate is paying customers divided by visitors.

### What steps should a funnel analysis include?

Five or six is plenty. For a SaaS product: visit, sign up, activate, pay, and stay. For a newsletter or creator business: visit, subscribe, open, click, buy. More steps than that and the leak gets harder to see.

### Should I fix my funnel or buy more traffic?

Find the biggest leak first. More traffic into a leaky funnel just means more leaking. In the example above, doubling traffic gets you 6 more customers, while fixing activation gets you 3 more without paying for a single extra visitor.

### What tools can I use for funnel analysis?

Google Analytics, Mixpanel, Stripe and your email tool each hold part of the numbers. The hard part is seeing them in one place. The free Funnel Simulator is a Claude skill that pulls them into one view and ranks every fix by revenue.

### How often should I run a funnel analysis?

Once a month, and any time someone proposes a redesign or more ad spend. It takes 10 minutes on paper and it settles the argument before the work starts.

<!-- cta -->
