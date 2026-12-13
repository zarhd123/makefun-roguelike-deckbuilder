// Lantern Trench — rendering. One render() paints the current screen from G;
// combat keeps the hand fanned at the bottom with the Energy orb on the left,
// draw/discard/exhaust piles beside it, and every enemy's intent overhead.
'use strict';

let selectedCard = null;
let deckViewOpen = false;
let eventResult = null;

const $app = () => document.getElementById('app');
function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg; el.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.remove('show'), 2400);
}

function floaterAt(who, text, cls) {
  const host = document.getElementById('floaters');
  const anchor = who === 'hero'
    ? document.querySelector('.fighter.hero')
    : document.querySelector(`.fighter[data-uid="${who.name}"]`);
  const rect = anchor ? anchor.getBoundingClientRect()
    : { left: innerWidth / 2, top: innerHeight / 3, width: 0 };
  const el = document.createElement('div');
  el.className = 'floater ' + (cls || '');
  el.textContent = text;
  el.style.left = (rect.left + rect.width / 2 + (Math.random() * 50 - 25)) + 'px';
  el.style.top = (rect.top + 46) + 'px';
  host.appendChild(el);
  setTimeout(() => el.remove(), 1100);
}
function shakeFighter(who) {
  const el = who === 'hero' ? document.querySelector('.fighter.hero')
    : document.querySelector(`.fighter[data-uid="${who.name}"]`);
  if (!el) return;
  el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit');
}

function topbar() {
  const relics = G.relics.map((id) =>
    `<div class="relic" data-tip="${esc(RELICS[id].name)} — ${esc(RELICS[id].text)}">${RELICS[id].icon}</div>`).join('');
  const depth = G.node ? depthOf(G.node.row) : 0;
  return `<div id="topbar">
    <div id="logo">✦ LANTERN TRENCH<small>A ROGUELIKE DECKBUILDER DIVE</small></div>
    <span class="stat hp"><span class="ic">❤️</span>${G.hp} / ${G.maxHp}</span>
    <span class="stat gold"><span class="ic">🪙</span>${G.gold} gold</span>
    <span class="stat deck" id="deckstat" title="View your deck"><span class="ic">🃏</span>Deck · ${G.deck.length} cards</span>
    <span class="stat depth"><span class="ic">🌊</span>${depth.toLocaleString()} m deep</span>
    <div id="relicbar">${relics}
      <button class="iconbtn" id="mutebtn">${Sfx.muted ? '🔇 Sound off' : '🔊 Sound on'}</button>
    </div></div>`;
}

function cardHtml(inst, extra) {
  const def = CARDS[inst.id];
  const playable = G.screen !== 'combat' || canPlay(inst);
  return `<div class="card ${def.type} ${playable ? '' : 'unplayable'} ${extra || ''}"
      data-uid="${inst.uid}" title="${esc(def.name)}">
    <div class="cost">${def.cost}</div>
    <div class="cname">${esc(cardName(inst))}</div>
    <div class="cart">${ICONS[def.icon]}</div>
    <div class="ctype">${def.type.toUpperCase()}${inst.up ? ' · UPGRADED' : ''}</div>
    <div class="ctext">${cardText(inst)}</div>
    <div class="rarity ${def.rarity}"></div></div>`;
}

function chipsFor(f, isHero) {
  const chips = [];
  if (f.str > 0) chips.push(`<span class="chip good">💪 +${f.str} Strength</span>`);
  if (f.venom > 0) chips.push(`<span class="chip venom">🧪 ${f.venom} Venom</span>`);
  if (f.weak > 0) chips.push(`<span class="chip bad">🪶 ${f.weak} Weak</span>`);
  if (f.vuln > 0) chips.push(`<span class="chip bad">💢 ${f.vuln} Vulnerable</span>`);
  if (isHero && G.combat.plating > 0)
    chips.push(`<span class="chip good">🪸 ${G.combat.plating} Plating</span>`);
  if (isHero && G.combat.drawPower > 0)
    chips.push(`<span class="chip good">🧭 +${G.combat.drawPower} draw</span>`);
  return `<div class="chips">${chips.join('')}</div>`;
}

function fighterHtml(enemy, leftPct) {
  const hpPct = Math.max(0, (enemy.hp / enemy.maxHp) * 100);
  const intent = enemy.hp > 0
    ? `<div class="intent ${enemy.intent.kind}">${intentLabel(enemy.intent, enemy.str)}</div>` : '';
  return `<div class="fighter ${enemy.hp <= 0 ? 'dead' : ''} ${selectedCard ? 'targetable' : ''}"
      data-uid="${esc(enemy.name)}" style="left:${leftPct}%">
    ${intent}
    <div class="sprite">${enemy.sprite()}</div>
    <div class="fname">${esc(enemy.name)}${enemy.elite ? ' ⭐' : ''}</div>
    <div class="hpbar"><div class="hpfill" style="width:${hpPct}%"></div>
      ${enemy.block > 0 ? `<div class="blockchip">${enemy.block}</div>` : ''}
      <div class="hptext">${Math.max(0, enemy.hp)} / ${enemy.maxHp}</div></div>
    ${chipsFor(enemy, false)}</div>`;
}

function combatHtml() {
  const c = G.combat;
  const n = c.enemies.length;
  const spots = n === 1 ? [63] : n === 2 ? [56, 76] : [50, 68, 85];
  const heroStats = { str: c.heroStr, venom: c.heroVenom, weak: c.heroWeak, vuln: c.heroVuln };
  const hand = c.hand.map((inst, i) => {
    const mid = (c.hand.length - 1) / 2;
    const rot = (i - mid) * 4.2;
    const lift = Math.abs(i - mid) * 7;
    const sel = selectedCard && selectedCard.uid === inst.uid ? 'selected' : '';
    return `<div style="transform:rotate(${rot}deg) translateY(${lift}px)">${cardHtml(inst, sel)}</div>`;
  }).join('');
  return `${topbar()}
  <div id="arena"><div id="seabed"></div>
    <div id="turnbanner">${c.busy ? '🌊 THE TRENCH STIRS…' :
      `⚔ YOUR TURN · ROUND ${c.turn} — ${selectedCard ? 'CHOOSE A TARGET' : 'PLAY YOUR CARDS'}`}</div>
    <div id="combatlog">${G.log.map((l) => `<div>${esc(l)}</div>`).join('')}</div>
    <div class="fighter hero" style="left:13%">
      <div class="sprite">${spriteDiver()}</div>
      <div class="fname">You · Lantern Diver</div>
      <div class="hpbar"><div class="hpfill" style="width:${(G.hp / G.maxHp) * 100}%"></div>
        ${c.heroBlock > 0 ? `<div class="blockchip">${c.heroBlock}</div>` : ''}
        <div class="hptext">${G.hp} / ${G.maxHp}</div></div>
      ${chipsFor(heroStats, true)}</div>
    ${c.enemies.map((e, i) => fighterHtml(e, spots[i])).join('')}
  </div>
  <div id="handzone">
    <div id="energy"><div class="orb">${c.energy}/${c.maxEnergy}</div>
      <div class="elabel">⚡ ENERGY</div></div>
    <div class="pile" id="drawpile"><div class="stack">${c.drawPile.length}</div>
      <div class="plabel">DRAW PILE</div></div>
    <div id="hand">${hand || '<div style="color:#7fb8b0;font-weight:800;padding-bottom:70px">No cards in hand — end your turn.</div>'}</div>
    <div class="pile" id="discardpile"><div class="stack">${c.discard.length}</div>
      <div class="plabel">DISCARD</div></div>
    <div class="pile" id="exhaustpile"><div class="stack">${c.exhaust.length}</div>
      <div class="plabel">EXHAUST</div></div>
    <button id="endturn" ${c.busy ? 'disabled' : ''}>END TURN ➜</button>
    <div id="hintbar">Click a card, then a target · keys <kbd>1</kbd>–<kbd>9</kbd> select · <kbd>Space</kbd> end turn · <kbd>Esc</kbd> cancel</div>
  </div>`;
}

function mapHtml() {
  const rows = G.map;
  const avail = new Set();
  if (!G.node) rows[0].forEach((n) => avail.add(n));
  else G.node.next.forEach((n) => avail.add(n));
  const yFor = (row) => 4 + (row / MAP_ROWS) * 92;
  let edges = '';
  for (const row of rows) for (const node of row) for (const nx of node.next) {
    const hot = G.node === node || (!G.node && node.row === 0);
    edges += `<line x1="${node.x * 100}" y1="${yFor(node.row)}" x2="${nx.x * 100}" y2="${yFor(nx.row)}"
      stroke="${hot ? 'rgba(255,209,102,.85)' : 'rgba(127,209,200,.34)'}"
      stroke-width="${hot ? 0.55 : 0.34}" stroke-dasharray="1.6 1.1"/>`;
  }
  let nodes = '';
  for (const row of rows) for (const node of row) {
    const kind = NODE_KINDS[node.kind];
    const cls = ['node', node.kind, node.done ? 'done' : '',
      G.node === node ? 'current' : '', avail.has(node) ? 'avail' : ''].join(' ');
    nodes += `<div class="${cls}" data-row="${node.row}" data-col="${node.col}"
      style="left:${node.x * 100}%;top:${yFor(node.row)}%"
      title="${kind.label} · ${depthOf(node.row).toLocaleString()} m">${kind.icon}
      <small>${kind.label}</small></div>`;
  }
  let marks = '';
  for (let r = 0; r <= MAP_ROWS; r += 3)
    marks += `<div class="depthmark" style="top:${yFor(r)}%">−${depthOf(r).toLocaleString()} m</div>`;
  return `${topbar()}
  <div id="mapwrap">
    <div id="mapside">
      <h2>Chart your<br>descent 🌊</h2>
      <p>Twelve depths of branching rooms between you and the Leviathan.
      Pick a glowing room to dive. Fights earn cards, elites guard relics,
      and the lantern only burns one way: <b>down</b>.</p>
      <div class="legend">
        <span><i>⚔</i> Combat — win a card</span>
        <span><i>💀</i> Elite — win a relic</span>
        <span><i>🪙</i> Shop — spend gold</span>
        <span><i>☾</i> Rest — heal or upgrade</span>
        <span><i>❓</i> Mystery — a gamble</span>
        <span><i>★</i> Salvage — free relic</span>
        <span><i>🐋</i> The Leviathan — end the run</span>
      </div>
      <p style="margin-top:16px">Deck: <b>${G.deck.length} cards</b> ·
      Relics: <b>${G.relics.length}</b> · Kills: <b>${G.kills}</b></p>
    </div>
    <div id="mapboard">
      <svg class="edges" viewBox="0 0 100 100" preserveAspectRatio="none">${edges}</svg>
      ${marks}${nodes}
    </div>
  </div>`;
}

function rewardHtml() {
  const r = G.reward;
  const title = r.treasure ? '★ SALVAGE HAUL' : r.elite ? '⭐ ELITE SLAIN' : '⚔ VICTORY';
  const relic = r.relic ? `<div class="loot">${RELICS[r.relic].icon} Relic: ${esc(RELICS[r.relic].name)} — ${esc(RELICS[r.relic].text)}</div>` : '';
  const cards = r.cards.length ? `
    <div class="screensub">Add one card to your deck (${G.deck.length} cards) — or skip and stay lean.</div>
    <div class="cardrow">${r.cards.map((inst) => cardHtml(inst, 'reward-card')).join('')}</div>
    <div class="btnrow" style="margin-top:26px"><button class="ghostbtn" id="skipreward">Skip — take no card</button></div>`
    : `<div class="btnrow"><button class="bigbtn" id="skipreward">Keep diving ➜</button></div>`;
  return `${topbar()}<div class="screen">
    <div class="screentitle">${title}</div>
    <div class="lootrow"><div class="loot">🪙 +${r.gold} gold</div>${relic}
      <div class="loot">❤️ ${G.hp} / ${G.maxHp} HP</div></div>
    ${cards}</div>`;
}

function shopHtml() {
  const s = G.shop;
  const cards = s.cards.map((item, i) =>
    `<div style="position:relative">${cardHtml(item.inst, 'shop-card' + (item.sold ? ' soldout' : ''))}
     <div style="text-align:center;font-weight:900;color:#ffd166;margin-top:8px">🪙 ${item.price}</div></div>`).join('');
  const relic = s.relic && !s.relicSold
    ? `<button class="choice" id="buyrelic"><h3>${RELICS[s.relic].icon} ${esc(RELICS[s.relic].name)} — 🪙 ${s.relicPrice}</h3>
       <p>${esc(RELICS[s.relic].text)}</p></button>` : '';
  return `${topbar()}<div class="screen">
    <div class="screentitle">🪙 THE DROWNED BAZAAR</div>
    <div class="screensub">A hermit crab merchant polishes her wares. You carry <b>${G.gold} gold</b>.</div>
    <div class="cardrow">${cards}</div>
    <div class="btnrow" style="margin-top:24px">${relic}
      ${s.removed ? '' : `<button class="choice" id="removecard" style="width:auto">
        <h3>✂️ Card Removal — 🪙 75</h3><p>Thin your deck. Pick a card to leave behind.</p></button>`}
      <button class="bigbtn" id="leaveshop">Leave ➜</button>
    </div></div>`;
}

function restHtml() {
  return `${topbar()}<div class="screen">
    <div class="screentitle">☾ LANTERN REST</div>
    <div class="screensub">A still pocket of warm water. The trench waits. HP ${G.hp} / ${G.maxHp}.</div>
    <div class="choicegrid">
      <button class="choice" id="restheal"><h3>🛌 Rest &amp; mend</h3>
        <p>Heal <b>${Math.round(G.maxHp * 0.3)} HP</b> (30% of max). Patch the suit, refill the lamp oil.</p></button>
      <button class="choice" id="restupgrade"><h3>🔨 Sharpen &amp; refit</h3>
        <p>Upgrade one card in your deck permanently. Stronger numbers, same cost.</p></button>
    </div></div>`;
}

function eventHtml() {
  const ev = G.event;
  if (eventResult) {
    return `${topbar()}<div class="screen"><div class="panel" style="text-align:center">
      <h2>${ev.icon} ${esc(ev.title)}</h2><p>${esc(eventResult)}</p>
      <div class="btnrow" style="margin-top:20px"><button class="bigbtn" id="eventdone">Keep diving ➜</button></div>
      </div></div>`;
  }
  return `${topbar()}<div class="screen"><div class="panel">
    <h2>${ev.icon} ${esc(ev.title)}</h2><p>${esc(ev.text)}</p>
    <div class="choicegrid" style="margin-top:20px">
      ${ev.choices.map((ch, i) => `<button class="choice event-choice" data-i="${i}">
        <h3>${esc(ch.label)}</h3><p>${esc(ch.detail)}</p></button>`).join('')}
    </div></div></div>`;
}

function endHtml(won) {
  return `${topbar()}<div class="screen">
    <div class="screentitle" style="font-size:64px">${won ? '🐋 THE LEVIATHAN FALLS' : '🌊 THE TRENCH KEEPS YOU'}</div>
    <p class="tagline">${won
      ? 'The great shape drifts past your lantern, silent at last. You kick for the ' +
        'surface with a deck full of stories and pockets full of salvage.'
      : 'Your lantern gutters out at ' + depthOf(G.node ? G.node.row : 0).toLocaleString() +
        ' metres. Somewhere above, the boat waits a little longer, then sails home.'}</p>
    <div class="statgrid">
      <div><b>${G.floor}</b><span>DEPTHS REACHED</span></div>
      <div><b>${G.kills}</b><span>CREATURES SLAIN</span></div>
      <div><b>${G.deck.length}</b><span>CARDS IN DECK</span></div>
      <div><b>${G.relics.length}</b><span>RELICS FOUND</span></div>
      <div><b>${G.cardsPlayed}</b><span>CARDS PLAYED</span></div>
      <div><b>${G.gold}</b><span>GOLD CARRIED</span></div>
      <div><b>${G.hp}</b><span>HP REMAINING</span></div>
      <div><b>${won ? '🏆' : '💀'}</b><span>${won ? 'RUN WON' : 'RUN LOST'}</span></div>
    </div>
    <div class="btnrow"><button class="bigbtn" id="againbtn">🏮 Dive again</button></div>
  </div>`;
}

function titleHtml() {
  return `<div class="screen" style="justify-content:center">
    <div style="font-size:54px">🏮</div>
    <h1 class="title">LANTERN<br>TRENCH</h1>
    <div class="subtitle">A ROGUELIKE DECKBUILDER DIVE</div>
    <p class="tagline">You are the last lantern diver. Build your deck of harpoons, nets and
    pressure tricks, choose your route down twelve depths of branching rooms, and face the
    Trench Leviathan — every enemy shows its intent, so every death is your own fault.</p>
    <div class="btnrow">
      <button class="bigbtn" id="startbtn">🌊 Begin the descent</button>
      <button class="ghostbtn" id="howbtn">How to play</button>
    </div>
    <div class="panel" id="howpanel" style="display:none;margin-top:22px">
      <h2>How to dive</h2>
      <div class="howgrid">
        <div><b>🃏 Your deck</b> — start with 10 cards. Win fights to draft new ones; a lean deck draws its best cards more often.</div>
        <div><b>⚡ Energy</b> — 3 per turn. Card costs sit in the gold orb. Unspent energy is lost.</div>
        <div><b>⚔ Intents</b> — the badge over each enemy is exactly what it will do next. Block the big hits.</div>
        <div><b>🛡 Block</b> — absorbs damage this turn, then fades. Venom ignores it and ticks down.</div>
        <div><b>🌊 The map</b> — pick your route: elites guard relics, shops thin your deck, rests heal or upgrade.</div>
        <div><b>⌨ Controls</b> — click cards and targets, or <kbd>1</kbd>–<kbd>9</kbd> + click, <kbd>Space</kbd> ends the turn.</div>
      </div>
    </div>
    <p style="margin-top:20px;color:#7fb8b0;font-size:13.5px">Deck · hand · energy · intents · a map of rooms that ends the run — one dive, no second chances.</p>
  </div>`;
}

function deckModalHtml() {
  if (!deckViewOpen) return '';
  const sorted = [...G.deck].sort((a, b) => CARDS[a.id].cost - CARDS[b.id].cost);
  return `<div class="modal" id="deckmodal"><div class="panel" style="max-width:1080px;width:94%">
    <h2>🃏 Your deck — ${G.deck.length} cards</h2>
    <div class="deckgrid">${sorted.map((inst) => cardHtml(inst)).join('')}</div>
    <div class="btnrow" style="margin-top:14px"><button class="ghostbtn" id="closedeck">Close</button></div>
  </div></div>`;
}

function render() {
  const app = $app();
  let html = '';
  if (G.screen === 'title') html = titleHtml();
  else if (G.screen === 'map') html = mapHtml();
  else if (G.screen === 'combat') html = combatHtml();
  else if (G.screen === 'reward') html = rewardHtml();
  else if (G.screen === 'shop') html = shopHtml();
  else if (G.screen === 'rest') html = restHtml();
  else if (G.screen === 'event') html = eventHtml();
  else if (G.screen === 'victory') html = endHtml(true);
  else if (G.screen === 'dead') html = endHtml(false);
  app.innerHTML = html + deckModalHtml();
  bindUi();
}
