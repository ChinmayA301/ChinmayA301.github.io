---
layout: post
title: "Everyone Is Building AI Agents. Is Anyone Keeping Their Customers?"
topic: data-decisions
date: 2026-12-07
author: "Chinmay Arora"
description: "What retention and workflow studies actually measure, and one worked Aegis Recommend example for deciding whether to reuse, buy, build, or skip AI."
summary: "The study finds a retention gap in one subscription dataset, but no market-wide answer about agent churn. Its workflow and sourcing audits show what to compare before buying. A fictional clinic puts Aegis Recommend’s reuse, buy, build, or skip decision to work."
categories: [AI Evaluation, Product Economics]
tags: [AI Agents, Customer Retention, Workflow Benchmarking, Cost per Successful Task, AI Readiness, Aegis Recommend, AI Governance]
content_type: "research_study"
content_label: "Research Study & Worked Example"
search_phrase: "AI agent retention and cost per successful task"
positioning_note: "The retention benchmarks and synthetic workflow tests measure different outcomes. The clinic is fictional; its figures are assumptions, not clinical results or vendor prices."
permalink: /blog/everyone-is-building-ai-agents/
toc: true
draft: false
schema_type: "TechArticle"
---

On my laptop, I kept trying to hand work off to software: sort my notes, help me research roles, take a repetitive step out of a workflow, generate an interface for a task that didn’t need a whole app. Later I saw products pitched around some of the same jobs. I was less interested in who thought of them first than in what happened after the demo. When the work came back a week later, did anyone open the tool again?

Picture a recruiting coordinator on Friday afternoon. The agent says the hiring brief is ready. She spots a claim she can’t find in the source notes, pulls up the applicant tracker, and checks the rest line by line. The run is over. The work isn’t. If she reaches for the old checklist on Monday, the useful question is what it took to finish the brief, not whether the agent said it was done.

That’s the question behind my adoption study, [*The AI Agent Paradox* (AEGIS-R-003, v0.2)](https://github.com/ChinmayA301/blog-artifacts/tree/main/aegis-r-003). It’s also where **Aegis Recommend**, the newest feature in my [Aegis readiness work](https://checkaegis.com/#solutions), picks up: given one actual job, should a team reuse what it has, buy a specialist tool, build something, or skip AI?

## A launch, a renewal, and a finished job

The app-store shelf has gotten crowded. Appfigures data reported in [RevenueCat’s *State of Subscription Apps 2026*](https://www.revenuecat.com/state-of-subscription-apps) puts new monthly subscription-app launches at about 2,000 in January 2022 and more than 14,700 in January 2026. Those are subscription apps, not agent launches. Separately, about two in ten respondents to [McKinsey’s 2026 survey](https://www.mckinsey.com/capabilities/quantumblack/our-insights/the-state-of-ai) said their organization was scaling AI agents across the enterprise. Neither measure tells us how many independent agent products won renewals.

At the billing desk there’s a narrower signal. In RevenueCat’s dataset, the 12-month retention benchmark for AI apps on monthly plans was 6.1%, versus 9.5% for non-AI apps; for annual plans it was 21.1% versus 30.7%. The comparison doesn’t adjust for differences such as app age, category, or acquisition channel. A [follow-up from the same provider](https://www.revenuecat.com/blog/growth/ai-app-retention-study) found an AI-app group selected for high retention that matched the annual non-AI benchmark. There’s a gap in the platform data; there’s no basis here to call it the churn rate for agents or say AI caused it.

At a researcher’s desk, usage and completed work can move at different speeds. In the randomized study [*Coding Agents in the Social Sciences*](https://www.anthropic.com/research/working-papers/2026-03/coding-agents-in-the-social-sciences.pdf), quantitative social scientists offered Claude Code access and a tutorial started more empirical projects. At six months, the researchers detected no increase in papers posted or submitted. Starting more projects may be useful. It still isn’t the same outcome as finishing more papers.

## The tool gets used. Who gets paid?

At an advisor’s desk, an internal assistant can look like any other AI product. On the procurement ledger it might be a tool the bank built, with a separate bill for the model or hosting. [Morgan Stanley’s advisor assistant](https://www.morganstanley.com/press-releases/key-milestone-in-innovation-journey-with-openai), built with OpenAI, illustrates why the distinction matters: a documented relationship with a model supplier doesn’t tell us what the bank paid or establish a sale for an independent application vendor. The study’s [sourcing addendum](https://github.com/ChinmayA301/blog-artifacts/blob/main/aegis-r-003/Internal-builds-and-platform-substitution.md#adoption-and-who-gets-paid) separates standalone purchases, bundled features, internal builds, and hybrids. The available surveys don’t tell us what share of repeat production workflows carries a separate specialist subscription.

In the calendar tab, a booking link may already be part of a tool you pay for. That can cover a solo scheduling job without covering a sales team’s round-robin routing. In the study’s [overlap audit](https://github.com/ChinmayA301/blog-artifacts/blob/main/aegis-r-003/Internal-builds-and-platform-substitution.md#twelve-product-platform-feature-audit), six of 12 selected product–job pairs had a documented provider match for the narrow task. The count drops to five if you hold back the shopping match until account, connector, and geography are checked. That’s a shortlist of alternatives to test, not a measure of users switching or subscriptions lost.

## What my study could actually test

In the [AEGIS-R-003 workflow benchmark](https://github.com/ChinmayA301/blog-artifacts/blob/main/aegis-r-003/Research-report.md#reviews-and-workflow-tests), I gave the same 60 synthetic cases to deterministic rules and to an on-device language model in two configurations. The rules got 60 out of 60 exact matches; the model got 15 with direct prompts and 18 with named fields and worked examples. Both model configurations got all 12 fixed-format extraction cases right. The tasks included calendar conflicts, job filters, inbox labels, invoice extraction, and ledger totals. They were deliberately structured: the fields needed to make a decision were already there. The result is a reason to test a conventional baseline on those jobs, not a ranking of agents or an argument against using a model on messy text.

The [app-store review audit](https://github.com/ChinmayA301/blog-artifacts/blob/main/aegis-r-003/Research-report.md#reviews-and-workflow-tests) found keyword matches in 44 of 360 sampled reviews. Execution friction (14 flags) and low-value language (13) were the most common; only two records matched the exit pattern. The flags weren’t validated exit events, and I couldn’t link reviewers to usage or billing histories. If a customer stops opening an app, a keyword match can’t tell me whether the tool failed or the job simply ended.

The [six-case recommendation exercise](https://github.com/ChinmayA301/blog-artifacts/blob/main/aegis-r-003/recommendation-pilot.csv) also gave me a boundary. Aegis rules and an on-device language model each picked feasible options in all six cases. The rules received analyst-coded eligibility; the model inferred it from a fixed web evidence packet. I captured directory options for three cases, and two of those met the constraints. Three cases without coverage are not three wrong recommendations. The exercise didn’t show that Aegis makes better choices than the model or that either improves what happens after the purchase.

The study’s [cost sensitivity grid](https://github.com/ChinmayA301/blog-artifacts/blob/main/aegis-r-003/cost-sensitivity.csv) gives a reason not to stop at the shortlist. Manual work, reuse, buy, and build each came out cheapest somewhere across 45 modeled scenarios. These were assumptions about volume, labor rates, and setup amortization, not measured savings. At the operator’s desk, the useful question is which costs land on this team and what they get for them. Here’s one way to work that out before signing a contract.

## One clinic, four options

In this fictional clinic, a nurse types a long intake note into the electronic health record. The doctor wants a short summary she can check against the original. The manager asks, “We already pay for a couple of personal ChatGPT accounts. Can we use those?” The clinic puts **$400 a month** on the table, but hasn’t said whether it covers just the bills or the team’s time too. It also hasn’t said how many notes come through each day.

The task is drafting from free text, with a clinician reviewing every summary. The tool may suggest text; it may not write to the chart, send anything, or make a clinical decision. For this case, software that processes electronic protected health information on the clinic’s behalf must be covered by a signed business associate agreement (BAA) for the exact service and use. [HHS’s cloud-computing guidance](https://www.hhs.gov/hipaa/for-professionals/special-topics/health-information-technology/cloud-computing/index.html) explains the BAA requirement and the other obligations that remain. The clinic’s existing personal accounts do not have that agreement for this use. **Reuse is out before scoring.** No discount can make up for failing a mandatory constraint.

| Option | What I’d put in the decision record |
| --- | --- |
| Reuse the personal accounts | Excluded for this use: no applicable signed BAA. Check whether the clinic already has an approved tool on another plan before adding a subscription. |
| Buy clinical documentation software | Shortlist a fictional specialist for a pilot, conditional on verifying the agreement, covered services, and data handling. |
| Build a custom summarizer | Consider only with an approved deployment and a maintainer; this clinic has no engineering staff. |
| Skip AI | Try a structured intake template in the existing record system. Measure whether it saves the doctor time without just moving work to the nurse. |

For the two AI options still worth comparing, I used nine criteria on a 0–4 scale. The score is the weighted sum of the ratings divided by four. The weights sum to 100; they’re judgment calls for the walkthrough, not estimates learned from the study.

| Criterion (weight) | Buy | Build |
| --- | ---: | ---: |
| Functional fit (20) | 3 | 3 |
| Expected reliability (20) | 2 | 2 |
| Total cost (15) | 3 | 1 |
| Oversight burden (10) | 2 | 2 |
| Setup effort (8) | 3 | 0 |
| Fit with staff skills (8) | 3 | 0 |
| Maintainability (7) | 3 | 1 |
| Compliance fit once mandatory checks clear (7) | 3 | 2 |
| Expected improvement (5) | 2 | 2 |
| **Illustrative score out of 100** | **66.25** | **41.5** |

Build loses on staffing, setup, and maintenance, not on an assumed gap in model quality. I’d record evidence confidence separately: the fictional specialist’s accuracy and BAA availability are vendor assertions in this example. An assertion that a BAA is available can justify a follow-up with procurement. It can’t authorize a single upload.

## Cost per accepted summary

On the clinic’s budget sheet, three seats at an assumed $99 each come to $297 a month; monthly administration adds $50. That’s $347 before one-time setup, clinical review, or rework. The $400 cap could cover those recurring items. If it covers the full workflow, this proposal doesn’t fit, even at the higher volume below.

| First-year cost · illustrative USD | 20 notes/day | 3 notes/day |
| --- | ---: | ---: |
| Subscription | $3,564 | $3,564 |
| Usage fees | $0 | $0 |
| Setup and training | $1,500 | $1,500 |
| Administration | $600 | $600 |
| Clinician review | $7,200 | $1,800 |
| Error correction | $1,200 | $1,200 |
| **Total** | **$14,064** | **$8,664** |

The model holds seats, setup, administration, and the rework allowance fixed so we can see what happens when volume and review time change. At both volumes, assume 250 working days and a 95% first-pass acceptance rate: no material fact needs correcting or adding. Divide the full cost, including failed attempts and rework, by the expected number of first-pass acceptances. At 20 notes a day that’s 4,750 acceptances and **$2.96 per accepted summary**. At three notes a day it’s about 713 expected acceptances and **$12.16 per accepted summary**, using the unrounded expectation.

If an accepted summary saves two minutes of the doctor’s time at $150 an hour, that time is worth about **$5**. Here, the two minutes are credited before the separate review and correction costs in the table; the pilot should measure the full handoff so it doesn’t count review twice. Freed time is capacity, not cash in the bank. At 20 notes a day, the assumptions justify **piloting the buy option against the template**, provided the contract, safeguards, and budget clear. At three a day, the AI option costs more than the assumed time it frees; **start with the template**. The template may need setup or staff time, even if it adds no software fee.

## The recommendation becomes a test plan

At the end of the meeting I’d want what the [Aegis Recommend research requirements](https://github.com/ChinmayA301/blog-artifacts/blob/main/aegis-r-003/Aegis-requirements.md#decision-contract) describe: a record of what was ruled out and why, what the surviving options cost, which claims are verified or vendor-reported, and which assumptions could flip the answer. For the clinic, the first missing fact is note volume. The first comparison is the template. The first permission check is which services can see the notes, including any downstream logging or storage.

Start with synthetic cases. If the clinic authorizes a pilot under the approved setup, clinicians could compare 30 summaries over two weeks against the source notes and the template. Track clinically material omissions and misstatements, first-pass acceptance, nursing and clinician time through the last correction, and any prohibited data flow. A 95% acceptance threshold is a target here, not a finding or something a small pilot can certify. Review the agreement and the data path separately; a summary can be accurate and still reach a service that wasn’t authorized to receive it. That’s where [Aegis’s published conformance study](https://brainvomit.blog/aegis-periodic-conformance-six-frontier-models/) informs the next step: write down the policy, test the relevant behavior, and keep those results separate from the workflow outcome.

At the next eligible intake, record which option the staff actually chooses and whether the work meets the same quality and review limits. The study’s [repeat-use measure](https://github.com/ChinmayA301/blog-artifacts/blob/main/aegis-r-003/Internal-builds-and-platform-substitution.md#from-discovery-to-a-second-week-of-use) puts confirmed repeat successes over users who tried the tool, had another chance to do the job, and have an observed outcome. Report repeat success across all users who tried it as well, and show missing follow-up separately. For the recommendation itself, compare Aegis with a strong model given the same task and research budget. Have independent reviewers judge the choices without knowing which method made them. Check hard constraints first, then follow up on whether the chosen option actually worked.

Back at the clinic, success might look like a specialist that earns its subscription. It might also look like a nurse opening a better template in the software already on the desk. The study doesn’t tell me which happens more often across the market. It tells me what to check before calling either one a win: did the work meet the bar, what did it take to finish, and did the team choose it again?

If you run a recurring workflow and have a baseline you’d be willing to compare, I’d like to hear where this decision rule breaks. A case where the specialist wins, or where a plain template saves more work, is equally useful. A de-identified workflow description is enough to start; please don’t send patient records or other sensitive data.
