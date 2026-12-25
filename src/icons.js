'use strict';
/* Line icons and the colour family of every course group and job group. */
const P = {
  shuffle: '<path d="M4 7.500h3.200c1.500 0 2.600.7 3.500 2l2.600 4.500c.9 1.400 2 2 3.500 2H20M4 16.500h3.200c1.300 0 2.300-.5 3.100-1.600M13.700 9.100c.8-1.100 1.800-1.600 3.100-1.600H20M17.500 5l2.500 2.500-2.500 2.500M17.500 14l2.500 2.500-2.500 2.500"/>',
  flag: '<path d="M5.5 21V4M5.5 4.500h12l-2.500 4 2.500 4h-12"/>',
  window: '<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="M3 9h18M6.5 6.8h.01M9 6.8h.01"/>',
  code: '<path d="M8.5 7 3.5 12l5 5M15.5 7l5 5-5 5M13.4 5l-2.8 14"/>',
  server: '<rect x="3.5" y="4" width="17" height="6.5" rx="2"/><rect x="3.5" y="13.5" width="17" height="6.5" rx="2"/><path d="M7 7.2h.01M7 16.8h.01M11 7.2h6M11 16.8h6"/>',
  chart: '<path d="M4 4v14.5A1.5 1.5 0 0 0 5.500 20H20"/><path d="M8.500 16v-4M13 16V8M17.500 16v-6"/>',
  spark: '<path d="M12 3.500 13.900 9.600 20 11.500l-6.100 1.900L12 19.500l-1.900-6.100L4 11.500l6.100-1.900z"/><path d="M19 3.500v3.500M20.800 5.200h-3.600"/>',
  cloud: '<path d="M7 18.500a4.500 4.500 0 0 1-.6-8.960A6 6 0 0 1 18 10.500a4 4 0 0 1-.5 8z"/>',
  blocks: '<rect x="3.500" y="3.500" width="7" height="7" rx="1.800"/><rect x="13.500" y="3.500" width="7" height="7" rx="1.800"/><rect x="3.500" y="13.500" width="7" height="7" rx="1.800"/><path d="M17 13.800v6.400M13.800 17h6.400"/>',
  phone: '<rect x="6.500" y="2.500" width="11" height="19" rx="2.800"/><path d="M10.500 18.300h3"/>',
  case: '<rect x="3" y="7.500" width="18" height="12" rx="2.500"/><path d="M8.500 7.500V6a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v1.500M3 12.500h18"/>',
  shield: '<path d="M12 3l7.500 2.800v5.400c0 4.700-3.100 8-7.500 9.800-4.400-1.800-7.500-5.100-7.500-9.800V5.800z"/><path d="M9 11.800l2.200 2.200 4-4.200"/>',
  net: '<circle cx="12" cy="5" r="2.300"/><circle cx="5" cy="18.500" r="2.300"/><circle cx="19" cy="18.500" r="2.300"/><path d="M12 7.300v4.200M12 11.500 6.300 16.600M12 11.500l5.700 5.100"/>',
  db: '<ellipse cx="12" cy="5.800" rx="7.500" ry="2.800"/><path d="M4.500 5.800v12.400c0 1.550 3.350 2.800 7.500 2.800s7.500-1.250 7.500-2.800V5.800M4.500 12c0 1.550 3.350 2.800 7.500 2.800s7.500-1.250 7.500-2.800"/>',
  flask: '<path d="M9.500 3.500h5M10.300 3.500v6L4.900 18a2 2 0 0 0 1.700 3h10.800a2 2 0 0 0 1.700-3l-5.400-8.500v-6M7.600 14.500h8.800"/>',
  game: '<path d="M7.500 7h9a5 5 0 0 1 4.900 6l-.7 3.300a2.300 2.300 0 0 1-4 1L15 15.500H9l-1.700 1.800a2.300 2.300 0 0 1-4-1L2.600 13a5 5 0 0 1 4.900-6z"/><path d="M7.500 10.200v3M6 11.700h3M15.500 10.700h.01M17.500 12.700h.01"/>',
  chain: '<path d="M10 14a4 4 0 0 0 5.700 0l3-3A4 4 0 0 0 13 5.300l-1.200 1.200M14 10a4 4 0 0 0-5.700 0l-3 3A4 4 0 0 0 11 18.700l1.200-1.200"/>',
  chip: '<rect x="6.500" y="6.500" width="11" height="11" rx="2"/><path d="M10 3v3.500M14 3v3.500M10 17.500V21M14 17.500V21M3 10h3.500M3 14h3.500M17.500 10H21M17.500 14H21"/>',
  layers: '<path d="M12 3.500 21 8l-9 4.500L3 8zM3.500 12.300 12 16.500l8.500-4.200M3.500 16.300l8.500 4.200 8.500-4.200"/>',
  plug: '<path d="M9 3v5M15 3v5M6.500 8h11v3.500a5.500 5.500 0 0 1-11 0zM12 17v4"/>',
  pen: '<path d="M4 20l1.200-4.600L15.900 4.700a2.200 2.200 0 0 1 3.200 3.200L8.500 18.700zM13.800 6.800l3.300 3.300"/>',
  head: '<path d="M4.500 14v-2a7.500 7.500 0 0 1 15 0v2"/><rect x="3.500" y="13" width="4" height="6.500" rx="1.800"/><rect x="16.500" y="13" width="4" height="6.500" rx="1.800"/><path d="M18.500 19.500a4 4 0 0 1-4 2H12.500"/>',
  rocket: '<path d="M13.500 4.500c2.500-1.600 5-1.800 6.800-1.300.5 1.800.3 4.300-1.300 6.800-1.500 2.300-4.300 4.300-7 5.500l-3.500-3.500c1.200-2.700 2.700-6 5-7.500zM8.700 11.800l-3.900.4 2-3.300 3.300-.5M12.200 15.300l-.4 3.900 3.300-2 .5-3.300M6.500 16c-1.500 1-2 3-2 3.500.5 0 2.500-.5 3.500-2"/><path d="M15.500 8.500h.01"/>',
  people: '<circle cx="9" cy="8" r="3.300"/><path d="M3 19.500c0-3.800 2.400-6 6-6s6 2.200 6 6"/><path d="M15.500 5.200a3.200 3.200 0 0 1 0 5.700M17.500 14c2.200.8 3.500 2.700 3.500 5.500"/>',
  cap: '<path d="M12 4.500 22 9.500l-10 5-10-5zM6 11.800v4.700c1.500 1.600 3.500 2.500 6 2.500s4.500-.9 6-2.500v-4.700M22 9.500v5.500"/>',
  compass: '<circle cx="12" cy="12" r="8.500"/><path d="M15.500 8.500 13.600 13.600 8.500 15.500l1.900-5.100z"/>'
};
const svg = (n) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;
// colour family: t-blue, t-violet, t-sky, t-pink, t-mint, t-navy, t-plum, t-indigo
const CAT = { 'Soft skills': ['people', 'mint'], Web: ['window', 'blue'], Languages: ['code', 'violet'], 'Backend and databases': ['server', 'sky'], Data: ['chart', 'pink'], AI: ['spark', 'plum'], 'Cloud and DevOps': ['cloud', 'mint'], 'Software engineering': ['blocks', 'indigo'], 'Apps, games and devices': ['phone', 'pink'], 'Business platforms': ['case', 'navy'] };
const GROUP = { 'Programming languages': ['code', 'violet'], 'Web development': ['window', 'blue'], 'AI and machine learning': ['spark', 'plum'], Data: ['chart', 'pink'], 'Cloud and operations': ['cloud', 'mint'], Security: ['shield', 'indigo'], Networks: ['net', 'sky'], Databases: ['db', 'sky'], Testing: ['flask', 'violet'], Mobile: ['phone', 'pink'], Games: ['game', 'plum'], Blockchain: ['chain', 'navy'], Devices: ['chip', 'mint'], Architecture: ['layers', 'indigo'], 'APIs and integration': ['plug', 'blue'], 'Business platforms': ['case', 'navy'], 'Design and experience': ['pen', 'pink'], Support: ['head', 'sky'], 'New and growing': ['rocket', 'violet'] };
module.exports = { svg, CAT, GROUP };
