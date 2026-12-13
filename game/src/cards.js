// Lantern Trench — card pool and relics.
// A card is data: cost, type, rarity, an icon key, rules text, and an effect
// bag the combat engine reads (dmg, block, draw, venom, weak, vuln, ...).
// Upgraded copies carry up:true and read their `up` effect bag instead.
'use strict';

const ICONS = {
  harpoon: '<svg viewBox="0 0 100 100"><path d="M18 82 L72 28" stroke="#e8f4f2" stroke-width="7" stroke-linecap="round"/><path d="M72 12 L86 30 L64 34 Z" fill="#ffd166"/><path d="M58 30 L72 44 M44 44 L58 58" stroke="#ff7a59" stroke-width="6" stroke-linecap="round"/></svg>',
  shell: '<svg viewBox="0 0 100 100"><path d="M50 12 C78 24 88 48 82 78 L18 78 C12 48 22 24 50 12Z" fill="#f4a261"/><path d="M50 18 L50 76 M32 26 L36 76 M68 26 L64 76" stroke="#b35c22" stroke-width="5" fill="none"/><path d="M16 78 Q50 90 84 78" stroke="#ffe9b0" stroke-width="7" fill="none"/></svg>',
  wave: '<svg viewBox="0 0 100 100"><path d="M6 62 Q24 34 44 56 Q62 76 78 50 Q88 34 96 44 L96 84 L6 84Z" fill="#35b6c9"/><path d="M6 48 Q24 22 44 42" stroke="#bff3ff" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="74" cy="26" r="7" fill="#bff3ff"/></svg>',
  lantern: '<svg viewBox="0 0 100 100"><rect x="34" y="10" width="32" height="9" rx="4" fill="#8a6a2f"/><path d="M30 24 L70 24 L76 78 L24 78Z" fill="#f7c948" opacity=".92"/><circle cx="50" cy="52" r="15" fill="#fff3c4"/><path d="M38 24 L42 78 M62 24 L58 78" stroke="#8a6a2f" stroke-width="5"/><rect x="28" y="78" width="44" height="9" rx="4" fill="#8a6a2f"/></svg>',
  net: '<svg viewBox="0 0 100 100"><g stroke="#cfe8e4" stroke-width="4"><path d="M14 20 L86 20 L70 86 L30 86Z" fill="rgba(160,220,215,.18)"/><path d="M28 20 L40 86 M50 20 L50 86 M72 20 L60 86 M18 44 L82 44 M24 66 L76 66"/></g><circle cx="50" cy="14" r="7" fill="#ffd166"/></svg>',
  anchor: '<svg viewBox="0 0 100 100"><circle cx="50" cy="16" r="9" fill="none" stroke="#dfe9ec" stroke-width="7"/><path d="M50 25 L50 84 M26 40 L74 40" stroke="#dfe9ec" stroke-width="8" stroke-linecap="round"/><path d="M14 62 Q18 88 50 88 Q82 88 86 62 M14 62 L8 46 M14 62 L30 54 M86 62 L92 46 M86 62 L70 54" stroke="#dfe9ec" stroke-width="8" fill="none" stroke-linecap="round"/></svg>',
  eel: '<svg viewBox="0 0 100 100"><path d="M12 70 Q34 30 54 58 Q72 82 88 40" stroke="#7bf1a8" stroke-width="11" fill="none" stroke-linecap="round"/><circle cx="88" cy="36" r="10" fill="#7bf1a8"/><circle cx="91" cy="33" r="3" fill="#04331c"/><path d="M30 26 L24 42 L38 40 L30 56" stroke="#ffd166" stroke-width="6" fill="none" stroke-linejoin="round"/></svg>',
  kelp: '<svg viewBox="0 0 100 100"><path d="M34 90 Q22 58 36 34 Q48 14 38 6 Q58 16 50 40 Q42 62 52 90Z" fill="#2a9d6f"/><path d="M66 90 Q58 64 70 44 Q80 28 72 18 Q88 28 82 50 Q76 70 82 90Z" fill="#35b6c9" opacity=".85"/></svg>',
  pressure: '<svg viewBox="0 0 100 100"><circle cx="50" cy="54" r="34" fill="#0a3247" stroke="#dfe9ec" stroke-width="6"/><path d="M50 54 L68 34" stroke="#ff7a59" stroke-width="7" stroke-linecap="round"/><circle cx="50" cy="54" r="6" fill="#ffd166"/><path d="M28 34 L34 40 M72 34 L66 40 M50 24 L50 32" stroke="#dfe9ec" stroke-width="5" stroke-linecap="round"/><rect x="40" y="8" width="20" height="12" rx="4" fill="#8a6a2f"/></svg>',
  pearl: '<svg viewBox="0 0 100 100"><path d="M14 66 Q50 30 86 66 Q72 90 50 90 Q28 90 14 66Z" fill="#e76f8a"/><path d="M14 66 Q50 44 86 66" stroke="#ffd9e2" stroke-width="6" fill="none"/><circle cx="50" cy="56" r="17" fill="#fff6ec"/><circle cx="44" cy="50" r="5" fill="#ffffff"/></svg>',
  tooth: '<svg viewBox="0 0 100 100"><path d="M28 14 Q50 4 72 14 Q70 44 58 62 Q50 88 42 62 Q30 44 28 14Z" fill="#fdf6df"/><path d="M34 22 Q50 14 66 22" stroke="#d9c9a0" stroke-width="6" fill="none"/></svg>',
  current: '<svg viewBox="0 0 100 100"><path d="M8 34 Q36 18 62 34 Q82 46 92 32" stroke="#6ec8ff" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M8 58 Q36 42 62 58 Q82 70 92 56" stroke="#35b6c9" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M8 82 Q36 66 62 82" stroke="#2a9d8f" stroke-width="8" fill="none" stroke-linecap="round"/></svg>',
  squid: '<svg viewBox="0 0 100 100"><path d="M50 6 Q74 26 72 52 L28 52 Q26 26 50 6Z" fill="#e76f8a"/><circle cx="40" cy="40" r="5" fill="#2b0d16"/><circle cx="60" cy="40" r="5" fill="#2b0d16"/><path d="M32 52 Q26 74 18 84 M44 52 Q42 76 36 90 M56 52 Q58 76 64 90 M68 52 Q74 74 82 84" stroke="#e76f8a" stroke-width="7" fill="none" stroke-linecap="round"/></svg>',
  sonar: '<svg viewBox="0 0 100 100"><circle cx="30" cy="50" r="8" fill="#ffd166"/><path d="M46 32 Q62 50 46 68 M60 20 Q86 50 60 80 M74 10 Q106 50 74 90" stroke="#7fd1c8" stroke-width="7" fill="none" stroke-linecap="round"/></svg>',
  compass: '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="#0a3247" stroke="#d9a441" stroke-width="6"/><path d="M50 18 L60 50 L50 82 L40 50Z" fill="#ffd166"/><path d="M18 50 L50 40 L82 50 L50 60Z" fill="#7fd1c8"/></svg>',
  bone: '<svg viewBox="0 0 100 100"><path d="M26 30 a13 13 0 1 1 12-16 a13 13 0 1 1 14 8 L66 62 a13 13 0 1 1 12 16 a13 13 0 1 1-14-8Z" fill="#fdf6df" transform="rotate(8 50 50)"/></svg>',
  ink: '<svg viewBox="0 0 100 100"><path d="M50 8 Q78 44 78 64 a28 24 0 1 1-56 0 Q22 44 50 8Z" fill="#3c2a5e"/><circle cx="40" cy="62" r="7" fill="#8f7bd8" opacity=".8"/></svg>',
  hook: '<svg viewBox="0 0 100 100"><path d="M62 8 L62 58 a22 22 0 1 1-40-12" stroke="#dfe9ec" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M22 46 L12 30 L34 34Z" fill="#ffd166"/><circle cx="62" cy="10" r="7" fill="none" stroke="#dfe9ec" stroke-width="5"/></svg>',
  coral: '<svg viewBox="0 0 100 100"><path d="M50 92 L50 46 M50 62 L30 40 M50 54 L70 32 M30 40 L24 22 M70 32 L78 16 M50 46 L46 26" stroke="#ff7a59" stroke-width="10" stroke-linecap="round" fill="none"/><circle cx="24" cy="20" r="7" fill="#ffb3a0"/><circle cx="78" cy="14" r="7" fill="#ffb3a0"/><circle cx="46" cy="24" r="7" fill="#ffb3a0"/></svg>',
  chest: '<svg viewBox="0 0 100 100"><rect x="12" y="38" width="76" height="46" rx="7" fill="#8b5e3c"/><path d="M12 42 Q50 10 88 42Z" fill="#a9713f"/><rect x="44" y="34" width="12" height="50" fill="#d9a441"/><circle cx="50" cy="58" r="9" fill="#ffd166" stroke="#8a6a2f" stroke-width="4"/></svg>',
};

const CARDS = {
  harpoon:   { name: 'Harpoon Jab', cost: 1, type: 'attack', rarity: 'starter', icon: 'harpoon',
    text: 'Deal <b>7</b> damage.', fx: { dmg: 7 }, upText: 'Deal <b>10</b> damage.', up: { dmg: 10 } },
  brace:     { name: 'Brace the Hull', cost: 1, type: 'skill', rarity: 'starter', icon: 'shell',
    text: 'Gain <b>6</b> Block.', fx: { block: 6 }, upText: 'Gain <b>9</b> Block.', up: { block: 9 } },
  lantern:   { name: 'Raise the Lantern', cost: 0, type: 'skill', rarity: 'starter', icon: 'lantern',
    text: 'Draw <b>1</b> card. Exhaust.', fx: { draw: 1, exhaust: true },
    upText: 'Draw <b>2</b> cards. Exhaust.', up: { draw: 2, exhaust: true } },
  twin:      { name: 'Twin Harpoons', cost: 1, type: 'attack', rarity: 'common', icon: 'harpoon',
    text: 'Deal <b>4</b> damage twice.', fx: { dmg: 4, hits: 2 },
    upText: 'Deal <b>6</b> damage twice.', up: { dmg: 6, hits: 2 } },
  net:       { name: 'Weighted Net', cost: 1, type: 'skill', rarity: 'common', icon: 'net',
    text: 'Apply <b>2</b> Weak. Gain <b>4</b> Block.', fx: { weak: 2, block: 4 },
    upText: 'Apply <b>3</b> Weak. Gain <b>6</b> Block.', up: { weak: 3, block: 6 } },
  wave:      { name: 'Breaker Wave', cost: 2, type: 'attack', rarity: 'common', icon: 'wave',
    text: 'Deal <b>9</b> damage to ALL enemies.', fx: { dmg: 9, aoe: true },
    upText: 'Deal <b>13</b> damage to ALL enemies.', up: { dmg: 13, aoe: true } },
  kelp:      { name: 'Kelp Wrap', cost: 1, type: 'skill', rarity: 'common', icon: 'kelp',
    text: 'Gain <b>8</b> Block.', fx: { block: 8 }, upText: 'Gain <b>12</b> Block.', up: { block: 12 } },
  eel:       { name: 'Static Eel', cost: 1, type: 'attack', rarity: 'common', icon: 'eel',
    text: 'Deal <b>5</b> damage. Draw <b>1</b> card.', fx: { dmg: 5, draw: 1 },
    upText: 'Deal <b>8</b> damage. Draw <b>1</b> card.', up: { dmg: 8, draw: 1 } },
  venomdart: { name: 'Venom Dart', cost: 1, type: 'attack', rarity: 'common', icon: 'tooth',
    text: 'Deal <b>4</b> damage. Apply <b>3</b> Venom.', fx: { dmg: 4, venom: 3 },
    upText: 'Deal <b>6</b> damage. Apply <b>5</b> Venom.', up: { dmg: 6, venom: 5 } },
  anchor:    { name: 'Drop Anchor', cost: 2, type: 'attack', rarity: 'uncommon', icon: 'anchor',
    text: 'Deal <b>16</b> damage. Apply <b>1</b> Vulnerable.', fx: { dmg: 16, vuln: 1 },
    upText: 'Deal <b>22</b> damage. Apply <b>2</b> Vulnerable.', up: { dmg: 22, vuln: 2 } },
  pressure:  { name: 'Pressure Surge', cost: 0, type: 'skill', rarity: 'uncommon', icon: 'pressure',
    text: 'Gain <b>1</b> Energy. Exhaust.', fx: { energy: 1, exhaust: true },
    upText: 'Gain <b>2</b> Energy. Exhaust.', up: { energy: 2, exhaust: true } },
  current:   { name: 'Ride the Current', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'current',
    text: 'Draw <b>2</b> cards.', fx: { draw: 2 }, upText: 'Draw <b>3</b> cards.', up: { draw: 3 } },
  ink:       { name: 'Ink Screen', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'ink',
    text: 'Gain <b>7</b> Block. Apply <b>1</b> Weak to ALL.', fx: { block: 7, weak: 1, aoe: true },
    upText: 'Gain <b>10</b> Block. Apply <b>2</b> Weak to ALL.', up: { block: 10, weak: 2, aoe: true } },
  squid:     { name: 'Squid Lash', cost: 2, type: 'attack', rarity: 'uncommon', icon: 'squid',
    text: 'Deal <b>6</b> damage <b>3</b> times.', fx: { dmg: 6, hits: 3 },
    upText: 'Deal <b>8</b> damage <b>3</b> times.', up: { dmg: 8, hits: 3 } },
  sonar:     { name: 'Sonar Ping', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'sonar',
    text: 'Apply <b>2</b> Vulnerable to ALL enemies.', fx: { vuln: 2, aoe: true },
    upText: 'Apply <b>3</b> Vulnerable to ALL enemies.', up: { vuln: 3, aoe: true } },
  pearl:     { name: 'Pearl of Vigor', cost: 1, type: 'power', rarity: 'uncommon', icon: 'pearl',
    text: 'Gain <b>1</b> Strength.', fx: { str: 1 }, upText: 'Gain <b>2</b> Strength.', up: { str: 2 } },
  coral:     { name: 'Coral Armor', cost: 2, type: 'power', rarity: 'uncommon', icon: 'coral',
    text: 'At the start of your turn, gain <b>4</b> Block.', fx: { plating: 4 },
    upText: 'At the start of your turn, gain <b>6</b> Block.', up: { plating: 6 } },
  hook:      { name: 'Grappling Hook', cost: 1, type: 'attack', rarity: 'uncommon', icon: 'hook',
    text: 'Deal <b>8</b> damage. If it kills, gain <b>1</b> Energy and draw <b>1</b>.',
    fx: { dmg: 8, killBonus: true },
    upText: 'Deal <b>12</b> damage. If it kills, gain <b>1</b> Energy and draw <b>1</b>.',
    up: { dmg: 12, killBonus: true } },
  bone:      { name: 'Whalebone Club', cost: 2, type: 'attack', rarity: 'rare', icon: 'bone',
    text: 'Deal <b>20</b> damage.', fx: { dmg: 20 }, upText: 'Deal <b>28</b> damage.', up: { dmg: 28 } },
  abyss:     { name: 'Call the Abyss', cost: 3, type: 'attack', rarity: 'rare', icon: 'wave',
    text: 'Deal <b>18</b> damage to ALL. Apply <b>4</b> Venom to ALL.',
    fx: { dmg: 18, venom: 4, aoe: true },
    upText: 'Deal <b>24</b> damage to ALL. Apply <b>6</b> Venom to ALL.',
    up: { dmg: 24, venom: 6, aoe: true } },
  compass:   { name: 'True Compass', cost: 2, type: 'power', rarity: 'rare', icon: 'compass',
    text: 'Draw <b>1</b> extra card each turn.', fx: { drawPower: 1 },
    upText: 'Draw <b>1</b> extra card each turn. Gain <b>1</b> Strength.',
    up: { drawPower: 1, str: 1 } },
  chest:     { name: 'Sunken Cache', cost: 1, type: 'skill', rarity: 'rare', icon: 'chest',
    text: 'Gain <b>25</b> gold. Draw <b>1</b>. Exhaust.', fx: { gold: 25, draw: 1, exhaust: true },
    upText: 'Gain <b>40</b> gold. Draw <b>2</b>. Exhaust.', up: { gold: 40, draw: 2, exhaust: true } },
  leviathan: { name: 'Leviathan Strike', cost: 3, type: 'attack', rarity: 'rare', icon: 'tooth',
    text: 'Deal <b>30</b> damage. Exhaust.', fx: { dmg: 30, exhaust: true },
    upText: 'Deal <b>40</b> damage. Exhaust.', up: { dmg: 40, exhaust: true } },
  blood:     { name: 'Blood in the Water', cost: 1, type: 'power', rarity: 'rare', icon: 'ink',
    text: 'Whenever an enemy dies, heal <b>3</b> HP.', fx: { blood: 3 },
    upText: 'Whenever an enemy dies, heal <b>5</b> HP.', up: { blood: 5 } },
  barnacle:  { name: 'Barnacles', cost: 0, type: 'curse', rarity: 'common', icon: 'shell',
    text: 'Unplayable. It clings to your hull.', fx: { unplayable: true },
    upText: 'Unplayable.', up: { unplayable: true } },
};

const STARTER_DECK = ['harpoon', 'harpoon', 'harpoon', 'harpoon', 'harpoon',
  'brace', 'brace', 'brace', 'brace', 'lantern'];

const REWARD_POOL = Object.keys(CARDS).filter(
  (id) => !['harpoon', 'brace', 'lantern', 'barnacle'].includes(id));

const RELICS = {
  brassLamp:  { name: 'Brass Lamp', icon: '☀', text: 'Start each combat with 6 Block.' },
  spareTank:  { name: 'Spare Air Tank', icon: '◎', text: 'Gain 1 extra Energy on your first turn.' },
  sharkTooth: { name: 'Shark Tooth', icon: '🦷', text: 'Your first attack each combat deals +4 damage.' },
  tidePearl:  { name: 'Tide Pearl', icon: '●', text: 'Heal 4 HP after every combat.' },
  oldChart:   { name: 'Old Chart', icon: '✦', text: 'Card rewards offer 4 choices instead of 3.' },
  ironKeel:   { name: 'Iron Keel', icon: '⚓', text: 'Gain 12 Max HP. Heal 12 HP.' },
  luckyCoin:  { name: 'Doubloon', icon: '🪙', text: 'Gain 90 gold right now.' },
  venomSac:   { name: 'Venom Sac', icon: '☣', text: 'Enemies start combat with 2 Venom.' },
  stormGlass: { name: 'Storm Glass', icon: '🔮', text: 'Draw 1 extra card on your first turn.' },
  coralHeart: { name: 'Coral Heart', icon: '♥', text: 'Block is not removed at the start of your turn (up to 10).' },
};

function cardDef(inst) { return CARDS[inst.id]; }
function cardFx(inst) { const d = CARDS[inst.id]; return inst.up ? d.up : d.fx; }
function cardText(inst) { const d = CARDS[inst.id]; return inst.up ? d.upText : d.text; }
function cardName(inst) { return CARDS[inst.id].name + (inst.up ? '+' : ''); }
function needsTarget(inst) {
  // Anything that hurts or hexes one creature needs a chosen target;
  // area effects and self-buffs resolve immediately on click.
  const fx = cardFx(inst);
  return !fx.aoe && (fx.dmg !== undefined || fx.venom !== undefined ||
    fx.weak !== undefined || fx.vuln !== undefined);
}
