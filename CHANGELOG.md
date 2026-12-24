# Pilot or Pass? changes

## 0.1.0 · Initial experimental version

- Documented the existing robotics trial payback model and its assumptions.
- Added a regression test for a 30% fall in demand.
- Added a captioned walkthrough, social preview and accessible transcript.
- Added contribution guidance, issue forms and a [roadmap](ROADMAP.md).

See the [release notes](RELEASE.md) for reproduction steps. The [GitHub releases page](https://github.com/walidsharif-dev/pilot-or-pass/releases) records published versions and dates.

## How to cut the next experimental version

Update VERSION and RELEASE.md together. Keep a dated record here and add a test for any changed behaviour. Run the build and refresh the root HTML from the verified output. Review the diff and the Pages workflow before merging. A change to VERSION on main triggers a GitHub prerelease after deployment. Existing tags should stay in place. Use a new patch version for corrections. Check the tag target, download checksums and public pages after publication.
