import { state } from '../state.js';
import { ELEMENTS, EL_ICONS, CHAKRA_LIST, CHAOS_KNOTS, SKILLS, ANCHOR_RELICS } from '../data/constants.js';

export const UNIT_TRAITS = {
  // COMMON TRAITS
  ore_glutton: {
    id: 'ore_glutton', name: 'Ore Glutton', rarity: 'Common', color: '#fcd34d',
    hearthDesc: '+80% ⛏ Ore, -15% ⚡ Bat', combatDesc: '+20 Starting Shield',
    batMult: -0.15, oreMult: 0.80, xpBonus: 0
  },
  spark_jockey: {
    id: 'spark_jockey', name: 'Dynamo Jockey', rarity: 'Common', color: '#67e8f9',
    hearthDesc: '+80% ⚡ Bat, -15% ⛏ Ore', combatDesc: '+2 Bonus Spirit AP on Round 1',
    batMult: 0.80, oreMult: -0.15, xpBonus: 0
  },
  drill_sergeant: {
    id: 'drill_sergeant', name: 'Drill Sergeant', rarity: 'Common', color: '#fca5a5',
    hearthDesc: '+25 Squad XP on Collect', combatDesc: '+12% Base ATK',
    batMult: 0.15, oreMult: 0.15, xpBonus: 25
  },
  cloud_runner: {
    id: 'cloud_runner', name: 'Cloud-Runner', rarity: 'Common', color: '#bae6fd',
    hearthDesc: '+30% ⚡ & +30% ⛏ Yield', combatDesc: '+15% Base SPD',
    batMult: 0.30, oreMult: 0.30, xpBonus: 0
  },

  // RARE TRAITS
  key_hound: {
    id: 'key_hound', name: 'Key-Shardhound', rarity: 'Rare', color: '#fde047',
    hearthDesc: '30% chance: +1🗝️ Key Shard/collect', combatDesc: '+22% Skill Dmg vs Front Row',
    batMult: 0.25, oreMult: 0.35, xpBonus: 0, keyShardOdds: 0.30
  },
  badge_broker: {
    id: 'badge_broker', name: 'Covenant Broker', rarity: 'Rare', color: '#34d399',
    hearthDesc: '35% chance: +1🏷️ Badge/collect', combatDesc: 'Foes hit [UNMOORED] at <=42% HP!',
    batMult: 0.30, oreMult: 0.20, xpBonus: 10, badgeOdds: 0.35
  },
  hearth_gourmand: {
    id: 'hearth_gourmand', name: 'Hearth Gourmand', rarity: 'Rare', color: '#6ee7b7',
    hearthDesc: 'Clears -15🥾 Fatigue on Collect', combatDesc: 'Regens +10 HP & +8🛡 end of round',
    batMult: 0.25, oreMult: 0.25, xpBonus: 0, fatigueRelief: 15
  },
  slot_savant: {
    id: 'slot_savant', name: 'Dreamsmith Sharp', rarity: 'Rare', color: '#f472b6',
    hearthDesc: '30% chance: +1🎰 Token/collect', combatDesc: '0-AP skills grant +1 extra Spirit AP',
    batMult: 0.35, oreMult: 0.15, xpBonus: 0, tokenOdds: 0.30
  },

  // MYTHIC ENDGAME TRAITS (High Breeding / Shiny Targets!)
  prismatic_gene: {
    id: 'prismatic_gene', name: 'Prismatic Gene', rarity: 'Mythic', color: '#f0abfc',
    hearthDesc: '+65% All Yield & +20 XP', combatDesc: 'Wildcard +1 Squad Umbrella Synergy & +18% Dmg!',
    batMult: 0.65, oreMult: 0.65, xpBonus: 20
  },
  double_helix: {
    id: 'double_helix', name: 'Double-Helix Savant', rarity: 'Mythic', color: '#fde047',
    hearthDesc: '+50% All Yield & +30 XP', combatDesc: '35% chance offensive skills Echo a free 50% hit!',
    batMult: 0.50, oreMult: 0.50, xpBonus: 30
  },
  philosopher_core: {
    id: 'philosopher_core', name: "Philosopher's Core", rarity: 'Mythic', color: '#67e8f9',
    hearthDesc: '+55% All Yield + 25%📜 Seal odds', combatDesc: '+30% Battle Start Overdrive & +1 AP/turn!',
    batMult: 0.55, oreMult: 0.55, xpBonus: 15, sealOdds: 0.25
  }
};

const COMMON_POOL = ['ore_glutton', 'spark_jockey', 'drill_sergeant', 'cloud_runner'];
const RARE_POOL = ['key_hound', 'badge_broker', 'hearth_gourmand', 'slot_savant'];
const MYTHIC_POOL = ['prismatic_gene', 'double_helix', 'philosopher_core'];

export function rollTraitId(allowMythic = false, forceRarePlus = false) {
  const r = Math.random();
  if (allowMythic && r < 0.22) return MYTHIC_POOL[Math.floor(Math.random() * MYTHIC_POOL.length)];
  if (forceRarePlus || r < 0.45) return RARE_POOL[Math.floor(Math.random() * RARE_POOL.length)];
  return COMMON_POOL[Math.floor(Math.random() * COMMON_POOL.length)];
}

export function getTraitSlotCap(prestige = 0) {
  if (prestige >= 3) return 3;
  if (prestige >= 1) return 2;
  return 1;
}

/* Decorate any new Hero / Tavern Recruit / Rival with Traits, Prestige & Wild Shiny Roll! */
export function stampGeneticsOnHero(hero, opts = {}) {
  if (!hero) return hero;
  if (typeof hero.prestige !== 'number') hero.prestige = opts.prestige || 0;
  if (typeof hero.isShiny !== 'boolean') {
    hero.isShiny = opts.forceShiny || (opts.canRollWildShiny && Math.random() < 0.05) || false;
  }
  if (!Array.isArray(hero.traits) || hero.traits.length === 0) {
    const cap = getTraitSlotCap(hero.prestige);
    const firstTrait = rollTraitId(hero.isShiny || hero.prestige >= 2, hero.isShiny);
    hero.traits = [firstTrait];
    while (hero.traits.length < cap) {
      const next = rollTraitId(hero.prestige >= 2, hero.prestige >= 1);
      if (!hero.traits.includes(next)) hero.traits.push(next);
      else break;
    }
  }
  if (hero.isShiny && !hero._shinyBoostApplied) {
    hero._shinyBoostApplied = true;
    hero.baseHp = Math.round(hero.baseHp * 1.12);
    hero.baseAtk = Math.round(hero.baseAtk * 1.12);
    hero.baseSpd = Math.round(hero.baseSpd * 1.12);
    const openKey = Object.keys(hero.chakras || {}).find(k => hero.chakras[k] === 'Open');
    if (openKey) hero.chakras[openKey] = 'Bloomed';
  }
  return hero;
}

export function heroHasTrait(heroOrUnit, traitId) {
  if (!heroOrUnit) return false;
  if (Array.isArray(heroOrUnit.traits) && heroOrUnit.traits.includes(traitId)) return true;
  const h = state.heroes.find(x => x.id === heroOrUnit.heroId || x.id === heroOrUnit.id);
  return h && Array.isArray(h.traits) && h.traits.includes(traitId);
}

/* Convert legacy lightweight Bench NPCs into full playable/breedable Heroes! */
export function buildBenchEntryFromHero(hero, assigned = false) {
  stampGeneticsOnHero(hero);
  const shinyMult = hero.isShiny ? 0.50 : 0;
  const pMult = (hero.prestige || 0) * 0.15;
  let batMult = shinyMult + pMult;
  let oreMult = shinyMult + pMult;
  let xpBonus = 0;

  hero.traits.forEach(tid => {
    const t = UNIT_TRAITS[tid];
    if (t) {
      batMult += t.batMult;
      oreMult += t.oreMult;
      xpBonus += t.xpBonus;
    }
  });

  const traitNames = hero.traits.map(tid => UNIT_TRAITS[tid]?.name).filter(Boolean).join(' · ');
  const pTag = hero.prestige > 0 ? ` ★P${hero.prestige}` : '';
  const sTag = hero.isShiny ? '✨ ' : '';

  return {
    id: hero.id.startsWith('b_') ? hero.id : 'b_' + hero.id,
    name: `${sTag}${hero.name}${pTag}`,
    icon: hero.sprite,
    role: `[${hero.umbrella}/${hero.element}] ${traitNames}`,
    batMult: Math.max(0.05, Math.round(batMult * 100) / 100),
    oreMult: Math.max(0.05, Math.round(oreMult * 100) / 100),
    xpBonus,
    badgeBonus: hero.traits.includes('badge_broker') ? 1 : 0,
    assigned,
    heroSheet: hero
  };
}

export function initializeDaycareState() {
  state.heroes.forEach(h => stampGeneticsOnHero(h));

  if (!state.daycareSelection) state.daycareSelection = { parentA: null, parentB: null, lockedTrait: '' };
  if (!state.expedition) state.expedition = { active: false, unitIds: [], shardName: '', endTime: 0 };

  state.benchRoster = state.benchRoster.map((b, idx) => {
    if (b.heroSheet) {
      stampGeneticsOnHero(b.heroSheet);
      return buildBenchEntryFromHero(b.heroSheet, b.assigned);
    }
    // Upgrade starter NPCs (Goro, Mira, Tali, Merchants) into full playable/breedable Heroes!
    const umbs = ['Mantles', 'Artifice', 'Patterns', 'Ki', 'Tethers'];
    const umb = umbs[idx % umbs.length];
    const el = ELEMENTS[idx % ELEMENTS.length];
    const defaultSkill = umb === 'Mantles' ? 'vane_henshin' : (umb === 'Artifice' ? 'pip_mortar' : (umb === 'Patterns' ? 'lyra_etch' : (umb === 'Ki' ? 'pkg_gale_slash' : 'zappa_oversoul')));
    const defaultRelic = Object.keys(ANCHOR_RELICS).find(k => ANCHOR_RELICS[k].umbrella === umb) || 'kael_limiter';
    const cleanName = b.name.replace(/\s*\(.*\)/, '').toUpperCase();
    const presetTrait = b.id === 'b_mira' ? 'ore_glutton' : (b.id === 'b_goro' ? 'badge_broker' : (b.id === 'b_tali' ? 'drill_sergeant' : rollTraitId(false)));

    const sheet = stampGeneticsOnHero({
      id: 'hero_' + b.id + '_' + idx,
      name: cleanName,
      sprite: b.icon || '🧙',
      umbrella: umb,
      element: el,
      leadChakra: 'Heart',
      row: (umb === 'Patterns' || umb === 'Tethers') ? 'Back' : 'Front',
      level: 1,
      xp: 0,
      ascended: false,
      knot: null,
      prestige: 0,
      isShiny: false,
      traits: [presetTrait],
      baseHp: 130 + (idx * 5),
      baseAtk: 26,
      baseSpd: 21,
      chakras: { Root: 'Open', Sacral: 'Open', Solar: 'Open', Heart: 'Bloomed', Throat: 'Open', ThirdEye: 'Open', Crown: 'Open' },
      folders: [[defaultSkill], [], [defaultRelic], ['throw_badge', 'basic_strike', 'focus_spirit']]
    });
    return buildBenchEntryFromHero(sheet, b.assigned);
  });
}

/* Trigger Special Rare/Mythic Bench Trait Payouts on Hearth Collect */
export function processBenchHearthTraitProcs(elapsedSec) {
  if (elapsedSec < 20) return [];
  const notes = [];
  const stationed = state.benchRoster.filter(b => b.assigned && b.heroSheet);

  stationed.forEach(b => {
    const traits = b.heroSheet.traits || [];
    traits.forEach(tid => {
      const tr = UNIT_TRAITS[tid];
      if (!tr) return;
      if (tr.fatigueRelief && state.fatigue > 0) {
        state.fatigue = Math.max(0, state.fatigue - tr.fatigueRelief);
        notes.push(`🍲 -${tr.fatigueRelief}🥾 Fatigue`);
      }
      if (tr.keyShardOdds && Math.random() < tr.keyShardOdds) {
        state.keyShards = (state.keyShards || 0) + 1;
        if (state.keyShards >= 3 && window.createRandomKey) {
          state.keyShards -= 3;
          const k = window.createRandomKey(2);
          state.keys.push(k);
          notes.push(`🗝️ Forged ${k.name}!`);
        } else {
          notes.push(`🗝️ +1 Key Shard (${state.keyShards}/3)`);
        }
      }
      if (tr.tokenOdds && Math.random() < tr.tokenOdds) {
        state.resources.tokens += 1;
        notes.push(`+1🎰 Token`);
      }
      if (tr.sealOdds && Math.random() < tr.sealOdds) {
        state.resources.seals += 1;
        notes.push(`+1📜 Seal`);
      }
      if (tr.badgeOdds && Math.random() < tr.badgeOdds && window.grantTypedBadge) {
        const won = window.grantTypedBadge(1);
        if (won.length) notes.push(`+1 ${won[0]}`);
      }
    });
  });
  return notes;
}

/* Swap ANY Bench Unit <-> Active 5-Hero Squad! */
export function swapBenchUnitWithSquad(benchId, squadIdx) {
  initializeDaycareState();
  if (state.expedition?.active && state.expedition.unitIds.includes(benchId)) {
    window.addLog(`<span style="color:#fca5a5;">That unit is currently away on a Vault Shard Expedition!</span>`);
    return;
  }
  const bIdx = state.benchRoster.findIndex(b => b.id === benchId);
  if (bIdx === -1 || !state.heroes[squadIdx]) return;

  const incomingHero = state.benchRoster[bIdx].heroSheet;
  const wasAssigned = state.benchRoster[bIdx].assigned;
  const outgoingHero = state.heroes[squadIdx];

  state.heroes[squadIdx] = incomingHero;
  state.benchRoster[bIdx] = buildBenchEntryFromHero(outgoingHero, wasAssigned);
  state.selectedLabHeroId = incomingHero.id;

  window.addLog(`<span style="color:#6ee7b7; font-weight:bold;">🔄 ROSTER SWAP: <b>${incomingHero.isShiny ? '✨ ' : ''}${incomingHero.name}</b> entered the 5v5 Squad; <b>${outgoingHero.name}</b> moved to the Bench!</span>`);
  window.updateHeaderUI();
  if (document.getElementById('modal-backdrop')?.classList.contains('open')) openDaycareModal();
  if (state.activeTab === 'mosaic') window.renderMosaic();
  if (state.activeTab === 'lab') window.renderLab();
}

/* ============================================================================
   SOUL-SPLICE BENCH FRACKING / PRESTIGE BREEDING ENGINE
   ============================================================================ */
export function selectDaycareParent(slot, benchId) {
  initializeDaycareState();
  state.daycareSelection[slot] = benchId || null;
  state.daycareSelection.lockedTrait = '';
  openDaycareModal();
}

export function setLockedBreedingTrait(traitId) {
  state.daycareSelection.lockedTrait = traitId;
  openDaycareModal();
}

export function executeSoulSpliceBreeding() {
  initializeDaycareState();
  const { parentA, parentB, lockedTrait } = state.daycareSelection;
  if (!parentA || !parentB || parentA === parentB) {
    window.addLog(`<span style="color:#fca5a5;">Select 2 distinct Bench units to Soul-Splice!</span>`);
    return;
  }
  if (state.expedition?.active && (state.expedition.unitIds.includes(parentA) || state.expedition.unitIds.includes(parentB))) {
    window.addLog(`<span style="color:#fca5a5;">Wait for Away-Team Expedition units to return before Soul-Splicing them!</span>`);
    return;
  }
  const bA = state.benchRoster.find(b => b.id === parentA);
  const bB = state.benchRoster.find(b => b.id === parentB);
  if (!bA || !bB) return;

  const hA = bA.heroSheet;
  const hB = bB.heroSheet;
  const newPrestige = Math.max(hA.prestige || 0, hB.prestige || 0) + 1;

  // Masuda-Style Shiny Breeding Odds! (14% base + 6% per Prestige + 25% if a parent is Shiny!)
  const shinyChance = Math.min(0.65, 0.14 + newPrestige * 0.06 + ((hA.isShiny || hB.isShiny) ? 0.25 : 0));
  const rolledShiny = Math.random() < shinyChance;

  // Best-of-Both-Parents "IV" Stat Inheritance + +8% Prestige Multiplier!
  const bestHp = Math.round(Math.max(hA.baseHp, hB.baseHp) * 1.08);
  const bestAtk = Math.round(Math.max(hA.baseAtk, hB.baseAtk) * 1.08);
  const bestSpd = Math.round(Math.max(hA.baseSpd, hB.baseSpd) * 1.08);

  // Trait Inheritance + Mutation Roll!
  const slotCap = getTraitSlotCap(newPrestige);
  const parentTraitPool = [...new Set([...(hA.traits || []), ...(hB.traits || [])])];
  const childTraits = [];

  if (lockedTrait && UNIT_TRAITS[lockedTrait]) childTraits.push(lockedTrait);

  // Mutation roll for Rare / Mythic traits!
  const mutationOdds = Math.min(0.85, 0.38 + newPrestige * 0.12 + (rolledShiny ? 0.25 : 0));
  while (childTraits.length < slotCap) {
    if (Math.random() < mutationOdds) {
      const mutated = rollTraitId(true, true);
      if (!childTraits.includes(mutated)) {
        childTraits.push(mutated);
        continue;
      }
    }
    const inherited = parentTraitPool.find(t => !childTraits.includes(t)) || rollTraitId(newPrestige >= 2, true);
    if (!childTraits.includes(inherited)) childTraits.push(inherited);
    else childTraits.push(rollTraitId(true, false));
  }

  // Merge Chakras (keep highest state between parents on every Chakra!)
  const rank = { Blocked: 0, Open: 1, Bloomed: 2, Overbloomed: 3 };
  const mergedChakras = {};
  CHAKRA_LIST.forEach(c => {
    const cA = hA.chakras[c.id] || 'Open';
    const cB = hB.chakras[c.id] || 'Open';
    mergedChakras[c.id] = rank[cB] > rank[cA] ? cB : cA;
  });

  // Inherit Skills & Return Extras to Clan Armory so nothing is lost!
  const f1Skills = [...(hA.folders[0] || [])];
  const f2Skills = [];
  [...(hB.folders[0] || []), ...(hA.folders[1] || []), ...(hB.folders[1] || [])].forEach(sid => {
    const sk = SKILLS[sid];
    if (!sk) return;
    const used = f2Skills.reduce((s, id) => s + (SKILLS[id]?.pips || 0), 0);
    if (!f1Skills.includes(sid) && !f2Skills.includes(sid) && used + sk.pips <= 4) {
      f2Skills.push(sid);
    } else {
      state.armory.push(sid);
    }
  });
  // Refund Parent B's Anchor Relic into Anchor Vault
  if (hB.folders[2]?.[0] && !state.anchorVault.includes(hB.folders[2][0])) {
    state.anchorVault.push(hB.folders[2][0]);
  }

  const scionHero = stampGeneticsOnHero({
    id: 'scion_' + Date.now() + '_' + Math.floor(Math.random() * 999),
    name: hA.name,
    sprite: hA.sprite,
    umbrella: hA.umbrella,
    element: Math.random() < 0.5 ? hA.element : hB.element,
    leadChakra: hA.leadChakra,
    row: hA.row,
    level: Math.max(hA.level, hB.level),
    xp: 0,
    ascended: true, // All Prestiged Scions awaken Dual-Umbrella Folder 2!
    knot: hA.knot || hB.knot || null,
    prestige: newPrestige,
    isShiny: rolledShiny,
    traits: childTraits,
    baseHp: bestHp,
    baseAtk: bestAtk,
    baseSpd: bestSpd,
    chakras: mergedChakras,
    folders: [f1Skills, f2Skills, [hA.folders[2]?.[0] || 'kael_limiter'], ['throw_badge', 'basic_strike', 'focus_spirit']]
  });

  const keepAssigned = bA.assigned || bB.assigned;
  state.benchRoster = state.benchRoster.filter(b => b.id !== parentA && b.id !== parentB);
  const newBenchEntry = buildBenchEntryFromHero(scionHero, keepAssigned);
  state.benchRoster.unshift(newBenchEntry);
  state.daycareSelection = { parentA: null, parentB: null, lockedTrait: '' };

  const tLabels = childTraits.map(t => UNIT_TRAITS[t]?.name).join(' + ');
  window.addLog(`<span style="color:${rolledShiny ? '#fde047' : '#f472b6'}; font-weight:bold;">🧬 SOUL-SPLICE PRESTIGE! Bred [${hA.name}] + [${hB.name}] → <b>${rolledShiny ? '✨ SHINY ' : ''}★P${newPrestige} ${scionHero.name}</b> (Traits: ${tLabels})!</span>`);
  window.updateHeaderUI();
  openDaycareModal();
  if (state.activeTab === 'mosaic') window.renderMosaic();
}

/* ============================================================================
   90-SECOND VAULT SHARD AWAY-TEAM EXPEDITIONS
   ============================================================================ */
export function startBenchExpedition() {
  initializeDaycareState();
  if (state.expedition?.active) return;
  const available = state.benchRoster.filter(b => !b.assigned);
  const team = (available.length >= 1 ? available : state.benchRoster).slice(0, 3);
  if (team.length === 0) {
    window.addLog(`<span style="color:#fca5a5;">Recruit or badge more units onto your Bench first!</span>`);
    return;
  }
  const shard = state.vaultShards[0] || { name: 'Wild Cloud-Rift', prestige: 0 };
  state.expedition = {
    active: true,
    unitIds: team.map(t => t.id),
    shardName: shard.name,
    shardPrestige: shard.prestige || 0,
    endTime: Date.now() + 90 * 1000 // Crisp 90-second real-time run!
  };
  window.addLog(`<span style="color:#67e8f9; font-weight:bold;">🚀 AWAY-TEAM DEPLOYED! ${team.map(t => t.icon + t.heroSheet.name).join(', ')} departed into [${shard.name}] (90s)!</span>`);
  openDaycareModal();
}

export function claimBenchExpedition() {
  const exp = state.expedition;
  if (!exp || !exp.active || Date.now() < exp.endTime) return;

  const team = state.benchRoster.filter(b => exp.unitIds.includes(b.id));
  const prestigeSum = team.reduce((s, b) => s + (b.heroSheet?.prestige || 0) + (b.heroSheet?.isShiny ? 2 : 0), 0);
  const mult = 1 + (exp.shardPrestige || 0) * 0.25 + prestigeSum * 0.20;

  const gold = Math.round(45 * mult);
  const bat = Math.round(22 * mult);
  const ore = Math.round(16 * mult);
  state.resources.gold += gold;
  state.resources.batteries += bat;
  state.resources.ore += ore;

  // Level up Away-Team bench units!
  team.forEach(b => {
    if (b.heroSheet) {
      b.heroSheet.xp = (b.heroSheet.xp || 0) + 60;
      if (b.heroSheet.xp >= 100) {
        b.heroSheet.xp -= 100;
        b.heroSheet.level += 1;
      }
    }
  });

  const allPkgs = Object.keys(SKILLS).filter(id => id.startsWith('pkg_') || id.startsWith('mon_'));
  const wonPkg = allPkgs[Math.floor(Math.random() * allPkgs.length)];
  state.armory.push(wonPkg);

  let keyNote = '';
  if (Math.random() < 0.45) {
    state.keyShards = (state.keyShards || 0) + 1;
    if (state.keyShards >= 3 && window.createRandomKey) {
      state.keyShards -= 3;
      const k = window.createRandomKey(2);
      state.keys.push(k);
      keyNote = ` + 🗝️ <b>${k.name}</b>!`;
    } else {
      keyNote = ` + 🗝️ Key Shard (${state.keyShards}/3)`;
    }
  }

  state.expedition = { active: false, unitIds: [], shardName: '', endTime: 0 };
  window.addLog(`<span style="color:#fde047; font-weight:bold;">🎒 EXPEDITION RETURNED! +${gold}🪙, +${bat}⚡, +${ore}⛏, 📦 <b>[${SKILLS[wonPkg].name}]</b>${keyNote} (+60 XP to Away Team)!</span>`);
  window.updateHeaderUI();
  openDaycareModal();
  if (state.activeTab === 'mosaic') window.renderMosaic();
}

/* ============================================================================
   INTERACTIVE CLAN DAYCARE, GENETICS & EXPEDITION MODAL
   ============================================================================ */
export function openDaycareModal() {
  initializeDaycareState();
  const { parentA, parentB, lockedTrait } = state.daycareSelection;
  const bA = state.benchRoster.find(b => b.id === parentA);
  const bB = state.benchRoster.find(b => b.id === parentB);

  const parentOptsA = `<option value="">-- Select Dominant Parent A (Keeps Sprite/Name/Umbrella) --</option>` +
    state.benchRoster.map(b => `<option value="${b.id}" ${b.id === parentA ? 'selected' : ''}>${b.icon} ${b.name} (Lv.${b.heroSheet.level} · ${b.heroSheet.traits.map(t => UNIT_TRAITS[t]?.name).join('/')})</option>`).join('');

  const parentOptsB = `<option value="">-- Select Donor Parent B (Fuses Stats, Traits & Skills) --</option>` +
    state.benchRoster.filter(b => b.id !== parentA).map(b => `<option value="${b.id}" ${b.id === parentB ? 'selected' : ''}>${b.icon} ${b.name} (Lv.${b.heroSheet.level} · ${b.heroSheet.traits.map(t => UNIT_TRAITS[t]?.name).join('/')})</option>`).join('');

  let previewHtml = `<div style="font-size:11px; color:var(--text-muted); text-align:center; padding:6px;">Pick 2 Bench units above to preview Prestiged Scion stats, Trait slots &amp; ✨ Shiny Breeding odds!</div>`;
  if (bA && bB) {
    const hA = bA.heroSheet, hB = bB.heroSheet;
    const nextP = Math.max(hA.prestige || 0, hB.prestige || 0) + 1;
    const nextCap = getTraitSlotCap(nextP);
    const shinyPct = Math.round(Math.min(0.65, 0.14 + nextP * 0.06 + ((hA.isShiny || hB.isShiny) ? 0.25 : 0)) * 100);
    const combinedTraits = [...new Set([...(hA.traits || []), ...(hB.traits || [])])];

    const lockBtns = combinedTraits.map(tid => {
      const tr = UNIT_TRAITS[tid];
      if (!tr) return '';
      const isLocked = lockedTrait === tid;
      return `<button class="${isLocked ? 'btn-gold' : ''}" style="padding:2px 7px; font-size:10.5px;" onclick="setLockedBreedingTrait('${isLocked ? '' : tid}')">${isLocked ? '🔒 Locked: ' : 'Lock '}${tr.name} (${tr.rarity})</button>`;
    }).join(' ');

    previewHtml = `
      <div class="bevel-inset" style="padding:8px; border-color:#f472b6;">
        <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:6px;">
          <b style="color:#fbcfe8;">🧬 Projected Scion: ★P${nextP} ${hA.sprite} ${hA.name} (Dual-Awakened!)</b>
          <span style="color:#fde047; font-weight:bold;">✨ Shiny Roll Chance: ${shinyPct}%</span>
        </div>
        <div style="font-size:11px; margin-top:4px;">
          Inherited Peak Base Stats (+8%): HP <b>${Math.round(Math.max(hA.baseHp, hB.baseHp) * 1.08)}</b> · ATK <b>${Math.round(Math.max(hA.baseAtk, hB.baseAtk) * 1.08)}</b> · SPD <b>${Math.round(Math.max(hA.baseSpd, hB.baseSpd) * 1.08)}</b> · Trait Slots: <b>${nextCap}</b>
        </div>
        <div style="margin-top:6px; display:flex; gap:5px; align-items:center; flex-wrap:wrap;">
          <span style="font-size:10.5px; color:var(--text-muted);">Everstone Lock (Optional):</span> ${lockBtns}
        </div>
        <button class="btn-magenta" style="width:100%; margin-top:8px; padding:7px;" onclick="executeSoulSpliceBreeding()">
          💥 SOUL-SPLICE &amp; PRESTIGE INTO ★P${nextP} SCION
        </button>
      </div>`;
  }

  // Expedition Banner
  const exp = state.expedition;
  const secLeft = exp?.active ? Math.max(0, Math.ceil((exp.endTime - Date.now()) / 1000)) : 0;
  const expHtml = exp?.active
    ? `<div class="bevel-inset" style="padding:8px; display:flex; justify-content:space-between; align-items:center; border-color:#38bdf8;">
         <div><b style="color:#67e8f9;">🚀 Away-Team Exploring [${exp.shardName}]</b><div style="font-size:11px; color:var(--text-muted);">${secLeft > 0 ? `${secLeft}s remaining...` : 'Expedition Complete — Ready to Claim!'}</div></div>
         <button class="${secLeft === 0 ? 'btn-gold' : ''}" ${secLeft > 0 ? 'disabled' : ''} onclick="claimBenchExpedition()">${secLeft === 0 ? '🎁 Claim Loot!' : `⏳ ${secLeft}s`}</button>
       </div>`
    : `<div class="bevel-inset" style="padding:8px; display:flex; justify-content:space-between; align-items:center;">
         <div><b style="color:#67e8f9;">🚀 90s Vault Shard Away-Team Expedition</b><div style="font-size:11px; color:var(--text-muted);">Send up to 3 spare Bench units for Gold, Ore, Scrolls, Key Shards &amp; +60 Unit XP!</div></div>
         <button class="btn-cyan" onclick="startBenchExpedition()">Deploy Away-Team</button>
       </div>`;

  // Full Bench Roster List with Trait Pills & Direct Squad Swap!
  const squadOpts = state.heroes.map((h, i) => `<option value="${i}">Swap w/ ${h.sprite} ${h.name}</option>`).join('');
  const rosterHtml = state.benchRoster.map((b, idx) => {
    const h = b.heroSheet;
    const traitPills = (h.traits || []).map(tid => {
      const tr = UNIT_TRAITS[tid];
      return tr ? `<span class="el-tag" style="border-color:${tr.color}; color:${tr.color};" title="Hearth: ${tr.hearthDesc} | Combat: ${tr.combatDesc}">${tr.rarity === 'Mythic' ? '🌟' : ''}${tr.name}</span>` : '';
    }).join(' ');

    return `
      <div class="bevel-inset" style="padding:7px; ${h.isShiny ? 'border-color:#fde047; box-shadow:inset 0 0 10px rgba(253,224,71,0.28);' : ''}">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
          <div>
            <b style="color:${h.isShiny ? '#fde047' : '#fff'};">${b.icon} ${b.name}</b>
            <span class="u-tag u-${h.umbrella}">${h.umbrella}</span>
            <span class="el-tag el-${h.element}">${EL_ICONS[h.element]} ${h.element}</span>
            <span style="font-size:10.5px; color:#94a3c8;">Lv.${h.level} · HP ${h.baseHp} / ATK ${h.baseAtk} / SPD ${h.baseSpd}</span>
          </div>
          <div style="display:flex; gap:4px; align-items:center;">
            <select id="daycare-swap-${idx}" style="padding:2px 4px; background:#0d1224; color:#fff; border:1px solid #4a5a8a; font-family:inherit; font-size:10.5px;">${squadOpts}</select>
            <button class="btn-emerald" style="padding:3px 7px; font-size:10.5px;" onclick="swapBenchUnitWithSquad('${b.id}', parseInt(document.getElementById('daycare-swap-${idx}').value,10))">⚔️ To Squad</button>
          </div>
        </div>
        <div style="margin-top:4px; display:flex; gap:4px; flex-wrap:wrap; align-items:center;">
          ${traitPills}
          <span style="font-size:10px; color:var(--text-muted); margin-left:auto;">Hearth: +${Math.round(b.batMult * 100)}%⚡ / +${Math.round(b.oreMult * 100)}%⛏</span>
        </div>
      </div>`;
  }).join('');

  window.openModal(`
    <div style="font-size:15px; font-weight:900; color:#fde047; margin-bottom:4px;">🏕️ CLAN DAYCARE — BENCH FRACKING, TRAIT GENETICS &amp; ✨ SHINIES</div>
    <div style="font-size:11px; color:var(--text-muted); margin-bottom:8px;">
      Declutter &amp; breed Bench units into multi-trait <b>★Prestiged Scions</b>, hunt <b>✨ Shiny Prismatic Variants</b>, deploy Away-Teams, or promote bred monsters/heroes straight into your 5v5 Squad!
    </div>
    ${expHtml}
    <div class="bevel" style="padding:8px; margin:8px 0; background:#191430;">
      <div style="font-weight:bold; color:#f472b6; font-size:12px; margin-bottom:5px;">🧬 SOUL-SPLICE BREEDING POD (Fuses 2 Bench Units → 1 Prestiged Scion)</div>
      <div style="display:flex; flex-direction:column; gap:5px; margin-bottom:6px;">
        <select onchange="selectDaycareParent('parentA', this.value)" style="width:100%; padding:4px; background:#0d1224; color:#fff; border:1px solid #4a5a8a; font-family:inherit; font-size:11px;">${parentOptsA}</select>
        <select onchange="selectDaycareParent('parentB', this.value)" style="width:100%; padding:4px; background:#0d1224; color:#fff; border:1px solid #4a5a8a; font-family:inherit; font-size:11px;">${parentOptsB}</select>
      </div>
      ${previewHtml}
    </div>
    <div style="font-weight:bold; color:#67e8f9; font-size:12px; margin-bottom:4px;">👷 BENCH GENETICS ROSTER (${state.benchRoster.length} Units — Hover Traits for Combat &amp; Hearth Effects!)</div>
    <div style="display:flex; flex-direction:column; gap:6px; max-height:220px; overflow-y:auto; margin-bottom:10px;">${rosterHtml}</div>
    <div style="display:flex; justify-content:flex-end;"><button class="btn-gold" onclick="closeModal()">Close Daycare</button></div>
  `);
}
