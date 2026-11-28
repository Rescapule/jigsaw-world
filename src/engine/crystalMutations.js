import { state } from '../state.js';
import { ELEMENTS, EL_ICONS, SKILLS, ANCHOR_RELICS } from '../data/constants.js';

export const CRYSTAL_MUTATIONS = {
  Fire: {
    id: 'Fire', traitId: 'mut_fire', icon: '🔥',
    name: 'Magma-Slag Carapace', badge: '🔥Magma',
    stageRule: 'superheated_grates',
    auraRgba: 'rgba(239, 68, 68, 0.18)',
    desc: '+20% ATK; melee hits against this unit scorch attacker for 12 Fire dmg & +1 Heat!'
  },
  Water: {
    id: 'Water', traitId: 'mut_water', icon: '💧',
    name: 'Abyssal Tide-Hide', badge: '💧Tide',
    stageRule: 'damp_mist',
    auraRgba: 'rgba(59, 130, 246, 0.18)',
    desc: 'Regenerates 8% Max HP + 14🛡 end of round & cleanses Armor Break!'
  },
  Air: {
    id: 'Air', traitId: 'mut_air', icon: '🌪️',
    name: 'Slipstream Gale-Wings', badge: '🌪️Gale',
    stageRule: 'clear_sky',
    auraRgba: 'rgba(56, 189, 248, 0.18)',
    desc: '+30% SPD, attacks become Ranged (snipes Back Row) & immune to Webs/Pulls!'
  },
  Earth: {
    id: 'Earth', traitId: 'mut_earth', icon: '🪨',
    name: 'Tectonic Salt-Plating', badge: '🪨Plate',
    stageRule: 'leyline_hum',
    auraRgba: 'rgba(217, 119, 6, 0.20)',
    desc: 'Starts with 3 Plated Armor stacks (-40% dmg taken; shatters into [BRK] after 3 hits)!'
  },
  Light: {
    id: 'Light', traitId: 'mut_light', icon: '☀️',
    name: 'Astral Mirror-Halo', badge: '☀️Mirror',
    stageRule: 'leyline_hum',
    auraRgba: 'rgba(250, 204, 21, 0.18)',
    desc: 'Reflects 30% of AoE dmg back at attackers & drains -1 AP on first hit each round!'
  },
  Dark: {
    id: 'Dark', traitId: 'mut_dark', icon: '🌑',
    name: 'Umbral Leech-Tether', badge: '🌑Leech',
    stageRule: 'damp_mist',
    auraRgba: 'rgba(168, 85, 247, 0.20)',
    desc: 'Attacks siphon 1 Spirit AP from target & heal mutant for 35% of dmg dealt!'
  }
};

/* Inheritable Daycare Traits when Role-Badging Mutated Elites or Kaiju! */
export const CRYSTAL_MUTANT_TRAITS = {
  mut_fire: {
    id: 'mut_fire', name: 'Magma-Slag Gene', rarity: 'Mythic', color: '#ef4444',
    hearthDesc: '+60% ⚡ Bat & +25% ⛏ Ore', combatDesc: '+16% ATK & melee attackers take 14 Fire scorch!',
    batMult: 0.60, oreMult: 0.25, xpBonus: 15
  },
  mut_water: {
    id: 'mut_water', name: 'Abyssal Tide Gene', rarity: 'Mythic', color: '#60a5fa',
    hearthDesc: '+45% All Yield & -10🥾 Fatigue/collect', combatDesc: 'Regens +8% HP & +12🛡 end of every round!',
    batMult: 0.45, oreMult: 0.45, xpBonus: 15, fatigueRelief: 10
  },
  mut_air: {
    id: 'mut_air', name: 'Slipstream Wing Gene', rarity: 'Mythic', color: '#38bdf8',
    hearthDesc: '+50% All Yield & +20 XP', combatDesc: '+22% SPD & melee skills reach Back Row!',
    batMult: 0.50, oreMult: 0.50, xpBonus: 20
  },
  mut_earth: {
    id: 'mut_earth', name: 'Tectonic Plate Gene', rarity: 'Mythic', color: '#f59e0b',
    hearthDesc: '+85% ⛏ Ore & +20% ⚡ Bat', combatDesc: 'Starts battle with +34 Plated Shield & +12% HP!',
    batMult: 0.20, oreMult: 0.85, xpBonus: 15
  },
  mut_light: {
    id: 'mut_light', name: 'Astral Halo Gene', rarity: 'Mythic', color: '#fde047',
    hearthDesc: '+50% All Yield + 25%📜 Seal odds', combatDesc: '+20% Shield/Heal potency & +2 Round-1 AP!',
    batMult: 0.50, oreMult: 0.50, xpBonus: 15, sealOdds: 0.25
  },
  mut_dark: {
    id: 'mut_dark', name: 'Umbral Tether Gene', rarity: 'Mythic', color: '#c084fc',
    hearthDesc: '+50% All Yield + 25%🎰 Token odds', combatDesc: 'Offensive skills leech 25% HP & +10% Overdrive gain!',
    batMult: 0.50, oreMult: 0.50, xpBonus: 15, tokenOdds: 0.25
  }
};

export function registerCrystalMutations() {
  if (window.UNIT_TRAITS) {
    Object.assign(window.UNIT_TRAITS, CRYSTAL_MUTANT_TRAITS);
  }
}

/* ============================================================================
   MAP LEYLINE DISTANCE, VISUAL AURAS, TOOLTIPS & VEIN / CELLAR SEEPAGE
   ============================================================================ */
export function getActiveOverworldMap() {
  return (state.subMap?.active && state.overworldBackup) ? state.overworldBackup : state.map;
}

export function getSortedCrystalsFromTile(mapObj, tx, ty) {
  if (!mapObj || !Array.isArray(mapObj.tiles)) return [];
  const crystals = [];
  for (let y = 0; y < mapObj.height; y++) {
    for (let x = 0; x < mapObj.width; x++) {
      const t = mapObj.tiles[y]?.[x];
      if (t && t.type === 'crystal' && t.element) {
        const dist = Math.abs(tx - x) + Math.abs(ty - y);
        crystals.push({ element: t.element, attuned: !!t.attuned, dist, x, y });
      }
    }
  }
  crystals.sort((a, b) => a.dist - b.dist);
  return crystals;
}

export function isWildApexMapState(mapObj) {
  const ow = mapObj || getActiveOverworldMap();
  const crystals = getSortedCrystalsFromTile(ow, 5, 4);
  return crystals.length > 0 && crystals.every(c => !c.attuned);
}

export function getTileLeylineStyle(mapObj, tile) {
  if (!tile || !tile.revealed || state.subMap?.active) return '';
  if (tile.type === 'wall') return '';
  const nearest = getSortedCrystalsFromTile(mapObj, tile.x, tile.y)[0];
  if (!nearest || nearest.dist > 3 || nearest.dist === 0) return '';
  const mut = CRYSTAL_MUTATIONS[nearest.element];
  if (!mut) return '';
  // Wild unattuned crystals radiate a stronger leyline glow; attuned crystals calm down!
  const glow = nearest.attuned ? 'inset 0 0 6px rgba(255,255,255,0.06)' : `inset 0 0 12px ${mut.auraRgba}`;
  return `box-shadow: ${glow};`;
}

export function getCrystalTooltipNote(mapObj, tile) {
  if (!tile || !tile.revealed) return '';
  const ow = state.subMap?.active ? state.overworldBackup : mapObj;
  const refX = state.subMap?.active ? (ow?.entranceCoord?.x ?? 5) : tile.x;
  const refY = state.subMap?.active ? (ow?.entranceCoord?.y ?? 4) : tile.y;
  const crystals = getSortedCrystalsFromTile(ow, refX, refY);
  const nearest = crystals[0];
  if (!nearest) return '';
  const mut = CRYSTAL_MUTATIONS[nearest.element];
  if (!mut) return '';

  if (tile.type === 'crystal') {
    const wildCount = crystals.filter(c => !c.attuned).length;
    const apexNote = wildCount === crystals.length && wildCount > 0 ? ` · 🔥 WILD APEX HUNT ready (${wildCount} wild)` : '';
    return ` | 💎 ${nearest.attuned ? 'Calmed' : 'Wild'} ${nearest.element} Leyline Crystal${apexNote}`;
  }
  if (tile.type === 'kaiju') {
    const wildCount = crystals.filter(c => !c.attuned).length;
    if (wildCount === crystals.length && wildCount > 0) {
      return ` | 🔥 WILD APEX HUNT (${wildCount} Unattuned Crystals): Mutates every 25% HP + 50% Part-Break! [+75% Loot, +1 Key Shard & 3x ✨Shiny Capture Odds!]`;
    }
    return ` | 💎 Leyline Link: ${mut.icon} ${mut.name} (${wildCount} Wild Crystal${wildCount === 1 ? '' : 's'} remaining — Attuning crystals calms extra phase splices!)`;
  }
  if (['elite', 'arena_boss', 'boss_spider', 'boss_foundry'].includes(tile.type)) {
    return nearest.attuned
      ? ` | ✨ Calmed Leyline (${nearest.element}): Dampened ${mut.name}`
      : ` | 🧬 Crystal Mutant (${mut.icon} ${nearest.element}): ${mut.name}!`;
  }
  if (tile.type === 'monster' || tile.type.startsWith('mob_')) {
    return !nearest.attuned && nearest.dist <= 4
      ? ` | 💎 Pack Alpha Mutated: ${mut.badge}`
      : '';
  }
  if (tile.type === 'ore' && nearest.dist <= 4) {
    return ` | 💎 ${mut.icon} ${nearest.element}-Infused Vein (Bonus Yield!)`;
  }
  if (['small_cellar', 'big_cellar', 'arena_cellar', 'spider_dungeon', 'foundry_dungeon'].includes(tile.type) && nearest.dist <= 4) {
    return ` | 💎 Seeping ${mut.icon} ${nearest.element} Leyline`;
  }
  return '';
}

export function applyCrystalVeinBonus(tile) {
  if (state.subMap?.active) return '';
  const nearest = getSortedCrystalsFromTile(state.map, tile.x, tile.y)[0];
  if (!nearest || nearest.dist > 4) return '';
  const el = nearest.element;
  if (el === 'Fire') { state.resources.batteries += 5; return ` + 🔥5⚡ Leyline Surge`; }
  if (el === 'Earth') { state.resources.ore += 5; return ` + 🪨5⛏ Tectonic Seam`; }
  if (el === 'Light') { state.fatigue = Math.max(0, state.fatigue - 6); return ` + ☀️-6🥾 Radiant Relief`; }
  if (el === 'Water') { state.resources.gold += 14; return ` + 💧14🪙 Pearl Silt`; }
  if (el === 'Air') {
    state.blessing = state.blessing || { id: 'swiftfoot', name: 'Leyline Breeze', icon: '🌪️', desc: '0-Fatigue steps', freeSteps: 4 };
    if (state.blessing.id === 'swiftfoot') state.blessing.freeSteps += 3;
    return ` + 🌪️Swift Gust`;
  }
  if (el === 'Dark' && Math.random() < 0.35) {
    state.resources.tokens += 1;
    return ` + 🌑1🎰 Umbral Chip`;
  }
  return '';
}

/* ============================================================================
   COMBAT MUTATION APPLICATION & MONSTER HUNTER KAIJU PHASES (100/75/50/25%)
   ============================================================================ */
export function applyMutationTemplateToFoe(foe, element, calmed = false) {
  const mut = CRYSTAL_MUTATIONS[element];
  if (!mut || !foe) return;
  if (!Array.isArray(foe.mutations)) foe.mutations = [];
  if (foe.mutations.includes(element)) return;

  foe.mutations.push(element);
  const mult = calmed ? 0.5 : 1.0;

  if (element === 'Fire') {
    foe.atk = Math.round(foe.atk * (1 + 0.20 * mult));
  } else if (element === 'Air') {
    foe.spd = Math.round(foe.spd * (1 + 0.30 * mult));
    foe.ranged = true;
    foe.pullImmune = true;
    foe.webImmune = true;
  } else if (element === 'Earth') {
    foe.plateStacks = (foe.plateStacks || 0) + (calmed ? 2 : 3);
    foe.shield = (foe.shield || 0) + (calmed ? 12 : 20);
  } else if (element === 'Water') {
    foe.shield = (foe.shield || 0) + (calmed ? 10 : 18);
  }
}

export function infuseEncounterWithCrystalMutations(kind, foes, sourceTile) {
  registerCrystalMutations();
  if (!Array.isArray(foes) || foes.length === 0) return { apexLootMult: 1, apexHunt: false };

  const ow = getActiveOverworldMap();
  const refX = state.subMap?.active
    ? (ow?.entranceCoord?.x ?? ow?.px ?? 5)
    : (sourceTile ? sourceTile.x : (ow?.px ?? state.map.px ?? 5));
  const refY = state.subMap?.active
    ? (ow?.entranceCoord?.y ?? ow?.py ?? 4)
    : (sourceTile ? sourceTile.y : (ow?.py ?? state.map.py ?? 4));
  const crystals = getSortedCrystalsFromTile(ow, refX, refY);
  if (crystals.length === 0) return { apexLootMult: 1, apexHunt: false };

  const nearest = crystals[0];
  const wildCrystals = crystals.filter(c => !c.attuned);
  const allWild = wildCrystals.length === crystals.length && crystals.length > 0;

  if (kind === 'kaiju') {
    const kaiju = foes[0];
    kaiju.isKaijuBoss = true;
    kaiju.kaijuPhase = 0; // 0=100%, 1=75%, 2=50%, 3=25%
    kaiju.crystalOrder = crystals;
    kaiju.isApexHunt = allWild;
    applyMutationTemplateToFoe(kaiju, nearest.element, nearest.attuned);

    // Escort minions also pick up minor aura if wild
    if (!nearest.attuned && foes[1]) {
      applyMutationTemplateToFoe(foes[1], nearest.element, true);
    }

    if (allWild) {
      window.addLog(`<span style="color:#ef4444; font-weight:bold;">🔥 WILD APEX KAIJU HUNT! All ${crystals.length} Shard Crystals are unattuned — <b>${kaiju.name}</b> radiates full Leyline fury (+75% Loot, +1 Key Shard &amp; 3x ✨Shiny Badge Odds)!</span>`);
      return { apexLootMult: 1.75, apexHunt: true };
    } else {
      window.addLog(`<span style="color:#67e8f9;">💎 Leyline Awakening: <b>${kaiju.name}</b> channels ${EL_ICONS[nearest.element]} <b>${CRYSTAL_MUTATIONS[nearest.element].name}</b>!</span>`);
    }
    return { apexLootMult: 1.0, apexHunt: false };
  }

  if (kind === 'elite' || kind === 'arena_boss' || kind === 'boss_spider' || kind === 'boss_foundry') {
    const leader = foes[0];
    applyMutationTemplateToFoe(leader, nearest.element, nearest.attuned);
    if ((ow?.divePrestige || 0) >= 2 && crystals[1]) {
      applyMutationTemplateToFoe(leader, crystals[1].element, crystals[1].attuned);
    }
    window.addLog(`<span style="color:#f472b6;">🧬 Crystal Mutation: <b>${leader.name}</b> manifests <b>[${CRYSTAL_MUTATIONS[nearest.element].name}]</b>!</span>`);
    return { apexLootMult: nearest.attuned ? 1.0 : 1.2, apexHunt: false };
  }

  // Normal packs: Pack Leader mutates if within 4 tiles of an unattuned crystal!
  if (!nearest.attuned && nearest.dist <= 4 && foes[0]) {
    applyMutationTemplateToFoe(foes[0], nearest.element, true);
  }
  return { apexLootMult: 1.0, apexHunt: false };
}

/* Intercept & Modify Damage Against Mutated Foes + Kaiju Part-Break Tracking! */
export function modifyIncomingDamageOnMutant(foe, attackerAlly, incomingDmg, isAoE = false, skillObj = null) {
  if (!foe || !Array.isArray(foe.mutations) || foe.mutations.length === 0) return incomingDmg;
  let dmg = incomingDmg;

  // 🪨 Earth: Tectonic Salt-Plating (-40% dmg while plates hold; shatters 1 stack per hit!)
  if (foe.plateStacks && foe.plateStacks > 0) {
    dmg = Math.max(4, Math.round(dmg * 0.60));
    foe.plateStacks -= 1;
    if (foe.plateStacks === 0) {
      foe.armorBreak = true;
      window.addLog(`<span style="color:#fcd34d; font-weight:bold;">💥 TECTONIC PLATING SHATTERED on ${foe.name} — [BRK] Armor Break applied!</span>`);
    }
  }

  // ☀️ Light: Astral Mirror-Halo (Reflects 30% AoE dmg & blinds -1 AP on first hit per round!)
  if (foe.mutations.includes('Light') && attackerAlly) {
    if (isAoE && dmg > 0) {
      const refl = Math.max(4, Math.round(dmg * 0.30));
      attackerAlly.hp = Math.max(1, attackerAlly.hp - refl);
      if (window.spawnFloatingText) window.spawnFloatingText(attackerAlly.key, `-${refl}☀️`, '#fde047');
      window.addLog(`<span style="color:#fde047;">☀️ <b>Astral Mirror-Halo</b> reflects ${refl} Light dmg back onto ${attackerAlly.name}!</span>`);
    }
    if (!foe._haloBlindedRound) {
      foe._haloBlindedRound = true;
      attackerAlly.ap = Math.max(0, attackerAlly.ap - 1);
    }
  }

  // 🔥 Fire: Magma-Slag Carapace (Melee hits scorch attacker for 12 Fire + +1 Overheat!)
  if (foe.mutations.includes('Fire') && attackerAlly && skillObj?.tags?.includes('Melee')) {
    attackerAlly.hp = Math.max(1, attackerAlly.hp - 12);
    if (attackerAlly.umbrella === 'Artifice') {
      attackerAlly.overheat = Math.min(3, (attackerAlly.overheat || 0) + 1);
    }
    if (window.spawnFloatingText) window.spawnFloatingText(attackerAlly.key, `-12🔥`, '#ef4444');
  }

  // 💎 Track 50% HP Kaiju Crystallized Horn Part-Break Window!
  if (foe.partBreakActive && foe.partBreakHp > 0) {
    foe.partBreakHp = Math.max(0, foe.partBreakHp - dmg);
    if (foe.partBreakHp === 0) {
      foe.partBreakActive = false;
      foe.shield = 0;
      foe.armorBreak = true;
      foe.stunnedTurns = (foe.stunnedTurns || 0) + 1;

      // Instant Monster Hunter Part-Break Reward Drop!
      state.keyShards = (state.keyShards || 0) + 1;
      let rewardMsg = `🗝️ +1 Key Shard (${state.keyShards}/3)`;
      if (state.keyShards >= 3 && window.createRandomKey) {
        state.keyShards -= 3;
        const forged = window.createRandomKey(2, foe.element);
        state.keys.push(forged);
        rewardMsg = `🗝️ Forged <b>${forged.name}</b>!`;
      }
      const allPkgs = Object.keys(SKILLS).filter(id => id.startsWith('pkg_') || id.startsWith('mon_'));
      const bonusPkg = allPkgs[Math.floor(Math.random() * allPkgs.length)];
      state.armory.push(bonusPkg);

      if (window.spawnFloatingText) window.spawnFloatingText(foe.key, `💥PART BREAK!`, '#fde047');
      window.addLog(`<span style="color:#fde047; font-weight:bold;">💥 KAIJU HORN SHATTERED (PART BREAK)! ${foe.name} is STUNNED &amp; [BRK] — severed ${rewardMsg} + 📦 <b>[${SKILLS[bonusPkg].name}]</b>!</span>`);
      if (window.updateHeaderUI) window.updateHeaderUI();
    }
  }

  return dmg;
}

/* Check 75% / 50% / 25% HP Monster Hunter Kaiju Phase Shifts after Damage! */
export function checkKaijuPhaseTransitions(foe) {
  if (!foe || !foe.isKaijuBoss || foe.hp <= 0 || foe.captured) return;
  const pct = foe.hp / foe.maxHp;

  // PHASE 1: <= 75% HP — Secondary Leyline Roar & Stage Rule Shift!
  if (pct <= 0.75 && (foe.kaijuPhase || 0) < 1) {
    foe.kaijuPhase = 1;
    const secondCrystal = foe.crystalOrder?.[1] || foe.crystalOrder?.[0];
    if (secondCrystal && !secondCrystal.attuned) {
      applyMutationTemplateToFoe(foe, secondCrystal.element, false);
      const mut = CRYSTAL_MUTATIONS[secondCrystal.element];
      if (mut?.stageRule) state.battle.stageRule = mut.stageRule;
      window.addLog(`<span style="color:#fb923c; font-weight:bold;">🦖 KAIJU ROAR [75% HP]! ${foe.name} splices wild ${mut.icon} <b>${mut.name}</b> &amp; warps the Stage Floor!</span>`);
    } else {
      foe.shield += 22;
      window.addLog(`<span style="color:#67e8f9; font-weight:bold;">🦖 KAIJU ROAR [75% HP]! Secondary Crystal was Attuned — chaotic mutation suppressed (+22🛡 only)!</span>`);
    }
    if (window.spawnFloatingText) window.spawnFloatingText(foe.key, `🦖ROAR!`, '#fb923c');
  }

  // PHASE 2: <= 50% HP — Crystallized Horn & Part-Break Window!
  if (pct <= 0.50 && (foe.kaijuPhase || 0) < 2) {
    foe.kaijuPhase = 2;
    foe.partBreakActive = true;
    foe.partBreakHp = 55;
    foe.partBreakTurnsLeft = 2;
    foe.shield += 55;
    if (window.spawnFloatingText) window.spawnFloatingText(foe.key, `💎HORN +55🛡`, '#38bdf8');
    window.addLog(`<span style="color:#38bdf8; font-weight:bold;">💎 CRYSTALLIZED CORE [50% HP]! Break ${foe.name}'s <b>55 HP Crystal Horn</b> within 2 turns for a Stun + Severed Relic Drop!</span>`);
  }

  // PHASE 3: <= 25% HP — Cataclysmic Overload (Slay vs. Role-Badge Dilemma!)
  if (pct <= 0.25 && (foe.kaijuPhase || 0) < 3) {
    foe.kaijuPhase = 3;
    foe.atk = Math.round(foe.atk * 1.25);
    foe.spd = Math.round(foe.spd * 1.20);
    (foe.crystalOrder || []).filter(c => !c.attuned).forEach(c => {
      applyMutationTemplateToFoe(foe, c.element, true);
    });
    if (window.spawnFloatingText) window.spawnFloatingText(foe.key, `🔥APEX RAGE!`, '#f43f5e');
    window.addLog(`<span style="color:#f43f5e; font-weight:bold;">⚡ CATACLYSMIC OVERLOAD [25% HP — UNMOORED]! ${foe.name} enters Apex Desperation (+25% ATK/SPD) — Finish it or throw a 🏷️ Role Badge!</span>`);
  }
}

/* Process Mutant Foe Turn Start (Stun check + Part-Break countdown) & Leech Attack */
export function checkMutantFoeTurnStart(foe) {
  if (!foe) return true;
  if (foe.stunnedTurns && foe.stunnedTurns > 0) {
    foe.stunnedTurns -= 1;
    if (window.spawnFloatingText) window.spawnFloatingText(foe.key, `💫STUNNED`, '#fde047');
    window.addLog(`<span style="color:#fde047;">💫 <b>${foe.name}</b> reels from the shattered Crystal Horn and loses its turn!</span>`);
    return false; // Skip enemy turn!
  }
  if (foe.partBreakActive) {
    foe.partBreakTurnsLeft = (foe.partBreakTurnsLeft || 2) - 1;
    if (foe.partBreakTurnsLeft <= 0) {
      foe.partBreakActive = false;
      foe.partBreakHp = 0;
      window.addLog(`<span style="color:#fda4af;">💎 ${foe.name}'s Crystallized Horn hardens permanently!</span>`);
    }
  }
  return true;
}

export function applyMutantFoeOnHitEffects(foe, targetAlly, dmgDealt) {
  if (!foe || !Array.isArray(foe.mutations)) return;
  // 🌑 Dark: Umbral Leech-Tether siphons 1 AP & heals 35% of dmg dealt!
  if (foe.mutations.includes('Dark') && targetAlly && dmgDealt > 0) {
    targetAlly.ap = Math.max(0, targetAlly.ap - 1);
    const heal = Math.max(5, Math.round(dmgDealt * 0.35));
    foe.hp = Math.min(foe.maxHp, foe.hp + heal);
    if (window.spawnFloatingText) window.spawnFloatingText(foe.key, `+${heal}🌑`, '#c084fc');
    window.addLog(`<span style="color:#c084fc;">🌑 <b>Umbral Leech-Tether</b> siphons 1 AP from ${targetAlly.name} &amp; heals ${foe.name} for +${heal} HP!</span>`);
  }
}

export function runMutantEndOfRoundEffects() {
  // Enemy mutations end-of-round
  state.battle.foes.filter(f => f.hp > 0 && !f.captured).forEach(foe => {
    foe._haloBlindedRound = false;
    if (foe.mutations?.includes('Water')) {
      const regen = Math.max(8, Math.round(foe.maxHp * 0.08));
      foe.hp = Math.min(foe.maxHp, foe.hp + regen);
      foe.shield += 14;
      foe.armorBreak = false;
      if (window.spawnFloatingText) window.spawnFloatingText(foe.key, `+${regen}💧`, '#60a5fa');
    }
  });

  // Player Allies with bred Crystal Mutant Genes (mut_water)!
  state.battle.allies.filter(a => a.hp > 0 && a.traits?.includes('mut_water')).forEach(ally => {
    const regen = Math.max(8, Math.round(ally.maxHp * 0.08));
    ally.hp = Math.min(ally.maxHp, ally.hp + regen);
    ally.shield += 12;
    if (window.spawnFloatingText) window.spawnFloatingText(ally.key, `+${regen}💧`, '#60a5fa');
  });
}

/* Render compact Mutation & Part-Break Badges on Enemy Unit Cards */
export function renderFoeMutationBadges(foe) {
  if (!foe) return '';
  const pills = [];
  if (Array.isArray(foe.mutations)) {
    foe.mutations.forEach(el => {
      const m = CRYSTAL_MUTATIONS[el];
      if (m) {
        const extra = (el === 'Earth' && foe.plateStacks > 0) ? `(${foe.plateStacks})` : '';
        pills.push(`<span class="el-tag el-${el}" title="${m.name}: ${m.desc}">${m.badge}${extra}</span>`);
      }
    });
  }
  if (foe.partBreakActive && foe.partBreakHp > 0) {
    pills.push(`<span class="unmoored-pill" style="background:#0284c7; border-color:#bae6fd;" title="Break ${foe.partBreakHp} HP within ${foe.partBreakTurnsLeft}t for Stun + Relic!">💎HORN:${foe.partBreakHp}HP</span>`);
  }
  if (foe.stunnedTurns > 0) {
    pills.push(`<span style="color:#fde047; font-weight:bold;">💫STUN</span>`);
  }
  return pills.length ? `<div style="display:flex; gap:3px; flex-wrap:wrap; margin-top:3px;">${pills.join('')}</div>` : '';
}

/* Pass Crystal Mutation Genes & 3x Apex Shiny Odds onto Role-Badged Rivals! */
export function imbueRivalWithCrystalGenes(foe, rivalSheet) {
  registerCrystalMutations();
  if (!foe || !rivalSheet) return rivalSheet;
  if (foe.isApexHunt && !rivalSheet.isShiny && Math.random() < 0.20) {
    rivalSheet.isShiny = true;
  }
  if (Array.isArray(foe.mutations) && foe.mutations.length > 0) {
    const mutEl = foe.mutations[0];
    const geneId = CRYSTAL_MUTATIONS[mutEl]?.traitId;
    if (geneId) {
      if (!Array.isArray(rivalSheet.traits)) rivalSheet.traits = [];
      if (!rivalSheet.traits.includes(geneId)) {
        rivalSheet.traits.unshift(geneId);
      }
    }
  }
  if (rivalSheet.isShiny && !rivalSheet._shinyBoostApplied && window.stampGeneticsOnHero) {
    window.stampGeneticsOnHero(rivalSheet, { forceShiny:true });
  }
  return rivalSheet;
}
