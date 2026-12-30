---
order: 2
slug: kepler-pipeline-builder
title: "Months to weeks: the pipeline builder that made ML work reusable"
seoTitle: "Kepler Pipeline Builder: ML Pipeline Design Case Study"
description: "How a visual pipeline builder at Stradigi AI turned one-off ML code into reusable blocks and cut client project timelines from months to weeks."
headline: "Every AI project was custom. The problems never were."
eyebrow: "AI/ML · Internal tooling"
subtitle: "Stradigi AI built machine learning for clients, one contract at a time. This is how we stopped the team from solving the same thing twice."
layout: "calm"
client: "Stradigi AI"
clientDesc: "ML agency turned product company"
clientUrl: "https://www.stradigi.ai/"
role: "Director of Product Design"
roleDesc: "Player-coach: led the team, designed and animated"
focus: "Internal pipeline builder"
heroVideo: "/wp-content/uploads/2022/11/TylerWhite-KeplerTeaser-optimized.mp4"
heroCredit: "Promo video: I designed and animated it."
poster: "/wp-content/uploads/2023/11/Screenshot-2023-11-30-at-10.31.29-AM.png"
stats: "Weeks|Client delivery time|rocket|down:From months ;; 30–40|Copies of one notebook|files|Before the builder ;; 6 months|To the first version|calendar ;; 3 teams|Building one tool|users"
cardImage: "/assets/images/case-studies/kepler/cover.webp"
cardClip: "/assets/images/case-studies/kepler/kepler-lab.mp4"
cardMeta: "Kepler · AI/ML pipeline builder"
cta: "case-study"
---

<div class="cs-tldr">
<div><p class="cs-k">The problem</p><p>Every client project rebuilt work the last one had solved. Data scientists juggled 30 to 40 duplicate notebooks with no way to compare or reuse them.</p></div>
<div><p class="cs-k">The decision</p><p>Turn code into reusable blocks on a visual canvas that connect the way data scientists already think through a model.</p></div>
<div><p class="cs-k">The impact</p><p>Client delivery from months to weeks. Every solved problem became a block the next project started with.</p></div>
</div>

<!-- loop:1 -->

## The real cost of rebuilding

Stradigi AI was an ML agency. A dedicated team building custom AI for outside clients, one contract at a time.

Every project looked different, but most used the same kinds of models and hit the same data problems. The team solved them from scratch every time, because nothing from the last project was built to be reused.

You could see the cost on the data scientists' screens. A typical project meant 30 to 40 open Jupyter notebooks, each a slightly different version of the same model. No naming convention. No record of what had been tried. When a client came back with changes, the team often started over.

<figure class="cs-fig" role="img" aria-label="Before: 35 loose copies of the same notebook. After: one pipeline of four connected blocks.">
<!-- cs-dots:notebooks -->
<figcaption><span>30 to 40 copies of the same model</span><span>One pipeline</span></figcaption>
</figure>

The data scientists were good. The way the team worked just never saved what they'd already solved for the next project.

<!-- loop:2 -->

## No way to compare anything

I interviewed the internal data science team about every tool they used, then sat with them and watched them work. Three things stood out.

- Every experiment lived in its own notebook.
- There was no way to compare experiments side by side.
- There was no record of what had already been tried, so client changes meant starting over.

<div class="cs-chat">
<div class="cs-chat__msg"><img class="cs-chat__who" src="/assets/images/case-studies/kepler/avatar-data-scientist.webp" width="40" height="40" alt="Data scientist:"><p>The client came back with changes. I'm starting over.</p></div>
<div class="cs-chat__msg cs-chat__msg--me"><img class="cs-chat__who" src="/assets/images/tyler-white-avatar-v2.jpg" width="40" height="40" alt="Tyler:"><p>Can you go back to the version that worked?</p></div>
<div class="cs-chat__msg"><img class="cs-chat__who" src="/assets/images/case-studies/kepler/avatar-data-scientist.webp" width="40" height="40" alt="Data scientist:"><p>Which of these 30 notebooks was the good one?</p></div>
<p class="cs-chat__by">A data scientist and me, before the builder. Paraphrased from interviews.</p>
</div>

So the goal was to give experiments a structure that's visual, labeled and reusable, without changing how a data scientist thinks through a model.

## A form or a canvas

We had two concepts on the table. A form-based UI: pick a model, fill in the settings, run it. And a node canvas: drag out blocks and wire them together.

<div class="cs-pick">
<div><!-- cs-dots:form --><b>Form</b><span>You already know where you're going</span></div>
<div class="is-picked"><!-- cs-dots:canvas --><b>Canvas</b><span>You find it as you work</span></div>
</div>

The interviews pointed at the canvas. Experiments are exploratory. A data scientist tries something, looks at the result, changes one piece and tries again. A form assumes you already know where you're going. A canvas works more like a painter's, where the picture comes together as you work.

We prototyped both and ran usability tests with the team. The canvas won.

<!-- loop:3 -->

## Turn solved problems into blocks

Build on an open-source, node-based framework and customize it, instead of building the engine from scratch.

The core idea was **blocks**: snippets of code saved as reusable nodes. Data scientists connect blocks the same way they already reasoned through a notebook. Each block is saved and shareable, so the code doesn't disappear into a one-off script.

Three principles guided the builder.

<div class="cs-principles cs-principles--illo">
<div><!-- cs-dots:order --><p class="cs-k">Keep how they think</p><p>Blocks connect in the same order a data scientist reasons through a notebook. No new mental model.</p></div>
<div><!-- cs-dots:stop --><p class="cs-k">Fail loudly</p><p>A wrong connection says why and what to add, before anything runs.</p></div>
<div><!-- cs-dots:library --><p class="cs-k">Solve once</p><p>New code becomes a block in the library, so each project starts further ahead than the last.</p></div>
</div>

The clips below are from a working prototype I rebuilt for this case study. The interface is refreshed; the flows are the originals.

![Creating a pipeline, dropping three blocks anywhere on the canvas, then dragging from port to port to connect them](/assets/images/case-studies/kepler/kepler-build.mp4 "<b>Blocks.</b> Drop blocks anywhere on the canvas. Drag from one block's output dot to another's input to connect them, the way you'd wire a prototype in Figma. Some blocks take or give more than one thing: a split hands out a training set and a test set.")

## Start with the messiest part

We built it in stages: the block concept, wireframes and small proof-of-concept builds, usability tests with the data science team, then iteration on what they told us.

**Data import and cleaning came first.** It's the messiest part of any experiment, because data rarely arrives clean. We shipped a way to visualize incoming data, a table view to inspect it, and cleaning tools that work without leaving the pipeline.

![Visualizing the raw data with missing values in red, then the cleaned output with none](/assets/images/case-studies/kepler/piece-data.mp4 "<b>See the data.</b> Every column gets a histogram. Missing values show in red on the raw data, and disappear once a cleaning block runs upstream. {mid}")

## Make bad connections impossible to miss

Then blocks created a new problem. People liked snapping blocks together. They hated debugging pipelines when blocks were connected wrong. So we built logic into the blocks and added visual cues for which blocks can connect to which. A bad connection now shows an error the moment you make it. After that change, the team trusted the builder with real client projects.

![A random forest refuses a dataframe input, a train/test split block is added, and the connection works](/assets/images/case-studies/kepler/piece-connect.mp4 "<b>Connections that fail loudly.</b> While you drag, every dot that can take the connection lights up blue and the rest go red. A bad drop says what the block needs and what to add between them.") ![A run stops on a missing setting, the field is fixed, then every block runs with live status](/assets/images/case-studies/kepler/piece-status.mp4 "<b>Live run status.</b> Validation catches a missing setting before anything runs. Then each block shows its status as the pipeline executes.")

## Solve it once, reuse it after

The tool needed a process around it. When a client raised a problem, the team checked the library first, reused anything already solved, and only wrote new code for problems nobody had solved yet. That new code became a new block, so the library grew with every project. A companion dashboard showed experiment results and model performance without leaving the workflow.

![Saving a configured block to the project library, then grouping two blocks](/assets/images/case-studies/kepler/kepler-reuse.mp4 "<b>Solved once, reused after.</b> A configured block saves to the Project library for every pipeline in the project. Related steps group together.")

![A 41-block experiment: clicking blocks updates the properties panel, then the view zooms in and the pipeline runs branch by branch](/assets/images/case-studies/kepler/kepler-lab.mp4 "<b>At full size.</b> A real experiment runs 40 blocks or more: several sources, shared prep, models compared side by side. Click any block and the right panel shows its inputs. Independent branches run at the same time.")

<!-- loop:4 -->

## "That's a step backwards"

The data scientists pushed back at first. A visual tool for work they'd always done in code felt like a step backwards.

<div class="cs-chat">
<div class="cs-chat__msg"><img class="cs-chat__who" src="/assets/images/case-studies/kepler/avatar-data-scientist.webp" width="40" height="40" alt="Data scientist:"><p>A visual tool for something I already do in code? That's a step backwards.</p></div>
<div class="cs-chat__msg cs-chat__msg--me"><img class="cs-chat__who" src="/assets/images/tyler-white-avatar-v2.jpg" width="40" height="40" alt="Tyler:"><p>Then build it with me. What's missing?</p></div>
<p class="cs-chat__by">First reaction to the builder. Paraphrased.</p>
</div>

So I brought them into the build. They reviewed blocks, tested early versions and told us what was missing. Once they'd shaped it, they felt heard, and they were bought in.

After six months the team was using it on client work. It wasn't fully polished. On a client-services budget, internal tools rarely get that time.

## What I'd do differently

I'd validate every block with the data science team before shipping it. The features that stuck were the ones we tested with them. The ones we skipped that step on got the lowest adoption.

<!-- loop:5 -->

## Results

<!-- cs-dashboard -->

## What I learned

Data scientists are power users with strong opinions about their workflow. Most of the design work was figuring out which parts of their process to leave alone, then making those parts reusable.
