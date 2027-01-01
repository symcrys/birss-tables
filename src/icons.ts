// Line icons.
// Own line drawings on a 24 grid; one sign means the same everywhere.

export const HICON: Record<string, string> = {
  overview: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  read: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 10v10"/>',
  notation: '<path d="M8 4H5v16h3M16 4h3v16h-3M10 12h4"/>',
  ops: '<path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M18 2v5h-5"/>',
  axes: '<path d="M10 14V3M10 14h11M10 14l-7 7"/>',
  compare: '<path d="M4 8h15l-4-4M20 16H5l4 4"/>',
  basics: '<circle cx="12" cy="12" r="2.5"/><ellipse cx="12" cy="12" rx="10" ry="4.5"/><ellipse cx="12" cy="12" rx="4.5" ry="10"/>',
  voigt: '<path d="M6 3H3v18h3M18 3h3v18h-3"/><path d="M8 8h.01M12 8h.01M16 8h.01M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"/>',
  vanish: '<circle cx="12" cy="12" r="9"/><path d="M5.7 18.3 18.3 5.7"/>',
  kinds: '<circle cx="12" cy="7" r="4"/><circle cx="6.5" cy="16.5" r="4"/><circle cx="17.5" cy="16.5" r="4"/>',
  book: '<path d="M12 6c-2-1.6-5-2-9-1.5V19c4-.5 7 0 9 1.5 2-1.5 5-2 9-1.5V4.5c-4-.5-7-.1-9 1.5zM12 6v14.5"/>',
  tensor: '<circle cx="5" cy="5" r="2.2"/><circle cx="12" cy="12" r="2.2"/><circle cx="19" cy="19" r="2.2"/><circle cx="19" cy="5" r="2.2"/><circle cx="5" cy="19" r="2.2"/><path d="M6.6 6.6l3.8 3.8M13.6 13.6l3.8 3.8"/>',
  magnet: '<path d="M5 3v9a7 7 0 0 0 14 0V3h-4v9a3 3 0 0 1-6 0V3zM5 7h4M15 7h4"/>',
  crystal: '<path d="M8 3h8l4 6-8 12L4 9zM4 9h16M9 9l3 12 3-12-3-6z"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.7M12 17h.01"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',
  dots: '<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.5 6h7M6 8.5v7"/>',
  equation: '<path d="M5 9h14M5 15h14"/>',
  form: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
  effect: '<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>',
  topicT: '<path d="M3 12h16M14 7l5 5-5 5"/>',
  topicD: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
  topicE: '<path d="M2 12h4l2-6 4 12 4-12 2 6h4"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8 12.5 3 3 5-6"/>',
  // Crystal systems: symbols of the rotation axes as in International Tables, cubic as a cube
  Triclinic: '<circle cx="12" cy="12" r="5"/>',
  Monoclinic: '<path class="solid" d="M12 2c6 5 6 15 0 20C6 17 6 7 12 2z"/>',
  Orthorhombic: '<path class="solid" d="M12 2c3.500 5 3.500 15 0 20-3.500-5-3.500-15 0-20z"/><path class="solid" d="M2 12c5-3.500 15-3.500 20 0-5 3.500-15 3.500-20 0z"/>',
  Tetragonal: '<path class="solid" d="M5 5h14v14H5z"/>',
  Trigonal: '<path class="solid" d="M12 3l9.500 16.500h-19z"/>',
  Hexagonal: '<path class="solid" d="M7 3.500h10l5 8.500-5 8.500H7L2 12z"/>',
  Cubic: '<path d="M4 8h12v12H4zM4 8l4-4h12v12l-4 4M16 8l4-4"/>'
};
export const hicon = (n: string): string => `<svg class="hicon" viewBox="0 0 24 24" aria-hidden="true">${HICON[n]}</svg>`;
