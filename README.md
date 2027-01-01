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

## Licence

MIT ([`LICENSE`](LICENSE)). The licences of the fonts, of `app-kit` and of KaTeX are in
[`public/licenses/`](public/licenses/).
