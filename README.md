# Pilot or Pass?

Would you fund a harbour robotics trial?

**[Try Pilot or Pass?](https://walidsharif-dev.github.io/pilot-or-pass/)** · [Night Shift portfolio](https://walidsharif-dev.github.io/night-shift/) · [Walid Sharif](https://github.com/walidsharif-dev)

[![Pilot or Pass? running in a desktop browser](preview.jpg)](https://walidsharif-dev.github.io/pilot-or-pass/)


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

## Run and verify

Use Node.js 24. There are no package downloads, API keys or runtime dependencies. Run these commands from this repository.

```sh
node --test test.mjs verify-types.mjs
node build.mjs
```

Open `dist/index.html` directly for this experiment. To follow links between projects, serve sibling folders under their repository names or use the published sites. The preview in the release bundle includes all six pages in one file.

The build checks syntax, runtime data types and model behaviour before producing a self-contained HTML page. The Pages workflow tests pull requests. It publishes successful builds from main when Pages uses GitHub Actions. The standalone browser entry point is `app.mjs`, and `engine.mjs` contains the calculation model.

## Credits

Part of Walid Sharif’s Night Shift, developed with AI assistance from OpenAI Codex. The fictional data, graphics and interface were created for this project. The GitHub mark identifies the profile link and belongs to GitHub. No third-party runtime libraries, tracking scripts or hosted fonts are included.
