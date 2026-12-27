# Pilot or Pass? · Robotics trial payback model

At 791 moves a month the trial is A$96 short after three years. At 792 it finishes A$48 ahead. The only change is one more move each month.

**[Try Pilot or Pass?](https://walidsharif-dev.github.io/pilot-or-pass/)** · [Watch the 36-second film](https://walidsharif-dev.github.io/pilot-or-pass/watch.html) · [Transcript](media/TRANSCRIPT.md) · [Release notes](RELEASE.md)

[![Two cumulative cash projections cross the recovery threshold at different times](media/cover.jpg)](https://walidsharif-dev.github.io/pilot-or-pass/)

## The experiment

One move means transferring a container from the quay to a loading bay. Try changing monthly demand from 1,000 to 750. The robot still saves A$1,500 a month, yet the trial is A$6,000 short of recovering its setup cost after three years. Select **Try 300 moves** to see monthly savings turn into a loss of A$300. All inputs are fictional Australian-dollar values.

## Method

Both columns compare a robot with the current method at the same volume within that column. Changes in demand between columns affect the replacement decision independently. The model does not forecast revenue or profitability for a harbour.

For monthly volume **V**, current cost less robot cost per move **D**, extra monthly overhead **F** and initial outlay **I**, use these calculations.

| Measure | Calculation |
| --- | --- |
| Monthly net savings | S = V × D − F |
| Operating break-even, D > 0 | Smallest whole volume covering overhead, ⌈F / D⌉ |
| Cash at month m | m × S − I |
| Simple payback for positive savings | I / S months, with the first non-negative month-end rounded up |
| Volume to recover the investment in 36 months, D > 0 | ⌈(36F + I) / (36D)⌉ |

Cash calculations use integer cents. Setup is paid immediately, then constant net savings accrue at month-end. Chart lines connect those observations. A circle on the zero line marks the simple payback ratio. Zero outlay needs no recovery. If the outlay is positive and net savings are non-positive, there is no payback. When D is zero or negative, no volume can cover positive overhead. With zero overhead, equal unit costs break even at every volume and a more expensive robot breaks even only at zero moves.

With the starting assumptions, 375 moves cover monthly overhead. Recovering the A$60,000 outlay within 36 months requires 792 moves per month. At 791 moves the shortfall is A$96. One additional move every month changes the closing balance to positive A$48.

## Limits and next experiment

Volumes and costs are static. The model excludes financing, tax, discounting, inflation, demand variability, unplanned outages, residual value and ramp-up. It cannot establish safety, feasibility or the value of a real investment.

Run a small matched-shift trial. Count completed transfers, operator interventions, energy use and downtime for each method under comparable loads. Compare the observed cost gap and sustainable volume with the recovery threshold. A useful extension would replay the distribution of measured shifts instead of assuming a constant month.

## How much room is there for error?

Set demand to 792 moves a month and keep all other starting values. Increase only the monthly overhead by A$2.

| Monthly overhead | Monthly savings | Cash after 36 months | Moves needed for recovery |
| --- | ---: | ---: | ---: |
| A$1,500 | A$1,668 | +A$48 | 792 per month |
| A$1,502 | A$1,666 | −A$24 | 793 per month |

A change of A$72 over the whole trial erases the margin. Before relying on a threshold, identify which input would be hardest to estimate that precisely.

[Explore the Innovation Laboratory](https://walidsharif.com/lab/) · [Ascentborn, entrepreneurship and mentorship](https://ascentborn.com/)

## Run and verify

Use Node.js 24. The build needs no package downloads, hosted model or API key.

```sh
node --test test.mjs verify-types.mjs
node build.mjs
```

[The model](engine.mjs) calculates the result. [The interface](app.mjs) reads inputs and draws the view. [The build](build.mjs) combines both with the styles and shell into `dist/index.html`. Open that file directly for a single experiment. For the full journey, serve sibling project folders under their repository names. [Setup and feedback](CONTRIBUTING.md) explains how.

[Full screenshot](preview.jpg) · [Animated excerpt](media/preview.webp) · [Download MP4](media/demo.mp4) · [English captions](media/demo.vtt)

## What comes next

Compare 375 and 792 monthly moves using the starting costs. Show the monthly surplus and 36-month cash balance for both cases in Australian dollars.

[Roadmap](ROADMAP.md) · [Issues](https://github.com/walidsharif-dev/pilot-or-pass/issues) · [Security](SECURITY.md) · [Changes](CHANGELOG.md) · [Editorial Policy](https://walidsharif.com/editorial-policy/)

## Credits

This fictional experiment is part of [Night Shift](https://walidsharif-dev.github.io/night-shift/), a portfolio by [Walid Sharif](https://walidsharif.com/) in Perth, Western Australia. The project uses simulated data. The GitHub mark identifies the profile link and belongs to GitHub. The recording shows the local application with simulated inputs. The code and artwork have no general reuse licence.
