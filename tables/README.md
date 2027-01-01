# Transcribed tables

Tables of R. R. Birss, *Symmetry and Magnetism*, North-Holland, 1966, transcribed to Markdown.
`tools/build-data.ts` reads them; `npm run data` writes `src/data/data.json` from them.

| File | Contents |
|---|---|
| `table-3.md` | The 32 crystallographic point groups: symbols, symmetry operations, generating matrices |
| `table-4a.md` | Which symbol class (A–U) each group has for polar and axial tensors of even and odd rank |
| `table-4b.md` to `table-4f.md` | Tensor forms of rank 0 to 4 per symbol class |
| `table-6.md` | The colourless and black-and-white magnetic point groups with their generating matrices |
| `table-7.md` | Symbol classes of i-tensors and c-tensors of the magnetic groups |

The files are copies from the author's transcription project (commit a42615b); what was changed since is
recorded in the changelog of the file. Notes in
them name the scans the transcription was read from; those files are not part of this repository. Some
changelog entries name `conventions-reference.md`, a file of that project that is not part of this
repository either.

## i-tensors and c-tensors

An i-tensor stays the same under time reversal, a c-tensor changes sign.

## Generating matrices

The tables name generating matrices by number. Equation (2.17) of the book (pp. 48–49) defines them; x, y
and z are orthogonal axes fixed in the crystal. The names in square brackets are the book's.

| Matrix | Name | Rows |
|---|---|---|
| σ(0) | [1] | (1, 0, 0), (0, 1, 0), (0, 0, 1) |
| σ(1) | [-1] | (-1, 0, 0), (0, -1, 0), (0, 0, -1) |
| σ(2) | [2_y] | (-1, 0, 0), (0, 1, 0), (0, 0, -1) |
| σ(3) | [2_z] | (-1, 0, 0), (0, -1, 0), (0, 0, 1) |
| σ(4) | [-2_y] | (1, 0, 0), (0, -1, 0), (0, 0, 1) |
| σ(5) | [-2_z] | (1, 0, 0), (0, 1, 0), (0, 0, -1) |
| σ(6) | [3_z] | (-1/2, √3/2, 0), (-√3/2, -1/2, 0), (0, 0, 1) |
| σ(7) | [4_z] | (0, 1, 0), (-1, 0, 0), (0, 0, 1) |
| σ(8) | [-4_z] | (0, -1, 0), (1, 0, 0), (0, 0, -1) |
| σ(9) | none; a 3-fold axis along a body diagonal of the cube (p. 49) | (0, 1, 0), (0, 0, 1), (1, 0, 0) |

σ'(N) is σ(N) combined with time reversal; the book underlines the σ instead.

## Misprints in the book

| Place | Printed | Correct | In the table file |
|---|---|---|---|
| Table 3, p. 38, `6mm`, generators | σ(4), σ(4), σ(6) | σ(3), σ(4), σ(6), as in Table 6 (p. 96) | corrected |
| Table 3, p. 38, `-6m2`, generators | σ(2), σ(5), σ(6) | σ(4), σ(5), σ(6), as in Table 6 (p. 96) | corrected |
| Table 6, p. 94, `4/m'mm`, last operator | ±4'_z | ±-4'_z | corrected |
| Table 6, p. 96, `6'/m'mm'`, additional generator | σ'(2) | σ'(3) | corrected |
| Table 6, p. 97, `6'/mm'm`, classical subgroup | `-6m2` | `-62m`, in the notation of Table 7 `(-62m)` | as printed |
| Table 7, p. 107, `(-6'2m')`, i-tensors | R_m, R_n | (R_m), (R_n) | as printed |
| Table 7, p. 107, `-6m'2'`, group A and c-tensors | `-6m2`, R_m, R_n | `(-62m)`, (R_m), (R_n) | as printed |

The notes in the table files give the reasons. Where a file keeps the printed entry, the app uses the
correct one; for the symbols R_m and R_n it shows the printed symbol, the turned components and a note.

## Corrections

A table is changed only to correct it against the print. The file records each correction: what was
read on which printed page and why the entry changed. Errors of the book itself are documented where
they occur and listed above.
