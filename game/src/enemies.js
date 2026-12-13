// Lantern Trench — trench creatures. Each has HP, a sprite drawn as inline
// SVG, and a move table; combat picks the next intent from the table so the
// player always sees what is coming (attack / defend / buff / debuff).
'use strict';

function spriteAngler() {
  return `<svg viewBox="0 0 240 200" width="230">
    <path d="M120 30 Q60 40 44 96 Q34 140 78 162 Q140 188 196 150 Q224 128 210 92 Q196 44 120 30Z" fill="#274b63"/>
    <path d="M120 30 Q96 66 104 104 Q110 142 96 168 Q140 186 190 152 Q222 128 210 92 Q196 44 120 30Z" fill="#35647f"/>
    <path d="M58 118 Q104 142 168 122 L158 142 Q104 160 66 136Z" fill="#fdf6df"/>
    <path d="M70 124 l7 16 l8-13 M94 132 l7 16 l8-14 M120 134 l7 15 l8-14 M146 130 l6 14 l8-12" stroke="#fdf6df" stroke-width="6" fill="none"/>
    <circle cx="86" cy="88" r="11" fill="#ffd166"/><circle cx="86" cy="88" r="5" fill="#1a0e00"/>
    <path d="M118 32 Q104 2 74 4" stroke="#7fd1c8" stroke-width="6" fill="none" stroke-linecap="round"/>
    <circle cx="70" cy="6" r="13" fill="#ffe9a8"/><circle cx="70" cy="6" r="22" fill="rgba(255,220,130,.28)"/>
    <path d="M196 96 Q232 84 234 58 Q214 74 202 72 Q222 100 210 128 Q228 120 230 146 Q204 138 192 118Z" fill="#1d3a4f"/>
    <path d="M96 164 Q110 190 136 188 Q124 170 122 158Z" fill="#1d3a4f"/></svg>`;
}
function spriteJelly() {
  return `<svg viewBox="0 0 200 220" width="190">
    <path d="M100 8 Q168 8 172 78 Q173 108 148 112 Q128 96 108 110 Q90 96 70 110 Q50 96 34 112 Q26 104 28 78 Q32 8 100 8Z" fill="rgba(232,140,190,.88)"/>
    <path d="M100 8 Q140 10 154 52 Q120 34 84 46 Q52 56 40 44 Q56 12 100 8Z" fill="rgba(255,205,230,.75)"/>
    <circle cx="74" cy="66" r="8" fill="#3a1030"/><circle cx="126" cy="66" r="8" fill="#3a1030"/>
    <path d="M84 88 Q100 98 116 88" stroke="#3a1030" stroke-width="5" fill="none" stroke-linecap="round"/>
    <g stroke="rgba(232,140,190,.85)" stroke-width="8" fill="none" stroke-linecap="round">
      <path d="M44 112 Q34 150 48 182 Q58 204 46 216"/><path d="M76 114 Q70 154 84 186"/>
      <path d="M108 114 Q116 152 104 188"/><path d="M140 112 Q152 148 138 184 Q130 202 142 214"/></g>
    <circle cx="58" cy="40" r="5" fill="#ffe9f4"/><circle cx="138" cy="34" r="4" fill="#ffe9f4"/>
    <circle cx="104" cy="26" r="4" fill="#ffe9f4"/></svg>`;
}
function spriteCrab() {
  return `<svg viewBox="0 0 260 190" width="248">
    <g stroke="#b33a26" stroke-width="11" fill="none" stroke-linecap="round">
      <path d="M74 128 L34 158 L14 150"/><path d="M86 142 L56 176 L32 172"/>
      <path d="M186 128 L226 158 L246 150"/><path d="M174 142 L204 176 L228 172"/></g>
    <path d="M130 46 Q196 46 204 102 Q208 146 130 150 Q52 146 56 102 Q64 46 130 46Z" fill="#d6542e"/>
    <path d="M130 46 Q176 48 192 84 Q150 64 104 72 Q70 78 62 92 Q72 48 130 46Z" fill="#e87a4a"/>
    <path d="M84 96 Q130 112 176 96" stroke="#8f2c16" stroke-width="6" fill="none"/>
    <circle cx="104" cy="84" r="9" fill="#2b0d06"/><circle cx="156" cy="84" r="9" fill="#2b0d06"/>
    <circle cx="107" cy="81" r="3" fill="#fff"/><circle cx="159" cy="81" r="3" fill="#fff"/>
    <path d="M62 78 Q22 66 16 30 Q44 34 52 52 Q66 34 88 40 Q70 56 74 76Z" fill="#e87a4a"/>
    <path d="M198 78 Q238 66 244 30 Q216 34 208 52 Q194 34 172 40 Q190 56 186 76Z" fill="#e87a4a"/>
    <path d="M104 126 l6 12 l7-10 M126 130 l6 12 l7-10 M148 126 l6 12 l7-10" stroke="#fdf6df" stroke-width="5" fill="none"/></svg>`;
}
function spriteEel() {
  return `<svg viewBox="0 0 250 190" width="240">
    <path d="M18 150 Q70 60 130 104 Q182 142 214 66" stroke="#1f7a5c" stroke-width="34" fill="none" stroke-linecap="round"/>
    <path d="M18 150 Q70 60 130 104 Q182 142 214 66" stroke="#2a9d6f" stroke-width="22" fill="none" stroke-linecap="round"/>
    <circle cx="222" cy="58" r="27" fill="#2a9d6f"/>
    <path d="M232 66 Q252 74 244 88 Q230 92 220 80Z" fill="#fdf6df"/>
    <circle cx="228" cy="48" r="7" fill="#ffd166"/><circle cx="228" cy="48" r="3.5" fill="#10240f"/>
    <path d="M60 92 l-8-24 M96 92 l-4-26 M140 112 l4-26" stroke="#ffd166" stroke-width="6" stroke-linecap="round"/>
    <path d="M40 128 Q52 138 66 132 M104 116 Q116 126 130 120" stroke="#14543e" stroke-width="6" fill="none"/></svg>`;
}
function spriteSquid() {
  return `<svg viewBox="0 0 210 230" width="196">
    <path d="M105 4 Q152 44 150 104 L60 104 Q58 44 105 4Z" fill="#8f3a63"/>
    <path d="M105 4 Q134 34 140 76 Q108 52 74 66 Q70 30 105 4Z" fill="#b3558a"/>
    <circle cx="82" cy="84" r="10" fill="#ffe9f4"/><circle cx="128" cy="84" r="10" fill="#ffe9f4"/>
    <circle cx="82" cy="84" r="5" fill="#2b0d16"/><circle cx="128" cy="84" r="5" fill="#2b0d16"/>
    <g stroke="#8f3a63" stroke-width="13" fill="none" stroke-linecap="round">
      <path d="M66 104 Q52 150 34 176 Q24 194 38 206"/><path d="M90 106 Q84 156 74 190"/>
      <path d="M118 106 Q124 156 134 190"/><path d="M144 104 Q158 150 176 176 Q186 194 172 206"/></g>
    <g fill="#e8a8c8"><circle cx="46" cy="160" r="5"/><circle cx="80" cy="168" r="5"/>
      <circle cx="128" cy="168" r="5"/><circle cx="164" cy="160" r="5"/></g></svg>`;
}
function spriteUrchin() {
  let spikes = '';
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    spikes += `<path d="M${100 + Math.cos(a) * 44} ${96 + Math.sin(a) * 44} L${100 + Math.cos(a) * 86} ${96 + Math.sin(a) * 86}" stroke="#241a33" stroke-width="9" stroke-linecap="round"/>`;
  }
  return `<svg viewBox="0 0 200 196" width="188">${spikes}
    <circle cx="100" cy="96" r="52" fill="#3c2a5e"/>
    <circle cx="82" cy="86" r="8" fill="#ff7a59"/><circle cx="118" cy="86" r="8" fill="#ff7a59"/>
    <path d="M78 116 Q100 104 122 116" stroke="#ff7a59" stroke-width="6" fill="none" stroke-linecap="round"/>
    <circle cx="66" cy="112" r="4" fill="#8f7bd8"/><circle cx="136" cy="108" r="4" fill="#8f7bd8"/></svg>`;
}
function spriteLeviathan() {
  return `<svg viewBox="0 0 320 240" width="310">
    <path d="M160 26 Q84 34 58 104 Q38 162 104 196 Q196 240 268 182 Q308 148 288 94 Q266 34 160 26Z" fill="#16324a"/>
    <path d="M160 26 Q116 72 128 124 Q138 176 116 208 Q200 236 264 184 Q306 148 288 94 Q266 34 160 26Z" fill="#1f4a68"/>
    <path d="M70 140 Q150 176 252 146 L238 174 Q150 202 82 166Z" fill="#fdf6df"/>
    <path d="M92 152 l9 22 l10-18 M126 162 l9 22 l10-19 M162 166 l9 21 l10-19 M198 162 l9 20 l10-18 M230 154 l8 18 l9-16" stroke="#fdf6df" stroke-width="7" fill="none"/>
    <circle cx="104" cy="104" r="14" fill="#ff5c39"/><circle cx="104" cy="104" r="6" fill="#1a0500"/>
    <circle cx="238" cy="100" r="11" fill="#ff5c39"/><circle cx="238" cy="100" r="5" fill="#1a0500"/>
    <g fill="#7fd1c8"><circle cx="150" cy="52" r="6"/><circle cx="196" cy="44" r="5"/>
      <circle cx="116" cy="62" r="4"/><circle cx="232" cy="62" r="4"/></g>
    <path d="M288 104 Q322 88 320 56 Q300 76 288 74 Q306 106 296 136 Q314 128 316 158 Q292 148 282 128Z" fill="#10273c"/>
    <path d="M120 204 Q138 236 172 234 Q156 212 154 196Z" fill="#10273c"/>
    <path d="M84 60 Q60 30 30 38 Q54 52 58 76Z" fill="#10273c"/></svg>`;
}
function spriteDiver() {
  return `<svg viewBox="0 0 220 240" width="208">
    <path d="M110 14 Q96 2 78 8" stroke="#d9a441" stroke-width="6" fill="none" stroke-linecap="round"/>
    <circle cx="74" cy="10" r="9" fill="#ffe9a8"/><circle cx="74" cy="10" r="17" fill="rgba(255,220,130,.3)"/>
    <circle cx="110" cy="66" r="52" fill="#c98a3d"/>
    <circle cx="110" cy="66" r="52" fill="none" stroke="#8a5a1e" stroke-width="5"/>
    <circle cx="110" cy="68" r="34" fill="#0e3a52"/>
    <circle cx="110" cy="70" r="34" fill="none" stroke="#8a5a1e" stroke-width="6"/>
    <circle cx="98" cy="64" r="6" fill="#ffe9d9"/><circle cx="122" cy="64" r="6" fill="#ffe9d9"/>
    <circle cx="98" cy="65" r="2.8" fill="#1a2b33"/><circle cx="122" cy="65" r="2.8" fill="#1a2b33"/>
    <path d="M98 84 Q110 92 122 84" stroke="#ffe9d9" stroke-width="4.5" fill="none" stroke-linecap="round"/>
    <path d="M88 44 Q96 36 108 38" stroke="rgba(255,255,255,.75)" stroke-width="6" fill="none" stroke-linecap="round"/>
    <g fill="#8a5a1e"><circle cx="66" cy="40" r="5"/><circle cx="154" cy="40" r="5"/>
      <circle cx="60" cy="86" r="5"/><circle cx="160" cy="86" r="5"/><circle cx="110" cy="18" r="5"/></g>
    <path d="M72 116 Q110 104 148 116 L156 176 Q110 190 64 176Z" fill="#2a7a8c"/>
    <path d="M72 116 Q110 104 148 116 L150 140 Q110 128 70 140Z" fill="#35a0b5"/>
    <rect x="88" y="146" width="44" height="12" rx="6" fill="#d9a441"/>
    <path d="M66 124 Q38 140 34 172" stroke="#2a7a8c" stroke-width="21" fill="none" stroke-linecap="round"/>
    <path d="M154 124 Q186 112 198 84" stroke="#2a7a8c" stroke-width="21" fill="none" stroke-linecap="round"/>
    <path d="M198 84 L214 30" stroke="#e8f4f2" stroke-width="6" stroke-linecap="round"/>
    <path d="M214 12 L222 34 L204 34Z" fill="#ffd166"/>
    <circle cx="34" cy="176" r="12" fill="#c98a3d"/><circle cx="198" cy="86" r="12" fill="#c98a3d"/>
    <path d="M84 184 L78 222 M136 184 L142 222" stroke="#1d5a6a" stroke-width="23" stroke-linecap="round"/>
    <path d="M62 228 L96 228 M126 228 L160 228" stroke="#c98a3d" stroke-width="13" stroke-linecap="round"/>
    <rect x="52" y="118" width="17" height="52" rx="8" fill="#9fb6bd" transform="rotate(9 60 144)"/></svg>`;
}

const ENEMIES = {
  angler:  { name: 'Lantern Angler', hp: [34, 40], sprite: spriteAngler, tier: 1,
    moves: [{ kind: 'atk', dmg: 7, w: 3 }, { kind: 'atk', dmg: 5, hits: 2, w: 2 },
            { kind: 'def', block: 8, w: 1 }, { kind: 'buff', str: 2, w: 1 }] },
  jelly:   { name: 'Glass Jelly', hp: [26, 32], sprite: spriteJelly, tier: 1,
    moves: [{ kind: 'atk', dmg: 6, w: 3 }, { kind: 'debuff', weak: 1, w: 2 },
            { kind: 'atk', dmg: 4, venom: 2, w: 2 }] },
  urchin:  { name: 'Spine Urchin', hp: [38, 46], sprite: spriteUrchin, tier: 1,
    moves: [{ kind: 'def', block: 10, w: 2 }, { kind: 'atk', dmg: 9, w: 3 },
            { kind: 'buff', str: 1, w: 1 }] },
  eel:     { name: 'Static Eel', hp: [32, 40], sprite: spriteEel, tier: 2,
    moves: [{ kind: 'atk', dmg: 6, hits: 2, w: 3 }, { kind: 'atk', dmg: 12, w: 2 },
            { kind: 'debuff', weak: 1, vuln: 1, w: 1 }] },
  crab:    { name: 'Wreck Crab', hp: [52, 62], sprite: spriteCrab, tier: 2,
    moves: [{ kind: 'atk', dmg: 11, w: 3 }, { kind: 'def', block: 14, w: 2 },
            { kind: 'atk', dmg: 7, hits: 2, w: 2 }] },
  squid:   { name: 'Ink Squid', hp: [44, 54], sprite: spriteSquid, tier: 2,
    moves: [{ kind: 'atk', dmg: 8, w: 2 }, { kind: 'debuff', weak: 2, w: 2 },
            { kind: 'atk', dmg: 5, hits: 3, w: 2 }, { kind: 'buff', str: 2, w: 1 }] },
  elder:   { name: 'Elder Angler', hp: [88, 96], sprite: spriteAngler, tier: 3, elite: true,
    moves: [{ kind: 'atk', dmg: 13, w: 3 }, { kind: 'atk', dmg: 8, hits: 2, w: 2 },
            { kind: 'buff', str: 3, w: 1 }, { kind: 'def', block: 16, w: 1 }] },
  kraken:  { name: 'Young Kraken', hp: [104, 116], sprite: spriteSquid, tier: 3, elite: true,
    moves: [{ kind: 'atk', dmg: 7, hits: 3, w: 3 }, { kind: 'atk', dmg: 17, w: 2 },
            { kind: 'debuff', weak: 1, vuln: 1, w: 1 }] },
  leviathan: { name: 'THE TRENCH LEVIATHAN', hp: [168, 168], sprite: spriteLeviathan, tier: 4, boss: true,
    moves: [{ kind: 'atk', dmg: 15, w: 3 }, { kind: 'atk', dmg: 9, hits: 2, w: 2 },
            { kind: 'buff', str: 3, w: 1 }, { kind: 'def', block: 20, w: 1 },
            { kind: 'debuff', weak: 1, vuln: 1, w: 1 }] },
};

function intentLabel(move, str) {
  if (!move) return '';
  if (move.kind === 'atk') {
    const d = move.dmg + (str || 0);
    return `<small>INTENT · ATTACK</small>⚔ ${d}${move.hits ? ' × ' + move.hits : ''}` +
      (move.venom ? ` + ${move.venom} venom` : '');
  }
  if (move.kind === 'def') return `<small>INTENT · DEFEND</small>🛡 Block ${move.block}`;
  if (move.kind === 'buff') return `<small>INTENT · GROW</small>⬆ +${move.str} Strength`;
  return `<small>INTENT · HEX</small>☠ ${move.weak ? move.weak + ' Weak' : ''}` +
    `${move.weak && move.vuln ? ' · ' : ''}${move.vuln ? move.vuln + ' Vulnerable' : ''}`;
}
