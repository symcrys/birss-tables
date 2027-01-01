# Birss Tables

[![CI](https://github.com/symcrys/birss-tables/actions/workflows/ci.yml/badge.svg)](https://github.com/symcrys/birss-tables/actions/workflows/ci.yml)
[![Deploy](https://github.com/symcrys/birss-tables/actions/workflows/deploy.yml/badge.svg)](https://github.com/symcrys/birss-tables/actions/workflows/deploy.yml)
[![Release](https://img.shields.io/github/v/release/symcrys/birss-tables)](https://github.com/symcrys/birss-tables/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Which components of a material tensor the symmetry of a crystal allows: interactive tables after R. R. Birss,
*Symmetry and Magnetism* (1966), for the 32 crystal classes and the 122 magnetic point groups, with tensors of rank 0
to 4. The app can be understood without the book. For laptop, tablet and phone, in English and German; runs in the
browser, as a web app on the home screen and offline.

Part of the [symcrys](https://symcrys.org/) family of apps on crystallography and symmetry.

### [Open the app: symcrys.org/birss-tables](https://symcrys.org/birss-tables/)

The app is in development: link addresses and storage are not yet stable. The current state of `main`, which may be
ahead of the released app, is at [test.symcrys.org/birss-tables/](https://test.symcrys.org/birss-tables/).

![Piezoelectricity in the group 3m as a dot diagram, with the list of the effects to the left and the groups that allow the tensor below](docs/screenshot.png)

## Features

Three areas, chosen in the header: from the group to its tensors (**Crystal classes**, **Magnetic groups**) and from the
tensor to the groups (**Tensors**). The sign of symcrys at the right end of the header leads to
[symcrys.org](https://symcrys.org/) with all apps.

### Crystal classes and magnetic groups

<table>
<tr><td width="50%"><img src="docs/readme/class.png" alt="Sheet of the crystal class -42m: symbols, symmetry operations, generating matrices and the table of its tensors"></td><td width="50%"><img src="docs/readme/magnetic.png" alt="Sheet of a black-and-white magnetic group: the table has columns for i-tensors and c-tensors"></td></tr>
<tr><td>A crystal class</td><td>A black-and-white magnetic group</td></tr>
</table>

A sheet for each of the 32 crystal classes and of the 90 colourless and black-and-white magnetic groups.

- **List and search:** ordered by crystal system; search by Hermann–Mauguin, Schoenflies or Shubnikov symbol.
- **Head:** symbols, order and reference axes; for black-and-white groups also the classical subgroup and the
  associated classical groups.
- **Symmetry operations and generating matrices:** tapping one names the operation in words or shows the matrix.
- **Table of the tensors** of rank 0 to 4, polar and axial, for magnetic groups separately for i-tensors and c-tensors:
  form class and number of independent components, or that the tensor vanishes. Below it, for the chosen field, the way
  through the tables and the components.

### Tensors

<table>
<tr><td width="33%"><img src="docs/readme/matrix.png" alt="Elastic stiffness in 3m as a 6 × 6 matrix"></td><td width="33%"><img src="docs/readme/dots.png" alt="The same tensor as a dot diagram"></td><td width="33%"><img src="docs/readme/equation.png" alt="The same tensor as an equation, written out"></td></tr>
<tr><td>Elastic stiffness in 3<i>m</i> as a matrix</td><td>the same as a dot diagram</td><td>and written out as an equation</td></tr>
</table>

A tensor is chosen by its form (rank, polar or axial, i-tensor or c-tensor, index symmetry) or by one of 17 physical
effects, from electrical resistivity to magnetostriction.

- **Four views:** components, matrix, dot diagram after Nye and, for effects, the equation written out. A view that does
  not exist for a tensor is greyed out.

### Groups that allow a tensor, and help

<table>
<tr><td width="50%"><img src="docs/readme/groups.png" alt="The 122 magnetic point groups by crystal system; those that allow the magnetoelectric effect are highlighted"></td><td width="50%"><img src="docs/readme/help.png" alt="Help page with its table of contents"></td></tr>
<tr><td>Which groups allow the magnetoelectric effect</td><td>Help: how to read the tables and what is behind them</td></tr>
</table>

**Which groups allow it:** all 122 magnetic point groups (colourless, grey, black-and-white), with those highlighted
that allow the tensor, and those in which it has the same form as in the chosen group.

**Help:** behind “?” it explains the app, the tables, the notation and the background, says where the book treats a subject,
and lists the misprints of the book that are corrected here. Terms with a dotted underline have a short explanation.

## Use

### In the browser

**https://symcrys.org/birss-tables/** in a current browser; no installation is needed. The address names the group and
the tensor shown, so that they can be bookmarked or linked.

### As a web app on the home screen

- **iPad and iPhone (Safari):** open the app, tap the share icon, then **“Add to Home Screen”** and **“Add”**.
- **Android (Chrome):** open the app, tap the menu **⋮**, then **“Add to Home screen”** or **“Install app”**.
- **Laptop (Chrome or Edge):** open the app, click the **“Install app”** icon in the address bar (Chrome), or menu **…**
  → **Apps** → **“Install this site as an app”** (Edge).

### Offline

After the first visit a service worker keeps all files; the app then also works without a network. When a new version
appears, the app loads it the next time it is opened with a network and restarts once.

### Running locally

The app is a static website in TypeScript; [Vite](https://vite.dev/) builds it into `dist/`. Node.js 22.18 or later is
needed.

```bash
git clone https://github.com/symcrys/birss-tables.git
cd birss-tables
npm ci
npm run dev
```

Then open the address shown (usually **http://localhost:5173**) in the browser.

## Languages, light and dark

The app starts in English; the button in the header switches to German, under the same address. `?lang=de` or `?lang=en`
before the `#` chooses the language with the link. The app follows the light or dark setting of the device; the button
beside the language button switches it. The choices stay saved in the browser.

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

The view of a tensor (components, matrix, dot diagram, equation) is not part of the address. While the app is in
development the addresses may change; a change is listed in the changelog.

## Conventions

- Axes, designations and group symbols follow Birss; the grey groups, which his tables do not list, carry the symbol
  of the class with an underlined 1. Time reversal is an underline; a copied symbol carries an apostrophe instead.
- x, y and z are orthogonal axes fixed in the crystal. Tetragonal, trigonal and hexagonal: z along the principal axis, y
  along a 2-fold axis or mirror normal if there is one. Monoclinic: z along the symmetry direction. Orthorhombic: along
  the 2-fold axes or mirror normals. Cubic: along the cube edges. Groups in parentheses are described in turned axes.
  International Tables partly choose other axes; the help compares both.
- The entries of matrices are the tensor components themselves, without factors of 2.

## Development

### Structure

| Path | Contents |
|---|---|
| `tables/` | Tables of the book, transcribed ([`tables/README.md`](tables/README.md)) |
| `tools/build-data.ts` | Builds `src/data/data.json` from `tables/` and compares the tensor forms of the tables with `symcrys` |
| `src/` | The app in TypeScript: `state.ts` (state and address), `groups.ts` and `tensors.ts` (the areas), `forms.ts`, `representation.ts` and `dots.ts` (the views of a form), `effects.ts` (the effects), `help.ts`, `tips.ts` |
| `css/`, `index.html` | Layout and styles; the shared ones come from `@symcrys/app-kit` |
| `sw.ts`, `public/` | Offline use, manifest, icons, licences |
| `wrangler.jsonc`, `tools/wrangler/`, `public/_headers`, `public/_redirects` | Delivery ([`docs/cloudflare.md`](docs/cloudflare.md)) |
| `tools/check-build.ts` | Checks that the offline list holds every built file |
| `tools/readme-images.ts`, `docs/screenshot.png`, `docs/readme/` | Pictures of this README, each a view of the app; renewed with `npm run readme-images` |
| `docs/social-preview.png` | Picture for the repository on GitHub (Settings, Social preview), composed by hand from drawings of the app |
| `tests/` | Tests of data, state, rendering, texts and release files |

### Shared basis

What the apps of the family share (styles, fonts, page basics, tools) comes from
[app-kit](https://github.com/symcrys/app-kit), the calculations from [symcrys](https://github.com/manganite/symcrys);
both are npm packages in a fixed version. `symcrys` is used only when the data are built.

### Commands

```bash
npm run data        # rebuild the data from tables/
npm test
npm run typecheck
npm run lint
npm run build       # into dist/
```

The tests check the data against the tables, the views of every form, the texts in both languages, link addresses there
and back, and the release files. Everything before a pull request: [`docs/verification.md`](docs/verification.md).

### Versions and releases

The app follows [Semantic Versioning](https://semver.org/); changes are listed in the [CHANGELOG](CHANGELOG.md). The live
site changes only with a release:

1. Release pull request: raise the version in `src/version.ts` and `package.json` (then `npm install`, so that
   `package-lock.json` follows); in `CITATION.cff` set version and date; in `CHANGELOG.md` move the entries under
   `## [Unreleased]` under a new heading `## [x.y.z] - YYYY-MM-DD` and add the links at the end.
2. After the merge, set the tag on the latest state of `main`:
   ```bash
   git fetch && git log --oneline -1 origin/main     # is this the release pull request?
   git -c user.email=6277652+manganite@users.noreply.github.com tag -a vX.Y.Z -m "vX.Y.Z" origin/main
   git push origin vX.Y.Z
   ```

The tag starts two workflows: `release.yml` creates the GitHub release with the notes from the changelog, `deploy.yml`
checks the state and, after approval, publishes it at symcrys.org/birss-tables/
([`docs/cloudflare.md`](docs/cloudflare.md), “Live site”).

## Basis and sources

- R. R. Birss: *Symmetry and Magnetism*, 2nd ed., North-Holland, Amsterdam 1966: tables, designations and axes. The
  tensor forms that the tables give for the groups are compared with an independent calculation by symcrys.
- International Tables for Crystallography, Vol. D: reference for comparisons and for the dot diagrams.

The help names further reading.

## Origin

The author is Thomas Lottermoser (ETH Zurich). Code and texts were created with the help of
[Claude Code](https://claude.com/claude-code), an AI tool by Anthropic. The author has approved the subject matter of
help, tooltips and effect descriptions.

## Feedback

Please report errors, also in the tables, and suggestions as an [issue](https://github.com/symcrys/birss-tables/issues/new/choose). Do not report security
vulnerabilities publicly but as described in [SECURITY.md](SECURITY.md).

## Citing

Whoever mentions the app in teaching or publications finds the details in [`CITATION.cff`](CITATION.cff) or on GitHub
under “Cite this repository”.

## Licence

MIT ([`LICENSE`](LICENSE)). The licences of the fonts, of `app-kit` and of KaTeX are in
[`public/licenses/`](public/licenses/).
