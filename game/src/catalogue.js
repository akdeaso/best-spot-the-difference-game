// catalogue.js — the honest combinatorial scale of LAST EXPOSURE.
// 12 scene bases x 4 light palettes x 3 difference sets = 144 scenes,
// each planting exactly 8 differences: 144 x 8 = 1,152 differences in all.
// The generator below really builds that catalogue; nothing is a title claim.

export const DIFFERENCES_PER_SCENE = 8;
export const FILM_FRAMES_AT_NIGHTFALL = 36;
export const FILM_COST_OF_A_WRONG_CLICK = 1;
export const FILM_COST_OF_A_HINT = 2;
export const FILM_EARNED_PER_SCENE_CLEARED = 4;
export const FILM_BURNED_WHEN_DAWN_CATCHES_YOU = 3;

// Four lights the same room can be photographed under. Each palette re-inks
// sky, wall, floor, wood and the safelight accent of every scene base.
export const LIGHT_PALETTES = [
  { id: 'dawn',     name: 'Dawn Amber',    sky: ['#f7c873', '#e88a4e'], wall: '#8a5a3b', floor: '#5d3b26', wood: '#7a4a2c', accent: '#ffd98a', ink: '#2e1c10', glow: 'rgba(255,196,110,.55)' },
  { id: 'noon',     name: 'Noon Paper',    sky: ['#bfe3ea', '#7fb8c9'], wall: '#c9b18c', floor: '#8a6b4a', wood: '#9a744e', accent: '#fff3c4', ink: '#26333a', glow: 'rgba(255,243,196,.5)' },
  { id: 'dusk',     name: 'Dusk Violet',   sky: ['#7a5aa8', '#3d2c63'], wall: '#4c3a63', floor: '#33254a', wood: '#5a4470', accent: '#ffb3d9', ink: '#1d1430', glow: 'rgba(255,179,217,.45)' },
  { id: 'midnight', name: 'Midnight Teal', sky: ['#14424e', '#081e28'], wall: '#173c46', floor: '#0d2830', wood: '#1e4a54', accent: '#8ff0d8', ink: '#04141a', glow: 'rgba(143,240,216,.45)' },
];

// Three difference sets: how the forger cheats. Later sets mutate smaller,
// quieter things, so the same room gets harder to prove.
export const DIFFERENCE_SETS = [
  { id: 'bold',    name: 'Bold Forgeries',    subtlety: 0, kinds: ['vanish', 'recolor', 'grow', 'swap', 'flip', 'stripe', 'shrink', 'move'] },
  { id: 'careful', name: 'Careful Forgeries', subtlety: 1, kinds: ['recolor', 'stripe', 'flip', 'shrink', 'move', 'grow', 'swap', 'recolor'] },
  { id: 'master',  name: 'Master Forgeries',  subtlety: 2, kinds: ['stripe', 'move', 'shrink', 'flip', 'recolor', 'stripe', 'move', 'shrink'] },
];

// Twelve scene bases ("darkrooms"): each is a place worth studying, with its
// own backdrop painter key and its own vocabulary of props that can differ.
export const SCENE_BASES = [
  { id: 'harbor',      name: 'Harbor Market',      backdrop: 'harbor',      props: ['boat', 'crate', 'lamp', 'barrel', 'sign', 'gull', 'rope', 'bottle', 'flag', 'fish'] },
  { id: 'observatory', name: 'The Observatory',    backdrop: 'observatory', props: ['telescope', 'globe', 'star', 'book', 'candle', 'clock', 'moon', 'chart', 'key', 'owl'] },
  { id: 'greenhouse',  name: 'Glass Greenhouse',   backdrop: 'greenhouse',  props: ['plant', 'pot', 'butterfly', 'can', 'flower', 'bee', 'mushroom', 'leaf', 'snail', 'sun'] },
  { id: 'station',     name: 'Night Station',      backdrop: 'station',     props: ['train', 'clock', 'sign', 'suitcase', 'lamp', 'ticket', 'umbrella', 'cat', 'bench', 'bell'] },
  { id: 'bakery',      name: 'Corner Bakery',      backdrop: 'bakery',      props: ['bread', 'cake', 'cup', 'jar', 'wheat', 'rollingpin', 'cat', 'sign', 'candle', 'apple'] },
  { id: 'library',     name: 'Forbidden Library',  backdrop: 'library',     props: ['book', 'candle', 'key', 'owl', 'globe', 'scroll', 'quill', 'clock', 'skull', 'gem'] },
  { id: 'lighthouse',  name: "Keeper's Room",      backdrop: 'lighthouse',  props: ['lamp', 'boat', 'shell', 'rope', 'map', 'bottle', 'gull', 'anchor', 'fish', 'star'] },
  { id: 'aquarium',    name: 'Old Aquarium',       backdrop: 'aquarium',    props: ['fish', 'shell', 'star', 'plant', 'bubble', 'crab', 'anchor', 'gem', 'leaf', 'moon'] },
  { id: 'clocktower',  name: 'Clock Tower',        backdrop: 'clocktower',  props: ['clock', 'bell', 'gear', 'key', 'pigeon', 'candle', 'scroll', 'star', 'moon', 'sign'] },
  { id: 'apothecary',  name: 'The Apothecary',     backdrop: 'apothecary',  props: ['bottle', 'jar', 'leaf', 'mushroom', 'candle', 'scale', 'book', 'gem', 'skull', 'flower'] },
  { id: 'circus',      name: 'Winter Circus',      backdrop: 'circus',      props: ['flag', 'balloon', 'star', 'hat', 'drum', 'cat', 'lamp', 'ticket', 'gem', 'moon'] },
  { id: 'teahouse',    name: 'Rain Teahouse',      backdrop: 'teahouse',    props: ['teapot', 'cup', 'umbrella', 'plant', 'lantern', 'cat', 'fan', 'cake', 'leaf', 'bell'] },
];

// buildSceneCatalogue144: basis x palette x difference-set, in darkroom
// order. Scene N of 144 is a real, playable, seeded room — the campaign map
// and the title's numbers both read from this list.
export function buildSceneCatalogue144() {
  const catalogue = [];
  for (const base of SCENE_BASES)
    for (const palette of LIGHT_PALETTES)
      for (const diffSet of DIFFERENCE_SETS)
        catalogue.push({
          index: catalogue.length,
          base, palette, diffSet,
          title: `${base.name} · ${palette.name}`,
          subtitle: diffSet.name,
          seed: 7919 * (catalogue.length + 1) + base.id.length * 131,
          differences: DIFFERENCES_PER_SCENE,
        });
  return catalogue;
}

export const TOTAL_SCENES = SCENE_BASES.length * LIGHT_PALETTES.length * DIFFERENCE_SETS.length; // 144
export const TOTAL_DIFFERENCES = TOTAL_SCENES * DIFFERENCES_PER_SCENE; // 1,152
