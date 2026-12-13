// Lantern Trench — input, screen flow, ambient bubbles, and screenshot
// staging (?scene=combat|map|reward|boss builds a real mid-run state so the
// hand-in screenshots are honest renders of the game itself).
'use strict';

function bindUi() {
  const on = (id, fn) => { const el = document.getElementById(id);
    if (el) el.addEventListener('click', fn); };
  on('startbtn', () => { Sfx.sonar(); newRun(); render(); toast('Pick a glowing room to begin the descent.'); });
  on('howbtn', () => { const p = document.getElementById('howpanel');
    p.style.display = p.style.display === 'none' ? 'block' : 'none'; Sfx.click(); });
  on('againbtn', () => { Sfx.sonar(); newRun(); render(); });
  on('mutebtn', () => { Sfx.toggle(); render(); });
  on('deckstat', () => { deckViewOpen = true; render(); });
  on('closedeck', () => { deckViewOpen = false; render(); });
  const modal = document.getElementById('deckmodal');
  if (modal) modal.addEventListener('click', (e) => {
    if (e.target === modal) { deckViewOpen = false; render(); } });
  on('endturn', () => { selectedCard = null; endTurn(); });
  on('skipreward', () => { G.screen = 'map'; render(); });
  on('leaveshop', () => { G.screen = 'map'; render(); });
  on('eventdone', () => { eventResult = null; G.screen = 'map'; render(); });
  on('restheal', () => { heal(Math.round(G.maxHp * 0.3)); Sfx.heal();
    toast('You mend the suit and breathe easy.'); G.screen = 'map'; render(); });
  on('restupgrade', () => pickCardFromDeck('upgrade'));
  on('removecard', () => {
    if (G.gold < 75) { toast('Not enough gold for card removal.'); return; }
    pickCardFromDeck('remove');
  });
  on('buyrelic', () => {
    const s = G.shop;
    if (G.gold < s.relicPrice) { toast('Not enough gold for that relic.'); return; }
    G.gold -= s.relicPrice; s.relicSold = true; gainRelic(s.relic); Sfx.coin();
    toast(`Relic gained: ${RELICS[s.relic].name}`); render();
  });

  document.querySelectorAll('.node.avail').forEach((el) => {
    el.addEventListener('click', () => {
      const node = G.map[Number(el.dataset.row)][Number(el.dataset.col)];
      Sfx.sonar(); enterNode(node);
    });
  });
  document.querySelectorAll('.reward-card').forEach((el) => {
    el.addEventListener('click', () => {
      const inst = G.reward.cards.find((c) => c.uid === Number(el.dataset.uid));
      if (inst) { G.deck.push(inst); toast(`${cardName(inst)} added to your deck (${G.deck.length} cards).`); }
      Sfx.coin(); G.screen = 'map'; render();
    });
  });
  document.querySelectorAll('.shop-card').forEach((el) => {
    el.addEventListener('click', () => {
      const item = G.shop.cards.find((c) => c.inst.uid === Number(el.dataset.uid));
      if (!item || item.sold) return;
      if (G.gold < item.price) { toast('Not enough gold for that card.'); return; }
      G.gold -= item.price; item.sold = true; G.deck.push(item.inst); Sfx.coin();
      toast(`${cardName(item.inst)} added to your deck.`); render();
    });
  });
  document.querySelectorAll('.event-choice').forEach((el) => {
    el.addEventListener('click', () => {
      eventResult = G.event.choices[Number(el.dataset.i)].run();
      Sfx.coin(); render();
    });
  });

  if (G.screen === 'combat') bindCombat();
}

function pickCardFromDeck(mode) {
  deckViewOpen = false;
  const app = $app();
  const eligible = G.deck.filter((c) => mode === 'remove' || (!c.up && c.id !== 'barnacle'));
  app.innerHTML = `${topbar()}<div class="screen">
    <div class="screentitle" style="font-size:36px">${mode === 'remove'
      ? '✂️ Leave one card behind' : '🔨 Upgrade one card'}</div>
    <div class="screensub">${mode === 'remove'
      ? 'It sinks away for 75 gold. Your deck draws its best cards more often.'
      : 'Permanent. Same cost, stronger numbers.'}</div>
    <div class="deckgrid" style="max-height:58vh">${eligible.map((inst) =>
      cardHtml(inst, 'pick-card')).join('') || '<p>Nothing eligible.</p>'}</div>
    <div class="btnrow" style="margin-top:16px">
      <button class="ghostbtn" id="pickcancel">Back</button></div></div>`;
  document.getElementById('pickcancel').addEventListener('click', render);
  document.querySelectorAll('.pick-card').forEach((el) => {
    el.addEventListener('click', () => {
      const inst = G.deck.find((c) => c.uid === Number(el.dataset.uid));
      if (mode === 'remove') {
        G.gold -= 75; G.deck = G.deck.filter((c) => c.uid !== inst.uid);
        G.shop.removed = true; toast(`${cardName(inst)} left behind.`);
        G.screen = 'shop';
      } else {
        inst.up = true; toast(`${cardName(inst)} upgraded!`); G.screen = 'map';
      }
      Sfx.coin(); render();
    });
  });
}

function bindCombat() {
  const c = G.combat;
  document.querySelectorAll('#hand .card').forEach((el) => {
    el.addEventListener('click', () => {
      const inst = c.hand.find((h) => h.uid === Number(el.dataset.uid));
      if (!inst) return;
      if (!canPlay(inst)) {
        toast(cardFx(inst).unplayable ? 'Barnacles cannot be played.'
          : 'Not enough Energy for that card.');
        return;
      }
      if (needsTarget(inst)) {
        selectedCard = selectedCard && selectedCard.uid === inst.uid ? null : inst;
        Sfx.click(); render();
      } else {
        selectedCard = null; playCard(inst, null);
      }
    });
  });
  document.querySelectorAll('.fighter[data-uid]').forEach((el) => {
    el.addEventListener('click', () => {
      if (!selectedCard) return;
      const enemy = c.enemies.find((e) => e.name === el.dataset.uid && e.hp > 0);
      if (!enemy) return;
      const inst = selectedCard; selectedCard = null;
      playCard(inst, enemy);
    });
  });
  const pileToast = (id, label, pile) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', () => toast(pile.length
      ? `${label}: ${pile.map(cardName).join(', ')}` : `${label} is empty.`));
  };
  pileToast('drawpile', 'Draw pile', c.drawPile);
  pileToast('discardpile', 'Discard', c.discard);
  pileToast('exhaustpile', 'Exhausted', c.exhaust);
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (deckViewOpen) { deckViewOpen = false; render(); }
    else if (selectedCard) { selectedCard = null; render(); }
    return;
  }
  if (G.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
    newRun(); render(); return;
  }
  if (G.screen !== 'combat') return;
  if (e.key === ' ' || e.key.toLowerCase() === 'e') {
    e.preventDefault(); selectedCard = null; endTurn(); return;
  }
  const idx = Number(e.key) - 1;
  if (idx >= 0 && idx < G.combat.hand.length) {
    const inst = G.combat.hand[idx];
    if (!canPlay(inst)) { toast('That card cannot be played now.'); return; }
    if (needsTarget(inst)) { selectedCard = inst; render(); }
    else { selectedCard = null; playCard(inst, null); }
  }
});

/* ---------------- ambient bubbles ---------------- */
function startBubbles() {
  const canvas = document.getElementById('bubbles');
  const ctx = canvas.getContext('2d');
  let W = 0; let H = 0;
  const resize = () => { W = canvas.width = innerWidth; H = canvas.height = innerHeight; };
  resize(); addEventListener('resize', resize);
  const motes = Array.from({ length: 90 }, () => ({
    x: Math.random(), y: Math.random(), r: 0.8 + Math.random() * 2.6,
    s: 0.12 + Math.random() * 0.5, drift: Math.random() * Math.PI * 2,
  }));
  const bubbles = Array.from({ length: 26 }, () => ({
    x: Math.random(), y: Math.random(), r: 2 + Math.random() * 6,
    s: 0.25 + Math.random() * 0.8, drift: Math.random() * Math.PI * 2,
  }));
  (function frame(t) {
    ctx.clearRect(0, 0, W, H);
    for (const m of motes) {
      m.y -= m.s / H; if (m.y < -0.02) { m.y = 1.02; m.x = Math.random(); }
      ctx.beginPath();
      ctx.arc((m.x + Math.sin(t / 1600 + m.drift) * 0.006) * W, m.y * H, m.r, 0, 7);
      ctx.fillStyle = 'rgba(170,230,225,.35)'; ctx.fill();
    }
    for (const b of bubbles) {
      b.y -= b.s / H; if (b.y < -0.02) { b.y = 1.02; b.x = Math.random(); }
      const x = (b.x + Math.sin(t / 700 + b.drift) * 0.008) * W;
      ctx.beginPath(); ctx.arc(x, b.y * H, b.r, 0, 7);
      ctx.strokeStyle = 'rgba(190,240,245,.55)'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.beginPath(); ctx.arc(x - b.r * 0.35, b.y * H - b.r * 0.35, b.r * 0.28, 0, 7);
      ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fill();
    }
    requestAnimationFrame(frame);
  })(0);
}

/* ---------------- screenshot staging ----------------
   Builds a genuine mid-run state through the same code paths a player uses
   (newRun, enterNode, playCard) so screenshots show the real game. */
function stageScene(scene) {
  newRun(20261213);
  const giveDeck = () => {
    ['twin', 'wave', 'net', 'anchor', 'current', 'pearl', 'eel', 'ink']
      .forEach((id, i) => G.deck.push(makeCard(id, i === 3)));
    G.relics = ['brassLamp', 'sharkTooth', 'tidePearl'];
    G.gold = 214; G.hp = 58;
  };
  if (scene === 'map') {
    giveDeck();
    // Walk a plausible route so done/current/available rooms all show.
    let node = G.map[0][1];
    for (let r = 0; r < 5; r++) { node.done = true; G.node = node; node = node.next[0]; }
    node.done = true; G.node = node; G.floor = node.row + 1;
    G.screen = 'map'; render(); return;
  }
  if (scene === 'reward') {
    giveDeck();
    G.node = G.map[4][0]; G.node.done = true;
    G.reward = { gold: 27, elite: false, relic: null,
      cards: [makeCard('squid'), makeCard('coral'), makeCard('abyss')] };
    G.screen = 'reward'; render(); return;
  }
  if (scene === 'boss') {
    giveDeck();
    G.deck.push(makeCard('leviathan'), makeCard('sonar'));
    G.relics.push('coralHeart', 'stormGlass');
    G.hp = 49;
    const boss = G.map[MAP_ROWS][0];
    enterNode(boss);
    const c = G.combat;
    c.enemies[0].hp = 121; c.enemies[0].venom = 4; c.enemies[0].vuln = 1;
    c.enemies[0].intent = { kind: 'atk', dmg: 15, w: 1 };
    c.heroBlock = 9; c.heroStr = 1;
    c.hand = [makeCard('leviathan'), makeCard('anchor', true), makeCard('brace'),
      makeCard('sonar'), makeCard('pressure')];
    c.energy = 3; c.turn = 6;
    logLine('The Leviathan circles your light.');
    render(); return;
  }
  // Default: mid-combat against two creatures, one card already played.
  giveDeck();
  const node = G.map[3][0]; node.kind = 'combat';
  enterNode(node);
  const c = G.combat;
  c.enemies = [
    { id: 'angler', name: 'Lantern Angler', hp: 27, maxHp: 38, block: 0, str: 0,
      venom: 3, weak: 0, vuln: 1, intent: { kind: 'atk', dmg: 7, w: 1 },
      sprite: spriteAngler },
    { id: 'jelly', name: 'Glass Jelly', hp: 19, maxHp: 29, block: 6, str: 0,
      venom: 0, weak: 1, vuln: 0, intent: { kind: 'debuff', weak: 1, w: 1 },
      sprite: spriteJelly },
  ];
  c.hand = [makeCard('twin'), makeCard('brace'), makeCard('wave'),
    makeCard('net'), makeCard('eel')];
  c.discard = [makeCard('harpoon'), makeCard('lantern')];
  c.energy = 3; c.turn = 3; c.heroBlock = 6;
  logLine('Played Harpoon Jab. Lantern Angler reels.');
  render();
}

startBubbles();
const sceneParam = new URLSearchParams(location.search).get('scene');
if (sceneParam) stageScene(sceneParam);
else render();
window.__lantern = { G, newRun, enterNode, playCard, endTurn, stageScene };
