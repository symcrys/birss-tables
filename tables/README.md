# Transcribed tables

Tables of R. R. Birss, *Symmetry and Magnetism*, North-Holland, 1966, transcribed to Markdown.
`tools/build-data.ts` reads them; `npm run data` writes `src/data/data.json` from them.

| File | Contents |
|---|---|
| `conventions-reference.md` | Axes, notations, generating matrices σ(0)–σ(9), tensor types and the documented errors of the book. Read this first |
| `table-3.md` | The 32 crystallographic point groups: symbols, symmetry operations, generating matrices |
| `table-4a.md` | Which symbol class (A–U) each group has for polar and axial tensors of even and odd rank |
| `table-4b.md` to `table-4f.md` | Tensor forms of rank 0 to 4 per symbol class |
| `table-6.md` | The colourless and black-and-white magnetic point groups with their generating matrices |
| `table-7.md` | Symbol classes of i-tensors and c-tensors of the magnetic groups |

The files are copies from the author's transcription project (commit a42615b); what was changed since is
recorded in the changelog of the file. Notes in
them name the scans the transcription was read from; those files are not part of this repository.

## Corrections

A table is changed only to correct it against the print. The file records each correction: what was
read on which printed page and why the entry changed. Errors of the book itself are documented where
they occur.
