// Shape of src/data/data.json (written by tools/build-data.ts).

/** Coefficient and name of an independent component. */
export type Term = [number, string];

/** Generator σ(n) of Birss, with or without time reversal. */
export interface Generator { n: number; tr: boolean }

/** One field of the tensor table of a group: rank × (polar, axial [× i, c]). */
export interface Cell {
  /** Letter of the form class (A–U); null if the tensor vanishes. */
  l: string | null;
  /** Printed in parentheses: the form class holds in rotated axes. */
  br?: boolean;
  /** The form differs from the table row and is stored in `forms` under `f`. */
  rot?: boolean;
  f?: number;
  /** Rotation about z in degrees, or the images of the axes x, y, z. */
  turn?: number | string[];
}

interface Group {
  sym: string;
  system: System;
  schoen: string;
  shub: string;
  ops: string;
  order: number;
  gens: Generator[];
  /** Symmetry axes along x, y, z, as "4//z, 2//x", or "any". */
  axes: string;
  cells: Cell[][];
}

export interface ClassicalGroup extends Group { full: string }

export interface MagneticGroup extends Group {
  /** Symbol as in Table 7: in parentheses if the group is turned against its crystal class. */
  sym7: string;
  /** Classical subgroup, in parentheses if it is turned against its crystal class; null for the 32 colourless groups. */
  sub: string | null;
  /** Crystal class of the classical subgroup. */
  subClass: string | null;
  /** Crystal class. */
  parent: string;
  /** Associated classical groups. */
  A: string | null;
  B: string | null;
}

export interface GreyGroup { sym: string; system: System; parent: string }

export type System = 'Triclinic' | 'Monoclinic' | 'Orthorhombic' | 'Tetragonal' | 'Trigonal' | 'Hexagonal' | 'Cubic';

/** A row of Tables 4b–4f: blocks, components in order, their expressions, number of independent ones. */
export interface Row { g: [string, number][]; o: string[]; x: Term[][]; n: number }

/** A form of the components: for each component (lexicographic) the independent ones with coefficients. */
export interface PackedForm { r: number; n: number; m: [string, number][][] }

export interface Data {
  classical: ClassicalGroup[];
  magnetic: MagneticGroup[];
  grey: GreyGroup[];
  rows: Record<string, Row>;
  sigma: number[][][];
  forms: PackedForm[];
  /** tensor[group]["rank.kind.time.intrinsic"] = index into `forms`, -1 if the tensor vanishes. */
  tensor: Record<string, Record<string, number>>;
}

/** A tensor form to show: for each component the independent ones with their coefficients. */
export interface Form { rank: number; n: number; terms: Record<string, Term[]> }

/** A group of the group list: a crystal class or a magnetic group. */
export type Group3D = ClassicalGroup | MagneticGroup;
