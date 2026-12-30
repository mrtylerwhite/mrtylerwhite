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
clientUrl: "https://www.stradigi.ai/"
role: "Director of Product Design"
roleDesc: "Player-coach: led the team and designed the product"
focus: "Prebuilt ML workflows"
heroVideo: "/assets/images/case-studies/kepler-gen/gen-e2e.mp4"
poster: "/assets/images/case-studies/kepler-gen/gen-predict.webp"
stats: "Days|Typical ML project time|timer|down:From weeks ;; 0|Lines of code asked of analysts|code ;; 30–40|People interviewed, analysts and data scientists|search"
layout: "calm"
cardImage: "/assets/images/case-studies/kepler-gen/cover.webp"
cardClip: "/assets/images/case-studies/kepler-gen/gen-e2e.mp4"
cardMeta: "Kepler · No-code workflows for analysts"
cta: "case-study"
---

<div class="cs-tldr">
<div><p class="cs-k">The problem</p><p>Analysts were expected to drive decisions with data, but every model ran through data science. Routine questions waited days or weeks.</p></div>
<div><p class="cs-k">The decision</p><p>Turn the data scientists' internal pipelines into one guided flow: pick a question, pick data, pick a target, set a budget. Kepler does the rest.</p></div>
<div><p class="cs-k">The impact</p><p>Typical ML projects went from weeks to days. Analysts ran routine models on their own, and data science got its time back.</p></div>
</div>

<!-- loop:1 -->

## Every model went through data science

Kepler sat inside an organization with strong data science. The models were there. Only data scientists could run them.

Business analysts were expected to drive decisions with data. The tools required programming, long setup and constant help from data scientists. As demand for insights grew, data science became the bottleneck, and analysts waited days or weeks for a model to be trained, adjusted or rerun.

## Open it up without losing trust

As Director of Product Design, I owned the decision to open machine learning workflows to non-technical users without giving up rigor or trust. That meant turning internal data science tools into a guided system analysts could run on their own: the workflow structure, which decisions needed user input, and what complexity to remove.

The goal: analysts run routine models without waiting on data science.

<!-- loop:2 -->

## "I just need the output"

We ran two research tracks in parallel and talked to 30 to 40 people across them.

- **Business analysts:** how they actually made decisions. They spent days waiting on models they couldn't run.
- **Data scientists:** how their internal tools worked, which technical parts could be simplified for analysts, and what had to stay intact for the experts.

One line came up more than any other.

<div class="cs-chat">
<div class="cs-chat__msg"><img class="cs-chat__who" src="/assets/images/case-studies/kepler-gen/avatar-analyst.webp" width="40" height="40" alt="Business analyst:"><p>I just need the output. I don't need to understand how it works.</p></div>
<p class="cs-chat__by">A business analyst. The phrase that came up most in interviews.</p>
</div>

![The analyst user research plan: overview, purpose and interview guide](/wp-content/uploads/2023/11/Rectangle-36-6.webp "<b>Two research tracks.</b> The analyst plan asked how decisions actually got made. A second track asked data scientists what could be hidden without breaking the science.")

<!-- loop:3 -->

## Show only what changes the answer

Productize the existing internal ML pipelines into one linear, guided workflow.

We also looked at progressive disclosure: one screen that reveals more settings as you need them. It put too much in front of people who were new to ML. It also had no good place for the waiting. Training and processing could take hours, and a linear flow gives each wait a step of its own.

Show analysts only the inputs that change the outcome. Let the platform handle training, validation and deployment.

The design rule that followed: **every screen had to be answerable by an analyst with no ML background.** If a step needed technical knowledge, we automated it or removed it.

Three principles came out of that rule.

<div class="cs-principles cs-principles--illo">
<div><!-- cs-dots:order --><p class="cs-k">Start with the question</p><p>Analysts pick a question, like "which customers will churn". The workflow follows from there, and they never have to pick an algorithm.</p></div>
<div><!-- cs-dots:hide --><p class="cs-k">Hide the machinery</p><p>Splits, missing values, encoding and tuning happen behind the scenes. Kepler tells them what it handled.</p></div>
<div><!-- cs-dots:progress --><p class="cs-k">Never leave them guessing</p><p>Every wait says what's happening, every limit says why, and the product tells you when it's done.</p></div>
</div>

![The original Figma flow: task, data, target, budget, training, best model, deploy, predict and API](/assets/images/case-studies/kepler-gen/figma-flow.webp "<b>The whole flow, in order.</b> Eight steps from a business question to predictions.")

I rebuilt the flow as a working prototype from the original Figma files, with realistic sample data in place of placeholder copy. The interface is refreshed; the flow is the original. The clips below are from it.

![Picking a tabular classification workflow, then a dataset; files that can't be used explain why](/assets/images/case-studies/kepler-gen/gen-data.mp4 "<b>Question, then data.</b> Pick the question you're asking, then a dataset. Files Kepler can't use say why, instead of failing three steps later.") ![Choosing churned as the target; the ID column is left out and missing values are explained](/assets/images/case-studies/kepler-gen/gen-target.mp4 "<b>Pick a target.</b> Choose what to predict. Kepler picks the columns to learn from, leaves out IDs, and explains missing values instead of asking you to clean them.")

## From a question to a prediction

A linear flow that takes an analyst through importing data, training, improving and deploying a model. Each stage is explained as they go, so they finish the process and understand what they did.

![Deploying the best model, scoring a new file of customers, and the API details for developers](/assets/images/case-studies/kepler-gen/gen-predict.mp4 "<b>From model to answer.</b> Deploy, drop in new customers, get a ranked list of who's likely to churn and why. Developers get the same model through the API.")

<!-- loop:4 -->

## The hard part: waiting

Training a model on a large dataset could take hours. That was the biggest pain point in testing, and we handled it two ways.

1. **A transparent loading screen** that says what's happening at each step, so a long wait doesn't feel like a frozen product.
2. **Notifications, in-app and by email,** when a model finishes training, so analysts can get on with other work instead of watching a progress bar.

![Setting a credit budget on a gauge while expected accuracy and time update](/assets/images/case-studies/kepler-gen/gen-budget.mp4 "<b>Set a budget.</b> Analysts decide how much to spend. Expected accuracy and time update as they drag, so the trade-off is visible before anything runs.")

![Training runs step by step with live model progress, then a notification says the model is ready and the best one is marked](/assets/images/case-studies/kepler-gen/gen-train.mp4 "<b>Training, step by step.</b> Each phase is named as it runs, models fill in live, credits tick down. When it's done, a notification and an email say so, and the best model is marked.")

<!-- loop:5 -->

## Results

<!-- cs-dashboard -->

## What I learned

Analysts wanted the answer. They didn't need to see how the model got there, so the biggest design call was what to hide.
