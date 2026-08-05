import React, { useState, useMemo } from "react";

// ---------------------------------------------------------------------------
// DATA — this block is what would eventually live in a per-university JSON
// file. Everything below it (calculation engine + UI) is generic and never
// needs to change when you add a new university/faculty/major.
// ---------------------------------------------------------------------------
const PROGRAM = {
  university: "Université M'Hamed Bougara de Boumerdès",
  cycle: "Master 1",
  specialty: "Génie Logiciel (GL)",
  semesters: [
    {
      label: "Semestre 1",
      modules: [
        { id: "s1m1", name: "Algorithmique Avancée & Complexité", coef: 3, credit: 5, hasTD: true, hasTP: true },
        { id: "s1m2", name: "Bases de Données Avancées", coef: 3, credit: 5, hasTD: true, hasTP: true },
        { id: "s1m3", name: "Ingénierie des Exigences", coef: 3, credit: 4, hasTD: true, hasTP: false },
        { id: "s1m4", name: "Méthodes de Conception & Design Patterns", coef: 3, credit: 4, hasTD: true, hasTP: true },
        { id: "s1m5", name: "Compilation Avancée", coef: 2, credit: 4, hasTD: true, hasTP: true },
        { id: "s1m6", name: "Paradigmes de Programmation", coef: 2, credit: 5, hasTD: true, hasTP: true },
        { id: "s1m7", name: "Réseaux avancés", coef: 1, credit: 2, hasTD: true, hasTP: true },
        { id: "s1m8", name: "Un module au choix", coef: 1, credit: 1, hasTD: false, hasTP: false },
      ],
    },
    {
      label: "Semestre 2",
      modules: [
        { id: "s2m1", name: "Architectures Logicielles", coef: 3, credit: 5, hasTD: true, hasTP: true },
        { id: "s2m2", name: "Architectures Orientées Services", coef: 3, credit: 5, hasTD: true, hasTP: true },
        { id: "s2m3", name: "Systèmes d'Information Coopératifs", coef: 3, credit: 4, hasTD: true, hasTP: false },
        { id: "s2m4", name: "Sémantiques Formelles des Langages de Prog.", coef: 3, credit: 4, hasTD: true, hasTP: false },
        { id: "s2m5", name: "Systèmes Multi Agents", coef: 2, credit: 4, hasTD: true, hasTP: true },
        { id: "s2m6", name: "Machine Learning", coef: 2, credit: 5, hasTD: true, hasTP: true },
        { id: "s2m7", name: "Gestion de Projets Informatiques", coef: 1, credit: 2, hasTD: true, hasTP: true },
        { id: "s2m8", name: "Un module au choix", coef: 1, credit: 1, hasTD: false, hasTP: false },
      ],
    },
  ],
};

// ---------------------------------------------------------------------------
// CALCULATION ENGINE — pure functions, no UI concerns. This is the part that
// stays identical across every university/major/system you add later.
// ---------------------------------------------------------------------------
function computeModuleGrade(mod, entry) {
  const exam = entry.exam === "" ? null : Number(entry.exam);
  const td = entry.td === "" ? null : Number(entry.td);
  const tp = entry.tp === "" ? null : Number(entry.tp);

  if (exam === null) return null; // exam is always required

  let grade;
  if (mod.hasTD && mod.hasTP) {
    if (td === null || tp === null) return null;
    grade = exam * 0.6 + ((td + tp) / 2) * 0.4;
  } else if (mod.hasTD && !mod.hasTP) {
    if (td === null) return null;
    grade = exam * 0.6 + td * 0.4;
  } else if (!mod.hasTD && mod.hasTP) {
    if (tp === null) return null;
    grade = exam * 0.6 + tp * 0.4;
  } else {
    grade = exam;
  }
  return Math.round(grade * 100) / 100;
}

function computeSemesterAverage(modules, entries) {
  let weightedSum = 0;
  let coefSum = 0;
  let allFilled = true;

  for (const mod of modules) {
    const grade = computeModuleGrade(mod, entries[mod.id] || {});
    if (grade === null) {
      allFilled = false;
      continue;
    }
    weightedSum += grade * mod.coef;
    coefSum += mod.coef;
  }

  const average = coefSum > 0 ? weightedSum / coefSum : null;
  return {
    average: average !== null ? Math.round(average * 100) / 100 : null,
    complete: allFilled,
  };
}

// ---------------------------------------------------------------------------
// UI
// ---------------------------------------------------------------------------
const inputStyle = {
  width: "3.4rem",
  fontFamily: "'IBM Plex Mono', 'Courier New', monospace",
  fontSize: "0.85rem",
  textAlign: "center",
  background: "#FBFAF6",
  border: "1px solid #C9C2B4",
  borderRadius: "3px",
  padding: "0.3rem 0.2rem",
  color: "#1B2A4A",
};

function GradeInput({ value, onChange, disabled }) {
  return (
    <input
      type="number"
      min="0"
      max="20"
      step="0.25"
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
      style={{
        ...inputStyle,
        opacity: disabled ? 0.35 : 1,
        cursor: disabled ? "not-allowed" : "text",
      }}
      placeholder="—"
    />
  );
}

function Seal({ average, label }) {
  const hasValue = average !== null;
  const passed = hasValue && average >= 10;
  const color = !hasValue ? "#8B8578" : passed ? "#2F6B4F" : "#A23B3B";

  return (
    <div
      style={{
        position: "relative",
        width: "108px",
        height: "108px",
        flexShrink: 0,
      }}
    >
      <svg viewBox="0 0 100 100" width="108" height="108">
        <circle cx="50" cy="50" r="46" fill="none" stroke={color} strokeWidth="1.4" opacity={hasValue ? 1 : 0.35} />
        <circle cx="50" cy="50" r="40" fill="none" stroke={color} strokeWidth="0.6" opacity={hasValue ? 0.7 : 0.25} />
        <text
          x="50"
          y="46"
          textAnchor="middle"
          fontFamily="'Source Serif Pro', Georgia, serif"
          fontSize={hasValue ? "22" : "13"}
          fontWeight="600"
          fill={color}
          opacity={hasValue ? 1 : 0.5}
        >
          {hasValue ? average.toFixed(2) : "en cours"}
        </text>
        <text
          x="50"
          y="62"
          textAnchor="middle"
          fontFamily="'IBM Plex Mono', monospace"
          fontSize="6.5"
          letterSpacing="1.5"
          fill={color}
          opacity={hasValue ? 0.85 : 0.4}
        >
          {label.toUpperCase()}
        </text>
      </svg>
    </div>
  );
}

export default function App() {
  const [activeSemester, setActiveSemester] = useState(0);
  const [entries, setEntries] = useState({}); // { [moduleId]: {exam, td, tp} }
  const [showCredits, setShowCredits] = useState(false);

  const updateEntry = (moduleId, field, value) => {
    setEntries((prev) => ({
      ...prev,
      [moduleId]: { ...prev[moduleId], [field]: value },
    }));
  };

  const semesterResults = useMemo(
    () => PROGRAM.semesters.map((s) => computeSemesterAverage(s.modules, entries)),
    [entries]
  );

  const annualAverage = useMemo(() => {
    const [s1, s2] = semesterResults;
    if (s1.average === null || s2.average === null) return null;
    return Math.round(((s1.average + s2.average) / 2) * 100) / 100;
  }, [semesterResults]);

  const current = PROGRAM.semesters[activeSemester];
  const currentResult = semesterResults[activeSemester];

  return (
    <div
      style={{
        minHeight: "100%",
        background: "#F7F5F0",
        fontFamily: "'Inter', 'Helvetica Neue', sans-serif",
        color: "#1B2A4A",
        padding: "1.5rem",
      }}
    >
      <style>{`
        @keyframes stampIn {
          0% { transform: scale(1.6) rotate(-8deg); opacity: 0; }
          60% { transform: scale(0.94) rotate(2deg); opacity: 1; }
          100% { transform: scale(1) rotate(0deg); opacity: 1; }
        }
        .seal-pop { animation: stampIn 0.4s ease-out; }
        .ledger-row:hover { background: rgba(27,42,74,0.03); }
        .tab-btn:focus-visible, .credit-toggle:focus-visible, input:focus-visible {
          outline: 2px solid #B8862E;
          outline-offset: 1px;
        }
        @media (prefers-reduced-motion: reduce) {
          .seal-pop { animation: none; }
        }
      `}</style>

      <div style={{ maxWidth: "760px", margin: "0 auto" }}>
        {/* Header */}
        <div
          style={{
            borderBottom: "2px solid #1B2A4A",
            paddingBottom: "1rem",
            marginBottom: "1.5rem",
          }}
        >
          <div
            style={{
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: "0.68rem",
              letterSpacing: "1.5px",
              color: "#B8862E",
              marginBottom: "0.3rem",
            }}
          >
            RELEVÉ DE NOTES — SIMULATION
          </div>
          <h1
            style={{
              fontFamily: "'Source Serif Pro', Georgia, serif",
              fontSize: "1.5rem",
              fontWeight: "600",
              margin: 0,
              lineHeight: 1.3,
            }}
          >
            {PROGRAM.university}
          </h1>
          <div style={{ fontSize: "0.9rem", color: "#4A5470", marginTop: "0.2rem" }}>
            {PROGRAM.cycle} — {PROGRAM.specialty}
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: "0.4rem", marginBottom: "1.2rem" }}>
          {PROGRAM.semesters.map((s, i) => (
            <button
              key={s.label}
              className="tab-btn"
              onClick={() => setActiveSemester(i)}
              style={{
                flex: 1,
                padding: "0.55rem 0.8rem",
                border: "1px solid #1B2A4A",
                borderBottom: i === activeSemester ? "3px solid #B8862E" : "1px solid #1B2A4A",
                background: i === activeSemester ? "#1B2A4A" : "transparent",
                color: i === activeSemester ? "#F7F5F0" : "#1B2A4A",
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: "0.78rem",
                letterSpacing: "0.5px",
                cursor: "pointer",
                borderRadius: "3px 3px 0 0",
              }}
            >
              {s.label.toUpperCase()}
            </button>
          ))}
          <button
            className="credit-toggle"
            onClick={() => setShowCredits((v) => !v)}
            style={{
              padding: "0.55rem 0.8rem",
              border: "1px solid #C9C2B4",
              background: showCredits ? "#EFEAE0" : "transparent",
              color: "#4A5470",
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: "0.72rem",
              cursor: "pointer",
              borderRadius: "3px",
              whiteSpace: "nowrap",
            }}
            title="Afficher les crédits obtenus par module"
          >
            {showCredits ? "Masquer crédits" : "Voir crédits"}
          </button>
        </div>

        {/* Module table */}
        <div style={{ background: "#FBFAF6", border: "1px solid #C9C2B4", borderRadius: "4px", overflow: "hidden" }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: showCredits ? "1fr 2.3rem 2.3rem 3.4rem 3.4rem 3.4rem 3.5rem" : "1fr 2.3rem 3.4rem 3.4rem 3.4rem 3.5rem",
              gap: "0.5rem",
              padding: "0.5rem 0.9rem",
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: "0.62rem",
              letterSpacing: "0.5px",
              color: "#8B8578",
              borderBottom: "1px solid #C9C2B4",
            }}
          >
            <span>MODULE</span>
            <span style={{ textAlign: "center" }}>COEF</span>
            {showCredits && <span style={{ textAlign: "center" }}>CRÉD.</span>}
            <span style={{ textAlign: "center" }}>EXAM</span>
            <span style={{ textAlign: "center" }}>TD</span>
            <span style={{ textAlign: "center" }}>TP</span>
            <span style={{ textAlign: "center" }}>NOTE</span>
          </div>

          {current.modules.map((mod) => {
            const entry = entries[mod.id] || {};
            const grade = computeModuleGrade(mod, entry);
            const gotCredit = grade !== null && grade >= 10;

            return (
              <div
                key={mod.id}
                className="ledger-row"
                style={{
                  display: "grid",
                  gridTemplateColumns: showCredits ? "1fr 2.3rem 2.3rem 3.4rem 3.4rem 3.4rem 3.5rem" : "1fr 2.3rem 3.4rem 3.4rem 3.4rem 3.5rem",
                  gap: "0.5rem",
                  alignItems: "center",
                  padding: "0.55rem 0.9rem",
                  borderBottom: "1px solid #EAE6DB",
                  fontSize: "0.82rem",
                }}
              >
                <span>{mod.name}</span>
                <span
                  style={{
                    textAlign: "center",
                    fontFamily: "'IBM Plex Mono', monospace",
                    color: "#4A5470",
                  }}
                >
                  ×{mod.coef}
                </span>
                {showCredits && (
                  <span
                    style={{
                      textAlign: "center",
                      fontFamily: "'IBM Plex Mono', monospace",
                      fontSize: "0.72rem",
                      color: grade === null ? "#8B8578" : gotCredit ? "#2F6B4F" : "#A23B3B",
                      fontWeight: 600,
                    }}
                  >
                    {grade === null ? `/${mod.credit}` : gotCredit ? `+${mod.credit}` : "0"}
                  </span>
                )}
                <GradeInput value={entry.exam || ""} onChange={(v) => updateEntry(mod.id, "exam", v)} />
                <GradeInput value={entry.td || ""} onChange={(v) => updateEntry(mod.id, "td", v)} disabled={!mod.hasTD} />
                <GradeInput value={entry.tp || ""} onChange={(v) => updateEntry(mod.id, "tp", v)} disabled={!mod.hasTP} />
                <span
                  style={{
                    textAlign: "center",
                    fontFamily: "'IBM Plex Mono', monospace",
                    fontWeight: 600,
                    color: grade === null ? "#C9C2B4" : grade >= 10 ? "#2F6B4F" : "#A23B3B",
                  }}
                >
                  {grade === null ? "—" : grade.toFixed(2)}
                </span>
              </div>
            );
          })}
        </div>

        {/* Results row */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-around",
            marginTop: "1.8rem",
            padding: "1.2rem 0.5rem",
            borderTop: "1px dashed #C9C2B4",
          }}
        >
          <div key={`s1-${semesterResults[0].average}`} className={semesterResults[0].average !== null ? "seal-pop" : ""}>
            <Seal average={semesterResults[0].average} label="Semestre 1" />
          </div>
          <div key={`s2-${semesterResults[1].average}`} className={semesterResults[1].average !== null ? "seal-pop" : ""}>
            <Seal average={semesterResults[1].average} label="Semestre 2" />
          </div>
          <div key={`an-${annualAverage}`} className={annualAverage !== null ? "seal-pop" : ""}>
            <Seal average={annualAverage} label="Annuelle" />
          </div>
        </div>

        {!currentResult.complete && (
          <p
            style={{
              textAlign: "center",
              fontSize: "0.78rem",
              color: "#8B8578",
              fontStyle: "italic",
              marginTop: "-0.5rem",
            }}
          >
            Remplis toutes les notes du semestre pour voir la moyenne se tamponner.
          </p>
        )}
      </div>
    </div>
  );
}