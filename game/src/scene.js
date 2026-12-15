// scene.js — seeded room layout and the forger's eight mutations.
// A scene is ~44 props standing on shelves, sills and the floor of a painted
// room. The right-hand photograph is the same room after the forger touched
// exactly eight props; every other pixel is identical, so every difference
// is fair — and hidden by design among near neighbours of the same kind.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function nextRandom() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const PROP_COLORS = ['#c94f42', '#e0a458', '#5d8a5a', '#4a6fa5', '#8a5aa8', '#d9c27a', '#b56576', '#4f9d94', '#e07a3f', '#7a8a99'];

// Shelf rows inside one panel (panel-local coordinates, panel is 580x548).
// Rows alternate shelf / sill / floor so props sit in the room, not on a grid.
export const SHELF_ROWS = [
  { y: 118, slots: 6, size: 46 },
  { y: 216, slots: 7, size: 52 },
  { y: 322, slots: 6, size: 58 },
  { y: 436, slots: 7, size: 64 },
  { y: 522, slots: 5, size: 70 },
];

export function layoutRoomProps(sceneDef) {
  const rand = mulberry32(sceneDef.seed);
  const props = [];
  for (let r = 0; r < SHELF_ROWS.length; r++) {
    const row = SHELF_ROWS[r];
    for (let i = 0; i < row.slots; i++) {
      const kind = sceneDef.base.props[Math.floor(rand() * sceneDef.base.props.length)];
      props.push({
        id: props.length,
        kind,
        x: 52 + (i + 0.5) * ((580 - 104) / row.slots) + (rand() - 0.5) * 14,
        y: row.y + (rand() - 0.5) * 8,
        size: row.size * (0.86 + rand() * 0.3),
        color: PROP_COLORS[Math.floor(rand() * PROP_COLORS.length)],
        flip: rand() < 0.5 ? -1 : 1,
        stripe: rand() < 0.4,
        row: r,
      });
    }
  }
  return props;
}

// plantEightDifferences: choose eight spread-out props (never two neighbours,
// never the same row twice in a row) and mutate each one the way this scene's
// difference set prescribes. Returns the forged prop list plus the answer key.
export function plantEightDifferences(sceneDef, honestProps) {
  const rand = mulberry32(sceneDef.seed ^ 0x9e3779b9);
  const forged = honestProps.map((p) => ({ ...p }));
  const order = honestProps.map((p) => p.id).sort(() => rand() - 0.5);
  const chosen = [];
  for (const id of order) {
    if (chosen.length >= 8) break;
    const p = honestProps[id];
    if (chosen.some((c) => Math.abs(honestProps[c].x - p.x) < 78 && honestProps[c].row === p.row)) continue;
    chosen.push(id);
  }
  const subtle = sceneDef.diffSet.subtlety;
  const answers = chosen.map((id, i) => {
    const kind = sceneDef.diffSet.kinds[i % sceneDef.diffSet.kinds.length];
    const target = forged[id];
    const before = { ...honestProps[id] };
    if (kind === 'vanish') target.vanished = true;
    if (kind === 'recolor') target.color = PROP_COLORS[(PROP_COLORS.indexOf(before.color) + 3 + subtle) % PROP_COLORS.length];
    if (kind === 'grow') target.size = before.size * (1.42 - subtle * 0.11);
    if (kind === 'shrink') target.size = before.size * (0.58 + subtle * 0.11);
    if (kind === 'flip') target.flip = -before.flip;
    if (kind === 'stripe') target.stripe = !before.stripe;
    if (kind === 'move') target.x = before.x + (before.x < 290 ? 1 : -1) * (30 - subtle * 7);
    if (kind === 'swap') {
      const vocab = sceneDef.base.props;
      target.kind = vocab[(vocab.indexOf(before.kind) + 4) % vocab.length];
    }
    return { propId: id, kind, x: before.x, y: before.y, found: false,
             label: describeDifference(kind, before) };
  });
  return { forgedProps: forged, answers };
}

export function describeDifference(kind, prop) {
  const name = prop.kind.replace(/([a-z])([A-Z])/g, '$1 $2');
  return {
    vanish: `the ${name} is gone`, recolor: `the ${name} changed colour`,
    grow: `the ${name} grew`, shrink: `the ${name} shrank`,
    flip: `the ${name} faces the other way`, stripe: `the ${name} lost or gained its stripe`,
    move: `the ${name} moved`, swap: `the ${name} was swapped`,
  }[kind] || `the ${name} differs`;
}

export function buildScene(sceneDef) {
  const honestProps = layoutRoomProps(sceneDef);
  const { forgedProps, answers } = plantEightDifferences(sceneDef, honestProps);
  return { def: sceneDef, honestProps, forgedProps, answers };
}
