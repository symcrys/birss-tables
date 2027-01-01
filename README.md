# Birss Tables

Which components of a material tensor the symmetry of a crystal allows, after R. R. Birss, *Symmetry
and Magnetism* (1966): the 32 crystal classes and the 122 magnetic point groups, tensors of rank 0 to
4, in English and German. The app is in development and not yet published; the state of
`main` goes to a test address ([`docs/cloudflare.md`](docs/cloudflare.md)).

## Structure

| Path | Contents |
|---|---|
| `tables/` | Tables of the book, transcribed ([`tables/README.md`](tables/README.md)) |
| `tools/build-data.ts` | Builds `src/data/data.json` from `tables/` and compares every field with `symcrys` |
| `src/` | The app in TypeScript: `state.ts` (state and address), `groups.ts` and `tensors.ts` (the areas), `forms.ts`, `representation.ts` and `dots.ts` (the views of a form), `help.ts`, `tips.ts` |
| `css/`, `index.html` | Layout and styles; the shared ones come from `@symcrys/app-kit` |
| `sw.ts`, `public/` | Offline use, manifest, icons, licences |
| `wrangler.jsonc`, `tools/wrangler/`, `public/_headers`, `public/_redirects` | Delivery ([`docs/cloudflare.md`](docs/cloudflare.md)) |
| `tools/check-build.ts` | Checks that the offline list holds every built file |
| `tests/` | Tests of data, state, rendering, texts and release files |

## Commands

Node 22.18 or newer.

```
npm ci
npm run dev        # view locally
npm run data       # rebuild the data from tables/
npm test
npm run typecheck
npm run lint
npm run build      # into dist/
```

## Link addresses

The hash names what is shown. A group is written as its symbol with an apostrophe for time reversal
(`-3'm'`), URL-encoded.

| Address | Shows |
|---|---|
| `#classes/<class>/<rank>.<column>` | A crystal class and the tensor of one field; columns: 0 polar, 1 axial |
| `#magnetic/<group>/<rank>.<column>` | A magnetic group; columns: 0 i polar, 1 i axial, 2 c polar, 3 c axial |
| `…/open` | Added to the two above: the sheet covers the list (phone) |
| `#tensors/<group>/form/<rank>.<P\|A>.<E\|O>.<symmetry>` | A general tensor: polar or axial, i-tensor (`E`) or c-tensor (`O`), index symmetry |
| `#tensors/<group>/effect/<effect>` | A named effect |
| `#help` | The help |

`?lang=de` opens the German version.

## Versions and releases

The app follows [Semantic Versioning](https://semver.org/); changes are listed in the [CHANGELOG](CHANGELOG.md). The live
site changes only with a release:

1. Release pull request: raise the version in `src/version.ts` and `package.json` (then `npm install`, so that
   `package-lock.json` follows); in `CITATION.cff` set version and date (the file comes with the first release); in
   `CHANGELOG.md` move the entries under `## [Unreleased]` under a new heading `## [x.y.z] - YYYY-MM-DD`. With the
   first release also the introduction above, which says that the app is not yet published.
2. After the merge, set the tag on the latest state of `main`:
   ```bash
   git fetch && git log --oneline -1 origin/main     # is this the release pull request?
   git -c user.email=6277652+manganite@users.noreply.github.com tag -a vX.Y.Z -m "vX.Y.Z" origin/main
   git push origin vX.Y.Z
   ```

The tag starts two workflows: `release.yml` creates the GitHub release with the notes from the changelog, `deploy.yml`
checks the state and, after approval, publishes it at symcrys.org/birss-tables/
([`docs/cloudflare.md`](docs/cloudflare.md), “Live site”).

## Licence

MIT ([`LICENSE`](LICENSE)). The licences of the fonts, of `app-kit` and of KaTeX are in
[`public/licenses/`](public/licenses/).
