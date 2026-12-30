---
order: 1
slug: notch-financial
title: "Cash flow, unstuck: the access rule that got customers to put a payment method on file"
seoTitle: "Notch Financial Customer Portal Case Study"
description: "How one access rule in Notch Financial's customer portal got customers to put a payment method on file, so suppliers stopped chasing checks."
eyebrow: "Fintech · B2B AR/AP"
subtitle: "Notch had automation in place, but suppliers were still getting paid late. The fix was a rule the product had never enforced."
client: "Notch Financial"
clientDesc: "B2B AR/AP automation platform"
clientUrl: "https://www.notch.financial/"
role: "Senior Product Designer, acting PM"
focus: "Customer portal"
heroVideo: "/wp-content/uploads/2024/08/Payment-Portal-Jul3-optimized.mp4"
heroCredit: "Promo video: I designed and animated it."
poster: "/wp-content/uploads/2024/08/Case-Study-Copy-6-1.jpg"
stats: "+30%|Payment method capture|credit-card|up:Reported, first two months ;; +25%|Cash flow predictability|trending-up|up:For suppliers ;; 10–20%|Lower transaction costs|receipt|down:Per transaction ;; 3|Functions shipping one rule|layers"
layout: "calm"
cardImage: "/assets/images/case-studies/notch/autopay-toggle.webp"
cardClip: "/assets/images/case-studies/notch/autopay-toggle.mp4"
cardMeta: "Notch Financial · Fintech payments portal"
cta: "case-study"
---

<div class="cs-tldr">
<div><p class="cs-k">The problem</p><p>Suppliers had automated invoicing, but most customers had no card or bank account on file. Payments still waited on checks and follow-ups.</p></div>
<div><p class="cs-k">The decision</p><p>Customers register a payment method before they can see their invoices. One access rule, enforced across the invite, the email and sign-up.</p></div>
<div><p class="cs-k">The impact</p><p>Reported results: payment method capture up 30% in the first two months, and cash flow predictability up 25% for suppliers.</p></div>
</div>

<!-- loop:1 -->

## Automated invoices, still paid by check

Notch Financial is an AP and AR automation platform. Suppliers use it to invoice their customers and collect payment.

On paper, the system worked. Invoices went out on time. Reminders were automated. Payments could be processed digitally.

In reality, cash flow was unpredictable.

Most suppliers didn't have a card or bank account on file for their customers. So payments still depended on follow-ups, checks and manual workarounds. That wasn't only Notch: in 2022, a third of B2B payments in the US and Canada were [still made by check](https://www.jpmorgan.com/content/dam/jpm/treasury-services/documents/digital-payments-survey.pdf). The automation existed. Nothing made customers use it.

Here's what that looked like from the supplier's side. Row after row with an empty payment method column, and every empty cell was an invoice someone would have to chase.

![A supplier's customer list in Notch with many customers missing a payment method](/assets/images/case-studies/notch/supplier-customers-before.mp4 "<b>Before.</b> Filtering to customers with no payment method shows how much of the list still pays by check.")

The flows worked and the features were there. The late payments came from one thing the product allowed: **customers could see their invoices without ever putting a payment method on file.**

I joined as the senior product designer. The head of product quit my first week, so I took on the PM role too.

<!-- loop:2 -->

## Suppliers had nothing to charge

I interviewed seven to ten suppliers and went through support tickets to see why payments stayed late with automation in place. One thing came up in almost every conversation: suppliers were busy, and most of them did more than one job. Whatever they did in Notch had to pay off fast.

Three patterns pointed at the same gap.

- **No gate.** Customers could use the product without ever committing to pay.
- **No digital method on file.** Most customers had only ever paid by check, so suppliers had nothing to charge even when they wanted to.
- **No enforcement.** Automation handled invoicing. Nothing on the product side asked the customer for commitment.

## Chase, nudge or gate

We had three paths, and we weighed each one against the cost to build.

1. **Keep chasing.** Leave the product as it was and keep following up on old invoices by email. Cheapest to build, and it was the friction we were trying to remove.
2. **A soft gate.** Keep the portal open and lock only certain data until a customer added a payment method. Less friction up front, but the ask would be easy to skip.
3. **A gate up front.** Make the payment method the first step. The incentive was the portal itself: every invoice from every supplier in one place.

I argued for the gate up front. Putting the ask first, with a clear reason to say yes, was the version most likely to convert.

<!-- loop:3 -->

## Add a payment method, then see your invoices

Customers could no longer view their invoices without registering a payment method first.

Notch already had the automation. The rule closed the gap that let customers skip it.

Every screen followed three principles.

<div class="cs-principles cs-principles--illo">
<div><!-- cs-dots:gate --><p class="cs-k">Commit first</p><p>Nothing past the gate until a payment method is on file.</p></div>
<div><!-- cs-dots:access --><p class="cs-k">Lead with access</p><p>Every touchpoint opens with what the customer gets: their invoices in one place. The ask comes second.</p></div>
<div><!-- cs-dots:library --><p class="cs-k">Set up once</p><p>One wallet across suppliers and one AutoPay toggle, so a single setup keeps paying.</p></div>
</div>

## One rule, enforced at every step

A white-label customer portal that suppliers send to their customers through a branded invite. Every screen was built around that one rule.

**1. Branded invite.** Suppliers trigger it from their dashboard, so customers start in an onboarding flow the supplier controls. Filter to customers with no payment method, select them, send. The invite only counts customers who still need one, so nobody who's already set up gets nagged.

![Supplier dashboard with four customers selected and a Send Payment Portal Invitation action](/assets/images/case-studies/notch/bulk-portal-invite.mp4 "<b>Step 1 · Invite.</b> Select the customers with nothing on file and send them all the branded invite at once.")

**2. Welcome email.** It leads with access to your invoices. The payment ask comes after the customer is already in.

**3. Registration.** Adding a payment method is required to continue. A modal blocks invoice access until a card or bank account is on file, and it can't be closed.

![Welcome email from the supplier, powered by Notch](/assets/images/case-studies/notch/welcome-email.mp4 "<b>Step 2 · Welcome email.</b> The email sells access to invoices, then hands off to a short sign-up.") ![Setup Your Payment Method modal blocking the bills page until a method is added](/assets/images/case-studies/notch/payment-method-required.mp4 "<b>Step 3 · The rule.</b> The setup modal can&#39;t be dismissed. A card or bank account unlocks the bills.")

**4. Shared wallet.** Customers who pay several suppliers store every method in one place, so the second and third capture get easier. Paying bills from four suppliers becomes one overview and one button.

![Customer wallet with a card and a bank account, the card set as default](/assets/images/case-studies/notch/shared-wallet.mp4 "<b>Step 4 · Shared wallet.</b> A bank account added through Stripe sits beside the card, and either can be the default.") ![Payment overview grouping selected bills by supplier with one total](/assets/images/case-studies/notch/payment-overview.mp4 "<b>Paying several suppliers.</b> Selected bills group by supplier, credits apply, and one button pays them all.")

**5. Autopay.** Once a method is on file, suppliers turn on autopay with one toggle. The customer's preferred method is preselected. After that, invoices collect on their own.

![Supplier turning on AutoPay for a customer, with the preferred card preselected](/assets/images/case-studies/notch/autopay-toggle.mp4 "<b>Step 5 · AutoPay.</b> The supplier flips one toggle. The customer&#39;s preferred method is already selected.")

I rebuilt both sides as a working prototype: the supplier dashboard and the customer portal share one state, so an invite sent on one side lands in the inbox on the other, and a card added by the customer shows up on the supplier's list.

The invite, the email and the registration page all had to enforce the same rule, or customers would find a way around it. I worked with product, engineering and go-to-market to ship it everywhere at once. Before launch, support and customer success got the reasoning and a ready answer, so customers who pushed back heard a clear explanation.

<!-- loop:4 -->

## Some suppliers pushed back

They didn't want anything standing between their customers and their invoices. We took the expert position: we led with the outcome and recommended the rule instead of offering it as a setting. Suppliers who still didn't want it stayed out of the rollout, and we showed them the results from the suppliers who opted in.

## What I'd do differently

I'd put a support-ticket and complaint metric in place before launch, not after. A rule that adds friction on purpose needs a counter-metric from day one. Without it, we couldn't tell if the gate fixed the problem or just pushed it into the support queue.

<!-- loop:5 -->

## Results

Same customer list, after. Cards on file and AutoPay on, so new invoices collect themselves.

**How we measured it.** Google Analytics was the only tracking when I joined, so I pushed for something better. Over the first two months, we tracked portal invites sent against logins and payment methods collected, and I set our target from desk research on similar strategies.

The +30% is the result we reported. I was there about six months and I don't have the baseline behind it anymore, so read it as direction, not a precise measurement. Next time the baseline gets written down before anything ships.

![The supplier's customer list after rollout, with payment methods and AutoPay on file](/assets/images/case-studies/notch/supplier-customers-after.mp4 "<b>After.</b> Filtered to AutoPay on: new invoices now collect without a follow-up.")

<!-- cs-dashboard -->

## What I learned

The biggest fix was one access rule.

Notch had already built the automation. It only started paying off once customers had to put a payment method on file. Before I design something new now, I check which rules the product never enforced.
