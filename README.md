<!-- SPDX-License-Identifier: MIT -->
# Personal Disclosure Auditor

**Could someone work out something I chose to keep private?**

Imagine your coach joined you for a 20-minute walk. You keep the length of a second walk private, then share your daily total of 50 minutes. Your coach can now work out the missing 30 minutes.

[Download the demo](https://github.com/TheInternetOfValue/personal-disclosure-auditor/archive/refs/heads/main.zip), unzip it and open **index.html**. It works offline and uses only fictional examples.

**Try “One year”.** With each seven-day total shared as a 30-minute range, a coach could pin down **zero** exact daily durations yet still tell that a walk happened on **185 of 313** hidden days. This is a calculation for one fictional year. It cannot tell us how often this happens to real people.

## Why we built this

The eighth node of [The Internet of Value’s identity protocol](https://spec.theinternetofvalue.org/api/registry), `~WellbeingIdentity` → `~~ConsentAndDisclosure`, is about who can see what. We want a person to be able to check what someone could figure out by combining several answers.

For example, you might show your current score and hide its daily change. Someone who saved the exact score at the same time yesterday could still calculate that change, assuming the readings are comparable.

**Privacy Inference Engine** is our name for the proposed research tool. It would let you choose a detail to protect, check what a recipient could work out from a new report alongside past reports, and compare ways of sharing less. You would decide what to send.

This repository demonstrates the arithmetic with walks. It runs independently of Value Log and Word Wallet. It neither reads personal records nor changes anyone’s permissions. The research could inform `~~~SelectiveDisclosure` and `~~~DisclosurePolicy`. The engine is a proposal, and the demo makes no finding about actual users.

## Run the demo

Keep **bounds.js** next to **index.html**. No server, build step or account is needed. Start with **Two walks**. Press **What can they tell?**, then try sharing only whether you met a goal. These are alternative choices before sending anything. You cannot take back information someone already saw.

**Two reports** starts a separate example. The eight daily entries are visible only to you. The shaded strips show which seven days count toward each total. Uncheck the rest-day box to see how much difference one fact makes.

In **Share less**, compare exact totals, ranges and a yes/no goal. Expand **Show me the numbers** to see how different days could lead to the same reports. The examples assume the coach knows only what is shown and uses whole minutes.

In **One year**, switch between ranges and exact totals or change which weekdays the coach knows. Open **How can the coach tell?** and move the slider to check any day. All counts are calculated locally from the same example used in the tests.

## Reproduce the results

Run from the repository root with Node.js 26.8.2 (tested). There are no package dependencies.

```sh
node reproduce.js
```

The command checks 200 small cases by enumerating every possible timeline and comparing it with the solver, including infeasible cases. It checks both extreme timelines and then reports these synthetic results for the last day.

| Shared seven-day totals | First day known to be zero? | Possible active minutes today |
|---|---|---|
| 180 and 210 | Yes | 30 |
| 180 and 210 | No | 30–210 |
| 180–209 and 210–239 | Yes | 1–59 |
| 180 already sent, then 210–239 | Yes | 30–59 |
| Both at least 150 | Yes | 0–1,440 |

The fourth row is an extra check in the command-line test. Monday’s exact total is already known. Sending a range on Tuesday cannot take that fact back.

## How can 185 days give away a walk?

The person walks every day in this illustration. The coach does **not** know that, or how we generated the minutes. Starting on day seven, the coach receives 359 daily reports, each covering the most recent seven days. The coach knows one daily value in each of the first 52 weeks. That leaves 365 − 52 = **313 days** to check.

| Day the coach knows each week | Seven-day report | Exact minutes known | Walk confirmed | Rest still possible |
|---|---|---:|---:|---:|
| Monday, then Tuesday, and so on | 30-minute range | 0 | **185** | 128 |
| Monday, then Tuesday, and so on | Exact total | 313 | 313 | 0 |
| Always Monday | 30-minute range | 0 | 157 | 156 |
| Always Monday | Exact total | 1 | 303 | 10 |

For example, the first two reports in the first row say **300–329** and **360–389** minutes. The coach knows the 10 minutes on day 1. The six middle days are the same in both reports. Day 8 must therefore account for at least 360 − 329 + 10 = **41 minutes** and at most 389 − 300 + 10 = **99 minutes**. A rest day is impossible.

The program checks the full set of reports together. If every possible history has more than zero minutes on a day, a walk is confirmed. If the minimum and maximum match, the coach also knows the exact minutes. These two counts overlap. In the first row the other 128 days could each be a rest day in some history. They need not all be rest days in the same history.

With exact totals, subtracting neighbouring reports links dates seven days apart. One known Tuesday fixes the whole chain of Tuesdays. When only Mondays are known, the final day is a 53rd Monday. That accounts for the one extra exact duration. The tests check both extreme histories for every day against all 359 reports and all 52 known values in each scenario.

The example is separate from the proposed research evaluation. The coach remembers all reports, sees only one reporting rule at a time and knows nothing else. Someone with other information could infer more.

<details>
<summary>How the program finds the smallest and largest possible values</summary>

Each day has an integer count between zero and 1,440. For cumulative counts p, a disclosed window from i through j−1 gives low ≤ p[j] − p[i] ≤ high. This gives directed constraints of weights high from i to j and −low from j to i. Daily limits and known values add the same kind of constraint. All-pairs shortest paths give the tightest implied upper bounds. A negative cycle detects a contradiction.

For each extremum, take distances from one end of the day's edge as cumulative counts and difference adjacent entries. Triangle inequalities make the timeline feasible and its count on that day attains the bound. Integer edge weights give integer witnesses. No probabilistic claim is made about how likely either witness is.

This cubic-time reference implementation caps input at 365 days. The synthetic examples assume truthful, fixed-schedule releases and declared prior knowledge. It does not handle hidden side information, selection effects or noisy observations. A wide interval alone cannot certify privacy.

</details>

## Authorship and licence

Created with OpenAI Codex assistance for code, testing and documentation. Code and documentation are available under the MIT licence. The program generates all illustrative numbers locally.
