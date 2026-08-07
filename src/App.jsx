import React, { useState, useMemo } from "react";
import "./App.css";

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
        { id: "s1m5", name: "Compilation Avancée", coef: 2, credit: 4, hasTD: true, hasTP: false },
        { id: "s1m6", name: "Paradigmes de Programmation", coef: 2, credit: 5, hasTD: false, hasTP: true },
        { id: "s1m7", name: "Réseaux avancés", coef: 1, credit: 2, hasTD: true, hasTP: false },
        { id: "s1m8", name: "Un module au choix", coef: 1, credit: 1, hasTD: false, hasTP: false },
      ],
    },
    {
      label: "Semestre 2",
      modules: [
        { id: "s2m1", name: "Architectures Logicielles", coef: 3, credit: 5, hasTD: true, hasTP: true },
        { id: "s2m2", name: "Architectures Orientées Services", coef: 3, credit: 5, hasTD: false, hasTP: true },
        { id: "s2m3", name: "Systèmes d'Information Coopératifs", coef: 3, credit: 4, hasTD: true, hasTP: false },
        { id: "s2m4", name: "Sémantiques Formelles des Langages de Prog.", coef: 3, credit: 4, hasTD: true, hasTP: false },
        { id: "s2m5", name: "Systèmes Multi Agents", coef: 2, credit: 4, hasTD: false, hasTP: true },
        { id: "s2m6", name: "Machine Learning", coef: 2, credit: 5, hasTD: true, hasTP: true },
        { id: "s2m7", name: "Gestion de Projets Informatiques", coef: 1, credit: 2, hasTD: false, hasTP: true },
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
  const exam = entry.exam === "" || entry.exam == null ? null : Number(entry.exam);
  const td = entry.td === "" || entry.td == null ? null : Number(entry.td);
  const tp = entry.tp === "" || entry.tp == null ? null : Number(entry.tp);

  if (exam === null || Number.isNaN(exam)) return null; // exam is always required

  let grade;
  if (mod.hasTD && mod.hasTP) {
    if (td === null || tp === null || Number.isNaN(td) || Number.isNaN(tp)) return null;
    grade = exam * 0.6 + ((td + tp) / 2) * 0.4;
  } else if (mod.hasTD && !mod.hasTP) {
    if (td === null || Number.isNaN(td)) return null;
    grade = exam * 0.6 + td * 0.4;
  } else if (!mod.hasTD && mod.hasTP) {
    if (tp === null || Number.isNaN(tp)) return null;
    grade = exam * 0.6 + tp * 0.4;
  } else {
    grade = exam;
  }
  return Math.round(grade * 100) / 100;
}

function computeSemesterAverage(modules, entries) {
  let weightedSum = 0;
  let totalCoefSum = 0; // sum of ALL module coefs, filled or not
  let allFilled = true;
  let earnedCredits = 0;
  let totalCredits = 0;
  let anyFilled = false;
 
  for (const mod of modules) {
    totalCredits += mod.credit;
    totalCoefSum += mod.coef;
 
    const grade = computeModuleGrade(mod, entries[mod.id] || {});
    if (grade === null) {
      allFilled = false;
      continue;
    }
    anyFilled = true;
    weightedSum += grade * mod.coef;
    if (grade >= 10) earnedCredits += mod.credit;
  }
 
  const average = anyFilled ? weightedSum / totalCoefSum : null;
  return {
    average: average !== null ? Math.round(average * 100) / 100 : null,
    complete: allFilled,
    earnedCredits,
    totalCredits,
  };
}

// ---------------------------------------------------------------------------
// UI — small reusable pieces
// ---------------------------------------------------------------------------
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
      className="grade-input"
      placeholder="—"
    />
  );
}

// Wraps a GradeInput with a small label. The label is hidden on desktop
// (the table header already labels EXAM/TD/TP) and shown on mobile, where
// the table header is hidden and rows stack into cards instead.
function GradeField({ label, value, onChange, disabled }) {
  return (
    <div className="grade-field">
      <span className="grade-field-label">{label}</span>
      <GradeInput value={value} onChange={onChange} disabled={disabled} />
    </div>
  );
}

// Same idea as GradeField but for static (non-input) values: COEF, CRÉD.,
// and NOTE. Keeps a single grid item on desktop (no layout change there),
// and shows the label above the value on mobile.
function MetaField({ label, valueClassName, children }) {
  return (
    <div className="meta-field">
      <span className="meta-field-label">{label}</span>
      <span className={valueClassName}>{children}</span>
    </div>
  );
}

// Non-circular result card. Stays neutral (grey) until the semester is fully
// filled in — it only turns green/red once `complete` is true, so a partial
// average never flashes red just because a couple of low grades were typed.
function ResultCard({ average, label, earnedCredits, totalCredits, complete }) {
  const hasValue = average !== null;
  const state = hasValue ? (average >= 10 ? "pass" : "fail") : "pending";

  return (
    <div className={`result-card result-${state}`}>
      <div className="result-label">{label.toUpperCase()}</div>
      <div className="result-value">{hasValue ? average.toFixed(2) : "—"}</div>
      <div className="result-credits">
        {earnedCredits}/{totalCredits} créd.
      </div>
    </div>
  );
}

export default function App() {
  const [activeSemester, setActiveSemester] = useState(0);
  const [entries, setEntries] = useState({}); // { [moduleId]: {exam, td, tp} }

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

  const annualComplete = semesterResults[0].complete && semesterResults[1].complete;
  const annualEarned = semesterResults[0].earnedCredits + semesterResults[1].earnedCredits;
  const annualTotal = semesterResults[0].totalCredits + semesterResults[1].totalCredits;

  const current = PROGRAM.semesters[activeSemester];
  const currentResult = semesterResults[activeSemester];

  return (
    <div className="app-shell">
      <div className="app-inner">
        {/* Header */}
        <div className="app-header">
          <div className="app-eyebrow">RELEVÉ DE NOTES — SIMULATION</div>
          <h1 className="app-title">{PROGRAM.university}</h1>
          <div className="app-subtitle">
            {PROGRAM.cycle} — {PROGRAM.specialty}
          </div>
        </div>

        {/* Tabs */}
        <div className="tabs-row">
          {PROGRAM.semesters.map((s, i) => (
            <button
              key={s.label}
              className={`tab-btn${i === activeSemester ? " active" : ""}`}
              onClick={() => setActiveSemester(i)}
            >
              {s.label.toUpperCase()}
            </button>
          ))}
        </div>

        {/* Module table */}
        <div className="module-table">
          <div className="table-row table-head">
            <span>MODULE</span>
            <span>COEF</span>
            <span>CRÉD.</span>
            <span>EXAM</span>
            <span aria-hidden="true"></span>
            <span>TD</span>
            <span>TP</span>
            <span>NOTE</span>
          </div>

          {current.modules.map((mod) => {
            const entry = entries[mod.id] || {};
            const grade = computeModuleGrade(mod, entry);
            const gotCredit = grade !== null && grade >= 10;
            const creditClass = grade === null ? "" : gotCredit ? "credit-pass" : "credit-fail";
            const gradeClass = grade === null ? "" : grade >= 10 ? "grade-pass" : "grade-fail";

            return (
              <div key={mod.id} className="table-row module-row">
                <span className="module-name">{mod.name}</span>
                <MetaField label="COEF" valueClassName="module-coef">
                  ×{mod.coef}
                </MetaField>
                <span className="meta-divider" aria-hidden="true"></span>
                <MetaField label="CRÉD." valueClassName={`module-credit ${creditClass}`}>
                  {grade === null ? `${mod.credit}` : gotCredit ? `+${mod.credit}` : "0"}
                </MetaField>
                <span className="meta-divider" aria-hidden="true"></span>
                <GradeField label="EX" value={entry.exam || ""} onChange={(v) => updateEntry(mod.id, "exam", v)} />
                <span className="col-divider" aria-hidden="true"></span>
                <GradeField label="TD" value={entry.td || ""} onChange={(v) => updateEntry(mod.id, "td", v)} disabled={!mod.hasTD} />
                <GradeField label="TP" value={entry.tp || ""} onChange={(v) => updateEntry(mod.id, "tp", v)} disabled={!mod.hasTP} />
                <span className="meta-divider" aria-hidden="true"></span>
                <MetaField label="NOTE" valueClassName={`module-grade ${gradeClass}`}>
                  {grade === null ? "—" : grade.toFixed(2)}
                </MetaField>
              </div>
            );
          })}
        </div>

        {/* Results row */}
        <div className="results-row">
          <ResultCard
            average={semesterResults[0].average}
            label="Semestre 1"
            earnedCredits={semesterResults[0].earnedCredits}
            totalCredits={semesterResults[0].totalCredits}
            complete={semesterResults[0].complete}
          />
          <ResultCard
            average={semesterResults[1].average}
            label="Semestre 2"
            earnedCredits={semesterResults[1].earnedCredits}
            totalCredits={semesterResults[1].totalCredits}
            complete={semesterResults[1].complete}
          />
          <ResultCard
            average={annualAverage}
            label="Annuelle"
            earnedCredits={annualEarned}
            totalCredits={annualTotal}
            complete={annualComplete}
          />
        </div>

        {!currentResult.complete && (
          <p className="completion-hint">
            Remplis toutes les notes du semestre pour voir la moyenne se mettre à jour.
          </p>
        )}
      </div>
    </div>
  );
}