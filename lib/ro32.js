// ============================================================
//  FIFA World Cup 2026 — Official RO32 Generator
//  Based on the real match schedule published by FIFA / ESPN / CBS
//
//  Official Match Numbers (73–88):
//  M73:  2nd-A  vs  2nd-B          (fixed)
//  M74:  1st-E  vs  3rd [A/B/C/D/F]
//  M75:  1st-F  vs  2nd-C          (fixed)
//  M76:  1st-C  vs  2nd-F          (fixed)
//  M77:  1st-I  vs  3rd [C/D/F/G/H]
//  M78:  2nd-E  vs  2nd-I          (fixed)
//  M79:  1st-A  vs  3rd [C/E/F/H/I]
//  M80:  1st-L  vs  3rd [E/H/I/J/K]
//  M81:  1st-D  vs  3rd [B/E/F/I/J]
//  M82:  1st-G  vs  3rd [A/E/H/I/J]
//  M83:  2nd-K  vs  2nd-L          (fixed)
//  M84:  1st-H  vs  2nd-J          (fixed)
//  M85:  1st-B  vs  3rd [E/F/G/I/J]
//  M86:  1st-J  vs  2nd-H          (fixed)
//  M87:  1st-K  vs  3rd [D/E/I/J/L]
//  M88:  2nd-D  vs  2nd-G          (fixed)
//
//  RO16 pairings (winners of RO32 face each other):
//  M89 = winner(M74) vs winner(M77)   → QF path 1
//  M90 = winner(M73) vs winner(M75)   → QF path 1
//  M91 = winner(M76) vs winner(M78)   → QF path 2
//  M92 = winner(M79) vs winner(M80)   → QF path 2
//  M93 = winner(M83) vs winner(M84)   → QF path 3
//  M94 = winner(M81) vs winner(M82)   → QF path 3
//  M95 = winner(M86) vs winner(M88)   → QF path 4
//  M96 = winner(M85) vs winner(M87)   → QF path 4
// ============================================================

// ---- ALLOWED THIRD-PLACE POOLS PER SLOT (official Annex C groups) ----
// Each winner slot that faces a 3rd-place team has a defined pool of
// WHICH groups that 3rd-place team may come from.
// The exact pick depends on the 495-scenario table, but the POOL is fixed.
const THIRD_POOLS = {
    E:  ["A", "B", "C", "D", "F"],   // M74: 1st-E vs 3rd from [A/B/C/D/F]
    I:  ["C", "D", "F", "G", "H"],   // M77: 1st-I vs 3rd from [C/D/F/G/H]
    A:  ["C", "E", "F", "H", "I"],   // M79: 1st-A vs 3rd from [C/E/F/H/I]
    L:  ["E", "H", "I", "J", "K"],   // M80: 1st-L vs 3rd from [E/H/I/J/K]
    D:  ["B", "E", "F", "I", "J"],   // M81: 1st-D vs 3rd from [B/E/F/I/J]
    G:  ["A", "E", "H", "I", "J"],   // M82: 1st-G vs 3rd from [A/E/H/I/J]
    B:  ["E", "F", "G", "I", "J"],   // M85: 1st-B vs 3rd from [E/F/G/I/J]
    K:  ["D", "E", "I", "J", "L"],   // M87: 1st-K vs 3rd from [D/E/I/J/L]
  };
  
  // ---- CORE RULE: 3rd-place team CANNOT come from the same group as its opponent ----
  // e.g. 1st-E cannot face 3rd-E (E is excluded from E's pool anyway by design)
  
  /**
   * Picks the correct 3rd-place team for a given winner slot, respecting:
   *  1. The team must come from an allowed group (per THIRD_POOLS)
   *  2. The team must actually be in the advancing thirdSelections set
   *  3. Each 3rd-place team can only be used once
   *
   * @param {string} winnerGroup   - e.g. "E"
   * @param {Object} thirdByGroup  - map: groupLetter → teamName, only advancing 3rds
   * @param {Set}    usedThirds    - teams already assigned (mutated in place)
   * @returns {string|null}
   */
  function assignThird(winnerGroup, thirdByGroup, usedThirds) {
    const allowedGroups = THIRD_POOLS[winnerGroup] || [];
    for (const g of allowedGroups) {
      const team = thirdByGroup[g];
      if (team && !usedThirds.has(team)) {
        usedThirds.add(team);
        return team;
      }
    }
    // Fallback: pick any unused third-place team not from same group
    // (handles edge cases where user's selection doesn't perfectly match pools)
    for (const [g, team] of Object.entries(thirdByGroup)) {
      if (g !== winnerGroup && !usedThirds.has(team)) {
        usedThirds.add(team);
        return team;
      }
    }
    return null; // should never happen with valid input
  }
  
  /**
   * generateRO32
   *
   * @param {Object} selections
   *   { A: [first, second, third], B: [...], ... }
   *   Index 0 = group winner, 1 = runner-up, 2 = third place
   *
   * @param {string[]} thirdSelections
   *   The 8 advancing third-place teams selected by the user.
   *   These are team NAMES, not group letters.
   *
   * @returns {{ matches: Array<{matchNum, label, home, away}> }}
   *   16 matches in official order (M73 → M88)
   */
  export function generateRO32(selections, thirdSelections) {
    // Build lookup tables
    const first  = {};  // group → winner team
    const second = {};  // group → runner-up team
    const thirdOfGroup = {};  // group → 3rd-place team (only if in thirdSelections)
  
    Object.entries(selections).forEach(([g, teams]) => {
      first[g]  = teams[0];
      second[g] = teams[1];
      // Only register this group's 3rd if user selected it as one of the 8
      if (thirdSelections.includes(teams[2])) {
        thirdOfGroup[g] = teams[2];
      }
    });
  
    const usedThirds = new Set();
  
    // Helper to pick a third-place opponent for a group winner
    const getThird = (winnerGroup) =>
      assignThird(winnerGroup, thirdOfGroup, usedThirds) || "TBD (3rd place)";
  
    // ---- BUILD THE 16 MATCHES IN OFFICIAL ORDER ----
    const matches = [
      // M73 — FIXED: 2nd-A vs 2nd-B
      {
        matchNum: 73,
        label: "2nd-A vs 2nd-B",
        home: second["A"],
        away: second["B"],
      },
  
      // M74 — 1st-E vs 3rd [A/B/C/D/F]
      {
        matchNum: 74,
        label: "1st-E vs 3rd [A/B/C/D/F]",
        home: first["E"],
        away: getThird("E"),
      },
  
      // M75 — FIXED: 1st-F vs 2nd-C
      {
        matchNum: 75,
        label: "1st-F vs 2nd-C",
        home: first["F"],
        away: second["C"],
      },
  
      // M76 — FIXED: 1st-C vs 2nd-F
      {
        matchNum: 76,
        label: "1st-C vs 2nd-F",
        home: first["C"],
        away: second["F"],
      },
  
      // M77 — 1st-I vs 3rd [C/D/F/G/H]
      {
        matchNum: 77,
        label: "1st-I vs 3rd [C/D/F/G/H]",
        home: first["I"],
        away: getThird("I"),
      },
  
      // M78 — FIXED: 2nd-E vs 2nd-I
      {
        matchNum: 78,
        label: "2nd-E vs 2nd-I",
        home: second["E"],
        away: second["I"],
      },
  
      // M79 — 1st-A vs 3rd [C/E/F/H/I]
      {
        matchNum: 79,
        label: "1st-A vs 3rd [C/E/F/H/I]",
        home: first["A"],
        away: getThird("A"),
      },
  
      // M80 — 1st-L vs 3rd [E/H/I/J/K]
      {
        matchNum: 80,
        label: "1st-L vs 3rd [E/H/I/J/K]",
        home: first["L"],
        away: getThird("L"),
      },
  
      // M81 — 1st-D vs 3rd [B/E/F/I/J]
      {
        matchNum: 81,
        label: "1st-D vs 3rd [B/E/F/I/J]",
        home: first["D"],
        away: getThird("D"),
      },
  
      // M82 — 1st-G vs 3rd [A/E/H/I/J]
      {
        matchNum: 82,
        label: "1st-G vs 3rd [A/E/H/I/J]",
        home: first["G"],
        away: getThird("G"),
      },
  
      // M83 — FIXED: 2nd-K vs 2nd-L
      {
        matchNum: 83,
        label: "2nd-K vs 2nd-L",
        home: second["K"],
        away: second["L"],
      },
  
      // M84 — FIXED: 1st-H vs 2nd-J
      {
        matchNum: 84,
        label: "1st-H vs 2nd-J",
        home: first["H"],
        away: second["J"],
      },
  
      // M85 — 1st-B vs 3rd [E/F/G/I/J]
      {
        matchNum: 85,
        label: "1st-B vs 3rd [E/F/G/I/J]",
        home: first["B"],
        away: getThird("B"),
      },
  
      // M86 — FIXED: 1st-J vs 2nd-H
      {
        matchNum: 86,
        label: "1st-J vs 2nd-H",
        home: first["J"],
        away: second["H"],
      },
  
      // M87 — 1st-K vs 3rd [D/E/I/J/L]
      {
        matchNum: 87,
        label: "1st-K vs 3rd [D/E/I/J/L]",
        home: first["K"],
        away: getThird("K"),
      },
  
      // M88 — FIXED: 2nd-D vs 2nd-G
      {
        matchNum: 88,
        label: "2nd-D vs 2nd-G",
        home: second["D"],
        away: second["G"],
      },
    ];
  
    // ---- RO16 PAIRINGS (pre-wired, no redraw) ----
    // The RO16 opponent for each match is determined by the official bracket.
    // Store this mapping so page.js can wire it up properly (instead of naive j/j+1 pairing).
    //
    //  RO16 Match → feeds from these two RO32 matches (by array index 0–15):
    //  M89: winner(M74)[idx 1]  vs winner(M77)[idx 4]
    //  M90: winner(M73)[idx 0]  vs winner(M75)[idx 2]
    //  M91: winner(M76)[idx 3]  vs winner(M78)[idx 5]
    //  M92: winner(M79)[idx 6]  vs winner(M80)[idx 7]
    //  M93: winner(M83)[idx 10] vs winner(M84)[idx 11]
    //  M94: winner(M81)[idx 8]  vs winner(M82)[idx 9]
    //  M95: winner(M86)[idx 13] vs winner(M88)[idx 15]
    //  M96: winner(M85)[idx 12] vs winner(M87)[idx 14]
  
    const r16Pairings = [
      { matchNum: 89, home: null, away: null, feedFrom: [1, 4]   }, // M74 vs M77
      { matchNum: 90, home: null, away: null, feedFrom: [0, 2]   }, // M73 vs M75
      { matchNum: 91, home: null, away: null, feedFrom: [3, 5]   }, // M76 vs M78
      { matchNum: 92, home: null, away: null, feedFrom: [6, 7]   }, // M79 vs M80
      { matchNum: 93, home: null, away: null, feedFrom: [10, 11] }, // M83 vs M84
      { matchNum: 94, home: null, away: null, feedFrom: [8, 9]   }, // M81 vs M82
      { matchNum: 95, home: null, away: null, feedFrom: [13, 15] }, // M86 vs M88
      { matchNum: 96, home: null, away: null, feedFrom: [12, 14] }, // M85 vs M87
    ];
  
    return { matches, r16Pairings };
  }