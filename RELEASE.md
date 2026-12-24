# Pilot or Pass? v0.1.0

First experimental release candidate for this browser simulation. [Open Pilot or Pass?](https://walidsharif-dev.github.io/pilot-or-pass/) or [watch the walkthrough](https://walidsharif-dev.github.io/pilot-or-pass/watch.html).

## Try it

At 791 moves a month the trial is A$96 short after three years. At 792 it finishes A$48 ahead. The only change is one more move each month.

## Included

- A regression test for a 30% fall in demand.
- A 36-second recording, English captions, transcript and still preview.
- A method note, public roadmap and reporting guides.

## Verify locally

Run `node build.mjs` with Node.js 24. The build checks the model and creates `dist/index.html`. Open the file in a modern browser for the offline experiment. The walkthrough and related projects use separate files.

**Scope.** The cash model holds costs and volume constant. It excludes financing, tax, risk and operational feasibility.
