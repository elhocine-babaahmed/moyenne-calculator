import React, { useState, useMemo } from "react";
import { GraduationCap, Search, BookOpen, Calculator, ChevronRight, HelpCircle } from "lucide-react";

// ---------------------------------------------------------------------------
// DATA — becomes data/universities.json once we scaffold the real project.
// Only real, available universities ever live here — nothing else to filter.
// ---------------------------------------------------------------------------
const UNIVERSITIES = [
  { slug: "boumerdes", name: "M'hamed Bougara University of Boumerdes", short: "UMBB", city: "Boumerdes" },
];

// Cycles sage -> sky -> coral -> repeat as universities are added, purely
// for visual variety across cards — not a status signal.
const ROTATION = [
  { solid: "#8CC2B5", tint: "#E7F3EF" }, // sage
  { solid: "#7DAED1", tint: "#E8F1F8" }, // sky
  { solid: "#FA9261", tint: "#FDEEE5" }, // coral
];

const INK = "#1A1A1F";
const MUTED = "#6B6656";
const BG = "#F4F1EA";
const GRADIENT = "linear-gradient(90deg, #8CC2B5 0%, #7DAED1 52%, #FA9261 100%)";

// ---------------------------------------------------------------------------
// Hero wave — taller than a minimal divider on purpose, so there's real
// room to drop in more content here later (nav items, a badge, an image)
// without having to redo the shape.
// ---------------------------------------------------------------------------
function HeroWave() {
  return (
    <svg
      viewBox="0 0 1440 220"
      preserveAspectRatio="none"
      style={{ display: "block", width: "100%", height: "160px" }}
    >
      <defs>
        <linearGradient id="heroWaveGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#8CC2B5" />
          <stop offset="52%" stopColor="#7DAED1" />
          <stop offset="100%" stopColor="#FA9261" />
        </linearGradient>
      </defs>
      <path
        d="M0,90 C240,190 420,20 720,90 C1020,160 1200,30 1440,100 L1440,0 L0,0 Z"
        fill="url(#heroWaveGrad)"
      />
    </svg>
  );
}

// Cream-colored cap that sits on top of the footer's solid gradient
// background, carving out the wavy transition line. Everything below the
// wave (of any height, since it's the div's own background) stays solid
// gradient — that's what lets footer content sit "inside" the color.
function FooterWaveCap() {
  return (
    <svg
      viewBox="0 0 1440 100"
      preserveAspectRatio="none"
      style={{ display: "block", width: "100%", height: "70px", position: "absolute", top: 0, left: 0 }}
    >
      <path d="M0,0 L0,35 C240,85 420,10 720,45 C1020,80 1200,10 1440,40 L1440,0 Z" fill={BG} />
    </svg>
  );
}

function SquigglyUnderline() {
  return (
    <svg viewBox="0 0 160 14" style={{ width: "100%", height: "12px", display: "block", marginTop: "-4px" }}>
      <path d="M2,8 C30,2 50,12 80,7 C110,2 130,12 158,6" fill="none" stroke="#FA9261" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// University card
// ---------------------------------------------------------------------------
function UniversityCard({ uni, index, onSelect }) {
  const [hover, setHover] = useState(false);
  const c = ROTATION[index % ROTATION.length];
  return (
    <button
      onClick={() => onSelect(uni)}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        display: "flex",
        alignItems: "center",
        gap: "0.9rem",
        padding: "1rem 1.1rem",
        background: c.tint,
        border: `1.4px solid ${hover ? c.solid : "transparent"}`,
        borderRadius: "14px",
        textAlign: "left",
        cursor: "pointer",
        width: "100%",
        transition: "border-color 0.15s ease, transform 0.15s ease",
        transform: hover ? "translateY(-1px)" : "none",
      }}
    >
      <div
        style={{
          width: "3rem",
          height: "3rem",
          borderRadius: "10px",
          background: c.solid,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        <span style={{ fontFamily: "'Inter', system-ui, sans-serif", fontWeight: 700, fontSize: "0.72rem", color: "#FFFFFF" }}>
          {uni.short}
        </span>
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontFamily: "'Inter', system-ui, sans-serif", fontWeight: 700, fontSize: "0.9rem", color: INK, lineHeight: 1.3 }}>
          {uni.name}
        </div>
        <div style={{ fontFamily: "'Inter', system-ui, sans-serif", fontSize: "0.75rem", color: MUTED, marginTop: "0.2rem" }}>
          {uni.city}
        </div>
      </div>
      <ChevronRight size={18} color={c.solid} style={{ flexShrink: 0 }} />
    </button>
  );
}

function SearchBar({ query, setQuery, resultCount }) {
  return (
    <div style={{ position: "relative", maxWidth: "480px", margin: "0 auto" }}>
      <Search size={17} color={MUTED} style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)" }} />
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search your university..."
        style={{
          width: "100%",
          padding: "0.9rem 1.1rem 0.9rem 2.6rem",
          fontFamily: "'Inter', system-ui, sans-serif",
          fontSize: "0.92rem",
          fontWeight: 500,
          border: `1.4px solid ${INK}`,
          borderRadius: "10px",
          background: "#FFFFFF",
          color: INK,
          boxSizing: "border-box",
        }}
      />
      {query.trim() !== "" && (
        <div
          style={{
            position: "absolute",
            right: "1.1rem",
            top: "50%",
            transform: "translateY(-50%)",
            fontFamily: "'Inter', system-ui, sans-serif",
            fontSize: "0.72rem",
            color: MUTED,
          }}
        >
          {resultCount} result{resultCount !== 1 ? "s" : ""}
        </div>
      )}
    </div>
  );
}

const STEPS = [
  { icon: GraduationCap, color: ROTATION[0].solid, tint: ROTATION[0].tint, title: "Pick your university", text: "Search for it or browse the list below." },
  { icon: BookOpen, color: ROTATION[1].solid, tint: ROTATION[1].tint, title: "Pick your program and year", text: "LMD or State Engineer track, faculty, major." },
  { icon: Calculator, color: ROTATION[2].solid, tint: ROTATION[2].tint, title: "Enter your grades", text: "Exam, TD, TP — your average updates live." },
];

// ---------------------------------------------------------------------------
// Footer — one solid-gradient block (the FooterWaveCap only carves the top
// edge), all text sits directly on the color, exactly like the reference.
// ---------------------------------------------------------------------------
function Footer() {
  const linkStyle = { display: "block", fontFamily: "'Inter', system-ui, sans-serif", fontSize: "0.82rem", color: "#2A2A20", textDecoration: "none", marginBottom: "0.55rem" };
  const legalLinkStyle = { ...linkStyle, color: "#B45A22", fontWeight: 600 };
  const headingStyle = { fontFamily: "'Inter', system-ui, sans-serif", fontSize: "0.74rem", fontWeight: 800, letterSpacing: "0.5px", color: INK, marginBottom: "0.9rem" };

  return (
    <footer style={{ position: "relative", background: GRADIENT, paddingTop: "70px" }}>
      <FooterWaveCap />
      <div style={{ maxWidth: "960px", margin: "0 auto", padding: "1.6rem 1.5rem 2rem", display: "grid", gridTemplateColumns: "1.4fr 1fr 1fr 1.2fr", gap: "2rem" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontFamily: "'Inter', system-ui, sans-serif", fontWeight: 800, fontSize: "1.05rem", color: INK, marginBottom: "0.7rem" }}>
            <GraduationCap size={20} color={INK} />
            MoyenneDZ
          </div>
          <p style={{ fontFamily: "'Inter', system-ui, sans-serif", fontSize: "0.8rem", color: "#2A2A20", lineHeight: 1.55, maxWidth: "230px" }}>
            A free tool to calculate your semester and annual average, built for Algerian university students.
          </p>
        </div>
        <div>
          <div style={headingStyle}>PRODUCT</div>
          <a href="#" style={linkStyle}>Universities</a>
          <a href="#how-it-works" style={linkStyle}>How it works</a>
          <a href="#" style={linkStyle}>Grading formula</a>
        </div>
        <div>
          <div style={headingStyle}>SUPPORT</div>
          <a href="mailto:contact@moyennedz.com" style={linkStyle}>contact@moyennedz.com</a>
          <a href="#" style={linkStyle}>Report a grading error</a>
          <a href="#" style={linkStyle}>Request your university</a>
        </div>
        <div>
          <div style={headingStyle}>LEGAL</div>
          <a href="#" style={legalLinkStyle}>Disclaimer</a>
          <a href="#" style={legalLinkStyle}>Terms of use</a>
          <a href="#" style={legalLinkStyle}>Privacy</a>
        </div>
      </div>
      <div
        style={{
          borderTop: "1px solid rgba(26,26,31,0.15)",
          padding: "1.1rem 1.5rem",
          maxWidth: "960px",
          margin: "0 auto",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "0.6rem",
        }}
      >
        <span style={{ fontFamily: "'Inter', system-ui, sans-serif", fontSize: "0.72rem", color: "#2A2A20" }}>
          © {new Date().getFullYear()} MoyenneDZ. Unofficial tool, not affiliated with any university.
        </span>
        <div style={{ display: "flex", gap: "0.9rem" }}>
          {["Instagram", "TikTok", "Telegram"].map((s) => (
            <a key={s} href="#" style={{ fontFamily: "'Inter', system-ui, sans-serif", fontSize: "0.72rem", color: "#2A2A20", textDecoration: "none", fontWeight: 600 }}>{s}</a>
          ))}
        </div>
      </div>
    </footer>
  );
}

export default function HomePage() {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return UNIVERSITIES;
    return UNIVERSITIES.filter((u) => u.name.toLowerCase().includes(q) || u.short.toLowerCase().includes(q) || u.city.toLowerCase().includes(q));
  }, [query]);

  return (
    <div style={{ minHeight: "100%", background: BG, fontFamily: "'Inter', system-ui, sans-serif", color: INK }}>
      {selected && (
        <div style={{ background: ROTATION[0].solid, color: "#FFFFFF", textAlign: "center", padding: "0.6rem", fontSize: "0.78rem", fontWeight: 600 }}>
          → navigating to /{selected.slug} (to be built)
        </div>
      )}

      <div style={{ position: "relative" }}>
        <HeroWave />
        <header
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            padding: "1.3rem 1.6rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontWeight: 800, fontSize: "1.1rem", color: INK }}>
            <GraduationCap size={22} color={INK} />
            MoyenneDZ
          </div>
          <a href="#how-it-works" style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontSize: "0.85rem", fontWeight: 600, color: INK, textDecoration: "none" }}>
            <HelpCircle size={16} />
            How it works
          </a>
        </header>
      </div>

      {/* Hero copy */}
      <section style={{ padding: "1.6rem 1.5rem 2.5rem", textAlign: "center" }}>
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.4rem",
            fontSize: "0.74rem",
            fontWeight: 700,
            color: "#2F6B4F",
            background: ROTATION[0].tint,
            border: `1px solid ${ROTATION[0].solid}`,
            borderRadius: "20px",
            padding: "0.35rem 0.9rem",
            marginBottom: "1.2rem",
          }}
        >
          <GraduationCap size={14} />
          Free · LMD & State Engineer tracks
        </div>
        <h1 style={{ fontSize: "clamp(1.8rem, 4.6vw, 2.6rem)", fontWeight: 800, lineHeight: 1.22, margin: "0 0 0.7rem", letterSpacing: "-0.5px" }}>
          Calculate your semester and
          <br />
          annual average in{" "}
          <span style={{ color: "#FA9261", display: "inline-block" }}>
            seconds
            <SquigglyUnderline />
          </span>
        </h1>
        <p style={{ fontSize: "0.95rem", color: MUTED, maxWidth: "480px", margin: "0 auto 1.9rem" }}>
          Pick your university, major, and year — the calculation matches your department's exact grading scale.
        </p>
        <SearchBar query={query} setQuery={setQuery} resultCount={filtered.length} />
      </section>

      {/* University grid */}
      <section style={{ padding: "0 1.5rem 3rem", maxWidth: "860px", margin: "0 auto" }}>
        {filtered.length > 0 ? (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "0.8rem" }}>
            {filtered.map((uni, i) => (
              <UniversityCard key={uni.slug} uni={uni} index={i} onSelect={setSelected} />
            ))}
          </div>
        ) : (
          <p style={{ textAlign: "center", color: MUTED, fontSize: "0.85rem", fontStyle: "italic" }}>No university found for "{query}".</p>
        )}
      </section>

      {/* How it works */}
      <section id="how-it-works" style={{ maxWidth: "900px", margin: "0 auto 3rem", padding: "0 1.5rem" }}>
        <div style={{ background: "#FFFFFF", border: "1px solid #E4E0D6", borderRadius: "16px", padding: "1.8rem", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1.6rem" }}>
          {STEPS.map((step, i) => {
            const Icon = step.icon;
            return (
              <div key={i} style={{ display: "flex", gap: "0.9rem", alignItems: "flex-start" }}>
                <div style={{ width: "2.8rem", height: "2.8rem", borderRadius: "50%", background: step.tint, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <Icon size={20} color={step.color} />
                </div>
                <div>
                  <div style={{ fontSize: "0.78rem", fontWeight: 700, color: step.color, marginBottom: "0.25rem" }}>{`0${i + 1}`}</div>
                  <div style={{ fontWeight: 700, fontSize: "0.94rem", marginBottom: "0.3rem", color: INK }}>{step.title}</div>
                  <div style={{ fontSize: "0.82rem", color: MUTED, lineHeight: 1.5 }}>{step.text}</div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <Footer />
    </div>
  );
}
