/* =====================================================================
   ASL DUNGEON — game logic
   Plain JavaScript, no build step. Works on GitHub Pages as-is.
   ===================================================================== */
(function () {
  "use strict";

  /* ---------------- Tuning ---------------- */
  const TUNE = {
    playerHp: 20,
    // Monster HP and damage per floor: [Floor 1, Floor 2, Floor 3]. Monsters hit harder deeper down.
    foe:   { hp: [8, 12, 16],  dmg: [1, 1, 2] },
    elite: { hp: [11, 16, 22], dmg: [2, 2, 3] },
    boss:  { hp: [16, 24, 32], dmg: [2, 3, 3] },
    final: { hp: [60], dmg: [4] },
    baseHit: 1,             // damage per right answer before your weapon's bonus
    bossRage: 1,            // bosses hit this much harder after every hit that lands on you (rest of that fight)
    // Monsters get tougher if your weapon is better than expected for the floor:
    // +20% HP for each damage point above Common/Rare/Elite/Legendary on Floors 1/2/3/Final.
    expectedWeapon: [1, 2, 3, 4],
    hpPerExtraWeapon: 0.2,
    // Shop prices go up each floor: Floor 1, 2, 3, Final
    shopPriceMult: [1, 1.25, 1.5, 1.75],
    comboEvery: 3,          // every 3rd correct answer in a row is a critical hit (2 damage)
    freeReplays: 1,         // free replays per question before scrolls are used
    // Countdown clock (seconds), one value per floor: Unit 2, Unit 3, Unit 4, Final.
    // The clock starts when the clip finishes playing. Practice mode has no clock.
    timer: [20, 15, 12, 10],
    timerSentenceBonus: 6,  // extra seconds for full-sentence questions
    timerPickBonus: 4,      // extra seconds for "which clip?" questions
    timerSpellBonus: 2,     // extra seconds for fingerspelling questions
    // Chance a question is a fingerspelled word, by fight type
    spellChance: { foe: 0.12, elite: 0.1, boss: 0.08, final: 0.1 },
    hourglassSeconds: 10,
    restHeal: 6,
    floorHeal: 4,
    potionHeal: 5,
  };

  const ITEMS = {
    replay: { name: "Replay Scroll",  icon: "📜", desc: "Watch the clip one more time.",      price: 10 },
    slow:   { name: "Slow-Mo Potion", icon: "🐢", desc: "Replay the clip at half speed.",     price: 15 },
    fifty:  { name: "50/50 Charm",    icon: "✂️", desc: "Removes two wrong answers.",          price: 20 },
    shield: { name: "Barrier",        icon: "✨", desc: "Blocks the next hit you take, completely.", price: 25 },
    time:   { name: "Hourglass",      icon: "⏳", desc: "Adds 10 seconds to the clock.",      price: 15 },
    potion: { name: "Health Potion",  icon: "❤️", desc: `Heals ${TUNE.potionHeal} HP.`,        price: 30 },
  };

  /* ---------------- Gear ---------------- */
  const TIERS = [
    { key: "common",    name: "Common",    color: "#b5b5c3", price: 30 },
    { key: "rare",      name: "Rare",      color: "#4d96ff", price: 60 },
    { key: "elite",     name: "Elite",     color: "#ff4d5e", price: 100 },
    { key: "legendary", name: "Legendary", color: "#ffd166", price: 160 },
  ];
  /* Every piece of gear: its name and its perk(s). Tier = row (Common, Rare, Elite, Legendary).
     Weapon perks:  quick (+sec on clock), keen (crits x3), focus (+free replays), greedy (+50% gold),
                    steady (first miss each fight keeps your streak), breaker (right answers cancel a boss power),
                    vamp (heal on crit), first (first hit each fight x2), slayer (+dmg vs elites and bosses)
     Armor perks:   lucky (% chance to dodge a hit), mend (heal after each win), spiked (hit back when hit),
                    ward (blocks the first boss power each fight), barrier (start boss fights with a Barrier),
                    phoenix (once per run, survive a knockout with 5 HP), quick (+sec on clock)   */
  const GEAR_LIST = {
    weapon: [
      [ { name: "Wooden Sword",   perks: { quick: 2 } },
        { name: "Rusty Dagger",   perks: { keen: 1 } },
        { name: "Oak Staff",      perks: { focus: 1 } },
        { name: "Hand Axe",       perks: { greedy: 1 } } ],
      [ { name: "Steel Sword",    perks: { steady: 1 } },
        { name: "Hunter's Bow",   perks: { quick: 3 } },
        { name: "Iron Mace",      perks: { breaker: 1 } },
        { name: "Silver Rapier",  perks: { keen: 1 } } ],
      [ { name: "Flame Axe",      perks: { vamp: 1 } },
        { name: "Storm Spear",    perks: { first: 1 } },
        { name: "Shadow Blade",   perks: { keen: 1, quick: 2 } },
        { name: "Frost Hammer",   perks: { breaker: 1 } } ],
      [ { name: "Sunblade",       perks: { vamp: 2, quick: 3 } },
        { name: "Dragonslayer",   perks: { slayer: 2, first: 1 } },
        { name: "Starfall Bow",   perks: { quick: 4, focus: 1 } },
        { name: "Thunder Maul",   perks: { breaker: 1, keen: 1 } } ],
    ],
    armor: [
      [ { name: "Leather Vest",   perks: { lucky: 10 } },
        { name: "Padded Hood",    perks: { mend: 1 } },
        { name: "Wool Cloak",     perks: { quick: 2 } },
        { name: "Wooden Buckler", perks: { spiked: 1 } } ],
      [ { name: "Chainmail",      perks: { spiked: 1 } },
        { name: "Iron Helm",      perks: { ward: 1 } },
        { name: "Ranger Cloak",   perks: { lucky: 15 } },
        { name: "Scale Vest",     perks: { mend: 2 } } ],
      [ { name: "Knight's Plate", perks: { spiked: 2 } },
        { name: "Tower Shield",   perks: { barrier: 1 } },
        { name: "Mystic Robe",    perks: { ward: 1, quick: 2 } },
        { name: "Shadow Cloak",   perks: { lucky: 20 } } ],
      [ { name: "Dragonscale Armor", perks: { spiked: 2, mend: 2 } },
        { name: "Golden Aegis",      perks: { ward: 1, barrier: 1 } },
        { name: "Phoenix Mail",      perks: { phoenix: 1, mend: 1 } },
        { name: "Starweave Robe",    perks: { lucky: 25, quick: 3 } } ],
    ],
  };
  const PERK_TEXT = {
    quick:   (n) => `+${n}s on the clock`,
    keen:    () => `Crits deal triple damage`,
    focus:   (n) => `+${n} free replay each question`,
    greedy:  () => `+50% gold from fights`,
    steady:  () => `First miss each fight doesn't break your streak`,
    breaker: () => `Right answers cancel an active boss power`,
    vamp:    (n) => `Heal ${n} HP on every crit`,
    first:   () => `First right answer each fight deals double`,
    slayer:  (n) => `+${n} damage to elites and bosses`,
    lucky:   (n) => `${n}% chance to dodge a hit`,
    mend:    (n) => `Heal ${n} HP after every win`,
    spiked:  (n) => `Monsters take ${n} damage when they hit you`,
    ward:    () => `Blocks the first boss power each fight`,
    barrier: () => `Start boss fights with a Barrier up`,
    phoenix: () => `Once per run, survive a knockout with 5 HP`,
  };
  const PERK_NAME = { quick: "Quick", keen: "Keen", focus: "Focus", greedy: "Greedy", steady: "Steady", breaker: "Breaker", vamp: "Lifesteal",
    first: "First Strike", slayer: "Slayer", lucky: "Dodge", mend: "Mend", spiked: "Spiked", ward: "Ward", barrier: "Barrier", phoenix: "Phoenix" };
  const ARMOR_ONLY_PERKS = ["lucky", "mend", "spiked", "ward", "barrier", "phoenix"];
  function gearDef(g) { return g && GEAR_LIST[g.slot][g.tier].find((d) => d.name === g.name); }
  function gearPerks(g) { const d = gearDef(g); return d ? d.perks : {}; }
  const perkLines = (g) => Object.entries(gearPerks(g)).map(([k, v]) => PERK_TEXT[k](v));
  // All active perks from equipped gear, added together. Elite Challenge turns armor (and its perks) off.
  function perks() {
    const out = {};
    const add = (g) => { for (const [k, v] of Object.entries(gearPerks(g))) out[k] = (out[k] || 0) + v; };
    add(S.gear.weapon);
    if (S.mode !== "elite") add(S.gear.armor);
    else for (const [k, v] of Object.entries(gearPerks(S.gear.armor))) if (!ARMOR_ONLY_PERKS.includes(k)) out[k] = (out[k] || 0) + v;
    if (B && B.cursedPerk) delete out[B.cursedPerk];
    if (B && (B.kind === "boss" || B.kind === "final") && out.lucky) out.lucky = Math.floor(out.lucky / 2); // bosses halve dodge
    return out;
  }
  const GEAR_ICON = { weapon: "⚔️", armor: "🛡️" };
  // Chance of each tier dropping, by floor: [common, rare, elite, legendary]
  const TIER_ODDS = [[70, 30, 0, 0], [20, 60, 20, 0], [0, 30, 55, 15], [0, 0, 50, 50]];
  const BAG_MAX = 6;
  // A weapon adds its power to every hit; armor soaks up that many points of damage each fight.
  function makeGear(slot, tier, name) {
    return { slot, tier, power: tier + 1, name: name || pick(GEAR_LIST[slot][tier]).name, id: Math.random().toString(36).slice(2, 9) };
  }
  function rollTier(bump) {
    const odds = TIER_ODDS[Math.min(S.floor, TIER_ODDS.length - 1)];
    let r = Math.random() * 100, t = 0;
    for (; t < odds.length; t++) { r -= odds[t]; if (r < 0) break; }
    return Math.min(3, Math.min(t, 3) + (bump || 0));
  }
  const gearStat = (g) => (g.slot === "weapon" ? `+${g.power} damage` : `${g.power} armor`);
  const sellPrice = (g) => Math.floor(TIERS[g.tier].price / 2);
  function gearTag(g, short) {
    if (!g) return `<span class="gear-chip off">${short ? "—" : "Nothing equipped"}</span>`;
    const t = TIERS[g.tier];
    const pl = perkLines(g);
    return `<span class="gear-chip" style="--tier:${t.color}" title="${t.name} ${g.slot}: ${esc(g.name)} (${gearStat(g)})${pl.length ? " · " + esc(pl.join(" · ")) : ""}">${GEAR_ICON[g.slot]} ${short ? (g.slot === "weapon" ? "+" + g.power : g.power) : `${esc(g.name)} <small>${t.name} · ${gearStat(g)}</small>${pl.map((x) => `<em class="perk">✦ ${esc(x)}</em>`).join("")}`}</span>`;
  }
  function ensureGear() {
    if (!S.gear) S.gear = { weapon: makeGear("weapon", 0, "Wooden Sword"), armor: makeGear("armor", 0, "Leather Vest"), bag: [] };
  }
  // Puts new gear in the bag (or sells it if the bag is full). Returns a line of text for the loot screen.
  function gainGear(g) {
    if (S.gear.bag.length < BAG_MAX) { S.gear.bag.push(g); return { g, sold: false }; }
    S.gold += sellPrice(g); return { g, sold: true };
  }
  function lootGearHtml(res) {
    if (!res) return "";
    const { g, sold } = res; const cur = S.gear[g.slot];
    const better = !cur || g.power > cur.power;
    return `<div class="panel gear-card" style="--tier:${TIERS[g.tier].color}">
      <div class="tier-label">${TIERS[g.tier].name.toUpperCase()} ${g.slot.toUpperCase()}</div>
      <div class="gear-name">${GEAR_ICON[g.slot]} ${esc(g.name)}</div><div>${gearStat(g)}${cur ? ` <span class="muted">(you have ${gearStat(cur)})</span>` : ""}</div>
      ${perkLines(g).map((x) => `<div class="perk">✦ ${esc(x)}</div>`).join("")}
      ${sold ? `<p class="muted">Your bag is full, so you sold it for 🪙 ${sellPrice(g)}.</p>`
        : `<div class="row" style="justify-content:center;margin-top:10px">
            <button class="small ${better ? "primary" : ""}" data-act="equipnew" data-id="${g.id}">Equip it</button>
            <span class="muted" style="font-size:13px">or keep it in your bag (🎒 Gear)</span></div>`}
    </div>`;
  }
  function equipFromBag(id) {
    const i = S.gear.bag.findIndex((x) => x.id === id); if (i < 0) return false;
    const g = S.gear.bag[i], old = S.gear[g.slot];
    S.gear[g.slot] = g; S.gear.bag.splice(i, 1);
    if (old) S.gear.bag.push(old);
    save(); return true;
  }
  function renderGear(back) {
    const bag = S.gear.bag;
    app.innerHTML = `${hud()}<div class="room panel" style="max-width:820px">
      <h2>🎒 Gear</h2>
      <p class="muted">Weapons add damage to every right answer. Armor soaks up hits before your HP does, and it refills at the start of every fight.</p>
      <div class="equip-row">
        <div class="panel slot"><h3>WEAPON</h3>${gearTag(S.gear.weapon)}</div>
        <div class="panel slot"><h3>ARMOR</h3>${gearTag(S.gear.armor)}</div>
      </div>
      <h3 style="margin-top:16px;text-align:left">BAG (${bag.length}/${BAG_MAX})</h3>
      ${bag.length ? `<div class="bag">${bag.map((g) => `<div class="bag-row">${gearTag(g)}
          <span class="spacer"></span>
          <button class="small" data-act="equip" data-id="${g.id}">Equip</button>
          <button class="small" data-act="sell" data-id="${g.id}">Sell · 🪙 ${sellPrice(g)}</button></div>`).join("")}</div>`
        : `<p class="muted" style="text-align:left">Empty. Elites, bosses, treasure and the shop drop gear.</p>`}
      <div class="tier-key">${TIERS.map((t) => `<span style="color:${t.color}">■ ${t.name}</span>`).join("")}</div>
      <button class="primary" data-act="back">Done</button></div>`;
    bind({
      equip: (el) => { equipFromBag(el.dataset.id); renderGear(back); },
      sell: (el) => { const i = bag.findIndex((x) => x.id === el.dataset.id); if (i < 0) return; S.gold += sellPrice(bag[i]); bag.splice(i, 1); beep("coin"); save(); renderGear(back); },
      back: back || renderMap,
    });
    onKeys((e) => { if (e.key === "Enter" || e.key === "Escape") (back || renderMap)(); });
  }

  /* ---------------- Boss powers ----------------
     Each boss gets a random power every run (the Midterm Dragon gets two).
     A power triggers whenever the player gets a question wrong in that boss fight. */
  const POWERS = {
    haste:  { name: "Time Warp",     icon: "⏩", desc: "Your clock is 5 seconds shorter for the next 2 questions.", turns: 2 },
    fog:    { name: "Fog of Signs",  icon: "🌫️", desc: "6 answer choices instead of 4 for the next 2 questions.", turns: 2 },
    thorns: { name: "Mirror Shell",  icon: "🪞", desc: "Your next hit bounces half its damage back at you.", turns: 1 },
    ward:   { name: "Crit Ward",     icon: "🧿", desc: "Blocks your next critical hit.", turns: 1 },
  };
  const HASTE_SECONDS = 5;
  function rollBossPowers(mode) {
    const pool = Object.keys(POWERS).filter((k) => !(mode === "practice" && k === "haste") && !(mode === "elite" && k === "thorns")); // no clock in practice; no bounce-back in Elite
    const order = shuffle(pool);
    const out = [];
    for (let i = 0; i < 3; i++) out.push([order[i % order.length]]);
    out.push(shuffle(pool).slice(0, 2)); // final boss
    return out;
  }
  function powersOf() { return (S.bossPowers && S.bossPowers[S.floor]) || []; }
  function powerList(keys) {
    return keys.map((k) => `<div class="power"><b>${POWERS[k].icon} ${POWERS[k].name}</b><span>${POWERS[k].desc}</span></div>`).join("");
  }

  /* ---------------- Elite traits ----------------
     Every elite fight rolls one random trait. */
  const TRAITS = {
    armored: { name: "Armored", icon: "🪨", desc: "Your first right answer does no damage." },
    swift:   { name: "Swift",   icon: "💨", desc: "Your clock is 3 seconds shorter this fight." },
    vicious: { name: "Vicious", icon: "🩸", desc: "Hits for 1 extra damage." },
    cursed:  { name: "Cursed",  icon: "🕯️", desc: "Turns off one of your gear perks for this fight." },
  };
  // Boss counters: every boss halves your dodge chance; the Midterm Dragon also ignores Barriers.

  const FLOORS = [
    {
      unit: 2, title: "Floor 1", name: "Hall of Introductions", color: "#7fb7ff",
      blurb: "Unit 2: greetings, people, questions, actions, personality, feelings, colors and clothes.",
      foes: [
        { name: "Shy Slime",      sprite: "slime",  pal: { g: "#7fb7ff", h: "#d6ecff" } },
        { name: "Name-Tag Bat",   sprite: "bat",    pal: { g: "#9d79d6" } },
        { name: "Hello Goblin",   sprite: "goblin" },
        { name: "Mumbling Ghost", sprite: "ghost" },
      ],
      elite: { name: "Wallflower Skeleton", sprite: "skeleton" },
      boss:  { name: "The Name Thief", sprite: "thief", intro: "He stole everyone's name tags! Understand his signing to get them back." },
    },
    {
      unit: 3, title: "Floor 2", name: "Classroom Catacombs", color: "#ffd166",
      blurb: "Unit 3: days, school subjects, school life, feelings, grade levels and Deaf history.",
      foes: [
        { name: "Pop Quiz Bat",    sprite: "bat",    pal: { g: "#e9c46a" } },
        { name: "Homework Goblin", sprite: "goblin", pal: { g: "#90be6d" } },
        { name: "Tardy Slime",     sprite: "slime",  pal: { g: "#f4a261", h: "#ffe0c2" } },
        { name: "Detention Ghost", sprite: "ghost",  pal: { w: "#cdb4db" } },
      ],
      elite: { name: "Bell Schedule Skeleton", sprite: "skeleton", pal: { w: "#ffe8a3" } },
      boss:  { name: "The Gradebook Golem", sprite: "golem", intro: "It guards every class schedule in the school. It only listens to full sentences." },
    },
    {
      unit: 4, title: "Floor 3", name: "Campus Labyrinth", color: "#57cc99",
      blurb: "Unit 4: school people, classroom objects, campus places, food and drinks, directional verbs and positions.",
      foes: [
        { name: "Hallway Slime",   sprite: "slime",  pal: { g: "#57cc99", h: "#d8f3dc" } },
        { name: "Lost Sock Ghost", sprite: "ghost",  pal: { w: "#bde0fe" } },
        { name: "Locker Goblin",   sprite: "goblin", pal: { g: "#4cc9f0" } },
        { name: "Parking-Lot Bat", sprite: "bat",    pal: { g: "#6c757d" } },
      ],
      elite: { name: "Hall Monitor Skeleton", sprite: "skeleton", pal: { w: "#d8f3dc" } },
      boss:  { name: "The Lost & Found Mimic", sprite: "mimic", intro: "It swallowed everything anyone ever lost. Follow its story to get your stuff back." },
    },
    {
      unit: 0, title: "Final Floor", name: "The Dragon's Lair", color: "#e63946",
      blurb: "Everything from Units 2, 3 and 4. Full sentences. No mercy.",
      boss: { name: "The Midterm Dragon", sprite: "dragon", pal: { r: "#2a9d8f", g: "#e9c46a" }, intro: "The final test. It signs words and sentences from every unit." },
    },
  ];

  const NODE_INFO = {
    fight:    { label: "Monster",  glyph: "⚔️" },
    elite:    { label: "Elite",    glyph: "💀" },
    treasure: { label: "Treasure", glyph: "🎁" },
    shop:     { label: "Shop",     glyph: "🪙" },
    rest:     { label: "Campfire", glyph: "🔥" },
    boss:     { label: "BOSS",     glyph: "👑" },
  };

  const SAVE_KEY = "aslDungeon.v1";
  const SECRET = "np-mustangs-asl1";

  /* ---------------- Helpers ---------------- */
  const app = document.getElementById("app");
  const rand = (n) => Math.floor(Math.random() * n);
  const pick = (arr) => arr[rand(arr.length)];
  const shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const wordClip = (w) => `clips/words/${w.id}.mp4`;
  const sentClip = (s) => `clips/sentences/${s.id}.mp4`;
  const spellClip = (w) => `clips/fingerspell/${w.toLowerCase()}.mp4`;
  const SPELL = (window.FINGERSPELL || []).map((w) => ({ id: w.toLowerCase(), en: w.toUpperCase(), gloss: w.toUpperCase().split("").join("-") }));
  const fmtTime = (ms) => { const m = Math.floor(ms / 60000), s = Math.floor((ms % 60000) / 1000); return `${m}:${String(s).padStart(2, "0")}`; };

  function hashCode(str) { // cyrb53
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (let i = 0; i < str.length; i++) { const ch = str.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36).toUpperCase().padStart(8, "0").slice(-6);
  }
  window.ASLDungeonCode = (name, acc, date, elite) => hashCode(`${String(name).trim().toUpperCase()}|${acc}|${date}${elite ? "|ELITE" : ""}|${SECRET}`);

  /* ---------------- Sound (off by default) ---------------- */
  let audioCtx = null;
  function beep(kind) {
    if (!S || !S.sound) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const seq = { hit: [[520, .06], [780, .08]], crit: [[520, .05], [780, .05], [1040, .12]], hurt: [[200, .12], [140, .16]],
        coin: [[880, .05], [1320, .1]], win: [[523, .1], [659, .1], [784, .1], [1046, .25]], lose: [[392, .2], [330, .2], [262, .4]] }[kind] || [];
      let t = audioCtx.currentTime;
      for (const [f, d] of seq) {
        const o = audioCtx.createOscillator(), g = audioCtx.createGain();
        o.type = "square"; o.frequency.value = f; g.gain.value = 0.05;
        o.connect(g); g.connect(audioCtx.destination); o.start(t); o.stop(t + d); t += d;
      }
    } catch (e) { /* no audio, no problem */ }
  }

  /* ---------------- State ---------------- */
  let S = null;        // the run
  let B = null;        // the current battle (not saved)

  function newRun(name, mode) {
    return {
      v: 1, name, mode, sound: false,
      floor: 0, row: -1, pos: -1, map: genMap(0), bossDone: false,
      hp: mode === "elite" ? 1 : TUNE.playerHp, maxHp: mode === "elite" ? 1 : TUNE.playerHp, gold: 0,
      bossPowers: rollBossPowers(mode),
      gear: { weapon: makeGear("weapon", 0, "Wooden Sword"), armor: makeGear("armor", 0, "Leather Vest"), bag: [] },
      items: mode === "elite" ? { replay: 2, slow: 1, fifty: 1, shield: 0, time: 2, potion: 0 } : { replay: 2, slow: 1, fifty: 1, shield: 0, time: 1, potion: 1 },
      streak: 0, bestStreak: 0, answered: 0, correct: 0,
      wordStats: {}, sentStats: {}, spellStats: {}, recent: [],
      startedAt: Date.now(), elapsed: 0, lastTick: Date.now(),
      finished: false, won: false,
    };
  }

  function save() {
    if (!S) return;
    tick();
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { /* storage blocked */ }
  }
  function loadSave() {
    try { const raw = localStorage.getItem(SAVE_KEY); if (!raw) return null; const s = JSON.parse(raw); return s && s.v === 1 ? s : null; } catch (e) { return null; }
  }
  function clearSave() { try { localStorage.removeItem(SAVE_KEY); } catch (e) {} }
  function tick() { if (!S || S.finished) return; const now = Date.now(); S.elapsed += Math.min(now - (S.lastTick || now), 5 * 60000); S.lastTick = now; }

  /* Map: 3 lanes. Each room connects to 1 or 2 rooms on the next level (never all 3),
     so the path a student picks closes off other routes. A treasure, shop or campfire
     is always followed by a fight, so nobody goes two rooms without fighting. */
  const COMBAT = (t) => t === "fight" || t === "elite";
  function genMap(floorIdx) {
    const f = FLOORS[floorIdx];
    if (f.unit === 0) return [[{ type: "shop", done: false, lane: 0, next: [] }, { type: "rest", done: false, lane: 2, next: [] }]];
    const rows = [
      ["fight", "fight", "fight"],
      shuffle(["fight", "elite", "treasure"]),
      shuffle(["fight", "shop", "fight"]),
      shuffle(["rest", "treasure", "elite"]),
      shuffle(["fight", "elite", "rest"]),
    ].map((r) => r.map((type, lane) => ({ type, done: false, lane, next: [] })));
    for (let r = 0; r < rows.length - 1; r++) {
      const taken = new Set(); // "a>b" edges already used, to keep paths from crossing
      for (const n of rows[r]) {
        n.next = [n.lane];
        if (Math.random() < 0.55) {
          const side = shuffle([-1, 1]).find((d) => n.lane + d >= 0 && n.lane + d <= 2 && !taken.has(`${n.lane + d}>${n.lane}`));
          if (side !== undefined) { n.next.push(n.lane + side); taken.add(`${n.lane}>${n.lane + side}`); }
        }
      }
    }
    // no two non-fight rooms in a row
    const parentsOf = (r, n) => rows[r - 1].filter((p) => p.next.includes(n.lane));
    for (let r = 1; r < rows.length; r++) {
      for (const n of rows[r]) {
        if (COMBAT(n.type) || parentsOf(r, n).every((p) => COMBAT(p.type))) continue;
        // try to move this room to a spot that comes after fights only; otherwise make it a fight
        const spot = rows[r].find((m) => m !== n && COMBAT(m.type) && parentsOf(r, m).every((p) => COMBAT(p.type)));
        if (spot) { [spot.type, n.type] = [n.type, spot.type]; } else n.type = "fight";
      }
    }
    return rows;
  }

  /* ---------------- Question building ---------------- */
  function floorWords() {
    const u = FLOORS[S.floor].unit;
    return u === 0 ? WORDS.slice() : WORDS.filter((w) => w.units.includes(u));
  }
  function floorSentences() {
    const u = FLOORS[S.floor].unit;
    return u === 0 ? SENTENCES.slice() : SENTENCES.filter((s) => s.units.includes(u));
  }
  function weighted(list, weightFn) {
    const ws = list.map(weightFn); const total = ws.reduce((a, b) => a + b, 0);
    let r = Math.random() * total;
    for (let i = 0; i < list.length; i++) { r -= ws[i]; if (r <= 0) return list[i]; }
    return list[list.length - 1];
  }
  function statWeight(st) { // unseen and missed signs come up more often
    if (!st) return 4;
    if (st.m > st.c) return 5;
    if (st.m > 0) return 3;
    return 1;
  }
  function pickWord() {
    const pool = floorWords().filter((w) => !S.recent.includes(w.id));
    const w = weighted(pool, (w) => statWeight(S.wordStats[w.id]));
    S.recent.push(w.id); if (S.recent.length > 5) S.recent.shift();
    return w;
  }
  function distractors(target, n) {
    const same = shuffle(WORDS.filter((w) => w.cat === target.cat && w.id !== target.id && w.en !== target.en));
    const out = same.slice(0, n);
    if (out.length < n) {
      const more = shuffle(floorWords().filter((w) => w.id !== target.id && !out.includes(w)));
      out.push(...more.slice(0, n - out.length));
    }
    return out;
  }
  function pickSentence() {
    const pool = floorSentences().filter((s) => !S.recent.includes(s.id));
    const s = weighted(pool, (s) => statWeight(S.sentStats[s.id]));
    S.recent.push(s.id); if (S.recent.length > 5) S.recent.shift();
    return s;
  }

  function buildQuestion(nOpts) {
    const kind = B.kind, n = nOpts || 4;
    const roll = Math.random();
    const sentenceChance = kind === "final" ? 0.5 : kind === "boss" ? 0.45 : kind === "elite" ? 0.15 : 0;
    const pickChance = kind === "elite" ? 0.35 : kind === "foe" ? 0.15 : 0.2;
    if (roll < sentenceChance && floorSentences().length) {
      const s = pickSentence();
      let wrong = s.wrong.slice(0, 3);
      if (n > 4) wrong = wrong.concat(shuffle(floorSentences().filter((x) => x.id !== s.id).map((x) => x.en)).slice(0, n - 4));
      const opts = shuffle([s.en, ...wrong]);
      return { type: "sentence", target: s, options: opts, answer: opts.indexOf(s.en), clip: sentClip(s) };
    }
    const spellChance = SPELL.length >= 4 ? TUNE.spellChance[kind] || 0 : 0;
    if (roll >= sentenceChance && roll < sentenceChance + spellChance) {
      const pool = SPELL.filter((x) => !S.recent.includes(x.id));
      const t = weighted(pool, (x) => statWeight(S.spellStats[x.id]));
      S.recent.push(t.id); if (S.recent.length > 5) S.recent.shift();
      // look-alike wrong answers: same first letter or similar length
      const others = shuffle(SPELL.filter((x) => x.id !== t.id))
        .map((x) => ({ x, score: (x.en[0] === t.en[0] ? 2 : 0) + (Math.abs(x.en.length - t.en.length) <= 1 ? 1 : 0) + Math.random() }))
        .sort((a, b) => b.score - a.score).slice(0, n - 1).map((o) => o.x.en);
      const opts = shuffle([t.en, ...others]);
      return { type: "spell", target: t, options: opts, answer: opts.indexOf(t.en), clip: spellClip(t.en) };
    }
    const w = pickWord();
    const opts = shuffle([w, ...distractors(w, n - 1)]);
    if (roll < sentenceChance + spellChance + pickChance) {
      return { type: "pick", target: w, options: opts, answer: opts.indexOf(w) };
    }
    return { type: "sign", target: w, options: opts, answer: opts.indexOf(w), clip: wordClip(w) };
  }

  /* ---------------- Rendering: shared ---------------- */
  function hpBar(cur, max, enemy) {
    const pct = Math.max(0, (cur / max) * 100);
    return `<div class="hp-bar ${enemy ? "enemy" : ""}" style="min-width:${enemy ? 220 : 130}px"><i style="width:${pct}%"></i><b>${Math.max(0, cur)} / ${max}</b></div>`;
  }
  function hud() {
    const f = FLOORS[S.floor];
    const items = Object.keys(ITEMS).map((k) => `<span class="item-chip ${S.items[k] ? "" : "off"}" title="${esc(ITEMS[k].name)}: ${esc(ITEMS[k].desc)}">${ITEMS[k].icon} ${S.items[k]}</span>`).join("");
    return `<div class="panel hud" style="--floor:${f.color}">
      <span class="floor-name" title="${esc(f.title)}: ${esc(f.name)}">${esc(f.title)}</span>
      <span class="stat">HP ${hpBar(S.hp, S.maxHp)}</span>
      <span class="stat">🪙 ${S.gold}</span>
      <span class="items">${gearTag(S.gear.weapon, true)}${gearTag(S.gear.armor, true)}</span>
      <span class="items">${items}</span>
      <span class="spacer"></span>
      ${S.mode === "practice" ? `<span class="stat muted">PRACTICE</span>` : S.mode === "elite" ? `<span class="stat elite-tag">ELITE</span>` : ""}
      <button class="icon-btn small" data-act="sound" title="Sound on/off">${S.sound ? "🔊" : "🔇"}</button>
      <button class="icon-btn small" data-act="gear" ${B && B.q ? "disabled title=\"Closed during fights\"" : "title=\"Gear\""}>🎒</button>
      <button class="icon-btn small" data-act="book" ${B && B.q ? "disabled title=\"Closed during fights\"" : "title=\"Sign Book\""}>📖 Signs</button>
    </div>`;
  }
  function bind(map) {
    app.querySelectorAll("[data-act]").forEach((el) => {
      const act = el.dataset.act;
      el.addEventListener("click", (e) => {
        if (act === "sound") { S.sound = !S.sound; save(); el.textContent = S.sound ? "🔊" : "🔇"; return; }
        if (act === "book") { openBook(); return; }
        if (act === "gear") { const here = gearReturn; renderGear(here); return; }
        if (map[act]) map[act](el, e);
      });
    });
  }
  let keyHandler = null;
  function onKeys(fn) { keyHandler = fn; }
  document.addEventListener("keydown", (e) => {
    if (e.target && e.target.tagName === "INPUT") return;
    if (document.querySelector(".modal-back")) { if (e.key === "Escape") closeModal(); return; }
    if (keyHandler) keyHandler(e);
  });

  /* ---------------- Title ---------------- */
  function renderTitle() {
    onKeys(null);
    const saved = loadSave();
    const canContinue = saved && !saved.finished;
    let mode = "normal";
    app.innerHTML = `
      <div class="title-wrap">
        <div class="panel">
          <h3>ASL 1 · MIDTERM STUDY GUIDE</h3>
          <h1>ASL DUNGEON</h1>
          <div class="title-art">${Sprites.svg("hero", null, 96)}${Sprites.svg("slime", { g: "#7fb7ff" }, 84)}${Sprites.svg("dragon", { r: "#2a9d8f", g: "#e9c46a" }, 150)}</div>
          <ul class="how">
            <li>Watch the sign, then pick what it means. <b>Right answers hit the monster.</b> Wrong answers let it hit you.</li>
            <li>Get ${TUNE.comboEvery} right in a row for a <b>critical hit</b> (double damage).</li>
            <li>Three floors, one for each unit (2, 3, 4), then the <b>Midterm Dragon</b>.</li>
            <li>Watch for <b>fingerspelled words</b> on every floor. Read the whole word, not just the first letter.</li>
            <li>Collect <b>gear</b>: weapons add damage, armor blocks hits. Tiers go <span style="color:#b5b5c3">Common</span>, <span style="color:#4d96ff">Rare</span>, <span style="color:#ff4d5e">Elite</span>, <span style="color:#ffd166">Legendary</span>.</li>
            <li>Beat the <b>clock</b>: you have 20 seconds on Floor 1, and less time on every floor after that. Run out and the monster hits you.</li>
            <li>Keys: <b>1–4</b> to answer, <b>R</b> to replay, <b>Enter</b> to continue.</li>
          </ul>
        </div>
        <div class="panel">
          ${canContinue ? `<h2>Welcome back, ${esc(saved.name)}</h2>
            <p class="muted">${esc(FLOORS[saved.floor].title)}: ${esc(FLOORS[saved.floor].name)} · HP ${saved.hp}/${saved.maxHp}</p>
            <div class="row"><button class="primary" data-act="continue">Continue run</button></div>
            <hr style="border-color:var(--line);margin:20px 0">
            <h3>OR START OVER</h3>` : `<h2>New adventurer</h2>`}
          <label class="pixel" style="font-size:10px;display:block;margin:10px 0 8px">FIRST AND LAST NAME</label>
          <input type="text" id="name" maxlength="40" autocomplete="off" value="${canContinue ? "" : ""}">
          <div class="mode-pick">
            <button class="selected" data-act="mode" data-mode="normal">ADVENTURE<span>Lose all your HP and the run ends. Beat the dragon for a victory code.</span></button>
            <button data-act="mode" data-mode="practice">PRACTICE<span>No clock and you can't die. No victory code. Good for a first try.</span></button>
            <button class="elite-mode" data-act="mode" data-mode="elite">ELITE CHALLENGE<span>You have 1 HP for the whole run. One wrong answer (or running out of time) and it's over. No armor, potions or barriers. Earns a special Elite victory code.</span></button>
          </div>
          <div class="row"><button class="primary" data-act="start" style="flex:1">Enter the dungeon</button></div>
          <div class="row" style="margin-top:12px"><button class="small" data-act="study">Study the Sign Book first</button></div>
          <p class="muted" id="err" style="min-height:1.5em"></p>
        </div>
      </div>`;
    bind({
      mode: (el) => { mode = el.dataset.mode; app.querySelectorAll(".mode-pick button").forEach((b) => b.classList.toggle("selected", b === el)); },
      start: () => {
        const name = app.querySelector("#name").value.trim();
        if (name.length < 2) { app.querySelector("#err").textContent = "Type your name first."; app.querySelector("#name").focus(); return; }
        const startBtn = app.querySelector('[data-act="start"]');
        if (canContinue && !startBtn.dataset.sure) {
          startBtn.dataset.sure = "1"; startBtn.textContent = "Click again to erase your saved run";
          return;
        }
        S = newRun(name, mode); save(); renderFloorIntro();
      },
      continue: () => { S = saved; S.lastTick = Date.now(); for (const k in ITEMS) if (S.items[k] == null) S.items[k] = 0; ensureGear(); if (!S.spellStats) S.spellStats = {}; if (!S.bossPowers) S.bossPowers = rollBossPowers(S.mode); if (S.pending) startBattle(S.pending); else renderMap(); },
      study: () => openBook(true),
    });
    const nameEl = app.querySelector("#name");
    nameEl.addEventListener("keydown", (e) => { if (e.key === "Enter") app.querySelector('[data-act="start"]').click(); });
    if (!canContinue) nameEl.focus();
  }

  /* ---------------- Floor intro ---------------- */
  function renderFloorIntro() {
    const f = FLOORS[S.floor];
    app.innerHTML = `<div class="room panel" style="--floor:${f.color}">
      <h3>${esc(f.title.toUpperCase())}</h3>
      <h1 style="color:${f.color}">${esc(f.name)}</h1>
      <p>${esc(f.blurb)}</p>
      <div class="art">${Sprites.svg(f.boss.sprite, f.boss.pal, 150)}</div>
      <p class="muted">Waiting at the bottom: <b>${esc(f.boss.name)}</b></p>
      <button class="primary" data-act="go">Descend</button>
    </div>`;
    bind({ go: renderMap });
    onKeys((e) => { if (e.key === "Enter") renderMap(); });
  }

  /* ---------------- Map ---------------- */
  let gearReturn = null;
  function renderMap() {
    stopTimer(); gearReturn = renderMap;
    B = null; save();
    const f = FLOORS[S.floor];
    const RH = 92, nRows = S.map.length + 1, H = nRows * RH;
    const cur = S.row >= 0 ? S.map[S.row].find((n) => n.done) : null;
    const canGo = (ri, n) => ri === S.row + 1 && (S.row < 0 || !cur || !cur.next || n.lane === undefined || cur.next.includes(n.lane));
    const X = (n, i, row) => (n.lane !== undefined ? ((n.lane + 0.5) / 3) * 100 : ((i + 0.5) / row.length) * 100);
    const Y = (ri) => H - (ri * RH + RH / 2);
    let lines = "";
    S.map.forEach((row, ri) => row.forEach((n, i) => {
      const targets = ri === S.map.length - 1 ? [{ x: 50, y: RH / 2, boss: true }]
        : (n.next || []).map((l) => { const m = S.map[ri + 1].find((z) => z.lane === l) || S.map[ri + 1][l]; return m && { x: X(m, S.map[ri + 1].indexOf(m), S.map[ri + 1]), y: Y(ri + 1), m }; }).filter(Boolean);
      for (const t of targets) {
        const taken = n.done && (t.boss ? false : t.m.done);
        const open = n.done && ri === S.row && (t.boss || canGo(ri + 1, t.m));
        lines += `<line x1="${X(n, i, row)}%" y1="${Y(ri)}" x2="${t.x}%" y2="${t.y}" class="${taken ? "taken" : open ? "open" : ri <= S.row ? "gone" : ""}"/>`;
      }
    }));
    const nodes = S.map.map((row, ri) => row.map((n, ni) => {
      const info = NODE_INFO[n.type];
      const avail = canGo(ri, n);
      const cls = n.done ? "done current" : avail ? "avail" : ri <= S.row || (ri === S.row + 1) ? "skipped" : "locked";
      return `<button class="node ${cls}" style="left:${X(n, ni, row)}%;top:${Y(ri)}px" ${avail ? `data-act="node" data-r="${ri}" data-n="${ni}"` : "disabled"}><span class="glyph">${info.glyph}</span>${info.label}</button>`;
    }).join("")).join("");
    const bossAvail = S.row === S.map.length - 1;
    const rows = [`<div class="map2" style="height:${H}px"><svg>${lines}</svg>${nodes}
      <button class="node boss ${bossAvail ? "avail" : "locked"}" style="left:50%;top:${RH / 2}px" ${bossAvail ? 'data-act="boss"' : "disabled"}>
      <span class="glyph">${NODE_INFO.boss.glyph}</span>${esc(f.boss.name)}</button></div>`];
    app.innerHTML = `${hud()}
      <div class="panel" style="--floor:${f.color}">
        <div class="row"><h2 style="margin:0">Choose your path</h2><span class="spacer"></span>
          ${S.items.potion && S.hp < S.maxHp ? `<button class="small" data-act="potion">Drink potion (+${TUNE.potionHeal} HP)</button>` : ""}
        </div>
        <p class="muted" style="margin:6px 0 0">Start at the bottom and follow the lines. Each room only leads to the rooms it's connected to, so choose your route carefully. Elites are tougher but drop better loot.</p>
        <div class="map">${rows.join("")}</div>
      </div>`;
    bind({
      node: (el) => {
        const r = +el.dataset.r, n = +el.dataset.n;
        S.map[r][n].done = true; S.row = r; save();
        const type = S.map[r][n].type;
        if (type === "fight") startBattle("foe");
        else if (type === "elite") startBattle("elite");
        else if (type === "treasure") renderTreasure();
        else if (type === "shop") renderShop();
        else if (type === "rest") renderRest();
      },
      boss: () => startBattle(f.unit === 0 ? "final" : "boss"),
      potion: () => { usePotion(); renderMap(); },
    });
    onKeys(null);
  }

  function usePotion() {
    if (!S.items.potion || S.hp >= S.maxHp) return false;
    S.items.potion--; S.hp = Math.min(S.maxHp, S.hp + TUNE.potionHeal); save(); return true;
  }

  /* ---------------- Rooms ---------------- */
  function giveRandomItem() {
    const pool = S.mode === "elite" ? ["replay", "replay", "slow", "slow", "fifty", "time", "time"] : ["replay", "replay", "slow", "slow", "fifty", "shield", "time", "time", "potion"];
    const k = pick(pool);
    S.items[k]++; return k;
  }
  function renderTreasure() {
    const gold = 15 + rand(11); S.gold += gold;
    const k = giveRandomItem();
    const gearRes = Math.random() < 0.45 ? gainGear(makeGear(pick(["weapon", "armor"]), rollTier())) : null;
    save(); beep("coin");
    app.innerHTML = `${hud()}<div class="room panel">
      <h2>Treasure!</h2><div class="art">${Sprites.svg("chest", null, 140)}</div>
      <p>You found <b>🪙 ${gold} gold</b> and a <b>${ITEMS[k].icon} ${esc(ITEMS[k].name)}</b>.</p>
      <p class="muted">${esc(ITEMS[k].desc)}</p>
      ${lootGearHtml(gearRes)}
      <button class="primary" data-act="back">Back to the map</button></div>`;
    bind({ back: renderMap, equipnew: (el) => { if (equipFromBag(el.dataset.id)) { el.textContent = "Equipped!"; el.disabled = true; refreshHud(); } } });
    onKeys((e) => { if (e.key === "Enter") renderMap(); });
  }
  function renderRest() {
    app.innerHTML = `${hud()}<div class="room panel">
      <h2>Campfire</h2><div class="art" style="font-size:90px;line-height:1">🔥</div>
      <p>Take a breather. Choose one:</p>
      <div class="row" style="justify-content:center">
        ${S.mode === "elite" ? `<button class="primary" data-act="focus">Focus: +2 ⏳ Hourglasses</button>` : `<button class="primary" data-act="heal">Rest: heal ${TUNE.restHeal} HP</button>`}
        <button data-act="train">Study: +2 📜 Replay Scrolls</button>
      </div>
      <p class="muted">Tip: open the Sign Book (top right) to review signs you've missed.</p></div>`;
    bind({
      heal: () => { S.hp = Math.min(S.maxHp, S.hp + TUNE.restHeal); save(); renderMap(); },
      train: () => { S.items.replay += 2; save(); renderMap(); },
      focus: () => { S.items.time = (S.items.time || 0) + 2; save(); renderMap(); },
    });
  }
  function renderShop() {
    const stock = Object.keys(ITEMS).filter((k) => !(S.mode === "elite" && (k === "potion" || k === "shield"))).map((k) => ({ k, ...ITEMS[k] }));
    if (S.mode !== "elite") stock.push({ k: "maxhp", name: "Heart Crystal", icon: "💎", desc: "+3 max HP (and heals 3).", price: 50 });
    const mult = TUNE.shopPriceMult[Math.min(S.floor, TUNE.shopPriceMult.length - 1)];
    const cost = (n) => Math.round((n * mult) / 5) * 5;
    stock.forEach((it) => (it.price = cost(it.price)));
    const wares = ["weapon", "armor"].map((slot) => makeGear(slot, rollTier(S.floor >= 1 ? 1 : 0)));
    // only one Legendary chance per shop
    if (wares[0].tier === 3 && wares[1].tier === 3) { const d = pick(wares); Object.assign(d, makeGear(d.slot, 2), { id: d.id }); }
    wares.forEach((g) => (g.price = cost(TIERS[g.tier].price)));
    gearReturn = () => draw();
    const draw = () => {
      app.innerHTML = `${hud()}<div class="room panel">
        <h2>The Shop</h2><p class="muted">"Signs aren't free, adventurer. But these help."${mult > 1 ? ` <span class="elite-tag">Prices are up ${Math.round((mult - 1) * 100)}% this deep.</span>` : ""}</p>
        <div class="shop-grid">${wares.map((g) => `<div class="panel shop-item gear-card" style="--tier:${TIERS[g.tier].color}">
          <div class="tier-label">${TIERS[g.tier].name.toUpperCase()} ${g.slot.toUpperCase()}</div>
          <div class="gear-name">${GEAR_ICON[g.slot]} ${esc(g.name)}</div><span>${gearStat(g)} · you have ${S.gear[g.slot] ? gearStat(S.gear[g.slot]) : "nothing"}</span>
          ${perkLines(g).map((x) => `<div class="perk">✦ ${esc(x)}</div>`).join("")}
          ${g.sold ? `<button class="small" disabled>Sold</button>` : `<button class="small" data-act="buygear" data-id="${g.id}" ${S.gold < g.price || S.gear.bag.length >= BAG_MAX ? "disabled" : ""}>Buy · 🪙 ${g.price}${S.gear.bag.length >= BAG_MAX ? " (bag full)" : ""}</button>`}</div>`).join("")}</div>
        <div class="shop-grid">${stock.map((it) => `<div class="panel shop-item">
          <div class="pixel" style="font-size:11px">${it.icon} ${esc(it.name)}</div><span>${esc(it.desc)}</span>
          <button class="small" data-act="buy" data-k="${it.k}" ${S.gold < it.price ? "disabled" : ""}>Buy · 🪙 ${it.price}</button></div>`).join("")}</div>
        <button class="primary" data-act="back">Leave the shop</button></div>`;
      bind({
        buy: (el) => {
          const it = stock.find((s) => s.k === el.dataset.k); if (!it || S.gold < it.price) return;
          S.gold -= it.price;
          if (it.k === "maxhp") { S.maxHp += 3; S.hp = Math.min(S.maxHp, S.hp + 3); } else S.items[it.k]++;
          beep("coin"); save(); draw();
        },
        buygear: (el) => {
          const g = wares.find((x) => x.id === el.dataset.id); if (!g || g.sold || S.gold < g.price || S.gear.bag.length >= BAG_MAX) return;
          S.gold -= g.price; delete g.price; g.sold = true; S.gear.bag.push(g); equipFromBag(g.id); beep("coin"); save(); draw();
        },
        back: renderMap,
      });
    };
    draw();
  }

  /* ---------------- Battle ---------------- */
  function startBattle(kind) {
    const f = FLOORS[S.floor];
    const def = kind === "foe" ? pick(f.foes) : kind === "elite" ? f.elite : f.boss;
    const t = TUNE[kind], fi = (arr) => arr[Math.min(S.floor, arr.length - 1)];
    S.pending = kind; save();
    const armor = S.mode === "elite" ? 0 : S.gear.armor ? S.gear.armor.power : 0;
    // monsters scale with a better-than-expected weapon
    const wp = S.gear.weapon ? S.gear.weapon.power : 0;
    const extra = Math.max(0, wp - TUNE.expectedWeapon[Math.min(S.floor, TUNE.expectedWeapon.length - 1)]);
    const hp = Math.round(fi(t.hp) * (1 + TUNE.hpPerExtraWeapon * extra));
    // elite trait
    let trait = null, cursedPerk = null;
    if (kind === "elite") {
      const own = Object.keys(perks());
      trait = pick(Object.keys(TRAITS).filter((k) => (k !== "cursed" || own.length) && !(S.mode === "elite" && k === "vicious")));
      if (trait === "cursed") cursedPerk = pick(own);
    }
    B = { kind, def, hp, maxHp: hp, dmg: fi(t.dmg) + (trait === "vicious" ? 1 : 0), armor, armorMax: armor, q: null, locked: false, replays: 0,
      trait, cursedPerk, armoredUsed: false,
      shieldUp: kind === "boss" && !!perks().barrier, firstDone: false, steadyUsed: false, wardUsed: false,
      powers: kind === "boss" || kind === "final" ? powersOf() : [], fx: { haste: 0, fog: 0, thorns: 0, ward: 0 } };
    // In Elite Challenge a wrong answer ends the run, so powers that trigger on a miss would never matter.
    // Instead they start the fight already active.
    if (S.mode === "elite") for (const k of B.powers) B.fx[k] = POWERS[k].turns;
    if (kind === "boss" || kind === "final") renderBossIntro(); else nextQuestion();
  }
  function renderBossIntro() {
    const f = FLOORS[S.floor];
    app.innerHTML = `${hud()}<div class="room panel">
      <h3>BOSS</h3><h1 style="color:${f.color}">${esc(B.def.name)}</h1>
      <div class="art">${Sprites.svg(B.def.sprite, B.def.pal, 200)}</div>
      <p>${esc(B.def.intro)}</p>
      ${B.powers.length ? `<div class="powers"><h3>SPECIAL POWER${B.powers.length > 1 ? "S" : ""} · ${S.mode === "elite" ? "ELITE CHALLENGE: active from the very first question" : "triggers every time you answer wrong"}</h3>${powerList(B.powers)}</div>` : ""}
      <p class="muted">Bosses sign full sentences. Watch the whole clip before you answer.</p>
      <p class="elite-tag" style="font-size:9px;line-height:1.8">😡 Every hit it lands makes the next one ${TUNE.bossRage} stronger.</p>
      ${S.mode === "elite" ? "" : `<p class="elite-tag" style="font-size:9px;line-height:1.8">Bosses halve your dodge chance.${B.kind === "final" ? " The Dragon ignores Barriers." : ""}</p>`}
      <button class="primary" data-act="fight">Fight!</button></div>`;
    bind({ fight: nextQuestion });
    onKeys((e) => { if (e.key === "Enter") nextQuestion(); });
  }

  /* ---------------- Countdown clock ---------------- */
  let timerIv = null;
  function stopTimer() { if (timerIv) { clearInterval(timerIv); timerIv = null; } }
  function timerSeconds(q) {
    const base = TUNE.timer[Math.min(S.floor, TUNE.timer.length - 1)];
    return base + (perks().quick || 0) - (B && B.trait === "swift" ? 3 : 0) + (q.type === "sentence" ? TUNE.timerSentenceBonus : q.type === "pick" ? TUNE.timerPickBonus : q.type === "spell" ? TUNE.timerSpellBonus : 0);
  }
  function drawTimer() {
    const el = app.querySelector("#timer"); if (!el || !B || !B.clock) return;
    const c = B.clock, left = Math.max(0, c.left);
    el.querySelector("i").style.width = `${(left / c.total) * 100}%`;
    el.querySelector("b").textContent = c.started ? `⏱ ${Math.ceil(left)}s` : `⏱ ${Math.ceil(left)}s · starts after the clip`;
    el.classList.toggle("low", c.started && left <= 5);
  }
  function startTimer() {
    if (!B || !B.clock || B.clock.started || B.locked) return;
    const q = B.q; B.clock.started = true;
    let last = performance.now();
    stopTimer();
    timerIv = setInterval(() => {
      if (!B || B.q !== q || B.locked) { stopTimer(); return; }
      const now = performance.now(); B.clock.left -= (now - last) / 1000; last = now;
      drawTimer();
      if (B.clock.left <= 0) { stopTimer(); answer(-1, true); }
    }, 100);
  }
  function useHourglass() {
    if (!S.items.time || !B || !B.clock || B.locked) return;
    S.items.time--; B.clock.left += TUNE.hourglassSeconds; B.clock.total = Math.max(B.clock.total, B.clock.left);
    save(); drawTimer(); floatText(`+${TUNE.hourglassSeconds}s`, ""); refreshChrome();
  }

  function nextQuestion() {
    stopTimer();
    const fogged = B.fx.fog > 0, hasted = B.fx.haste > 0;
    B.q = buildQuestion(fogged ? 6 : 4); B.locked = false; B.replays = 0; B.slow = false;
    B.q.fogged = fogged; B.q.hasted = hasted;
    if (fogged) B.fx.fog--;
    if (hasted) B.fx.haste--;
    const secs = Math.max(4, timerSeconds(B.q) - (hasted ? HASTE_SECONDS : 0));
    B.clock = S.mode === "practice" ? null : { total: secs, left: secs, started: false };
    renderBattle();
  }

  function renderBattle() {
    const q = B.q, f = FLOORS[S.floor];
    const tag = { foe: "MONSTER", elite: "ELITE", boss: "BOSS", final: "FINAL BOSS" }[B.kind];
    let stage;
    if (q.type === "pick") {
      stage = `<div class="panel prompt">Which clip shows this sign?<big>${esc(q.target.en)}</big></div>
        <div class="clip-grid ${q.options.length > 4 ? "six" : ""}">${q.options.map((w, i) => `<button class="clip-tile" data-act="ans" data-i="${i}" aria-label="Clip ${i + 1}">
          <kbd>${i + 1}</kbd><video src="${wordClip(w)}" muted playsinline loop autoplay preload="auto"></video></button>`).join("")}</div>`;
    } else {
      stage = `${q.type === "spell" ? `<div class="spell-tag">✋ FINGERSPELLING · read the whole word</div>` : ""}<div class="video-card"><video id="clip" src="${q.clip}" muted playsinline preload="auto"></video>
          <div class="overlay hidden" id="tap">▶ TAP TO PLAY</div></div>
        <div class="video-tools">${replayButtons()}</div>`;
    }
    const answers = q.type === "pick" ? "" : `<div class="answers ${q.type === "sentence" ? "sentences" : ""}">${q.options.map((o, i) =>
      `<button data-act="ans" data-i="${i}"><kbd>${i + 1}</kbd>${esc(typeof o === "string" ? o : o.en)}</button>`).join("")}</div>`;
    const combo = S.streak > 0 ? `🔥 Streak ${S.streak}${(S.streak + 1) % TUNE.comboEvery === 0 ? " · next hit is a CRIT!" : ""}` : "";

    app.innerHTML = `${hud()}
      <div class="battle" style="--floor:${f.color}">
        <div class="stage">${stage}${B.clock ? `<div class="timer" id="timer"><i></i><b></b></div>` : ""}${answers}</div>
        <div class="arena">
          <div class="panel foe-card" id="foeCard">
            <div class="foe-tag">${tag}</div>
            <div class="foe-name">${esc(B.def.name)}</div>
            <div class="foe-sprite idle" id="foeSprite">${Sprites.svg(B.def.sprite, B.def.pal, B.kind === "foe" ? 120 : 150)}</div>
            <div class="row" style="justify-content:center">${hpBar(B.hp, B.maxHp, true)}</div>
            <div class="foe-dmg">Hits for ${B.dmg}${B.kind === "boss" || B.kind === "final" ? ` · +${TUNE.bossRage} each hit` : ""}</div>
            <div class="foe-fx" id="foeFx">${fxHtml()}</div>
            ${B.trait ? `<div class="trait" title="${esc(TRAITS[B.trait].desc)}">${TRAITS[B.trait].icon} ${TRAITS[B.trait].name}: ${esc(TRAITS[B.trait].desc)}${B.cursedPerk ? ` <em>(your ${PERK_NAME[B.cursedPerk]} perk is off)</em>` : ""}</div>` : ""}
          </div>
          <div class="panel you-card" id="youCard">${youHtml()}</div>
          <div class="combo">${combo}</div>
          <div class="row" id="battleTools">${toolsHtml()}</div>
          <div id="fb"></div>
        </div>
      </div>`;

    bind({
      ans: (el) => answer(+el.dataset.i),
      replay: () => replay(false),
      slow: () => replay(true),
      fifty: () => useFifty(),
      shield: () => { if (!S.items.shield || B.shieldUp) return; S.items.shield--; B.shieldUp = true; save(); refreshChrome(); },
      potion: () => { if (usePotion()) refreshChrome(); },
      time: () => useHourglass(),
    });
    onKeys((e) => {
      if (B.locked) { if (e.key === "Enter" && app.querySelector('[data-act="cont"]')) app.querySelector('[data-act="cont"]').click(); return; }
      if (/^[1-6]$/.test(e.key) && +e.key <= q.options.length) answer(+e.key - 1);
      if ((e.key === "r" || e.key === "R") && q.type !== "pick") replay(false);
    });
    if (q.type !== "pick") {
      const v = app.querySelector("#clip");
      if (v) v.addEventListener("ended", startTimer, { once: true });
      // safety net: start the clock even if the clip never reports that it finished
      const thisQ = q; setTimeout(() => { if (B && B.q === thisQ) startTimer(); }, q.type === "sentence" ? 14000 : 7000);
      playClip(false);
    } else startTimer();
    drawTimer();
  }

  function fxHtml() {
    if (!B.powers.length) return "";
    const active = Object.keys(B.fx).filter((k) => B.fx[k] > 0);
    const pending = B.q && (B.q.fogged || B.q.hasted) ? [B.q.fogged && "fog", B.q.hasted && "haste"].filter(Boolean) : [];
    const shown = [...new Set([...active, ...pending])];
    return `<span class="fx-label">Powers: ${B.powers.map((k) => POWERS[k].icon).join(" ")}</span>` +
      shown.map((k) => `<span class="fx-on" title="${esc(POWERS[k].desc)}">${POWERS[k].icon} ${POWERS[k].name}${k === "fog" || k === "haste" ? (B.fx[k] ? ` ×${B.fx[k] + (pending.includes(k) ? 1 : 0)}` : "") : ""}</span>`).join("");
  }
  function youHtml() {
    const w = S.gear.weapon, a = S.gear.armor;
    const P = perks();
    const hit = TUNE.baseHit + (w ? w.power : 0) + (B.kind !== "foe" ? P.slayer || 0 : 0);
    const pips = Array.from({ length: B.armorMax }, (_, i) => `<i class="${i < B.armor ? "on" : ""}"></i>`).join("");
    return `<div class="you-row">${gearTag(w, true)} <span>hits for <b>${hit}</b></span></div>
      <div class="you-row">${gearTag(a, true)} <span class="armor-pips" title="Armor left this fight">${S.mode === "elite" ? "armor is off in Elite" : pips || "no armor"}</span></div>`;
  }
  function toolsHtml() {
    return `<button class="small" data-act="fifty" ${S.items.fifty && !B.locked ? "" : "disabled"}>✂️ 50/50 (${S.items.fifty})</button>
      ${B.kind === "final" ? `<button class="small" disabled title="The Midterm Dragon ignores Barriers">✨ No Barriers vs. the Dragon</button>` : `<button class="small" data-act="shield" ${S.items.shield && !B.shieldUp ? "" : "disabled"}>✨ ${B.shieldUp ? "Barrier up!" : `Barrier (${S.items.shield})`}</button>`}
      ${B.clock ? `<button class="small" data-act="time" ${S.items.time && !B.locked ? "" : "disabled"}>⏳ +${TUNE.hourglassSeconds}s (${S.items.time || 0})</button>` : ""}
      <button class="small" data-act="potion" ${S.items.potion && S.hp < S.maxHp ? "" : "disabled"}>❤️ Potion (${S.items.potion})</button>`;
  }
  function replayButtons() {
    const free = Math.max(0, TUNE.freeReplays + (perks().focus || 0) - B.replays);
    const label = free ? `🔁 Replay (${free} free)` : `📜 Replay (${S.items.replay} scrolls)`;
    const canReplay = free > 0 || S.items.replay > 0;
    return `<button class="small" data-act="replay" ${canReplay ? "" : "disabled"}>${label}</button>
      <button class="small" data-act="slow" ${S.items.slow ? "" : "disabled"}>🐢 Slow-mo (${S.items.slow})</button>`;
  }
  function refreshChrome() {
    // re-render HUD + tool rows without restarting the clip
    const hudEl = app.querySelector(".hud"); if (hudEl) { const tmp = document.createElement("div"); tmp.innerHTML = hud(); hudEl.replaceWith(tmp.firstElementChild); }
    const tools = app.querySelector(".video-tools"); if (tools) tools.innerHTML = replayButtons();
    const arenaRow = app.querySelector("#battleTools");
    if (arenaRow) arenaRow.innerHTML = toolsHtml();
    app.querySelectorAll(".hud [data-act], .video-tools [data-act], #battleTools [data-act]").forEach((el) => {
      const act = el.dataset.act;
      el.onclick = () => {
        if (act === "sound") { S.sound = !S.sound; save(); el.textContent = S.sound ? "🔊" : "🔇"; }
        else if (act === "book") openBook();
        else if (act === "gear") renderGear(gearReturn);
        else if (act === "replay") replay(false);
        else if (act === "slow") replay(true);
        else if (act === "fifty") useFifty();
        else if (act === "shield") { if (!S.items.shield || B.shieldUp) return; S.items.shield--; B.shieldUp = true; save(); refreshChrome(); }
        else if (act === "potion") { if (usePotion()) refreshChrome(); }
        else if (act === "time") useHourglass();
      };
    });
  }

  function playClip(slow) {
    const v = app.querySelector("#clip"); if (!v) return;
    v.playbackRate = slow ? 0.5 : 1; v.currentTime = 0;
    const p = v.play();
    if (p && p.catch) p.catch(() => {
      const tap = app.querySelector("#tap"); if (!tap) return;
      tap.classList.remove("hidden");
      tap.onclick = () => { tap.classList.add("hidden"); v.play(); };
    });
  }
  function replay(slow) {
    if (B.q.type === "pick") return;
    if (slow) { if (!S.items.slow) return; S.items.slow--; }
    else if (!B.locked) {
      if (B.replays >= TUNE.freeReplays + (perks().focus || 0)) { if (!S.items.replay) return; S.items.replay--; }
      B.replays++;
    }
    save(); playClip(slow); refreshChrome();
  }
  function useFifty() {
    if (!S.items.fifty || B.locked || B.fiftyUsed) return;
    S.items.fifty--; B.fiftyUsed = true; save();
    const n = B.q.options.length;
    const wrong = shuffle([...Array(n).keys()].filter((i) => i !== B.q.answer)).slice(0, n / 2);
    wrong.forEach((i) => app.querySelectorAll(`[data-act="ans"][data-i="${i}"]`).forEach((el) => { el.classList.add("gone"); el.disabled = true; }));
    refreshChrome();
  }

  function floatText(text, cls) {
    const card = app.querySelector("#foeCard"); if (!card) return;
    const el = document.createElement("div"); el.className = `float ${cls || ""}`; el.textContent = text;
    card.appendChild(el); setTimeout(() => el.remove(), 900);
  }

  function answer(i, timedOut) {
    if (!B || B.locked) return;
    let btn = null;
    if (!timedOut) {
      if (i < 0 || i >= B.q.options.length) return;
      btn = app.querySelector(`[data-act="ans"][data-i="${i}"]`);
      if (!btn || btn.disabled) return;
    }
    stopTimer();
    B.locked = true; B.fiftyUsed = false;
    const q = B.q, ok = !timedOut && i === q.answer;
    S.answered++;
    const statKey = q.type === "sentence" ? "sentStats" : q.type === "spell" ? "spellStats" : "wordStats";
    const st = (S[statKey][q.target.id] = S[statKey][q.target.id] || { c: 0, m: 0 });
    app.querySelectorAll('[data-act="ans"]').forEach((b) => (b.disabled = true));
    app.querySelector(`[data-act="ans"][data-i="${q.answer}"]`).classList.add("right");
    const sprite = app.querySelector("#foeSprite");

    if (ok) {
      st.c++; S.correct++; S.streak++; S.bestStreak = Math.max(S.bestStreak, S.streak);
      let crit = S.streak % TUNE.comboEvery === 0, warded = false;
      if (crit && B.fx.ward > 0) { crit = false; warded = true; B.fx.ward = 0; }
      const P = perks();
      const hit = TUNE.baseHit + (S.gear.weapon ? S.gear.weapon.power : 0) + (B.kind !== "foe" ? P.slayer || 0 : 0);
      let dmg = crit ? hit * (P.keen ? 3 : 2) : hit;
      const firstStrike = P.first && !B.firstDone; B.firstDone = true;
      if (firstStrike) dmg *= 2;
      if (B.trait === "armored" && !B.armoredUsed) { B.armoredUsed = true; dmg = 0; }
      B.hp -= dmg;
      sprite.className = "foe-sprite hit"; floatText(dmg === 0 ? "🪨 ARMORED" : warded ? `WARDED -${dmg}` : crit ? `CRIT -${dmg}` : firstStrike ? `FIRST STRIKE -${dmg}` : `-${dmg}`, crit || firstStrike ? "crit" : "");
      if (crit && P.vamp && S.hp < S.maxHp) { S.hp = Math.min(S.maxHp, S.hp + P.vamp); refreshHud(); }
      if (P.breaker) { const k = Object.keys(B.fx).find((x) => B.fx[x] > 0 && x !== "thorns"); if (k) { B.fx[k] = 0; floatText(`${POWERS[k].icon} BROKEN`, ""); } }
      let bounced = 0;
      if (B.fx.thorns > 0) {
        B.fx.thorns = 0;
        const back = Math.ceil(dmg / 2), soaked = Math.min(B.armor, back);
        B.armor -= soaked; bounced = back - soaked; S.hp -= bounced;
        if (S.mode === "practice" && S.hp < 1) S.hp = 1;
        const yc = app.querySelector("#youCard");
        if (yc) { yc.innerHTML = youHtml(); const f = document.createElement("div"); f.className = "float bad"; f.textContent = `🪞 -${back}`; yc.style.position = "relative"; yc.appendChild(f); setTimeout(() => f.remove(), 900); }
        refreshHud();
      }
      const fxEl = app.querySelector("#foeFx"); if (fxEl) fxEl.innerHTML = fxHtml();
      beep(crit ? "crit" : "hit");
      const bar = app.querySelector(".foe-card .hp-bar"); if (bar) bar.outerHTML = hpBar(B.hp, B.maxHp, true);
      save();
      if (B.hp <= 0) { setTimeout(() => { sprite.className = "foe-sprite dead"; }, 350); setTimeout(winBattle, 1100); }
      else if (S.hp <= 0) setTimeout(gameOver, 1100);
      else setTimeout(nextQuestion, bounced || warded ? 1200 : 850);
      return;
    }

    // wrong answer
    st.m++;
    const P = perks();
    let perkMsg = "";
    if (P.steady && !B.steadyUsed && S.streak > 0) { B.steadyUsed = true; perkMsg += `<div class="perk">✦ Steady: your ${S.streak}-answer streak is safe this time.</div>`; }
    else S.streak = 0;
    if (btn) btn.classList.add("wrong");
    const timer = app.querySelector("#timer"); if (timer && timedOut) timer.classList.add("out");
    let hurtMsg;
    if (B.shieldUp) { B.shieldUp = false; hurtMsg = `${timedOut ? "Time's up! " : ""}Your barrier blocked the hit!`; floatText("BLOCK", ""); }
    else if (P.lucky && Math.random() * 100 < P.lucky) { hurtMsg = `${timedOut ? "Time's up! " : ""}You dodged the hit!`; floatText("DODGE", ""); }
    else {
      const soaked = Math.min(B.armor, B.dmg), taken = B.dmg - soaked;
      B.armor -= soaked; S.hp -= taken;
      if (S.mode === "practice" && S.hp < 1) S.hp = 1;
      hurtMsg = `${timedOut ? "Time's up! " : ""}${esc(B.def.name)} hits you for ${B.dmg}!${soaked ? ` Your armor blocks ${soaked}.` : ""}`;
      if (B.kind === "boss" || B.kind === "final") {
        B.dmg += TUNE.bossRage;
        perkMsg += `<div class="power-used">😡 <b>${esc(B.def.name)} grows stronger!</b> Its next hit does ${B.dmg} damage.</div>`;
        const fd = app.querySelector(".foe-dmg"); if (fd) fd.textContent = `Hits for ${B.dmg} · +${TUNE.bossRage} each hit`;
      }
      if (P.spiked) {
        B.hp -= P.spiked;
        perkMsg += `<div class="perk">✦ Spiked armor: ${esc(B.def.name)} takes ${P.spiked} damage.</div>`;
        const bar = app.querySelector(".foe-card .hp-bar"); if (bar) bar.outerHTML = hpBar(B.hp, B.maxHp, true);
      }
      if (S.hp <= 0 && P.phoenix && !S.phoenixUsed && S.mode !== "practice") {
        S.phoenixUsed = true; S.hp = 5; refreshHud();
        perkMsg += `<div class="perk">✦ Phoenix Mail: you rise from the ashes with 5 HP! (once per run)</div>`;
      }
      const yc = app.querySelector("#youCard"); if (yc) yc.innerHTML = youHtml();
      sprite.className = "foe-sprite lunge"; beep("hurt");
      document.body.classList.remove("flash-bad"); void document.body.offsetWidth; document.body.classList.add("flash-bad");
    }
    let powerMsg = "";
    const blocked = B.powers.length && P.ward && !B.wardUsed;
    if (blocked) { B.wardUsed = true; powerMsg += `<div class="perk">✦ Your gear wards off ${esc(B.def.name)}'s power this time.</div>`; }
    for (const k of blocked ? [] : B.powers) {
      B.fx[k] = POWERS[k].turns;
      powerMsg += `<div class="power-used">${POWERS[k].icon} <b>${esc(B.def.name)} uses ${POWERS[k].name}!</b> ${esc(POWERS[k].desc)}</div>`;
    }
    if (B.powers.length) { const fxEl = app.querySelector("#foeFx"); if (fxEl) fxEl.innerHTML = fxHtml(); }
    save();
    const correctText = q.type === "spell"
      ? `That word is <b style="font-family:var(--sans);font-size:16px;display:inline">${esc(q.target.en)}</b> <span class="muted">(${esc(q.target.gloss)})</span>`
      : q.type === "sentence"
      ? `The answer was: <b style="font-family:var(--sans);font-size:16px;display:inline">${esc(q.target.en)}</b><br><span class="muted">Gloss: ${esc(q.target.gloss)}</span>`
      : `That sign is <b style="font-family:var(--sans);font-size:16px;display:inline">${esc(q.target.en)}</b> <span class="muted">(${esc(q.target.gloss)})</span>`;
    const dead = S.hp <= 0, foeDown = !dead && B.hp <= 0;
    app.querySelector("#fb").innerHTML = `<div class="panel feedback bad"><b>${hurtMsg}</b>${correctText}${perkMsg}${powerMsg}
      <div class="row" style="margin-top:10px">${q.type !== "pick" ? `<button class="small" data-act="again">👀 Watch it again</button>` : ""}
      <button class="small primary" data-act="cont">${dead ? "..." : "Continue ⏎"}</button></div></div>`;
    refreshChrome();
    const again = app.querySelector('[data-act="again"]'); if (again) again.onclick = () => playClip(false);
    app.querySelector('[data-act="cont"]').onclick = () => (dead ? gameOver() : foeDown ? winBattle() : nextQuestion());
    setTimeout(() => { if (sprite) sprite.className = "foe-sprite idle"; }, 500);
    if (q.type !== "pick") setTimeout(() => playClip(false), 400); // show the clip again right away, now that they know the answer
  }

  function winBattle() {
    const kind = B.kind;
    S.pending = null; B.q = null; stopTimer();
    if (kind === "final") return victory();
    let gold, loot = [], extra = "", gearRes = null;
    if (kind === "foe") { gold = 8 + rand(5); if (Math.random() < 0.3) loot.push(giveRandomItem()); if (Math.random() < 0.25) gearRes = gainGear(makeGear(pick(["weapon", "armor"]), rollTier())); }
    else if (kind === "elite") { gold = 20 + rand(6); loot.push(giveRandomItem()); gearRes = gainGear(makeGear(pick(["weapon", "armor"]), rollTier())); }
    else { gold = 30; loot.push(giveRandomItem(), giveRandomItem()); S.hp = Math.min(S.maxHp, S.hp + 5); extra = "You feel stronger: +5 HP."; gearRes = gainGear(makeGear(pick(["weapon", "armor"]), rollTier(1))); }
    const P = perks();
    if (P.greedy) gold = Math.round(gold * 1.5);
    if (P.mend && S.hp < S.maxHp) { S.hp = Math.min(S.maxHp, S.hp + P.mend); extra += `${extra ? " " : ""}Your gear mends ${P.mend} HP.`; }
    S.gold += gold; save(); beep(kind === "boss" ? "win" : "coin");
    const isBoss = kind === "boss";
    app.innerHTML = `${hud()}<div class="room panel">
      <h2>${isBoss ? "Floor cleared!" : "Victory!"}</h2>
      <p>You defeated <b>${esc(B.def.name)}</b>.</p>
      <p>🪙 +${gold} gold${loot.map((k) => ` · ${ITEMS[k].icon} ${esc(ITEMS[k].name)}`).join("")}</p>
      ${extra ? `<p class="muted">${extra}</p>` : ""}
      ${lootGearHtml(gearRes)}
      <button class="primary" data-act="next">${isBoss ? "Take the stairs down" : "Back to the map"}</button></div>`;
    const next = () => {
      if (isBoss) {
        S.floor++; S.row = -1; S.pos = -1; S.map = genMap(S.floor); S.recent = [];
        S.hp = Math.min(S.maxHp, S.hp + TUNE.floorHeal); save(); renderFloorIntro();
      } else renderMap();
    };
    gearReturn = next;
    bind({ next, equipnew: (el) => { if (equipFromBag(el.dataset.id)) { el.textContent = "Equipped!"; el.disabled = true; refreshHud(); } } });
    onKeys((e) => { if (e.key === "Enter") next(); });
  }
  function refreshHud() {
    const hudEl = app.querySelector(".hud"); if (!hudEl) return;
    const tmp = document.createElement("div"); tmp.innerHTML = hud(); hudEl.replaceWith(tmp.firstElementChild);
    app.querySelectorAll(".hud [data-act]").forEach((el) => {
      const act = el.dataset.act;
      el.onclick = () => { if (act === "sound") { S.sound = !S.sound; save(); el.textContent = S.sound ? "🔊" : "🔇"; } else if (act === "book") openBook(); else if (act === "gear") renderGear(gearReturn); };
    });
  }

  /* ---------------- End screens ---------------- */
  function accuracy() { return S.answered ? Math.round((S.correct / S.answered) * 100) : 0; }
  function missedList() {
    const words = WORDS.filter((w) => S.wordStats[w.id] && S.wordStats[w.id].m > 0)
      .sort((a, b) => S.wordStats[b.id].m - S.wordStats[a.id].m);
    const sents = SENTENCES.filter((s) => S.sentStats[s.id] && S.sentStats[s.id].m > 0);
    const spells = SPELL.filter((x) => S.spellStats && S.spellStats[x.id] && S.spellStats[x.id].m > 0);
    return { words, sents, spells };
  }
  function reportHtml() {
    const { words, sents, spells } = missedList();
    const list = words.length || sents.length || spells.length ? `
      <h3 style="margin-top:18px">SIGNS TO REVIEW (click ▶ to watch)</h3>
      <div class="word-list">${words.map((w) => `<div class="word-row missed"><div>${esc(w.en)}<small>${esc(w.gloss)} · missed ${S.wordStats[w.id].m}×</small></div>
        <button class="small" data-act="watch" data-clip="${wordClip(w)}" data-title="${esc(w.en)}">▶</button></div>`).join("")}
      ${spells.map((x) => `<div class="word-row missed"><div>✋ ${esc(x.en)}<small>fingerspelled · missed ${S.spellStats[x.id].m}×</small></div>
        <button class="small" data-act="watch" data-clip="${spellClip(x.en)}" data-title="${esc(x.en)}">▶</button></div>`).join("")}
      ${sents.map((s) => `<div class="word-row missed" style="grid-column:1/-1"><div>${esc(s.en)}<small>${esc(s.gloss)}</small></div>
        <button class="small" data-act="watch" data-clip="${sentClip(s)}" data-title="${esc(s.en)}">▶</button></div>`).join("")}</div>`
      : `<p class="pixel" style="color:var(--good);font-size:12px;margin-top:18px">PERFECT RUN. NO MISSED SIGNS!</p>`;
    return `<div class="big-stats">
        <div><b>${accuracy()}%</b><span>accuracy</span></div>
        <div><b>${S.correct}/${S.answered}</b><span>signs correct</span></div>
        <div><b>${S.bestStreak}</b><span>best streak</span></div>
        <div><b>${fmtTime(S.elapsed)}</b><span>time</span></div>
      </div>${list}`;
  }
  function bindWatch() {
    app.querySelectorAll('[data-act="watch"]').forEach((el) => (el.onclick = () => openClip(el.dataset.clip, el.dataset.title)));
  }
  function gameOver() {
    tick(); S.finished = true; save(); beep("lose");
    const f = FLOORS[S.floor];
    app.innerHTML = `<div class="room panel" style="max-width:900px">
      <h1 style="color:var(--bad)">You were defeated</h1>
      <p>${esc(S.name)} fell on <b>${esc(f.title)}: ${esc(f.name)}</b>${S.mode === "elite" ? " in Elite Challenge (one wrong answer ends the run)" : ""}. Study the signs below and try again. Every run gets easier.</p>
      ${reportHtml()}
      <div class="row" style="justify-content:center;margin-top:20px"><button class="primary" data-act="again">Try again</button></div></div>`;
    bind({ again: () => { clearSave(); renderTitle(); } });
    bindWatch(); onKeys(null);
  }
  function victory() {
    tick(); S.finished = true; S.won = true; save(); beep("win");
    const now = new Date();
    const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    const acc = accuracy();
    const elite = S.mode === "elite";
    const code = window.ASLDungeonCode(S.name, acc, date, elite);
    app.innerHTML = `<div class="room panel" style="max-width:900px">
      <div class="art">${Sprites.svg("hero", null, 110)}</div>
      <h1>${elite ? "ELITE VICTORY!" : "VICTORY!"}</h1>
      ${elite ? `<p class="elite-tag" style="font-size:12px">FLAWLESS: beaten with 1 HP</p>` : ""}
      <p><b>${esc(S.name)}</b> defeated the Midterm Dragon${S.mode === "practice" ? " in practice mode" : ""}.</p>
      ${S.mode === "practice" ? `<p class="muted">Practice runs don't earn a victory code. Beat it in Adventure mode to get one.</p>`
        : `<p class="muted">Victory code (turn this in with your name, accuracy and date):</p>
           <div class="code-box">${code}</div>
           <p class="muted">${esc(S.name)} · ${acc}% · ${date}${elite ? " · ELITE" : ""}</p>`}
      ${reportHtml()}
      <div class="row" style="justify-content:center;margin-top:20px"><button data-act="again">Play again</button></div></div>`;
    bind({ again: () => { clearSave(); renderTitle(); } });
    bindWatch(); onKeys(null);
  }

  /* ---------------- Modals: clip viewer + Sign Book ---------------- */
  function closeModal() { const m = document.querySelector(".modal-back"); if (m) m.remove(); }
  function openClip(src, title) {
    const back = document.createElement("div"); back.className = "modal-back";
    back.innerHTML = `<div class="panel modal"><div class="row"><h2 style="margin:0">${esc(title)}</h2><span class="spacer"></span><button class="small" data-x>✕</button></div>
      <div class="video-card" style="margin-top:12px"><video src="${src}" muted playsinline autoplay loop></video></div>
      <div class="row" style="margin-top:10px"><button class="small" data-slow>🐢 Toggle slow-mo</button></div></div>`;
    back.addEventListener("click", (e) => { if (e.target === back || e.target.hasAttribute("data-x")) back.remove(); });
    back.querySelector("[data-slow]").onclick = () => { const v = back.querySelector("video"); v.playbackRate = v.playbackRate === 1 ? 0.5 : 1; };
    document.body.appendChild(back);
  }
  function openBook(fromTitle) {
    let tab = S ? (FLOORS[S.floor].unit || 2) : 2;
    const back = document.createElement("div"); back.className = "modal-back";
    const draw = () => {
      const words = tab === "s" || tab === "f" ? [] : WORDS.filter((w) => w.units.includes(tab));
      const sents = tab === "s" ? SENTENCES : [];
      const spells = tab === "f" ? SPELL : [];
      const status = (st) => !st ? "" : st.m > st.c ? "missed" : st.c > 0 && st.m === 0 ? "mastered" : "";
      back.innerHTML = `<div class="panel modal" style="max-width:960px;max-height:90vh;overflow:auto">
        <div class="row"><h2 style="margin:0">Sign Book</h2><span class="spacer"></span><button class="small" data-x>✕ Close</button></div>
        <p class="muted" style="margin:6px 0 0">Every sign in the dungeon. Green = you've only gotten it right. Red = you miss it more than you get it.</p>
        <div class="unit-tabs">${[2, 3, 4].map((u) => `<button class="small ${tab === u ? "selected" : ""}" data-tab="${u}">Unit ${u}</button>`).join("")}
          <button class="small ${tab === "s" ? "selected" : ""}" data-tab="s">Sentences</button>
          ${SPELL.length ? `<button class="small ${tab === "f" ? "selected" : ""}" data-tab="f">Fingerspelling</button>` : ""}</div>
        <div class="word-list">${words.map((w) => `<div class="word-row ${S ? status(S.wordStats[w.id]) : ""}"><div>${esc(w.en)}<small>${esc(w.gloss)}</small></div>
          <button class="small" data-clip="${wordClip(w)}" data-title="${esc(w.en)}">▶</button></div>`).join("")}
          ${spells.map((x) => `<div class="word-row ${S && S.spellStats ? status(S.spellStats[x.id]) : ""}"><div>${esc(x.en)}<small>${esc(x.gloss)}</small></div>
          <button class="small" data-clip="${spellClip(x.en)}" data-title="${esc(x.en)}">▶</button></div>`).join("")}
          ${sents.map((s) => `<div class="word-row ${S ? status(S.sentStats[s.id]) : ""}" style="grid-column:1/-1"><div>${esc(s.en)}<small>Unit ${s.units[0]} · ${esc(s.gloss)}</small></div>
          <button class="small" data-clip="${sentClip(s)}" data-title="${esc(s.en)}">▶</button></div>`).join("")}</div></div>`;
      back.querySelectorAll("[data-tab]").forEach((b) => (b.onclick = () => { tab = b.dataset.tab === "s" || b.dataset.tab === "f" ? b.dataset.tab : +b.dataset.tab; draw(); }));
      back.querySelectorAll("[data-clip]").forEach((b) => (b.onclick = () => openClip(b.dataset.clip, b.dataset.title)));
    };
    back.addEventListener("click", (e) => { if (e.target === back || e.target.hasAttribute("data-x")) back.remove(); });
    draw(); document.body.appendChild(back);
  }

  /* ---------------- Boot ---------------- */
  if (window.__noBoot) return;
  window.addEventListener("beforeunload", save);
  renderTitle();
  // test hook (used by automated checks only)
  window.__dungeon = { get S() { return S; }, get B() { return B; }, genMap };
})();
