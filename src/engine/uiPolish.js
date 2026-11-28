import { state } from '../state.js';
import { ELEMENTS, EL_ICONS, CHAKRA_LIST, CHAOS_KNOTS, SKILLS, ANCHOR_RELICS, SHINTO_SEALS, STAGE_RULES, JUDGE_LAWS } from '../data/constants.js';

/* ============================================================================
   1. INSTANT FLOATING GBA TOOLTIP ENGINE + AUTO-ENRICHMENT DICTIONARY
   ============================================================================ */
export const UMBRELLA_TOOLTIPS = {
  Ki: '🥋 <b>KI UMBRELLA (Martial Sect)</b><br>Builds <b>Momentum (+15% dmg/stack)</b> via swift 1-pip strikes & guards, then unleashes massive burst finishers.',
  Artifice: '🤖 <b>ARTIFICE UMBRELLA (Mecha & Gadgets)</b><br>Starts at <b>6 Spirit AP</b>!Powerful blasts build <b>Overheat (max 3)</b>—vent heat via Folder 3 Reactors for shields & AP.',
  Patterns: '⚗️ <b>PATTERNS UMBRELLA (Alchemy & Geometry)</b><br>Etches <b>Elemental Residue</b> on targets, then consumes Residue for <b>2x Damage, Heals, or Armor Break [BRK]</b>!',
  Mantles: '🛡️ <b>MANTLES UMBRELLA (Henshin & Referee Vows)</b><br>Honors <b>Combat Vows</b> (striking highest-HP foes or intercepting hurt allies) to stack <b>Conviction (+12% dmg)</b> & team barriers.',
  Tethers: '👻 <b>TETHERS UMBRELLA (Summons & Oversoul)</b><br>Reserves Max AP upkeep to summon <b>Front-Row Paper Legions</b> (blocks melee!) & <b>Overhead Canopy Kaiju</b> AoE!',
  Clan: '🏷️ <b>CLAN BASICS</b><br>Universal 0-AP spirit builders and Covenant Role-Badging actions.'
};

export const ELEMENT_TOOLTIPS = {
  Fire: '🔥 <b>FIRE</b> — High burst & burn synergy. Boosted +25% on Superheated Grates; Leyline mutates Magma-Slag Carapace.',
  Water: '💧 <b>WATER</b> — Fluid sustain & cryo-shatter. Boosted +20% in Damp Mist; Leyline mutates Abyssal Tide-Hide.',
  Air: '🌪️ <b>AIR</b> — High speed & Back-Row reach. Immune to Sticky Webs slow; Leyline mutates Slipstream Gale-Wings.',
  Earth: '🪨 <b>EARTH</b> — Heavy armor-cracking & barriers. Leyline mutates 3-stack Tectonic Salt-Plating.',
  Light: '☀️ <b>LIGHT</b> — Radiant shields, vows & AoE waves. Leyline mutates Astral Mirror-Halo.',
  Dark: '🌑 <b>DARK</b> — Summons, snares & spirit leech. Boosted +20% in Damp Mist; Leyline mutates Umbral Leech-Tether.'
};

let tooltipEl = null;

export function initRichTooltips() {
  if (tooltipEl) return;
  tooltipEl = document.createElement('div');
  tooltipEl.id = 'jigsaw-rich-tooltip';
  tooltipEl.style.cssText = `
    position: fixed; z-index: 9999; pointer-events: none; display: none;
    max-width: 320px; padding: 7px 10px; border-radius: 5px;
    background: rgba(10, 14, 28, 0.97); color: #eef2ff;
    border: 2px solid #fde047; box-shadow: 0 6px 18px rgba(0,0,0,0.85);
    font-family: "Courier New", Consolas, monospace; font-size: 11.5px; line-height: 1.4;
  `;
  document.body.appendChild(tooltipEl);

  document.addEventListener('mouseover', (e) => {
    const target = findTooltipTarget(e.target);
    if (!target) {
      tooltipEl.style.display = 'none';
      return;
    }
    const html = extractTooltipHtml(target);
    if (!html) {
      tooltipEl.style.display = 'none';
      return;
    }
    tooltipEl.innerHTML = html;
    tooltipEl.style.display = 'block';
    positionTooltip(e.clientX, e.clientY);
  });

  document.addEventListener('mousemove', (e) => {
    if (tooltipEl && tooltipEl.style.display === 'block') {
      positionTooltip(e.clientX, e.clientY);
    }
  });

  document.addEventListener('mouseout', (e) => {
    if (!e.relatedTarget && tooltipEl) tooltipEl.style.display = 'none';
  });

  document.addEventListener('mousedown', () => {
    if (tooltipEl) tooltipEl.style.display = 'none';
  });
}

function findTooltipTarget(node) {
  let cur = node;
  while (cur && cur !== document.body) {
    if (cur.dataset?.tip || cur.getAttribute?.('title')) return cur;
    if (cur.classList?.contains('u-tag') || cur.classList?.contains('el-tag')) return cur;
    cur = cur.parentElement;
  }
  return null;
}

function extractTooltipHtml(el) {
  // Convert native browser title -> instant data-tip so native slow tooltip never double-pops!
  if (el.getAttribute('title')) {
    const raw = el.getAttribute('title');
    if (raw.trim()) {
      el.dataset.tip = raw.replace(/\n/g, '<br>').replace(/\s*\|\s*/g, '<br><span style="color:#a5f3fc;">•</span> ');
    }
    el.removeAttribute('title');
  }
  if (el.dataset.tip) return el.dataset.tip;

  // Auto-enrich Umbrella & Element badges anywhere in the UI!
  if (el.classList.contains('u-tag')) {
    for (const k of Object.keys(UMBRELLA_TOOLTIPS)) {
      if (el.classList.contains('u-' + k)) return UMBRELLA_TOOLTIPS[k];
    }
  }
  if (el.classList.contains('el-tag')) {
    for (const k of Object.keys(ELEMENT_TOOLTIPS)) {
      if (el.classList.contains('el-' + k)) return ELEMENT_TOOLTIPS[k];
    }
  }
  return '';
}

function positionTooltip(cx, cy) {
  if (!tooltipEl) return;
  const pad = 14;
  const rect = tooltipEl.getBoundingClientRect();
  let left = cx + pad;
  let top = cy + pad;
  if (left + rect.width > window.innerWidth - 10) left = Math.max(8, cx - rect.width - pad);
  if (top + rect.height > window.innerHeight - 10) top = Math.max(8, cy - rect.height - pad);
  tooltipEl.style.left = left + 'px';
  tooltipEl.style.top = top + 'px';
}

/* ============================================================================
   2. NESTED "NEW SKY-SHARD & SHINTO SEALS" LAUNCH MODAL (TAB 1 DECLUTTER)
   ============================================================================ */
export function openNewShardModal() {
  const activeCount = state.selectedSeals.length;
  const sealCards = SHINTO_SEALS.map(s => {
    const count = state.sealCounts[s.id] || 0;
    const isSel = state.selectedSeals.includes(s.id);
    return `
      <div class="seal-card ${isSel ? 'selected' : ''}"
           data-tip="<b>${s.icon} ${s.name}</b><br>${s.desc}<br><span style='color:#fde047;'>Owned: x${count}</span> (Consumed only when launching a new Sky-Shard)"
           onclick="toggleShintoSealInModal('${s.id}')">
        <div>
          <div style="font-weight:bold; font-size:11.5px;">${s.icon} ${s.name} <span style="color:#fde047;">(x${count})</span></div>
          <div style="font-size:10.5px; color:var(--text-muted);">${s.desc}</div>
        </div>
        <span style="font-size:11px; font-weight:bold; color:${isSel ? '#fde047' : '#64748b'};">${isSel ? '✓ ARMED' : 'OFF'}</span>
      </div>`;
  }).join('');

  window.openModal(`
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
      <span style="font-size:15px; font-weight:900; color:#fde047;">✨ CHART NEW SKY-SHARD EXPEDITION</span>
      <span class="el-tag" style="border-color:#fde047; color:#fde047;">⛩️ Seals Armed: ${activeCount}/3</span>
    </div>
    <div style="font-size:11.5px; color:var(--text-muted); margin-bottom:8px;">
      Attach up to <b>3 Paper Shinto Seals</b> below to customize your next procedural Sky-Shard (or leave all OFF for a standard 0-cost expedition):
    </div>
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px; margin-bottom:12px;">
      ${sealCards}
    </div>
    <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
      <button onclick="state.selectedSeals=[]; openNewShardModal();" style="font-size:11px;">Clear All Seals</button>
      <div style="display:flex; gap:8px;">
        <button onclick="closeModal()">Cancel</button>
        <button class="btn-gold" style="padding:7px 14px;" onclick="confirmLaunchNewSkyShard()">🚀 GENERATE SKY-SHARD</button>
      </div>
    </div>
  `);
}

export function toggleShintoSealInModal(sealId) {
  window.toggleShintoSeal(sealId);
  openNewShardModal();
}

export function confirmLaunchNewSkyShard() {
  window.closeModal();
  window.generateNewSkyShard();
}

/* ============================================================================
   3. TAB 3 LAB FILTERS, STACKED ARMORY & NESTED MOVE CATEGORIES
   ============================================================================ */
export function ensureLabFilterState() {
  if (!state.labFilters) {
    state.labFilters = {
      equippableOnly: true,
      umbrella: 'ALL',
      element: 'ALL'
    };
  }
  return state.labFilters;
}

export function setLabFilter(key, val) {
  const f = ensureLabFilterState();
  if (key === 'equippableOnly') f.equippableOnly = !f.equippableOnly;
  else f[key] = val;
  window.renderLab();
}

export function categorizeSkill(sk) {
  if (!sk) return 'other';
  if (sk.type === 'passive') return 'passive';
  if (sk.tags?.includes('Heal') || sk.tags?.includes('Shield')) return 'support';
  if (sk.tags?.includes('Summon') || sk.id.includes('grapple') || sk.id.includes('snare')) return 'control';
  return 'offense';
}

export function canHeroEquipSkillNow(hero, sk) {
  if (!hero || !sk) return false;
  if (sk.umbrella === hero.umbrella) return true;
  return !!hero.ascended;
}

export function buildRichSkillTooltip(sk) {
  if (!sk) return '';
  const targetLabels = {
    front_foe: 'Front-Row Enemy (Blocked from Back Row unless Ranged/Rubber)',
    back_foe: 'Snipes Enemy Back Row Directly',
    any_foe: 'Any Enemy (Front or Back Row)',
    highest_foe: 'Highest-HP Valid Enemy',
    all_foes: 'All Enemies (AoE)',
    foe_front_row: 'All Front-Row Enemies (Sweep)',
    self: 'Self Cast',
    lowest_ally: 'Lowest-HP Ally',
    ally_front_row: 'All Front-Row Allies',
    all_allies: 'Entire 5-Hero Squad',
    unmoored_foe: 'Any [UNMOORED] Enemy (<=35% HP)'
  };
  return `
    <div style="font-weight:bold; color:#fde047; margin-bottom:2px;">${sk.name} [${sk.pips}■ Pips · ${sk.type === 'passive' ? 'PASSIVE' : sk.ap + ' Spirit AP'}]</div>
    <div style="font-size:10.5px; color:#a5f3fc; margin-bottom:4px;">Umbrella: <b>${sk.umbrella}</b> · Element: <b>${EL_ICONS[sk.element] || ''}${sk.element}</b></div>
    <div>${sk.desc}</div>
    ${sk.power ? `<div style="margin-top:3px; color:#fca5a5;">⚔️ Power Scaling: <b>${Math.round(sk.power * 100)}% ATK</b></div>` : ''}
    ${sk.heal ? `<div style="color:#6ee7b7;">💚 Base Heal: <b>${sk.heal} HP</b> (scales w/ Heart Chakra)</div>` : ''}
    ${sk.shield ? `<div style="color:#67e8f9;">🛡️ Base Barrier: <b>+${sk.shield} Shield</b></div>` : ''}
    ${sk.target ? `<div style="margin-top:3px; font-size:10.5px; color:#cbd5e1;">🎯 Target: ${targetLabels[sk.target] || sk.target}</div>` : ''}
  `.replace(/"/g, '&quot;');
}

export function renderOrganizedArmoryHtml(hero) {
  const f = ensureLabFilterState();

  // Deduplicate Armory into clean stacks while remembering first index for equipping!
  const stackMap = new Map();
  state.armory.forEach((sid, idx) => {
    if (!SKILLS[sid]) return;
    if (!stackMap.has(sid)) stackMap.set(sid, { sid, firstIdx: idx, count: 1 });
    else stackMap.get(sid).count += 1;
  });

  const filteredStacks = [...stackMap.values()].filter(({ sid }) => {
    const sk = SKILLS[sid];
    if (f.equippableOnly && !canHeroEquipSkillNow(hero, sk)) return false;
    if (f.umbrella !== 'ALL' && sk.umbrella !== f.umbrella) return false;
    if (f.element !== 'ALL' && sk.element !== f.element) return false;
    return true;
  });

  const groups = {
    offense: { title: '⚔️ Offensive Strikes, Snipes & AoE Blasts', items: [] },
    support: { title: '🛡️ Shields, Heals & AP Support', items: [] },
    control: { title: '🔮 Summons, Grapples & Snares', items: [] },
    passive: { title: '🧘 Passives, Counters & Start-of-Fight Wards', items: [] }
  };

  filteredStacks.forEach(entry => {
    const cat = categorizeSkill(SKILLS[entry.sid]);
    (groups[cat] || groups.offense).items.push(entry);
  });

  const umbPills = ['ALL', 'Ki', 'Artifice', 'Patterns', 'Mantles', 'Tethers'].map(u => `
    <button class="${f.umbrella === u ? 'btn-gold' : ''}" style="padding:2px 6px; font-size:10px;" onclick="setLabFilter('umbrella','${u}')">${u}</button>
  `).join('');

  const elPills = ['ALL', ...ELEMENTS].map(el => `
    <button class="${f.element === el ? 'btn-cyan' : ''}" style="padding:2px 6px; font-size:10px;" onclick="setLabFilter('element','${el}')">${el === 'ALL' ? 'All Els' : EL_ICONS[el]}</button>
  `).join('');

  const groupBlocks = Object.entries(groups).map(([key, grp]) => {
    if (grp.items.length === 0) return '';
    const rows = grp.items.map(({ sid, firstIdx, count }) => {
      const sk = SKILLS[sid];
      const tip = buildRichSkillTooltip(sk);
      const canF1 = sk.umbrella === hero.umbrella;
      const canF2 = sk.umbrella === hero.umbrella || hero.ascended;

      return `
        <div class="bevel-inset" style="padding:5px 7px; display:flex; justify-content:space-between; align-items:center; gap:8px;" data-tip="${tip}">
          <div>
            <div style="display:flex; align-items:center; gap:5px; flex-wrap:wrap;">
              <b>${sk.name}</b>
              ${count > 1 ? `<span class="el-tag" style="border-color:#fde047; color:#fde047;">×${count}</span>` : ''}
              <span class="u-tag u-${sk.umbrella}">${sk.umbrella}</span>
              <span class="el-tag el-${sk.element}">${EL_ICONS[sk.element] || ''} ${sk.element}</span>
              <span style="font-size:10.5px; color:#93c5fd;">${sk.pips}■ · ${sk.type === 'passive' ? 'PASSIVE' : sk.ap + 'AP'}</span>
            </div>
            <div style="font-size:10px; color:var(--text-muted); margin-top:1px;">${sk.desc}</div>
          </div>
          <div style="display:flex; gap:4px; white-space:nowrap;">
            <button class="btn-cyan" style="padding:3px 7px; font-size:10px;" ${!canF1 ? 'disabled' : ''} data-tip="Slot into Folder 1 (${hero.umbrella} Primary)" onclick="equipArmorySkill('${hero.id}',${firstIdx},0)">+F1</button>
            <button class="btn-emerald" style="padding:3px 7px; font-size:10px;" ${!canF2 ? 'disabled' : ''} data-tip="${canF2 ? 'Slot into Folder 2 (Secondary)' : 'Requires Ascension 1 for cross-Umbrella!'}" onclick="equipArmorySkill('${hero.id}',${firstIdx},1)">+F2</button>
          </div>
        </div>`;
    }).join('');

    return `
      <details open class="bevel" style="padding:6px 8px; margin-bottom:6px; background:#12182e;">
        <summary style="cursor:pointer; font-weight:bold; color:#fde68a; font-size:11.5px; user-select:none;">
          ${grp.title} <span style="color:#94a3c8; font-weight:normal;">(${grp.items.length})</span>
        </summary>
        <div style="display:flex; flex-direction:column; gap:4px; margin-top:6px;">${rows}</div>
      </details>`;
  }).join('');

  return `
    <div class="bevel-inset" style="padding:6px 8px; margin:8px 0 6px; display:flex; flex-direction:column; gap:5px;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
        <span style="font-weight:bold; color:#fde047; font-size:11.5px;">📦 CLAN ARMORY (${state.armory.length} Total · Hover any skill for stats!)</span>
        <button class="${f.equippableOnly ? 'btn-emerald' : ''}" style="padding:2px 8px; font-size:10px;"
                data-tip="Toggle hiding cross-Umbrella packages that ${hero.name} cannot equip yet"
                onclick="setLabFilter('equippableOnly')">
          ${f.equippableOnly ? `✓ Showing ${hero.name}-Compatible` : 'Showing All Umbrellas'}
        </button>
      </div>
      <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:4px;">
        <div style="display:flex; gap:3px; flex-wrap:wrap;">${umbPills}</div>
        <div style="display:flex; gap:3px; flex-wrap:wrap;">${elPills}</div>
      </div>
    </div>
    ${groupBlocks || `<div class="bevel-inset" style="padding:10px; text-align:center; color:var(--text-muted); font-size:11px;">No Armory packages match current filters! Try toggling filters above or visiting a Town Dojo / Slot Machine.</div>`}
  `;
}

/* ============================================================================
   4. 🧙 AUTO-BUILD WIZARD (SINGLE HERO ARCHETYPES + FULL 5v5 SQUAD PRESETS)
   ============================================================================ */
export const HERO_BUILD_ARCHETYPES = {
  striker: {
    id: 'striker', icon: '⚔️', name: 'Apex Burst Striker',
    desc: 'Maximizes high-power attacks, Back-Row snipes & offensive passives; prioritizes burst moves at 1A.'
  },
  vanguard: {
    id: 'vanguard', icon: '🛡️', name: 'Bulwark Frontliner',
    desc: 'Sets hero to Front Row; prioritizes Shields, Iron Counters, Vow Intercepts & durable sustain.'
  },
  support: {
    id: 'support', icon: '⚗️', name: 'Mystic Healer & Battery',
    desc: 'Sets hero to Back Row; prioritizes Ally Heals, Squad Shields, Residue setup & AP generation.'
  },
  specialist: {
    id: 'specialist', icon: '🔥', name: 'Umbrella Engine Master',
    desc: 'Builds tightly around the hero’s native Umbrella mechanic (Momentum, Overheat, Residue, Vows, or Legions) + Element sync!'
  },
  hunter: {
    id: 'hunter', icon: '🏷️', name: 'Covenant Badge Hunter',
    desc: 'Slots controlled single-target chip, armor-cracking snares & shields so enemies hit <=35% [UNMOORED] without accidental AoE KOs!'
  }
};

function scoreSkillForArchetype(hero, sk, archetype, targetElement = null) {
  if (!sk) return -999;
  let score = sk.pips * 4;
  const isNative = sk.umbrella === hero.umbrella;
  if (isNative) score += 8;
  if ((targetElement || hero.element) === sk.element) score += 7;

  const isHealShield = sk.tags?.includes('Heal') || sk.tags?.includes('Shield');
  const isAoE = sk.target === 'all_foes' || sk.target === 'foe_front_row';

  if (archetype === 'striker') {
    if (sk.power) score += sk.power * 22;
    if (sk.target === 'back_foe' || sk.target === 'any_foe') score += 8;
    if (sk.id === 'kael_furnace') score += 18;
    if (isHealShield && !sk.power) score -= 10;
  } else if (archetype === 'vanguard') {
    if (sk.tags?.includes('Shield')) score += 26;
    if (sk.passiveKind === 'reaction' || sk.passiveKind === 'start') score += 28;
    if (sk.id === 'vane_henshin' || sk.id === 'pkg_citizen_aegis' || sk.id === 'mon_shell_fort') score += 30;
    if (sk.power) score += sk.power * 8;
  } else if (archetype === 'support') {
    if (sk.tags?.includes('Heal')) score += 36;
    if (sk.tags?.includes('Shield')) score += 22;
    if (sk.id === 'lyra_etch' || sk.id === 'zappa_oversoul' || sk.tags?.includes('Summon')) score += 24;
  } else if (archetype === 'hunter') {
    if (isAoE) score -= 25; // Avoid accidentally wiping Unmoored targets!
    if (!isAoE && sk.power && sk.power <= 1.45) score += 24;
    if (sk.id === 'pkg_silk_snare' || sk.id === 'pkg_grapple_wire' || sk.id === 'lyra_etch') score += 28;
    if (isHealShield) score += 16;
  } else {
    // 'specialist' — native Umbrella + Element synergy
    if (isNative) score += 22;
    if (sk.element === hero.element) score += 14;
    if (sk.power) score += sk.power * 14;
    if (isHealShield) score += 12;
  }
  return score;
}

export function autoBuildSingleHero(heroId, archetype = 'specialist', silent = false, forcedElement = null) {
  const h = state.heroes.find(x => x.id === heroId);
  if (!h) return;

  // 1. Return hero's Folder 1 & Folder 2 skills into Armory pool temporarily so nothing is ever lost!
  while (h.folders[0].length > 0) state.armory.push(h.folders[0].pop());
  while (h.folders[1].length > 0) state.armory.push(h.folders[1].pop());

  // 2. Set smart Front/Back Row for archetype
  if (archetype === 'vanguard') h.row = 'Front';
  else if (archetype === 'support') h.row = 'Back';
  else if (archetype === 'striker') h.row = (h.umbrella === 'Patterns' || h.umbrella === 'Tethers') ? 'Back' : 'Front';

  // 3. Pick best compatible Anchor Relic (Folder 3) from current + vault
  const curAnchor = h.folders[2]?.[0];
  const candidateAnchors = [curAnchor, ...state.anchorVault].filter(Boolean);
  let bestAnchor = curAnchor;
  let bestAnchorScore = -999;
  candidateAnchors.forEach(aid => {
    const ask = SKILLS[aid];
    if (!ask) return;
    if (ask.umbrella !== h.umbrella && !h.ascended) return;
    const sc = scoreSkillForArchetype(h, ask, archetype, forcedElement);
    if (sc > bestAnchorScore) { bestAnchorScore = sc; bestAnchor = aid; }
  });
  if (bestAnchor && bestAnchor !== curAnchor) {
    const vIdx = state.anchorVault.indexOf(bestAnchor);
    if (vIdx >= 0) {
      state.anchorVault.splice(vIdx, 1);
      if (curAnchor) state.anchorVault.push(curAnchor);
      h.folders[2] = [bestAnchor];
    }
  }

  // 4. Fill Folder 1 (Native Umbrella, 4 Pips) & Folder 2 (Native or Any if Ascended, 4 Pips)
  const fillFolder = (folderIdx) => {
    let pipsUsed = 0;
    while (pipsUsed < 4) {
      let bestArmoryIdx = -1;
      let bestScore = -999;

      for (let i = 0; i < state.armory.length; i++) {
        const sid = state.armory[i];
        const sk = SKILLS[sid];
        if (!sk) continue;
        if (pipsUsed + sk.pips > 4) continue;
        if (folderIdx === 0 && sk.umbrella !== h.umbrella) continue;
        if (folderIdx === 1 && sk.umbrella !== h.umbrella && !h.ascended) continue;
        // Avoid duplicate skill on the exact same hero for cleaner variety
        if (h.folders[0].includes(sid) || h.folders[1].includes(sid)) continue;
        // Respect 1-Reaction & 1-Start passive budgets
        if (sk.passiveKind === 'reaction' && h.folders.flat().some(id => SKILLS[id]?.passiveKind === 'reaction')) continue;
        if (sk.passiveKind === 'start' && h.folders.flat().some(id => SKILLS[id]?.passiveKind === 'start')) continue;

        const sc = scoreSkillForArchetype(h, sk, archetype, forcedElement);
        if (sc > bestScore) {
          bestScore = sc;
          bestArmoryIdx = i;
        }
      }

      if (bestArmoryIdx === -1) break;
      const chosenSid = state.armory.splice(bestArmoryIdx, 1)[0];
      h.folders[folderIdx].push(chosenSid);
      pipsUsed += SKILLS[chosenSid].pips;
    }
  };

  fillFolder(0);
  fillFolder(1);

  // 5. Smart Gambit Priority Sort inside Folder 1 & Folder 2!
  const gambitOrderWeight = (sid) => {
    const sk = SKILLS[sid];
    if (!sk) return 99;
    if (sk.type === 'passive') return 90; // Passives at bottom of folder so 1A/1B stay crisp
    if (sid === 'lyra_etch' || sid === 'zappa_legion') return 1; // Setup / Summons first!
    if (sk.tags?.includes('Heal')) return 2;
    if (archetype === 'vanguard' && sk.tags?.includes('Shield')) return 3;
    return 10 - (sk.power || 0) * 3; // Highest burst active first!
  };
  h.folders[0].sort((a, b) => gambitOrderWeight(a) - gambitOrderWeight(b));
  h.folders[1].sort((a, b) => gambitOrderWeight(a) - gambitOrderWeight(b));

  // Ensure Folder 4 puts Throw Role Badge first when running Hunter!
  if (archetype === 'hunter') {
    h.folders[3] = ['throw_badge', 'basic_strike', 'focus_spirit'];
    state.battle.autoBadge = true;
  }

  if (!silent) {
    const arch = HERO_BUILD_ARCHETYPES[archetype];
    window.addLog(`<span style="color:#fde047; font-weight:bold;">🧙 AUTO-BUILD: Configured <b>${h.sprite} ${h.name}</b> as <b>[${arch.icon} ${arch.name}]</b> (${h.row} Row)!</span>`);
    window.saveGameToStorage?.();
    window.closeModal();
    window.renderLab();
  }
}

export function applySquadPresetBuild(preset) {
  if (preset === 'balanced') {
    // Smart role assignment across all 5 squad slots!
    state.heroes.forEach((h, idx) => {
      let arch = 'specialist';
      if (h.umbrella === 'Mantles' || idx === 3) arch = 'vanguard';
      else if (h.umbrella === 'Patterns') arch = 'support';
      else if (h.umbrella === 'Ki' || h.umbrella === 'Artifice') arch = 'striker';
      autoBuildSingleHero(h.id, arch, true);
    });
    window.addLog(`<span style="color:#6ee7b7; font-weight:bold;">🧙 SQUAD WIZARD: Auto-built all 5 Heroes into a <b>Balanced Tactical Formation</b> (Vanguard + Strikers + Support + Specialist)!</span>`);
  } else if (preset === 'chain_blitz') {
    // Pick squad's most common element to maximize 3x Crystal Chain Bursts!
    const counts = {};
    state.heroes.forEach(h => { counts[h.element] = (counts[h.element] || 0) + 1; });
    const topEl = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Fire';
    state.heroes.forEach(h => {
      const arch = h.umbrella === 'Mantles' ? 'vanguard' : (h.umbrella === 'Patterns' ? 'support' : 'striker');
      autoBuildSingleHero(h.id, arch, true, topEl);
    });
    window.addLog(`<span style="color:#fde047; font-weight:bold;">🧙 SQUAD WIZARD: Tuned all 5 Heroes for <b>${EL_ICONS[topEl]} ${topEl} Crystal Chain Blitz</b>!</span>`);
  } else if (preset === 'capture_crew') {
    state.heroes.forEach(h => {
      const arch = h.umbrella === 'Mantles' ? 'vanguard' : 'hunter';
      autoBuildSingleHero(h.id, arch, true);
    });
    state.battle.autoBadge = true;
    window.addLog(`<span style="color:#f472b6; font-weight:bold;">🧙 SQUAD WIZARD: Configured <b>Covenant Capture Crew</b> (Low AoE, Snares &amp; Auto-Badge ON)!</span>`);
  }
  window.saveGameToStorage?.();
  window.closeModal();
  window.renderLab();
}

export function openAutoBuildWizardModal() {
  const h = state.heroes.find(x => x.id === state.selectedLabHeroId) || state.heroes[0];
  const heroCards = Object.values(HERO_BUILD_ARCHETYPES).map(arch => `
    <div class="bevel-inset" style="padding:7px 9px; display:flex; justify-content:space-between; align-items:center; gap:8px;">
      <div>
        <div style="font-weight:bold; color:#fde68a;">${arch.icon} ${arch.name}</div>
        <div style="font-size:10.5px; color:var(--text-muted);">${arch.desc}</div>
      </div>
      <button class="btn-gold" style="white-space:nowrap;" onclick="autoBuildSingleHero('${h.id}', '${arch.id}')">Build ${h.name}</button>
    </div>
  `).join('');

  window.openModal(`
    <div style="font-size:15px; font-weight:900; color:#fde047; margin-bottom:4px;">🧙 CLAN LOADOUT &amp; PARTY AUTO-BUILD WIZARD</div>
    <div style="font-size:11.5px; color:var(--text-muted); margin-bottom:8px;">
      Automatically slots your best Armory packages, Anchor Relics, Front/Back Row &amp; <b>1A → 4D Gambit order</b> (unequipped skills return safely to your Armory!):
    </div>

    <div class="bevel" style="padding:8px; margin-bottom:10px; background:#141d38; border-color:#38bdf8;">
      <div style="font-weight:bold; color:#67e8f9; font-size:12px; margin-bottom:6px;">⚡ 1-CLICK FULL 5-HERO SQUAD PRESETS</div>
      <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:6px;">
        <button class="btn-emerald" style="padding:7px 6px;" data-tip="Assigns Vanguard, Strikers, Healer &amp; Summoner roles across all 5 squad members!" onclick="applySquadPresetBuild('balanced')">⚖️ Balanced Squad</button>
        <button class="btn-gold" style="padding:7px 6px;" data-tip="Biases all 5 heroes toward shared Elemental skills to trigger non-stop 3x Crystal Chain Bursts!" onclick="applySquadPresetBuild('chain_blitz')">⛓️ Chain Blitz</button>
        <button class="btn-magenta" style="padding:7px 6px;" data-tip="Avoids accidental AoE KOs, equips snares/shields &amp; enables Auto-Badge for Role-Badging!" onclick="applySquadPresetBuild('capture_crew')">🏷️ Capture Crew</button>
      </div>
    </div>

    <div style="font-weight:bold; color:#fde047; font-size:12px; margin-bottom:5px;">🎯 CUSTOMIZE SELECTED HERO: ${h.sprite} ${h.name} (${h.umbrella} · ${h.element})</div>
    <div style="display:flex; flex-direction:column; gap:6px; margin-bottom:10px;">
      ${heroCards}
    </div>
    <div style="display:flex; justify-content:flex-end;"><button onclick="closeModal()">Close Wizard</button></div>
  `);
}
