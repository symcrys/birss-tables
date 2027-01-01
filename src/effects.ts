// Physical effects: equations, quantities and index symmetry.

import { D } from './data.ts';
import type { GreyGroup, MagneticGroup } from './types.ts';

import { L, tex } from './text.ts';

export type EffectId = 'rho' | 'kappa' | 'hall' | 'mr' | 'eps' | 'gyr' | 'piezo' | 'pyro' | 'mu' | 'muf' | 'pym' | 'me' | 'pm' | 'el' | 'k1' | 'k2' | 'ms';
export type Topic = 'T' | 'D' | 'M' | 'E';
/** German and English text. */
export type Pair = [string, string];

/** A named effect: its equation, the tensor (key "rank.kind.time.intrinsic") and notes. */
export interface Effect {
  id: EffectId; t: Topic; de: string; en: string; eqn: string; key: string; base: string;
  transport?: boolean; /** By the product rule a c-tensor, treated as an i-tensor (a transport property of even rank). */ asI?: boolean; ferro?: boolean; aniso?: boolean; open?: boolean; note?: Pair; ex?: string | Pair;
}

export const FX: Effect[] = [
  { id: 'rho', t: 'T', de: 'Elektrischer Widerstand', en: 'Electrical resistivity', eqn: 'E_i=\\rho_{ij}J_j', key: '2.P.E.SymmetricFirstPair', base: '\\rho', transport: true, asI: true },
  { id: 'kappa', t: 'T', de: 'Wärmeleitung', en: 'Thermal conduction', eqn: 'q_i=-\\kappa_{ij}\\,\\partial_j\\theta', key: '2.P.E.SymmetricFirstPair', base: '\\kappa', transport: true, asI: true },
  { id: 'hall', t: 'T', de: 'Hall-Effekt', en: 'Hall effect', eqn: 'E_i=\\rho_{ij}J_j+R_{ijk}J_jH_k', key: '3.A.E.Hall', base: 'R', transport: true },
  { id: 'mr', t: 'T', de: 'Magnetowiderstand', en: 'Magnetoresistance', eqn: '\\rho^{s}_{ij}(\\alpha)=a_{ij}+a_{klij}\\alpha_k\\alpha_l', key: '4.P.E.SymmetricPairs', base: 'a', transport: true, asI: true, ferro: true,
    note: ['Gezeigt ist der symmetrische Anteil ρˢ des Widerstands. Dazu kommt ein antisymmetrischer Anteil a<sub>kij</sub>α<sub>k</sub>, linear in α (Hall-Effekt des Ferromagneten); er hat dieselbe Form wie R beim Hall-Effekt.', 'Shown is the symmetric part ρˢ of the resistivity. There is also an antisymmetric part a<sub>kij</sub>α<sub>k</sub>, linear in α (Hall effect of the ferromagnet); it has the same form as R in the Hall effect.'] },
  { id: 'eps', t: 'D', de: 'Dielektrizität', en: 'Permittivity', eqn: 'D_i=\\varepsilon_{ij}E_j', key: '2.P.E.SymmetricFirstPair', base: '\\varepsilon' },
  { id: 'piezo', t: 'D', de: 'Piezoelektrizität', en: 'Piezoelectricity', eqn: 'P_i=d_{ijk}T_{jk}', key: '3.P.E.SymmetricLastPair', base: 'd', ex: ['α-Quarz', 'α-quartz'] },
  { id: 'gyr', t: 'D', de: 'Optische Aktivität (Gyration)', en: 'Optical activity (gyration)', eqn: 'G=g_{ij}l_il_j', key: '2.A.E.SymmetricFirstPair', base: 'g' },
  { id: 'pyro', t: 'D', de: 'Pyroelektrizität', en: 'Pyroelectricity', eqn: 'P_i=Q^{*}_i\\,\\theta', key: '1.P.E.General', base: 'Q^{*}' },
  { id: 'mu', t: 'M', de: 'Permeabilität', en: 'Permeability', eqn: 'B_i=\\mu_{ij}H_j', key: '2.P.E.SymmetricFirstPair', base: '\\mu' },
  { id: 'muf', t: 'M', de: 'Feldabhängige Permeabilität', en: 'Field-dependent permeability', eqn: 'B_i=\\mu_{ij}H_j+P_{ijk}H_jH_k', key: '3.A.O.TotallySymmetric', base: 'P', open: true },
  { id: 'pym', t: 'M', de: 'Pyromagnetismus', en: 'Pyromagnetism', eqn: 'I_i=Q_i\\,\\theta', key: '1.A.O.General', base: 'Q', ex: ['α-Fe₂O₃ (zwischen etwa 250 K und 950 K)', 'α-Fe₂O₃ (between about 250 K and 950 K)'] },
  { id: 'me', t: 'M', de: 'Magnetoelektrischer Effekt', en: 'Magnetoelectric effect', eqn: 'I_i=Q_{ij}E_j', key: '2.A.O.General', base: 'Q', ex: 'Cr₂O₃' },
  { id: 'pm', t: 'M', de: 'Piezomagnetismus', en: 'Piezomagnetism', eqn: 'I_i=Q_{ijk}T_{jk}', key: '3.A.O.SymmetricLastPair', base: 'Q', ex: 'CoF₂, MnF₂, FeCO₃' },
  { id: 'el', t: 'E', de: 'Elastische Steifigkeit', en: 'Elastic stiffness', eqn: 'T_{ij}=C_{ijkl}\\,e_{kl}', key: '4.P.E.SymmetricPairsExchangeable', base: 'C' },
  { id: 'k1', t: 'E', de: 'Anisotropie, 2. Ordnung', en: 'Anisotropy, 2nd order', eqn: 'V=b_{ij}\\alpha_i\\alpha_j', key: '2.P.E.SymmetricFirstPair', base: 'b', ferro: true, aniso: true },
  { id: 'k2', t: 'E', de: 'Anisotropie, 4. Ordnung', en: 'Anisotropy, 4th order', eqn: 'V=b_{ijkl}\\alpha_i\\alpha_j\\alpha_k\\alpha_l', key: '4.P.E.TotallySymmetric', base: 'b', ferro: true, aniso: true },
  { id: 'ms', t: 'E', de: 'Magnetostriktion', en: 'Magnetostriction', eqn: 'V\'=V^{0}+V^{0}_{ij}e_{ij},\\quad V^{0}_{ij}=c_{ij}+c_{klij}\\alpha_k\\alpha_l', key: '4.P.E.SymmetricPairs', base: 'c', ferro: true }
];
/* The quantities in the equations: [symbol, German, English] */
export type Quantity = 'E' | 'J' | 'H' | 'theta' | 'q' | 'D' | 'P' | 'B' | 'I' | 'T' | 'e' | 'G' | 'l' | 'alpha' | 'V' | 'Vs';
export const QTY: Record<Quantity, [string, string, string]> = {
  E: ['E', 'elektrisches Feld', 'electric field'], J: ['J', 'Stromdichte', 'current density'], H: ['H', 'Magnetfeld', 'magnetic field'],
  theta: ['\\theta', 'Temperaturdifferenz zu einer Bezugstemperatur', 'temperature difference from a reference'], q: ['q', 'Wärmestromdichte', 'heat flux density'],
  D: ['D', 'dielektrische Verschiebung', 'electric displacement'], P: ['P', 'elektrische Polarisation', 'electric polarisation'],
  B: ['B', 'magnetische Flussdichte', 'magnetic flux density'], I: ['I', 'Magnetisierung', 'magnetisation'],
  T: ['T', 'mechanische Spannung', 'stress'], e: ['e', 'Verzerrung', 'strain'], G: ['G', 'Gyration (bestimmt die Drehung der Polarisationsebene)', 'gyration (sets the rotation of the polarisation plane)'],
  l: ['l_i', 'Richtungskosinus der Wellennormale', 'direction cosines of the wave normal'], alpha: ['\\alpha_i', 'Richtungskosinus der Magnetisierung', 'direction cosines of the magnetisation'],
  V: ['V', 'Anisotropieenergie', 'anisotropy energy'], Vs: ["V',\\,V^{0}", 'freie Energie mit und ohne Verzerrung', 'free energy with and without strain']
};
export const USES: Record<EffectId, Quantity[]> = { rho: ['E', 'J'], kappa: ['q', 'theta'], hall: ['E', 'J', 'H'], mr: ['alpha'], eps: ['D', 'E'], gyr: ['G', 'l'], piezo: ['P', 'T'], pyro: ['P', 'theta'], mu: ['B', 'H'], muf: ['B', 'H'], pym: ['I', 'theta'], me: ['I', 'E'], pm: ['I', 'T'], el: ['T', 'e'], k1: ['V', 'alpha'], k2: ['V', 'alpha'], ms: ['Vs', 'e', 'alpha'] };
export const quantities = (fx: Effect): string => USES[fx.id].map((k) => `<span class="qty">${tex(QTY[k][0])} ${L(QTY[k][1], QTY[k][2])}</span>`).join('');
/* Equation in components: out = index positions of the left side, inp = [index positions, quantity] of the factors */
/** An equation in components: left side, its index positions, and the factors as [index positions, quantity]. */
export interface Equation { lhs: string; out: number[]; inp: [number[], string][]; sign?: number; field?: string; constant?: string; pre?: (i: string) => string }
export const EQ: Record<EffectId, Equation> = {
  rho: { lhs: 'E', out: [0], inp: [[[1], 'J']] },
  kappa: { lhs: 'q', out: [0], inp: [[[1], '\\partial']], sign: -1, field: '\\theta' },
  hall: { lhs: 'E', out: [0], inp: [[[1], 'J'], [[2], 'H']], pre: (i) => `\\rho_{${i}j}J_j` },
  mr: { lhs: '\\rho^{s}', out: [2, 3], inp: [[[0], '\\alpha'], [[1], '\\alpha']], constant: 'a' },
  eps: { lhs: 'D', out: [0], inp: [[[1], 'E']] },
  gyr: { lhs: 'G', out: [], inp: [[[0], 'l'], [[1], 'l']] },
  piezo: { lhs: 'P', out: [0], inp: [[[1, 2], 'T']] },
  pyro: { lhs: 'P', out: [0], inp: [[[], '\\theta']] },
  mu: { lhs: 'B', out: [0], inp: [[[1], 'H']] },
  muf: { lhs: 'B', out: [0], inp: [[[1], 'H'], [[2], 'H']], pre: (i) => `\\mu_{${i}j}H_j` },
  pym: { lhs: 'I', out: [0], inp: [[[], '\\theta']] },
  me: { lhs: 'I', out: [0], inp: [[[1], 'E']] },
  pm: { lhs: 'I', out: [0], inp: [[[1, 2], 'T']] },
  el: { lhs: 'T', out: [0, 1], inp: [[[2, 3], 'e']] },
  k1: { lhs: 'V', out: [], inp: [[[0], '\\alpha'], [[1], '\\alpha']] },
  k2: { lhs: 'V', out: [], inp: [[[0], '\\alpha'], [[1], '\\alpha'], [[2], '\\alpha'], [[3], '\\alpha']] },
  ms: { lhs: 'V^{0}', out: [2, 3], inp: [[[0], '\\alpha'], [[1], '\\alpha']], constant: 'c' },
};
export const TOPICS: Record<Topic, Pair> = { T: ['Transport', 'Transport'], D: ['Elektrisch und optisch', 'Electric and optical'], M: ['Magnetisch', 'Magnetic'], E: ['Elastisch und magnetoelastisch', 'Elastic and magnetoelastic'] };
export type Intr = 'General' | 'SymmetricFirstPair' | 'SymmetricLastPair' | 'TotallySymmetric' | 'Antisymmetric' | 'SymmetricPairs' | 'SymmetricPairsExchangeable';
/** Index symmetries of the general tensor: German, English, and the ranks they apply to. */
export const INTR: Record<Intr, [string, string, number, number]> = {
  General: ['keine', 'none', 0, 4], SymmetricFirstPair: ['erstes Indexpaar symmetrisch', 'first pair symmetric', 2, 4], SymmetricLastPair: ['letztes Indexpaar symmetrisch', 'last pair symmetric', 3, 4],
  TotallySymmetric: ['total symmetrisch', 'totally symmetric', 3, 4], Antisymmetric: ['antisymmetrisch', 'antisymmetric', 2, 2], SymmetricPairs: ['beide Paare symmetrisch', 'both pairs symmetric', 4, 4], SymmetricPairsExchangeable: ['Paare symmetrisch und vertauschbar', 'pairs symmetric and exchangeable', 4, 4]
};
export const groups122 = (): (MagneticGroup | GreyGroup)[] => [...D.magnetic, ...D.grey];
// The index symmetry of an effect, written out in indices
export function indexSymmetry(fx: Effect): string {
  const [rank, , , intr] = fx.key.split('.') as [string, string, string, Intr | 'Hall'], x = fx.base, r = +rank;
  if (r < 2) return '';
  const [f, de, en] = ({
    General: ['', 'keine', 'none'],
    SymmetricFirstPair: [`${x}_{ij}=${x}_{ji}`, 'symmetrisch', 'symmetric'],
    SymmetricLastPair: [`${x}_{ijk}=${x}_{ikj}`, 'symmetrisch im letzten Indexpaar', 'symmetric in the last pair'],
    Hall: [`${x}_{ijk}=-${x}_{jik}`, 'antisymmetrisch im ersten Indexpaar', 'antisymmetric in the first pair'],
    TotallySymmetric: [r === 3 ? `${x}_{ijk}=${x}_{jik}=${x}_{ikj}=\\dots` : `${x}_{ijkl}=${x}_{jikl}=${x}_{ikjl}=${x}_{ijlk}=\\dots`, 'in allen Indizes vertauschbar', 'symmetric in all indices'],
    SymmetricPairs: [`${x}_{ijkl}=${x}_{jikl}=${x}_{ijlk}`, 'beide Indexpaare symmetrisch', 'both pairs symmetric'],
    SymmetricPairsExchangeable: [`${x}_{ijkl}=${x}_{jikl}=${x}_{ijlk}=${x}_{klij}`, 'beide Paare symmetrisch und vertauschbar', 'both pairs symmetric and exchangeable'],
  } as Record<string, [string, string, string]>)[intr] ?? ['', 'keine', 'none'];
  return f ? `${tex(f)} <span class="muted">(${L(de, en)})</span>` : L(de, en);
}
