## Summary
<!-- Briefly describe what changed (new game, bug fix, mobile layout tweak, etc.) -->

## Environment Flow (`dev` → `staging` → `main`)
- **Dev preview:** https://dev.blakegames.pages.dev/
- **Staging preview (Human QA):** https://staging.blakegames.pages.dev/
- **Production:** https://blakegames.pages.dev/

## Automated Testing (`dev`)
- [ ] `npm run lint` passes
- [ ] Playwright `browser-tests` passes

## Human Staging Review (`staging` → `main`)
- [ ] Tested on a real phone in **portrait** and **landscape**
- [ ] Touch controls & buttons do not overlap or clip off-screen
- [ ] Game splash screen, gameplay, audio, and `🏠` / `🐛` buttons work cleanly
- [ ] Checked Sentry (`staging` environment) for unexpected errors
