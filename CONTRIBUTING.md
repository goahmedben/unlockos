# Contributing to UnlockOS

Thanks for helping. Bug reports, fixes, accessibility improvements and part ideas are all welcome.

## Before you start

- **This repository is generated.** Each release replaces its contents with a fresh export from the main source, so pull requests aren't merged directly. Accepted changes are ported to the source and ship here, credited to you, in the next release.
- **Open an issue first** for anything bigger than a small fix, so we agree on the approach before you spend time on it.
- **Search existing issues** before opening a new one.

## Reporting a bug

Use the [bug report form](https://github.com/goahmedben/unlockos/issues/new?template=bug_report.yml). Include the part name (for example `Composer`), the platform (iOS, Android or web), your Expo SDK, and the smallest steps that show the problem. A screen recording helps a lot with motion bugs.

## Asking for a part

Use the [part request form](https://github.com/goahmedben/unlockos/issues/new?template=part_request.yml). Say what the part does and where you'd use it. Links to apps that do it well are useful.

## Making a change

1. Copy the part into an Expo app (`npx unlockos add <Part>`) and change it there.
2. Check it in dark and light, on a phone and on the web, with reduced motion on and off.
3. Run `npx tsc --noEmit` in that app.
4. Open a pull request with the changed files and a short recording.

## Style

- Read [DESIGN.md](./DESIGN.md). Colours come from theme tokens, and lights from the AI state they stand for.
- Keep copy short and concrete.
- Every animation needs a reduced motion path.
