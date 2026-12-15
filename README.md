<!-- SPDX-License-Identifier: MIT -->
# Personal Disclosure Auditor

What did Tuesday give away? This offline demo lets you see what a coach could deduce from two overlapping seven-day activity totals. The browser and verification program use synthetic examples only. Neither needs access to a wearable or private records.

## Why we built this

The Internet of Value’s [protocol registry](https://spec.theinternetofvalue.org/api/registry) places disclosure choices under `~WellbeingIdentity` → `~~ConsentAndDisclosure`. We want to help a person ask, before agreeing to share, whether several permitted summaries together reveal a day they chose to withhold. The results could inform `~~~SelectiveDisclosure` and `~~~DisclosurePolicy`.

This independent research prototype has no connection to live Value Log records or Word Wallet permissions. The example uses minutes of activity. It makes no claim about actual disclosures from either product. A future integration could offer a preview in Word Wallet, leaving consent with the individual. A wider evaluation of repeated sharing and the cost to useful trend information remains open research.

## Run the demo

Download and extract the repository. Open **index.html** in a browser with **bounds.js** in the same folder. No server, build step, data download or account is needed. Try the three disclosure rules and switch the coach’s prior knowledge on and off.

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
| Both at least 150 | Yes | 0–1,440 |

## Does it matter which days the coach knows?

The same command generates a 365-day illustration with 359 rolling windows. The coach knows one daily value in each of the first 52 full weeks. For each row we count how many of the other 313 days have exactly one possible value after all releases.

| Known weekday | Exact totals | Totals in 30-minute bands |
|---|---:|---:|
| Same weekday every week | 1 | 0 |
| Advance one weekday each week | 313 | 0 |

Subtracting adjacent exact totals gives the difference between days seven days apart. One known Tuesday therefore fixes the entire chain of Tuesdays when all those totals are available. In the first row the final day falls on the same weekday as the 52 known days. In the second row the known days cover every weekday. These counts describe one constructed history. Zero exact recoveries can still conceal very narrow ranges.

## Why these bounds are tight

Each day has an integer count between zero and 1,440. For cumulative counts p, a disclosed window from i through j−1 gives low ≤ p[j] − p[i] ≤ high. This gives directed constraints of weights high from i to j and −low from j to i. Daily limits and known values add the same kind of constraint. All-pairs shortest paths give the tightest implied upper bounds. A negative cycle detects a contradiction.

For each extremum, take distances from one end of the day's edge as cumulative counts and difference adjacent entries. Triangle inequalities make the timeline feasible and its count on that day attains the bound. Integer edge weights give integer witnesses. No probabilistic claim is made about how likely either witness is.

This cubic-time reference implementation caps input at 365 days. The synthetic examples assume truthful, fixed-schedule releases and declared prior knowledge. It does not handle hidden side information, selection effects or noisy observations. A wide interval alone cannot certify privacy.

## Authorship and licence

Created with OpenAI Codex assistance for code, testing and documentation. Code and documentation are available under the MIT licence. The program generates all illustrative numbers locally.
