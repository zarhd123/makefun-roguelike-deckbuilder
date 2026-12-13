// Lantern Trench — the descent map. Twelve depth rows of branching rooms
// ending at the Leviathan. Every row connects forward to 1–3 rooms below, so
// a run is a route you choose: fight for cards, detour to the shop, rest, or
// gamble on an elite for a relic.
'use strict';

const NODE_KINDS = {
  combat:   { icon: '⚔', label: 'COMBAT' },
  elite:    { icon: '💀', label: 'ELITE' },
  shop:     { icon: '🪙', label: 'SHOP' },
  rest:     { icon: '☾', label: 'REST' },
  event:    { icon: '❓', label: 'MYSTERY' },
  treasure: { icon: '★', label: 'SALVAGE' },
  boss:     { icon: '🐋', label: 'THE LEVIATHAN' },
};

const MAP_ROWS = 12;

function generateMap(rand) {
  const rows = [];
  for (let r = 0; r < MAP_ROWS; r++) {
    const count = r === 0 ? 3 : 3 + Math.floor(rand() * 2); // 3–4 rooms
    const row = [];
    for (let i = 0; i < count; i++) {
      row.push({ row: r, col: i, kind: pickKind(r, rand), next: [], done: false,
        x: (i + 0.5) / count + (rand() - 0.5) * 0.04 });
    }
    rows.push(row);
  }
  // Fixed beats so every run has a shape: salvage mid-way, rest before boss.
  rows[5][Math.floor(rand() * rows[5].length)].kind = 'treasure';
  rows[MAP_ROWS - 1].forEach((n) => { n.kind = 'rest'; });
  rows[0].forEach((n) => { n.kind = 'combat'; });
  const boss = { row: MAP_ROWS, col: 0, kind: 'boss', next: [], done: false, x: 0.5 };
  rows.push([boss]);
  // Wire each room to the nearest rooms one row down (always ≥1 path).
  for (let r = 0; r < MAP_ROWS; r++) {
    const below = rows[r + 1];
    for (const node of rows[r]) {
      const sorted = [...below].sort((a, b) =>
        Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next = [sorted[0]];
      if (sorted[1] && rand() < 0.42) node.next.push(sorted[1]);
      if (sorted[2] && rand() < 0.10) node.next.push(sorted[2]);
    }
    // Guarantee every room below is reachable from somewhere.
    for (const target of below) {
      if (!rows[r].some((n) => n.next.includes(target))) {
        const nearest = [...rows[r]].sort((a, b) =>
          Math.abs(a.x - target.x) - Math.abs(b.x - target.x))[0];
        nearest.next.push(target);
      }
    }
  }
  return rows;
}

function pickKind(row, rand) {
  const roll = rand();
  if (row < 2) return roll < 0.8 ? 'combat' : 'event';
  if (roll < 0.46) return 'combat';
  if (roll < 0.58) return 'elite';
  if (roll < 0.70) return 'event';
  if (roll < 0.82) return 'shop';
  if (roll < 0.93) return 'rest';
  return 'treasure';
}

function depthOf(row) { return 200 + row * 340; } // metres below the surface

function encounterFor(node, rand) {
  const depth = node.row;
  const pick = (arr) => arr[Math.floor(rand() * arr.length)];
  if (node.kind === 'boss') return ['leviathan'];
  if (node.kind === 'elite') return [pick(depth < 7 ? ['elder'] : ['elder', 'kraken'])];
  if (depth < 2) return [pick(['angler', 'jelly', 'urchin'])];
  if (depth < 5) return rand() < 0.45
    ? [pick(['angler', 'jelly']), pick(['jelly', 'urchin'])]
    : [pick(['eel', 'crab', 'squid'])];
  if (depth < 9) return rand() < 0.42
    ? [pick(['eel', 'squid']), pick(['angler', 'jelly', 'urchin'])]
    : [pick(['crab', 'squid', 'eel'])];
  return rand() < 0.5
    ? [pick(['crab', 'squid']), pick(['eel', 'angler'])]
    : [pick(['crab', 'squid']), pick(['jelly', 'urchin']), pick(['angler', 'eel'])];
}
