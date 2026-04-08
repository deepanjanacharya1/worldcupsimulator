"use client";
import { useState, useEffect } from "react";
import { generateRO32 } from "@/lib/ro32";
import LZString from "lz-string";

const initialGroups = {
  A: ["Mexico", "South Africa", "South Korea", "Czech Republic"],
  B: ["Canada", "Bosnia & Herz.", "Qatar", "Switzerland"],
  C: ["Brazil", "Morocco", "Haiti", "Scotland"],
  D: ["USA", "Paraguay", "Australia", "Turkey"],
  E: ["Germany", "Curacao", "Ivory Coast", "Ecuador"],
  F: ["Netherlands", "Japan", "Sweden", "Tunisia"],
  G: ["Belgium", "Egypt", "Iran", "New Zealand"],
  H: ["Spain", "Cape Verde", "Saudi Arabia", "Uruguay"],
  I: ["France", "Senegal", "Iraq", "Norway"],
  J: ["Argentina", "Algeria", "Austria", "Jordan"],
  K: ["Portugal", "DR Congo", "Uzbekistan", "Colombia"],
  L: ["England", "Croatia", "Ghana", "Panama"],
};

/* ================= MATCH BOX ================= */
function Match({ t1, t2, selected, on1, on2, label }) {
  return (
    <div className="match-box bg-gray-900 p-3 rounded w-52 mb-6 relative z-10">
      {label && (
        <div className="text-xs text-gray-500 mb-1 text-center truncate">{label}</div>
      )}
      <button
        onClick={on1}
        className={`block w-full text-left p-2 rounded text-sm ${
          selected === t1 ? "bg-green-600 font-bold" : "bg-gray-800"
        }`}
      >
        {t1 || "—"}
      </button>
      <div className="text-center my-1 text-xs text-gray-500">VS</div>
      <button
        onClick={on2}
        className={`block w-full text-left p-2 rounded text-sm ${
          selected === t2 ? "bg-green-600 font-bold" : "bg-gray-800"
        }`}
      >
        {t2 || "—"}
      </button>
    </div>
  );
}

/* ================= BRACKET ================= */
function Bracket({
  round32,
  ro32Winners,
  r16Pairings,
  r16,
  r16Winners,
  qf,
  qfWinners,
  sf,
  sfWinners,
  final,
  champion,
  onSelect,
}) {
  return (
    <div className="flex gap-10 overflow-x-auto p-6 items-start">

      {/* ── RO32 ── */}
      <div className="min-w-[220px]">
        <h2 className="mb-4 font-bold text-center text-yellow-400">Round of 32</h2>
        {round32.map((m, i) => (
          <Match
            key={i}
            label={`M${m.matchNum}: ${m.label}`}
            t1={m.home}
            t2={m.away}
            selected={ro32Winners[i]}
            on1={() => onSelect("ro32", i, m.home)}
            on2={() => onSelect("ro32", i, m.away)}
          />
        ))}
      </div>

      {/* ── RO16 ── */}
      <div className="min-w-[220px]">
        <h2 className="mb-4 font-bold text-center text-blue-400">Round of 16</h2>
        {r16.map((m, i) => (
          <Match
            key={i}
            label={`M${r16Pairings[i]?.matchNum}`}
            t1={m.home}
            t2={m.away}
            selected={r16Winners[i]}
            on1={() => onSelect("r16", i, m.home)}
            on2={() => onSelect("r16", i, m.away)}
          />
        ))}
      </div>

      {/* ── QF ── */}
      <div className="min-w-[220px]">
        <h2 className="mb-4 font-bold text-center text-purple-400">Quarter Finals</h2>
        {qf.map((m, i) => (
          <Match
            key={i}
            t1={m.home}
            t2={m.away}
            selected={qfWinners[i]}
            on1={() => onSelect("qf", i, m.home)}
            on2={() => onSelect("qf", i, m.away)}
          />
        ))}
      </div>

      {/* ── SF ── */}
      <div className="min-w-[220px]">
        <h2 className="mb-4 font-bold text-center text-orange-400">Semi Finals</h2>
        {sf.map((m, i) => (
          <Match
            key={i}
            t1={m.home}
            t2={m.away}
            selected={sfWinners[i]}
            on1={() => onSelect("sf", i, m.home)}
            on2={() => onSelect("sf", i, m.away)}
          />
        ))}
      </div>

      {/* ── FINAL ── */}
      <div className="min-w-[220px]">
        <h2 className="mb-4 font-bold text-center text-red-400">FINAL 🏆</h2>
        {final[0] && (
          <Match
            t1={final[0].home}
            t2={final[0].away}
            selected={champion}
            on1={() => onSelect("final", 0, final[0].home)}
            on2={() => onSelect("final", 0, final[0].away)}
          />
        )}
        {champion && (
          <div className="text-yellow-400 text-center text-xl mt-4 animate-pulse font-bold">
            🏆 {champion}
          </div>
        )}
      </div>
    </div>
  );
}

/* ================= MAIN ================= */
export default function Home() {
  const [stage, setStage] = useState("groups");

  const [selections, setSelections] = useState(() => {
    const init = {};
    Object.keys(initialGroups).forEach((g) => (init[g] = []));
    return init;
  });

  const [thirdSelections, setThirdSelections] = useState([]);

  // RO32 state
  const [round32, setRound32]       = useState([]);
  const [r16Pairings, setR16Pairings] = useState([]); // feedFrom metadata
  const [ro32Winners, setRo32Winners] = useState(Array(16).fill(null));

  // RO16 state  — built from feedFrom pairings, NOT naive j/j+1
  const [r16, setR16]               = useState([]);
  const [r16Winners, setR16Winners] = useState(Array(8).fill(null));

  // QF/SF/Final
  const [qf, setQf]                 = useState([]);
  const [qfWinners, setQfWinners]   = useState(Array(4).fill(null));

  const [sf, setSf]                 = useState([]);
  const [sfWinners, setSfWinners]   = useState(Array(2).fill(null));

  const [final, setFinal]           = useState([]);
  const [champion, setChampion]     = useState(null);

  // 💾 LOAD SAVED DATA
useEffect(() => {
  const saved = localStorage.getItem("wc2026");

  if (saved) {
    try {
      const data = JSON.parse(saved);

      setSelections(data.selections || {});
      setThirdSelections(data.thirdSelections || []);
      setRo32Winners(data.ro32Winners || Array(16).fill(null));
      setR16Winners(data.r16Winners || Array(8).fill(null));
      setQfWinners(data.qfWinners || Array(4).fill(null));
      setSfWinners(data.sfWinners || Array(2).fill(null));
      setChampion(data.champion || null);

      // 🔥 REBUILD BRACKET FROM MINIMAL DATA
const result = generateRO32(data.selections, data.thirdSelections);

setRound32(result.matches);
setR16Pairings(result.r16Pairings);

// rebuild R16
const rebuiltR16 = result.r16Pairings.map(({ feedFrom }) => ({
  home: data.ro32Winners[feedFrom[0]] || null,
  away: data.ro32Winners[feedFrom[1]] || null,
}));

setR16(rebuiltR16);

// rebuild QF
const rebuiltQF = [];
for (let i = 0; i < data.r16Winners.length; i += 2) {
  rebuiltQF.push({
    home: data.r16Winners[i] || null,
    away: data.r16Winners[i + 1] || null,
  });
}
setQf(rebuiltQF);

// rebuild SF
const rebuiltSF = [];
for (let i = 0; i < data.qfWinners.length; i += 2) {
  rebuiltSF.push({
    home: data.qfWinners[i] || null,
    away: data.qfWinners[i + 1] || null,
  });
}
setSf(rebuiltSF);

// rebuild FINAL
if (data.sfWinners.filter(Boolean).length === 2) {
  setFinal([{ home: data.sfWinners[0], away: data.sfWinners[1] }]);
}

      if (data.stage) setStage(data.stage);
    } catch (e) {
      console.error("Load failed");
    }
  }
}, []);

// 💾 SAVE DATA
useEffect(() => {
  const data = {
    selections,
    thirdSelections,
    ro32Winners,
    r16Winners,
    qfWinners,
    sfWinners,
    champion,
    round32,
    r16Pairings,
    r16,
    qf,
    sf,
    final,
    stage,
  };

  localStorage.setItem("wc2026", JSON.stringify(data));
}, [
  selections,
  thirdSelections,
  ro32Winners,
  r16Winners,
  qfWinners,
  sfWinners,
  champion,
  round32,
  r16Pairings,
  r16,
  qf,
  sf,
  final,
  stage,
]);
// 🔗 LOAD FROM SHARE LINK
useEffect(() => {
  const params = new URLSearchParams(window.location.search);
  const encoded = params.get("data");

  if (encoded) {
    try {
      const decompressed = LZString.decompressFromEncodedURIComponent(encoded);
      const data = JSON.parse(decompressed);

      setSelections(data.selections || {});
      setThirdSelections(data.thirdSelections || []);
      setRo32Winners(data.ro32Winners || Array(16).fill(null));
      setR16Winners(data.r16Winners || Array(8).fill(null));
      setQfWinners(data.qfWinners || Array(4).fill(null));
      setSfWinners(data.sfWinners || Array(2).fill(null));
      setChampion(data.champion || null);

      if (data.round32) setRound32(data.round32);
      if (data.r16Pairings) setR16Pairings(data.r16Pairings);
      if (data.r16) setR16(data.r16);
      if (data.qf) setQf(data.qf);
      if (data.sf) setSf(data.sf);
      if (data.final) setFinal(data.final);

      setStage(data.stage || "knockout");
    } catch (e) {
      console.error("Invalid share link");
    }
  }
}, []);
// 🔗 SHARE FUNCTION
const handleShare = () => {
  try {
    const compressed = LZString.compressToEncodedURIComponent(
      JSON.stringify({
        selections,
        thirdSelections,
        ro32Winners,
        r16Winners,
        qfWinners,
        sfWinners,
        champion
      })
    );
    
    const url = `${window.location.origin}?data=${compressed}`;
    navigator.clipboard.writeText(url);

    alert("🔥 Link copied! Share your bracket");
  } catch (e) {
    console.error("Share failed");
  }
};
// 🔄 RESET EVERYTHING
const handleReset = () => {
  const confirmReset = confirm("Are you sure you want to reset everything?");

  if (!confirmReset) return;

  // Clear localStorage
  localStorage.removeItem("wc2026");

  // Reset all state
  const resetSelections = {};
  Object.keys(initialGroups).forEach((g) => (resetSelections[g] = []));

  setSelections(resetSelections);
  setThirdSelections([]);

  setRound32([]);
  setR16Pairings([]);

  setRo32Winners(Array(16).fill(null));
  setR16([]);
  setR16Winners(Array(8).fill(null));

  setQf([]);
  setQfWinners(Array(4).fill(null));

  setSf([]);
  setSfWinners(Array(2).fill(null));

  setFinal([]);
  setChampion(null);

  setStage("groups");
};
  /* ── GROUP STAGE ── */
  const handleClick = (group, team) => {
    const current = selections[group];
    if (current.includes(team)) {
      setSelections({ ...selections, [group]: current.filter((t) => t !== team) });
      return;
    }
    if (current.length >= 3) return;
    setSelections({ ...selections, [group]: [...current, team] });
  };

  useEffect(() => {
    const allDone = Object.values(selections).every((arr) => arr.length === 3);
    if (allDone && stage === "groups") setStage("third");
  }, [selections]);

  /* ── THIRD PLACE SELECTION ── */
  const thirdTeams = Object.values(selections).map((g) => g[2]).filter(Boolean);

  const toggleThird = (team) => {
    if (thirdSelections.includes(team)) {
      setThirdSelections(thirdSelections.filter((t) => t !== team));
      return;
    }
    if (thirdSelections.length >= 8) return;
    setThirdSelections([...thirdSelections, team]);
  };

  const handleGenerateRO32 = () => {
    const result = generateRO32(selections, thirdSelections);
    setRound32(result.matches);
    setR16Pairings(result.r16Pairings);
    setRo32Winners(Array(16).fill(null));
    setR16([]);
    setR16Winners(Array(8).fill(null));
    setQf([]);
    setQfWinners(Array(4).fill(null));
    setSf([]);
    setSfWinners(Array(2).fill(null));
    setFinal([]);
    setChampion(null);
    setStage("knockout");
  };

  /* ── CENTRAL ENGINE ──
   *
   *  KEY FIX vs original:
   *  RO16 pairings are built using feedFrom indices from r16Pairings,
   *  NOT by naive j / j+1 consecutive pairing.
   *
   *  This ensures the bracket correctly reflects the official FIFA structure:
   *    M89 = winner(M74) vs winner(M77)  →  indices [1] vs [4]
   *    M90 = winner(M73) vs winner(M75)  →  indices [0] vs [2]
   *    ... etc.
   */
  const buildR16 = (updatedWinners, pairings) => {
    return pairings.map(({ feedFrom }) => ({
      home: updatedWinners[feedFrom[0]] || null,
      away: updatedWinners[feedFrom[1]] || null,
    }));
  };

  const handleSelect = (round, i, team) => {

    if (round === "ro32") {
      const updated = [...ro32Winners];
      updated[i] = team;
      setRo32Winners(updated);
      // Rebuild RO16 using official feedFrom pairings
      setR16(buildR16(updated, r16Pairings));
    }

    if (round === "r16") {
      const updated = [...r16Winners];
      updated[i] = team;
      setR16Winners(updated);
      // QF: pairs of consecutive R16 winners (M89/M90 → QF1, M91/M92 → QF2, etc.)
      const next = [];
      for (let j = 0; j < updated.length; j += 2) {
        next.push({ home: updated[j] || null, away: updated[j + 1] || null });
      }
      setQf(next);
    }

    if (round === "qf") {
      const updated = [...qfWinners];
      updated[i] = team;
      setQfWinners(updated);
      const next = [];
      for (let j = 0; j < updated.length; j += 2) {
        next.push({ home: updated[j] || null, away: updated[j + 1] || null });
      }
      setSf(next);
    }

    if (round === "sf") {
      const updated = [...sfWinners];
      updated[i] = team;
      setSfWinners(updated);
      if (updated.filter(Boolean).length === 2) {
        setFinal([{ home: updated[0], away: updated[1] }]);
      }
    }

    if (round === "final") {
      setChampion(team);
    }
  };

  const Nav = () => (
    <div className="flex gap-3 mb-6 text-sm">
      <button
        onClick={() => setStage("groups")}
        className="px-3 py-1 bg-gray-700 rounded hover:bg-gray-600"
      >Groups</button>
      <button
        onClick={() => setStage("third")}
        className="px-3 py-1 bg-gray-700 rounded hover:bg-gray-600"
      >Third Place</button>
      <button
        onClick={() => setStage("knockout")}
        className="px-3 py-1 bg-gray-700 rounded hover:bg-gray-600"
        disabled={round32.length === 0}
      >Bracket</button>
    </div>
  );

  /* ── GROUP UI ── */
  if (stage === "groups") {
    return (
      <div className="min-h-screen bg-black text-white p-6">
        <Nav />
        <h1 className="text-3xl mb-2 font-bold">FIFA World Cup 2026</h1>
        <p className="text-gray-400 mb-6 text-sm">
          Click teams in finishing order: 🥇 1st → 🥈 2nd → 🥉 3rd
        </p>
        <div className="grid md:grid-cols-3 gap-6">
          {Object.entries(initialGroups).map(([group, teams]) => (
            <div key={group} className="bg-gray-900 p-4 rounded">
              <h2 className="mb-3 font-bold text-yellow-300">Group {group}</h2>
              {teams.map((team) => (
                <div
                  key={team}
                  onClick={() => handleClick(group, team)}
                  className={`p-2 mb-2 flex justify-between cursor-pointer rounded text-sm ${
                    selections[group].includes(team) ? "bg-blue-600" : "bg-gray-800 hover:bg-gray-700"
                  }`}
                >
                  <span>{team}</span>
                  <span>
                    {selections[group].indexOf(team) === 0 && "🥇"}
                    {selections[group].indexOf(team) === 1 && "🥈"}
                    {selections[group].indexOf(team) === 2 && "🥉"}
                  </span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    );
  }

  /* ── THIRD PLACE UI ── */
  if (stage === "third") {
    const groupOfTeam = {};
    Object.entries(selections).forEach(([g, teams]) => {
      if (teams[2]) groupOfTeam[teams[2]] = g;
    });

    return (
      <div className="min-h-screen bg-black text-white p-6">
        <Nav />
        <h1 className="text-3xl mb-2 font-bold">Best 8 Third-Place Teams</h1>
        <p className="text-gray-400 mb-6 text-sm">
          Select exactly 8 teams that advance from third place.
          ({thirdSelections.length}/8 selected)
        </p>
        <div className="grid md:grid-cols-4 gap-4">
          {thirdTeams.map((team, index) => (
            <div
              key={`${team}-${index}`}
              onClick={() => toggleThird(team)}
              className={`p-3 text-center cursor-pointer rounded text-sm ${
                thirdSelections.includes(team)
                  ? "bg-green-600"
                  : "bg-gray-800 hover:bg-gray-700"
              }`}
            >
              <div className="font-bold">{team}</div>
              <div className="text-xs text-gray-400">Group {groupOfTeam[team]}</div>
            </div>
          ))}
        </div>
        <button
          className={`mt-6 px-6 py-2 rounded font-bold ${
            thirdSelections.length === 8
              ? "bg-red-600 hover:bg-red-500 cursor-pointer"
              : "bg-gray-700 cursor-not-allowed opacity-50"
          }`}
          onClick={thirdSelections.length === 8 ? handleGenerateRO32 : undefined}
        >
          Generate RO32 Bracket →
        </button>
      </div>
    );
  }

  /* ── BRACKET ── */
  if (stage === "knockout") {
    return (
      <div className="min-h-screen bg-black text-white p-6">
        <Nav />
        <div className="flex gap-3 mb-4">
  <button
    onClick={handleShare}
    className="px-4 py-2 bg-green-600 hover:bg-green-500 rounded font-bold"
  >
    🔗 Share My Bracket
  </button>

  <button
    onClick={handleReset}
    className="px-4 py-2 bg-red-600 hover:bg-red-500 rounded font-bold"
  >
    🔄 Reset
  </button>
</div>
        <div className="mb-4">
</div>
        <h1 className="text-3xl mb-2 font-bold">Tournament Bracket</h1>
        <p className="text-gray-400 mb-6 text-sm">
          Click a team in each match to advance them. Bracket follows official FIFA 2026 structure.
        </p>
        <Bracket
          round32={round32}
          ro32Winners={ro32Winners}
          r16Pairings={r16Pairings}
          r16={r16}
          r16Winners={r16Winners}
          qf={qf}
          qfWinners={qfWinners}
          sf={sf}
          sfWinners={sfWinners}
          final={final}
          champion={champion}
          onSelect={handleSelect}
        />
      </div>
    );
  }

  return null;
}