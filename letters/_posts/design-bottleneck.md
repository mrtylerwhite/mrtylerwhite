---
title: Design became the bottleneck. Here's how to fix it in one meeting
seoTitle: Is Design the Bottleneck? How Designers Fix It
description: Engineering ships in days now, so every team waits on design. Why the real bottleneck is a decision nobody made, and the 60-minute meeting that fixes it.
subtitle: Engineering ships in days now, and everyone's waiting on you. The slow part is a decision nobody made before the build started. Here's how to make it in one hour.
answer: Design looks like the bottleneck when the team starts building before anyone agrees on the problem, the time budget and the scope. AI made building fast, so that missing decision is now the slowest step. Fix it with a 60-minute kickoff before anyone opens Figma, and leave with one decision sentence the whole team can repeat back.
slug: design-bottleneck
date: 2026-12-20
topic: kickoffs
cover: /assets/images/letters/design-bottleneck.jpg
coverAlt: "A man draws a line of amber light across a blank stone slab that plugs the neck of a giant glowing hourglass, and the sand starts to fall through"
keyword: design bottleneck
cta: builder-kickoff
readerOffer: builder-kickoff
leadMagnet: builder-loop
source: 27739632
draft: true
---

You know this week.

Engineering ships a feature in four days with AI. The PM wants the next one yesterday. Standup ends with the same question it ended with on Monday: "Where are we on design?"

And somehow it's you. You're the reason things are slow.

Here's the part nobody says out loud. You're the first person in the process who has to make a call the team never made.

## Why design became the bottleneck

You've been on this road trip. Five people in the car and nobody picked a restaurant. Somebody says "anywhere's fine." The driver circles for 20 minutes, everyone gets hangry, and somehow it's the driver's fault.

That's design on most teams right now.

Engineering can build almost anything fast, so the hard part left is deciding what to build. When nobody decides, it lands on the person drawing the screens. Every review turns into another lap around the block.

"Can we try a sidebar?"

"What if it's a modal?"

"Leadership wants to see three options."

Every one of those is a decision nobody made before the work started.

## AI removed the place this problem used to hide

When a build took six weeks, nobody noticed that the team never agreed on what it was. There was time to figure it out along the way. Design and engineering worked it out in parallel, and the missing decision got absorbed into the schedule.

Now engineering can build it in four days. The only thing left on the critical path is the decision. Guess whose desk that shit lands on. It shows up dressed as "can you mock a few options?"

Moving faster in Figma doesn't fix that. I [prototype with AI](/letters/ai-prototyping-workflow/) all the time, and it makes the problem worse if you skip the decision. Ten fast options for a question nobody agreed on is just ten more things to argue about.

## Signs your team skipped the decision

You've seen at least one of these this month:

- **Option requests with no criteria.** "Show me three directions" with no number any of them is supposed to move.
- **Reviews that reopen the scope.** Someone who skipped the kickoff asks for a dashboard view in the final review.
- **Engineering finds the constraints after handoff.** The design you were proud of turns out to need an API that doesn't exist.
- **The deadline was set by someone who wasn't in the room.** And nobody wrote down what gets cut to hit it.
- **You redo the work after handoff.** Three weeks later, you're redoing the whole thing.

Every one of those traces back to scope nobody locked. It's [scope creep](/letters/scope-creep/) with a head start.

And the later a decision gets made, the more it costs to make it.

<!-- figure:kickoff-cost-bars -->

## What I did as the only designer on a new product

When I joined a brand new product as the only designer, I didn't open Figma my first week. I booked a one-on-one with every developer and asked one question: what's painful right now from the design side?

Their answers told me where to start. We shipped in six months, and it did $1.1M in ARR its first year.

Years later I turned that into a proper session. The first time I ran it properly, I designed the whole feature the next day and presented it the day after. PMs, engineers, everyone. Zero pushback.

I'll be honest, that's the extreme case. Most of the time it just saves you the fight you'd have three weeks later.

## The 60-minute fix

It's boring as hell and it works. One hour, everyone in one room, before anyone opens Figma. I call it a [project kickoff meeting](/letters/project-kickoff-meeting/), and it has four parts.

<!-- figure:kickoff-questions -->

### 1. Get the right people in the room

The PM brings the why and the number this should move. The engineering lead brings what's actually true about the system. You run it.

Name one decision maker before you start. If the engineering lead can't make it, reschedule. A kickoff without engineering is a wish list.

<!-- figure:kickoff-room -->

### 2. Agree on the time budget first

Before anyone pitches a solution, ask one question: are we giving this one week or four?

Pick a number and treat it as fixed. Every idea after that has to fit inside it. That one move turns a brainstorm into a decision, because now "can we also add" has a cost everyone can see.

### 3. Cut scope out loud

Sort every idea into in, maybe or out. Then name three things you're definitely not building this cycle.

Those three save you three weeks later, when someone says "while we're in there…"

### 4. Write the decision sentence

Everything ends in one sentence:

> We will ship X for Y by Z, without A, B or C.

Here's a made-up one: "We will ship a self-serve invite flow for new workspace admins so they can add 1 to 3 teammates in under 60 seconds, within two weeks, without roles, SSO or bulk import."

Bulk import was the loudest request in the room. It's also a month of work, and now everyone knows why it's out.

If you record the meeting, the transcript can do most of the writing afterwards. That's how I turn a kickoff into a first-draft PRD the same day instead of starting from a blank doc.

<!-- figure:kickoff-transcript -->

## What if leadership already made the call?

Sometimes there's no kickoff to run. Leadership already picked the feature and your job is to execute.

Run it anyway, to put the call on record. Write the decision sentence yourself and send it back to whoever made the call:

> Here's what I understand we're building, and what we're not. What number should this move?

If they have an answer, great. Now it's in writing, and every review after this has something to point at.

If they don't, you just found out nobody knows what this thing is for. Better to find that out before you build the damn thing than after.

## Stop being the bottleneck by owning the decision

The fastest designers I know get the room to decide before the first frame exists. Once the decision is made, design is usually the quick part.

So next time someone calls design the bottleneck, ask to see the decision sentence. Most of the time there isn't one.

If the room can't fill it in, you don't have a decision yet. You just had a meeting.

## Design bottleneck FAQ

### Why is design the bottleneck now?

AI made building fast, so the slowest step is now deciding what to build. When a team skips that decision, it lands on design, because the designer is the first person who has to commit to a specific answer on screen.

### How do designers stop being the bottleneck?

Get the decision made before the design work starts. Run a 60-minute kickoff with product and engineering, agree on the time budget and the scope, and leave with one decision sentence the whole team can repeat back. Design gets faster when it stops absorbing decisions nobody made.

### Should designers just use AI to move faster?

Use it, but after the decision. AI makes options cheap, so without an agreed problem and time budget you end up with more options to argue about. With a decision sentence in place, AI prototyping speeds up the part that should be fast.

### What is a decision sentence?

One line that captures the scope call: "We will ship X for Y by Z, without A, B or C." It names what you're building, who it's for, when it ships and what's deliberately out. If the team can't fill it in, the kickoff isn't finished.

### Who should run the kickoff meeting?

The designer, in most teams. You're the one who needs the decision to do your job, and running the room puts you in the conversation where the scope actually gets set.
