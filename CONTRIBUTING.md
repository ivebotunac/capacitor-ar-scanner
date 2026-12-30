# Contributing

Bug reports, ideas and pull requests are welcome. For anything larger than a fix, open an issue first so we can agree on
the shape of it.

## Set up

Node 22 or later, Xcode 27 for iOS, Android Studio with SDK 37 and Java 21 for Android.

```bash
npm install
npm run build
cd example-app
npm run ios        # or: npm run android
npx cap open ios   # or: npx cap open android
```

The example installs a packed copy of the plugin, so run `npm run ios` or `npm run android` again after a change.

## Check a change

```bash
npm run eslint
npm run prettier -- --check
npm run verify     # web, iOS and Android builds, and the tests
```

- The API part of the README is written from the comments in `src/definitions.ts` by `npm run build`. Commit the result.
- A change of what the plugin does also goes into `AGENTS.md` and `docs/`, which people's coding agents work from. `npm test`
  compiles their code and follows their links.
- A camera cannot be tested in CI. Say in the pull request which phone you tried it on.

## Pull requests

- One topic each, from a branch such as `fix/permission-after-recreate` or `feat/volume-estimate`.
- Title and commits read `fix(android): ignore a null permission call`. The types are `feat`, `fix`, `docs`, `ci`,
  `build`, `refactor`, `test` and `chore`.
- `main` is for the current Capacitor.
