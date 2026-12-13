---
order: 4
slug: keplers-prebuilt-workflows
title: "Cutting ML project timelines from weeks to days"
seoTitle: "Kepler Prebuilt Workflows: AI Product Design Case Study"
description: "How prebuilt, guided machine learning workflows let business analysts run models without data scientists and cut project time from weeks to days."
eyebrow: "AI/ML · No-code"
subtitle: "Machine learning was locked behind technical skill. Business analysts waited days or weeks on data science to run models they couldn't run themselves."
client: "Stradigi AI"
clientDesc: "Kepler, an ML platform"
role: "Director of Product Design"
focus: "Prebuilt ML workflows"
heroVideo: "/assets/images/case-studies/kepler-gen/gen-e2e.mp4"
poster: "/assets/images/case-studies/kepler-gen/gen-predict.webp"
stats: "Weeks → days|Typical ML project time ;; 0|Lines of code asked of analysts ;; 2|Research tracks: analysts and data scientists"
cta: "case-study"
---

<div class="cs-tldr">
<div><p class="cs-k">The problem</p><p>Analysts were expected to drive decisions with data, but every model ran through data science. Routine questions waited days or weeks.</p></div>
<div><p class="cs-k">The decision</p><p>Turn the data scientists' internal pipelines into one guided flow: pick a question, pick data, pick a target, set a budget. Kepler does the rest.</p></div>
<div><p class="cs-k">The impact</p><p>Typical ML projects went from weeks to days. Analysts ran routine models on their own, and data science got its time back.</p></div>
</div>

<!-- loop:1 -->

## The real constraint

Kepler sat inside an organization with strong data science. Access to models wasn't the problem. Who could actually use them was.

Business analysts were expected to drive decisions with data. The tools required programming, long setup and constant help from data scientists. As demand for insights grew, data science became the bottleneck, and analysts waited days or weeks for a model to be trained, adjusted or rerun.

This was not a tooling gap. It was an access bottleneck.

## My role

As Director of Product Design, I owned the decision to open machine learning workflows to non-technical users without giving up rigor or trust. That meant turning internal data science tools into a guided system analysts could run on their own: the workflow structure, which decisions needed user input, and what complexity to remove.

The goal: analysts run routine models without waiting on data science.

<!-- loop:2 -->

## What we found

We ran two research tracks in parallel.

- **Business analysts:** how they actually made decisions. They spent days waiting on models they couldn't run. The bottleneck was access.
- **Data scientists:** how their internal tools worked, which technical parts could be simplified for analysts, and what had to stay intact for the experts.

The phrase that came up most: "I just need the output. I don't need to understand how it works."

![The analyst user research plan: overview, purpose and interview guide](/wp-content/uploads/2023/11/Rectangle-36-6.webp "<b>Two research tracks.</b> The analyst plan asked how decisions actually got made. A second track asked data scientists what could be hidden without breaking the science.")

<!-- loop:3 -->

## The decision

Productize the existing internal ML pipelines into one linear, guided workflow.

Show analysts only the inputs that change the outcome. Let the platform handle training, validation and deployment. Machine learning moved from a specialist task to an operational one.

The design rule that followed: **every screen had to be answerable by an analyst with no ML background.** If a step needed technical knowledge, we automated it or removed it.

Three principles kept every screen honest to that rule.

<div class="cs-principles">
<div><p class="cs-k"><span>01</span>Start with the question</p><p>Analysts pick what they want to know, like "which customers will churn", not an algorithm. The workflow follows from the question.</p></div>
<div><p class="cs-k"><span>02</span>Hide the machinery</p><p>Splits, missing values, encoding and tuning happen behind the scenes. Kepler says what it handled, then gets out of the way.</p></div>
<div><p class="cs-k"><span>03</span>Never leave them guessing</p><p>Every wait says what's happening, every limit says why, and the product tells you when it's done.</p></div>
</div>

![The original Figma flow: task, data, target, budget, training, best model, deploy, predict and API](/assets/images/case-studies/kepler-gen/figma-flow.webp "<b>The whole flow, in order.</b> Eight steps from a business question to predictions, each tested with analysts before it got a final visual design.")

I rebuilt the flow as a working prototype from the original Figma files, in the original Kepler style, with real data in place of placeholder copy. The clips below are from it.

![Picking a tabular classification workflow, then a dataset; files that can't be used explain why](/assets/images/case-studies/kepler-gen/gen-data.mp4 "<b>Question, then data.</b> Pick the question you're asking, then a dataset. Files Kepler can't use say why, instead of failing three steps later.") ![Choosing churned as the target; the ID column is left out and missing values are explained](/assets/images/case-studies/kepler-gen/gen-target.mp4 "<b>One decision that matters.</b> Choose what to predict. Kepler picks the columns to learn from, leaves out IDs, and explains missing values instead of asking you to clean them.")

<!-- loop:4 -->

## The hard part: waiting

Training a model on a large dataset could take hours. That was the biggest pain point in testing, and we handled it two ways.

1. **A transparent loading screen** that says what's happening at each step, so a long wait doesn't feel like a frozen product.
2. **Notifications, in-app and by email,** when a model finishes training, so analysts can get on with other work instead of watching a progress bar.

![Setting a credit budget on a gauge while expected accuracy and time update](/assets/images/case-studies/kepler-gen/gen-budget.mp4 "<b>A budget, not hyperparameters.</b> Analysts decide how much to spend. Expected accuracy and time update as they drag, so the trade-off is visible before anything runs.")

![Training runs step by step with live model progress, then a notification says the model is ready and the best one is marked](/assets/images/case-studies/kepler-gen/gen-train.mp4 "<b>A wait that explains itself.</b> Each phase is named as it runs, models fill in live, credits tick down. When it's done, a notification and an email say so, and the best model is marked.")

## What shipped

A linear flow that takes an analyst through importing data, training, improving and deploying a model. Each stage is explained as they go, so they finish the process and understand what they did.

![Deploying the best model, scoring a new file of customers, and the API details for developers](/assets/images/case-studies/kepler-gen/gen-predict.mp4 "<b>From model to answer.</b> Deploy, drop in new customers, get a ranked list of who's likely to churn and why. Developers get the same model through the API.")

[Try the interactive prototype](/prototypes/kepler-generator/)

<!-- loop:5 -->

## Results

<!-- cs-chart:keplers-prebuilt-workflows-1 -->

- **Project time cut from weeks to a few days** in typical cases.
- **Analysts ran models on their own,** without waiting on data science for routine work.
- **Data science got its time back** for the problems that actually needed it.

<!-- cs-chart:keplers-prebuilt-workflows-2 -->

## What I learned

Analysts needed to drive outcomes, not understand models. The best design decision was deciding what to hide.
