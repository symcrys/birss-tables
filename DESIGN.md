# Birss Tables: design

The design language of the family is in
[symcrys/.github, DESIGN.md](https://github.com/symcrys/.github/blob/main/DESIGN.md) and applies
here. This file holds only what is specific to this app.

- Icon: `public/icons/favicon.svg` (a dot diagram).
- Family values and the styles of the app: `css/app.css`; shared styles come from `@symcrys/app-kit`.
- Layout: three areas in the header (crystal classes, magnetic groups, tensors), help behind “?”. A
  list to the left, the sheet of the chosen entry to the right; on a phone the sheet covers the list.
- Dot diagrams follow Nye as used in International Tables Vol. D, 1.1.4. Symmetric 6×6 forms show the
  upper triangle; forms with true sums appear as a matrix only.
- Time reversal is an underline; a copied symbol carries an apostrophe instead.
- A representation that does not exist for a tensor is greyed out, not explained in a text.
- Zeros are hidden by default.
- Tooltips only for terms one does not know without the book: dotted underline, at most two sentences
  and a link to the help.
- One sign has one meaning (`src/icons.ts`).
