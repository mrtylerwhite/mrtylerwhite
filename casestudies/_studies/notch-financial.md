---
order: 1
slug: notch-financial
title: "Cash flow, unstuck: the product decision behind a 30% jump in payment method capture"
seoTitle: "Notch Financial Customer Portal Case Study"
description: "How one access rule in Notch Financial's customer portal raised payment method capture 30% and made supplier cash flow predictable."
eyebrow: "Fintech · B2B AR/AP"
subtitle: "Notch had automation in place, but suppliers were still getting paid late. The fix was a rule the product had never enforced."
client: "Notch Financial"
clientDesc: "B2B AR/AP automation platform"
role: "Product Design Lead"
focus: "Customer portal"
heroVideo: "/wp-content/uploads/2024/08/Payment-Portal-Jul3-optimized.mp4"
poster: "/wp-content/uploads/2024/08/Case-Study-Copy-6-1.jpg"
stats: "+30%|Payment method capture ;; +25%|Cash flow predictability ;; 10–20%|Lower transaction costs ;; 3|Functions shipping one rule"
cta: "case-study"
---

<!-- loop:1 -->

## The real constraint

Notch Financial is an AP and AR automation platform. Suppliers use it to invoice their customers and collect payment.

On paper, the system worked. Invoices went out on time. Reminders were automated. Payments could be processed digitally.

In reality, cash flow was unpredictable.

Most suppliers didn't have a card or bank account on file for their customers. So payments still depended on follow-ups, checks and manual workarounds. The automation existed. Nothing made customers use it.

Here's what that looked like from the supplier's side. Row after row with an empty payment method column, and every empty cell was an invoice someone would have to chase.

![A supplier's customer list in Notch with many customers missing a payment method](/assets/images/case-studies/notch/supplier-customers-before.webp)

Late payments weren't caused by broken flows or missing features. They were caused by a decision the product allowed: **customers could see their invoices without ever committing a payment method.**

This was not an execution problem. It was a decision problem.

<!-- loop:2 -->

## What we found

We interviewed suppliers and went through support tickets to see why payments stayed late with automation in place. Three patterns pointed at the same gap.

- **No gate.** Customers could use the product without ever committing to pay.
- **No digital method on file.** Most customers had only ever paid by check, so suppliers had nothing to charge even when they wanted to.
- **No enforcement.** Automation handled invoicing. Nothing on the product side asked the customer for commitment.

<!-- loop:3 -->

## The decision

Customers could no longer view their invoices without registering a payment method first.

That's it. No new automation. Notch already had that. We closed the gap that let customers opt out of it.

## What shipped

A white-label customer portal that suppliers send to their customers through a branded invite. Every screen was built around that one rule.

**1. Branded invite.** Suppliers trigger it from their dashboard, so customers land in a controlled onboarding flow instead of a raw product signup. Filter to customers with no payment method, select them, send. The invite only counts customers who still need one, so nobody who's already set up gets nagged.

![Supplier dashboard with four customers selected and a Send Payment Portal Invitation action](/assets/images/case-studies/notch/bulk-portal-invite.webp)

**2. Welcome email.** Framed as access to your invoices, not a payment request. That lowers the barrier before the rule kicks in.

**3. Registration.** Adding a payment method is required to continue. A modal blocks invoice access until a card or bank account is on file. It can't be closed. No workarounds, no partial access.

![Welcome email from the supplier, powered by Notch](/assets/images/case-studies/notch/welcome-email.webp) ![Setup Your Payment Method modal blocking the bills page until a method is added](/assets/images/case-studies/notch/payment-method-required.webp)

**4. Shared wallet.** Customers who pay several suppliers store every method in one place, so the second and third capture get easier. Paying bills from four suppliers becomes one overview and one button.

![Customer wallet with a card and a bank account, the card set as default](/assets/images/case-studies/notch/shared-wallet.webp) ![Payment overview grouping selected bills by supplier with one total](/assets/images/case-studies/notch/payment-overview.webp)

**5. Autopay.** Once a method is on file, suppliers turn on autopay with one toggle. The customer's preferred method is preselected. A one-time setup becomes standing collection.

![Supplier turning on AutoPay for a customer, with the preferred card preselected](/assets/images/case-studies/notch/autopay-toggle.webp)

[Try the interactive prototype](/prototypes/notch-portal/)

I rebuilt both sides as a working prototype: the supplier dashboard and the customer portal share one state, so an invite sent on one side lands in the inbox on the other, and a card added by the customer shows up on the supplier's list.

Shipping it took more than a design handoff. The invite, the email and the registration page all had to enforce the same rule, or customers would find the side door. I worked across product, engineering and go-to-market to land it everywhere at once. Support and customer success got the reasoning and a ready answer before launch, so the added friction read as a clear rule instead of a surprise.

<!-- loop:4 -->

## What I'd do differently

I'd put a support-ticket and complaint metric in place before launch, not after. A rule that adds friction on purpose needs a counter-metric from day one. Otherwise you can't tell whether you removed a problem or moved it somewhere else.

<!-- loop:5 -->

## Results

Same customer list, after. Cards on file and AutoPay on, so new invoices collect themselves.

![The supplier's customer list after rollout, with payment methods and AutoPay on file](/assets/images/case-studies/notch/supplier-customers-after.webp)

<!-- cs-chart:notch-financial-1 -->

- **Payment method capture up 30%** after the portal launched.
- **Cash flow predictability up 25%** for suppliers, with fewer outstanding invoices and fewer manual follow-ups.
- **Transaction costs down 10 to 20%** from moving payment infrastructure from Stripe to Adyen in the same cycle.

<!-- cs-chart:notch-financial-2 -->

## What I learned

The biggest fix was one access rule.

Automation without commitment is incomplete. Once payment method capture was enforced, the automation Notch had already built could finally do its job. Most of the attention goes to new features. The highest-leverage fix is usually a decision nobody has revisited.
