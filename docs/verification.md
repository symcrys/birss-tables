# Verifying a change

Run before a pull request is handed over, and report the result in the pull request. After a failure,
re-run what failed.

## 1. Checks

```
npm ci
npm run data && git diff --exit-code src/data/data.json
npm run typecheck
npm run lint
npm test
npm run build
node tools/check-build.ts
```

`npm run data` reports the fields of the tables compared with `symcrys`; none may be wrong. A change of
`tables/` or `tools/build-data.ts` commits the new `src/data/data.json`.

## 2. Operate the app in a browser

`npm run build`, then `npx app-kit-server dist 4173`, and use what the change touches, as a user would:

- English and German, switching in both directions;
- light and dark;
- tablet (landscape and portrait) and phone width;
- with the keyboard;
- offline: open with `?sw`, load once, cut the network, reload (`npm run preview` does not serve offline);
- the browser console stays free of errors.

## 3. Report

What was run, with the result; what was operated, with screenshots where the look changed; what was
not checked (for example real devices).
