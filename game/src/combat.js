// Lantern Trench — run state and the combat engine.
// Turn loop: draw 5, spend 3 Energy, enemies act on the intent they showed.
// Statuses: Venom ticks at turn start, Weak cuts attack damage by 25%,
// Vulnerable raises damage taken by 50%, Strength adds to every hit.
'use strict';

let uid = 1;
function makeCard(id, up) { return { uid: uid++, id, up: !!up }; }

const G = {
  screen: 'title', hp: 72, maxHp: 72, gold: 99, deck: [], relics: [],
  map: null, node: null, floor: 0, kills: 0, cardsPlayed: 0, seed: 1,
  combat: null, reward: null, shop: null, event: null, log: [],
};

function rand() { // mulberry32 — seeded so a run can be replayed/shared
  G.seed |= 0; G.seed = (G.seed + 0x6D2B79F5) | 0;
  let t = Math.imul(G.seed ^ (G.seed >>> 15), 1 | G.seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
function hasRelic(id) { return G.relics.includes(id); }
function logLine(text) { G.log.push(text); if (G.log.length > 6) G.log.shift(); }

function newRun(seed) {
  G.seed = seed || (Date.now() % 2147483647);
  G.hp = 72; G.maxHp = 72; G.gold = 99; G.floor = 0; G.kills = 0; G.cardsPlayed = 0;
  G.deck = STARTER_DECK.map((id) => makeCard(id));
  G.relics = [];
  G.map = generateMap(rand);
  G.node = null; G.combat = null; G.log = [];
  G.screen = 'map';
}

function gainRelic(id) {
  if (!id || hasRelic(id)) return null;
  G.relics.push(id);
  if (id === 'ironKeel') { G.maxHp += 12; heal(12); }
  if (id === 'luckyCoin') G.gold += 90;
  return RELICS[id];
}
function randomRelic() {
  const left = Object.keys(RELICS).filter((id) => !hasRelic(id));
  return left.length ? left[Math.floor(rand() * left.length)] : null;
}
function heal(n) { G.hp = Math.min(G.maxHp, G.hp + n); }

/* ---------------- combat setup ---------------- */

function startCombat(node) {
  const ids = encounterFor(node, rand);
  const scale = node.kind === 'boss' ? 1 : node.kind === 'elite' ? 1 + node.row * 0.02 : 1 + node.row * 0.045;
  const enemies = ids.map((id) => {
    const def = ENEMIES[id];
    const hp = Math.round((def.hp[0] + rand() * (def.hp[1] - def.hp[0])) * scale);
    return { id, name: def.name, hp, maxHp: hp, block: 0, str: 0,
      venom: 0, weak: 0, vuln: 0, intent: null, sprite: def.sprite,
      boss: !!def.boss, elite: !!def.elite };
  });
  G.combat = {
    node, enemies, turn: 0, energy: 3, maxEnergy: 3,
    drawPile: shuffle(G.deck.map((c) => ({ ...c }))),
    hand: [], discard: [], exhaust: [],
    heroBlock: 0, heroStr: 0, heroWeak: 0, heroVuln: 0, heroVenom: 0,
    plating: 0, drawPower: 0, blood: 0, firstAttack: true, busy: false, over: false,
  };
  if (hasRelic('brassLamp')) G.combat.heroBlock += 6;
  if (hasRelic('venomSac')) enemies.forEach((e) => { e.venom += 2; });
  enemies.forEach((e) => { e.intent = pickMove(e); });
  G.screen = 'combat';
  logLine(node.kind === 'boss' ? 'The Leviathan fills the trench.'
    : node.kind === 'elite' ? 'Something old and hungry stirs…'
    : 'Shapes move in the lantern light.');
  beginPlayerTurn(true);
}

function pickMove(enemy) {
  const moves = ENEMIES[enemy.id].moves;
  const total = moves.reduce((s, m) => s + m.w, 0);
  let roll = rand() * total;
  for (const m of moves) { roll -= m.w; if (roll <= 0) return m; }
  return moves[0];
}

function drawCards(n) {
  const c = G.combat;
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) {
      if (!c.discard.length) return;
      c.drawPile = shuffle(c.discard); c.discard = [];
      logLine('Discard shuffled back into the deck.');
    }
    if (c.hand.length >= 10) return;
    c.hand.push(c.drawPile.pop());
  }
  Sfx.draw();
}

function beginPlayerTurn(first) {
  const c = G.combat;
  c.turn++;
  // Venom ticks on the hero, then block resets (Coral Heart keeps some).
  if (c.heroVenom > 0) {
    damageHero(c.heroVenom, true);
    c.heroVenom = Math.max(0, c.heroVenom - 1);
    if (checkDeath()) return;
  }
  c.heroBlock = hasRelic('coralHeart') ? Math.min(c.heroBlock, 10) : 0;
  if (c.plating) c.heroBlock += c.plating;
  c.energy = c.maxEnergy + (first && hasRelic('spareTank') ? 1 : 0);
  const draw = 5 + c.drawPower + (first && hasRelic('stormGlass') ? 1 : 0);
  drawCards(draw);
  if (c.heroWeak > 0) c.heroWeak--;
  if (c.heroVuln > 0) c.heroVuln--;
  render();
}

/* ---------------- damage ---------------- */

function damageEnemy(enemy, raw, isAttack) {
  const c = G.combat;
  let dmg = raw;
  if (isAttack) {
    dmg += c.heroStr;
    if (c.firstAttack && hasRelic('sharkTooth')) dmg += 4;
    if (c.heroWeak > 0) dmg = Math.floor(dmg * 0.75);
  }
  if (enemy.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  const dealt = dmg - blocked;
  enemy.hp -= dealt;
  floaterAt(enemy, dealt > 0 ? `-${dealt}` : 'Blocked', dealt > 0 ? 'hurt' : 'block');
  shakeFighter(enemy);
  Sfx.hit();
  if (enemy.hp <= 0 && !enemy.counted) {
    enemy.counted = true; G.kills++;
    logLine(`${enemy.name} sinks into the dark.`);
    Sfx.death();
    if (c.blood) { heal(c.blood); floaterAt('hero', `+${c.blood}`, 'heal'); }
  }
  return dealt;
}

function damageHero(raw, piercing) {
  const c = G.combat;
  let dmg = raw;
  if (!piercing && c.heroVuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = piercing ? 0 : Math.min(c.heroBlock, dmg);
  c.heroBlock -= blocked;
  const dealt = dmg - blocked;
  G.hp -= dealt;
  floaterAt('hero', dealt > 0 ? `-${dealt}` : 'Blocked', dealt > 0 ? 'hurt' : 'block');
  shakeFighter('hero');
  if (dealt > 0) Sfx.hurt(); else Sfx.block();
  return dealt;
}

function checkDeath() {
  if (G.hp <= 0) {
    G.hp = 0; G.combat.over = true; G.screen = 'dead';
    Sfx.death(); render(); return true;
  }
  return false;
}
function livingEnemies() { return G.combat.enemies.filter((e) => e.hp > 0); }

/* ---------------- playing cards ---------------- */

function canPlay(inst) {
  const c = G.combat;
  return !c.busy && !c.over && !cardFx(inst).unplayable &&
    CARDS[inst.id].cost <= c.energy;
}

function playCard(inst, target) {
  const c = G.combat;
  if (!canPlay(inst)) return false;
  const def = CARDS[inst.id]; const fx = cardFx(inst);
  c.energy -= def.cost;
  c.hand = c.hand.filter((h) => h.uid !== inst.uid);
  G.cardsPlayed++;
  Sfx.play();
  const targets = fx.aoe ? livingEnemies()
    : target ? [target] : livingEnemies().slice(0, 1);
  let killed = false;
  if (fx.dmg !== undefined) {
    const hits = fx.hits || 1;
    for (let h = 0; h < hits; h++) {
      for (const t of targets) {
        if (t.hp <= 0) continue;
        damageEnemy(t, fx.dmg, true);
        if (t.hp <= 0) killed = true;
      }
    }
    c.firstAttack = false;
  }
  for (const t of targets) {
    if (t.hp <= 0) continue;
    if (fx.venom) t.venom += fx.venom;
    if (fx.weak) t.weak += fx.weak;
    if (fx.vuln) t.vuln += fx.vuln;
  }
  if (fx.block) { c.heroBlock += fx.block; floaterAt('hero', `+${fx.block} 🛡`, 'block'); Sfx.block(); }
  if (fx.str) c.heroStr += fx.str;
  if (fx.plating) c.plating += fx.plating;
  if (fx.drawPower) c.drawPower += fx.drawPower;
  if (fx.blood) c.blood += fx.blood;
  if (fx.energy) c.energy += fx.energy;
  if (fx.gold) { G.gold += fx.gold; Sfx.coin(); }
  if (fx.draw) drawCards(fx.draw);
  if (fx.killBonus && killed) { c.energy += 1; drawCards(1); }
  logLine(`Played ${cardName(inst)}.`);
  if (def.type === 'power' || fx.exhaust) c.exhaust.push(inst);
  else c.discard.push(inst);
  if (!livingEnemies().length) { winCombat(); return true; }
  render();
  return true;
}

function endTurn() {
  const c = G.combat;
  if (c.busy || c.over) return;
  c.busy = true;
  c.discard.push(...c.hand); c.hand = [];
  render();
  setTimeout(enemyTurn, 420);
}

function enemyTurn() {
  const c = G.combat;
  let delay = 0;
  for (const enemy of livingEnemies()) {
    delay += 620;
    setTimeout(() => {
      if (G.screen !== 'combat' || enemy.hp <= 0) return;
      // Venom ticks before the creature acts.
      if (enemy.venom > 0) {
        enemy.hp -= enemy.venom;
        floaterAt(enemy, `-${enemy.venom} venom`, 'heal');
        enemy.venom = Math.max(0, enemy.venom - 1);
        if (enemy.hp <= 0 && !enemy.counted) {
          enemy.counted = true; G.kills++;
          logLine(`Venom finishes the ${enemy.name}.`);
          if (c.blood) heal(c.blood);
        }
        render();
        if (!livingEnemies().length) { winCombat(); return; }
        if (enemy.hp <= 0) return;
      }
      enemy.block = 0;
      const move = enemy.intent;
      if (move.kind === 'atk') {
        let dmg = move.dmg + enemy.str;
        if (enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
        const hits = move.hits || 1;
        for (let h = 0; h < hits; h++) damageHero(dmg);
        if (move.venom) c.heroVenom += move.venom;
        logLine(`${enemy.name} strikes for ${dmg}${hits > 1 ? ' × ' + hits : ''}.`);
      } else if (move.kind === 'def') {
        enemy.block += move.block;
        floaterAt(enemy, `+${move.block} 🛡`, 'block'); Sfx.block();
        logLine(`${enemy.name} armors itself.`);
      } else if (move.kind === 'buff') {
        enemy.str += move.str;
        floaterAt(enemy, `+${move.str} Strength`, 'block');
        logLine(`${enemy.name} grows stronger.`);
      } else {
        if (move.weak) c.heroWeak += move.weak;
        if (move.vuln) c.heroVuln += move.vuln;
        logLine(`${enemy.name} clouds the water.`);
      }
      if (enemy.weak > 0) enemy.weak--;
      if (enemy.vuln > 0) enemy.vuln--;
      enemy.intent = pickMove(enemy);
      render();
      if (checkDeath()) return;
    }, delay);
  }
  setTimeout(() => {
    if (G.screen !== 'combat' || checkDeath()) return;
    if (!livingEnemies().length) { winCombat(); return; }
    c.busy = false;
    beginPlayerTurn(false);
  }, delay + 560);
}

function winCombat() {
  const c = G.combat;
  c.over = true;
  const node = c.node;
  if (hasRelic('tidePearl')) heal(4);
  Sfx.win();
  if (node.kind === 'boss') { G.screen = 'victory'; render(); return; }
  const gold = node.kind === 'elite'
    ? 38 + Math.floor(rand() * 22) : 14 + Math.floor(rand() * 16) + node.row;
  G.gold += gold;
  const choices = hasRelic('oldChart') ? 4 : 3;
  const cards = [];
  const pool = shuffle([...REWARD_POOL]);
  for (const id of pool) {
    if (cards.length >= choices) break;
    // Weight rarity: rares are scarce early, likelier deep down.
    const rarity = CARDS[id].rarity;
    const keepChance = rarity === 'rare' ? 0.25 + node.row * 0.05
      : rarity === 'uncommon' ? 0.75 : 1;
    if (rand() < keepChance) cards.push(makeCard(id));
  }
  while (cards.length < choices) cards.push(makeCard(pool[cards.length]));
  G.reward = { gold, cards, relic: node.kind === 'elite' ? randomRelic() : null,
    elite: node.kind === 'elite' };
  if (G.reward.relic) gainRelic(G.reward.relic);
  G.screen = 'reward';
  render();
}

/* ---------------- non-combat rooms ---------------- */

function enterNode(node) {
  G.node = node; node.done = true; G.floor = node.row + 1;
  G.log = [];
  if (node.kind === 'combat' || node.kind === 'elite' || node.kind === 'boss') {
    startCombat(node); return;
  }
  if (node.kind === 'shop') {
    const pool = shuffle([...REWARD_POOL]);
    G.shop = {
      cards: pool.slice(0, 5).map((id) => ({ inst: makeCard(id),
        price: CARDS[id].rarity === 'rare' ? 150 : CARDS[id].rarity === 'uncommon' ? 92 : 58,
        sold: false })),
      relic: randomRelic(), relicPrice: 165, relicSold: false, removed: false,
    };
    G.screen = 'shop';
  } else if (node.kind === 'rest') {
    G.screen = 'rest';
  } else if (node.kind === 'treasure') {
    G.reward = { gold: 0, cards: [], relic: randomRelic(), treasure: true };
    if (G.reward.relic) gainRelic(G.reward.relic);
    G.gold += 45; G.reward.gold = 45;
    G.screen = 'reward';
  } else {
    G.event = pickEvent();
    G.screen = 'event';
  }
  render();
}

const EVENTS = [
  { title: 'A Sunken Chapel', icon: '🔔',
    text: 'A chapel bell tolls somewhere below, though no hand pulls it. ' +
      'Offerings of old coins glint on the altar steps.',
    choices: [
      { label: 'Take the offerings', detail: 'Gain 70 gold. Gain a Barnacles curse.',
        run() { G.gold += 70; G.deck.push(makeCard('barnacle')); return 'The bell stops. The barnacles do not.'; } },
      { label: 'Ring the bell', detail: 'Heal 14 HP.',
        run() { heal(14); return 'The tolling steadies your breathing.'; } },
    ] },
  { title: 'The Cartographer\'s Ghost', icon: '🧭',
    text: 'A translucent diver unrolls a chart of currents no living sailor has seen, ' +
      'then points at your deck, then at the dark.',
    choices: [
      { label: 'Study the chart', detail: 'Upgrade a random card.',
        run() { const up = G.deck.filter((c) => !c.up && c.id !== 'barnacle');
          if (up.length) { const c = up[Math.floor(rand() * up.length)]; c.up = true;
            return `${cardName(c)} gleams with new ink.`; } return 'Nothing left to improve.'; } },
      { label: 'Ask about treasure', detail: 'Gain 55 gold.',
        run() { G.gold += 55; return 'He points. He was right.'; } },
    ] },
  { title: 'A Wounded Turtle', icon: '🐢',
    text: 'An ancient turtle circles you slowly, a harpoon scarred into its shell, ' +
      'watching to see what kind of diver you are.',
    choices: [
      { label: 'Pull the harpoon free', detail: 'Lose 6 HP. Gain a relic.',
        run() { G.hp = Math.max(1, G.hp - 6); const r = gainRelic(randomRelic());
          return r ? `It leaves you the ${r.name}.` : 'It leaves you only gratitude.'; } },
      { label: 'Swim on', detail: 'Heal 8 HP.',
        run() { heal(8); return 'Its calm follows you down.'; } },
    ] },
  { title: 'Pressure Vents', icon: '🌋',
    text: 'Black smokers roar along the trench wall. The updraft could carry you ' +
      'past the next stretch — or cook you trying.',
    choices: [
      { label: 'Ride the vent', detail: 'Lose 9 HP. Add a rare card to your deck.',
        run() { G.hp = Math.max(1, G.hp - 9);
          const rares = REWARD_POOL.filter((id) => CARDS[id].rarity === 'rare');
          const c = makeCard(rares[Math.floor(rand() * rares.length)]);
          G.deck.push(c); return `You surface clutching ${cardName(c)}.`; } },
      { label: 'Keep to the wall', detail: 'Gain 35 gold from mineral crust.',
        run() { G.gold += 35; return 'Slow, safe, profitable.'; } },
    ] },
];
function pickEvent() { return EVENTS[Math.floor(rand() * EVENTS.length)]; }
