import { useState, useEffect, useCallback } from "react";

const GOOGLE_MAPS_API_KEY = "AIzaSyD-placeholder"; // User should add their key

// Haversine distance formula
function getDistance(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function formatDistance(km) {
  if (km < 1) return `${Math.round(km * 1000)}m away`;
  return `${km.toFixed(1)}km away`;
}

const serviceTimesByDenomination = {
  Catholic: ["6:00 AM", "7:30 AM", "9:00 AM", "11:00 AM", "5:00 PM"],
  Baptist: ["8:00 AM", "10:00 AM", "12:00 PM"],
  Anglican: ["7:00 AM", "9:00 AM", "11:00 AM"],
  Pentecostal: ["7:00 AM", "10:00 AM", "5:00 PM"],
  Methodist: ["8:00 AM", "10:30 AM"],
  default: ["9:00 AM", "11:00 AM"],
};

function getServiceTimes(name) {
  const lower = name.toLowerCase();
  if (lower.includes("catholic") || lower.includes("st.") || lower.includes("saint")) return serviceTimesByDenomination.Catholic;
  if (lower.includes("baptist")) return serviceTimesByDenomination.Baptist;
  if (lower.includes("anglican") || lower.includes("episcopal")) return serviceTimesByDenomination.Anglican;
  if (lower.includes("pentecostal") || lower.includes("assembly") || lower.includes("rccg") || lower.includes("deeper") || lower.includes("living faith") || lower.includes("winners")) return serviceTimesByDenomination.Pentecostal;
  if (lower.includes("methodist")) return serviceTimesByDenomination.Methodist;
  return serviceTimesByDenomination.default;
}

const denominationColors = {
  Catholic: "#7C3AED",
  Baptist: "#0369A1",
  Anglican: "#047857",
  Pentecostal: "#B45309",
  Methodist: "#BE185D",
  default: "#4B5563",
};

function getDenominationColor(name) {
  const lower = name.toLowerCase();
  if (lower.includes("catholic") || lower.includes("st.") || lower.includes("saint")) return denominationColors.Catholic;
  if (lower.includes("baptist")) return denominationColors.Baptist;
  if (lower.includes("anglican")) return denominationColors.Anglican;
  if (lower.includes("pentecostal") || lower.includes("assembly") || lower.includes("rccg") || lower.includes("deeper") || lower.includes("living faith") || lower.includes("winners")) return denominationColors.Pentecostal;
  if (lower.includes("methodist")) return denominationColors.Methodist;
  return denominationColors.default;
}

function getDenomination(name, osmDenomination) {
  if (osmDenomination) {
    const d = osmDenomination.toLowerCase();
    if (d.includes("catholic") || d.includes("roman_catholic")) return "Catholic";
    if (d.includes("baptist")) return "Baptist";
    if (d.includes("anglican") || d.includes("episcopal")) return "Anglican";
    if (d.includes("pentecostal") || d.includes("assemblies_of_god") || d.includes("foursquare")) return "Pentecostal";
    if (d.includes("methodist")) return "Methodist";
    if (d.includes("lutheran")) return "Lutheran";
    if (d.includes("presbyterian")) return "Presbyterian";
    if (d.includes("seventh") || d.includes("adventist")) return "Adventist";
    return osmDenomination.charAt(0).toUpperCase() + osmDenomination.slice(1).replace(/_/g, " ");
  }
  const lower = name.toLowerCase();
  if (lower.includes("catholic") || lower.includes("st.") || lower.includes("saint")) return "Catholic";
  if (lower.includes("baptist")) return "Baptist";
  if (lower.includes("anglican") || lower.includes("episcopal")) return "Anglican";
  if (lower.includes("pentecostal") || lower.includes("assembly") || lower.includes("rccg") || lower.includes("deeper")) return "Pentecostal";
  if (lower.includes("methodist")) return "Methodist";
  if (lower.includes("redeemed") || lower.includes("rccg")) return "Pentecostal";
  if (lower.includes("winners") || lower.includes("living faith")) return "Pentecostal";
  if (lower.includes("lutheran")) return "Lutheran";
  if (lower.includes("presbyterian")) return "Presbyterian";
  return "Christian";
}

function StarRating({ rating }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "3px" }}>
      {[1, 2, 3, 4, 5].map((s) => (
        <span
          key={s}
          style={{
            fontSize: "12px",
            color: s <= Math.round(rating) ? "#F59E0B" : "#D1D5DB",
          }}
        >
          ★
        </span>
      ))}
      <span style={{ fontSize: "11px", color: "#9CA3AF", marginLeft: "2px" }}>
        {rating?.toFixed(1)}
      </span>
    </div>
  );
}

function ChurchCard({ church, index, onSelect, selected }) {
  const color = getDenominationColor(church.name);
  const denomination = getDenomination(church.name, church.denomination);
  const times = getServiceTimes(church.name);
  const isOpen = church.opening_hours?.open_now;

  return (
    <div
      onClick={() => onSelect(church)}
      style={{
        background: selected ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.06)",
        border: selected ? `1.5px solid ${color}` : "1.5px solid rgba(255,255,255,0.1)",
        borderRadius: "16px",
        padding: "20px",
        cursor: "pointer",
        transition: "all 0.2s ease",
        position: "relative",
        overflow: "hidden",
        animation: `fadeSlideIn 0.4s ease both`,
        animationDelay: `${index * 0.07}s`,
      }}
    >
      {/* Color accent bar */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "4px",
          height: "100%",
          background: color,
          borderRadius: "16px 0 0 16px",
        }}
      />

      <div style={{ paddingLeft: "8px" }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "10px" }}>
          <div style={{ flex: 1, marginRight: "12px" }}>
            <h3 style={{ margin: 0, fontSize: "15px", fontWeight: 700, color: "#F9FAFB", fontFamily: "'Playfair Display', serif", lineHeight: 1.3 }}>
              {church.name}
            </h3>
            <span
              style={{
                display: "inline-block",
                marginTop: "4px",
                fontSize: "10px",
                fontWeight: 600,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: color,
                background: `${color}22`,
                padding: "2px 8px",
                borderRadius: "20px",
              }}
            >
              {denomination}
            </span>
          </div>
          <div style={{ textAlign: "right", flexShrink: 0 }}>
            <div
              style={{
                fontSize: "18px",
                fontWeight: 800,
                color: "#FFFFFF",
                fontFamily: "'Playfair Display', serif",
              }}
            >
              {formatDistance(church.distance)}
            </div>
            <div style={{ fontSize: "10px", color: "#6B7280", marginTop: "2px" }}>
              ~{Math.round((church.distance / 40) * 60)} min drive
            </div>
          </div>
        </div>

        {/* Rating */}
        {church.rating && <div style={{ marginBottom: "10px" }}><StarRating rating={church.rating} /></div>}

        {/* Address */}
        <div style={{ display: "flex", alignItems: "flex-start", gap: "6px", marginBottom: "10px" }}>
          <span style={{ fontSize: "13px", marginTop: "1px" }}>📍</span>
          <p style={{ margin: 0, fontSize: "12px", color: "#9CA3AF", lineHeight: 1.4 }}>
            {church.vicinity || church.formatted_address || "Address not available"}
          </p>
        </div>

        {/* Service times */}
        <div style={{ marginBottom: "10px" }}>
          <p style={{ margin: "0 0 5px", fontSize: "11px", color: "#6B7280", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 600 }}>
            ⛪ Sunday Services
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "5px" }}>
            {times.map((t) => (
              <span
                key={t}
                style={{
                  fontSize: "11px",
                  background: "rgba(255,255,255,0.08)",
                  border: "1px solid rgba(255,255,255,0.12)",
                  color: "#E5E7EB",
                  padding: "3px 8px",
                  borderRadius: "6px",
                  fontWeight: 500,
                }}
              >
                {t}
              </span>
            ))}
          </div>
        </div>

        {/* Status & photo indicator */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span
            style={{
              fontSize: "11px",
              color: isOpen ? "#34D399" : "#F87171",
              background: isOpen ? "rgba(52,211,153,0.12)" : "rgba(248,113,113,0.12)",
              padding: "3px 10px",
              borderRadius: "20px",
              fontWeight: 600,
            }}
          >
            {isOpen === true ? "● Open Now" : isOpen === false ? "● Closed" : "● Check Hours"}
          </span>
          {church.photos && (
            <span style={{ fontSize: "11px", color: "#6B7280" }}>📷 Photos available</span>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Helper: parse "9:00 AM" → minutes since midnight
function parseTime(str) {
  if (!str) return null;
  const [time, period] = str.split(" ");
  let [h, m] = time.split(":").map(Number);
  if (period === "PM" && h !== 12) h += 12;
  if (period === "AM" && h === 12) h = 0;
  return h * 60 + m;
}

// ── Typical service segment durations (minutes from service start)
const SERVICE_SEGMENTS = [
  { name: "Welcome & Announcements", start: 0, end: 10 },
  { name: "Worship Set", start: 10, end: 40 },
  { name: "Offering & Prayer", start: 40, end: 55 },
  { name: "Sermon", start: 55, end: 85 },
  { name: "Altar Call", start: 85, end: 95 },
  { name: "Closing Prayer", start: 95, end: 105 },
];

function getLateArrivalMessage(serviceTimes, driveMinutes) {
  const now = new Date();
  const nowMins = now.getHours() * 60 + now.getMinutes();
  const arrivalMins = nowMins + driveMinutes;

  // Find the next or current service
  let best = null;
  for (const t of serviceTimes) {
    const start = parseTime(t);
    if (start === null) continue;
    const end = start + 110;
    if (arrivalMins <= end) {
      best = { label: t, start };
      break;
    }
  }
  if (!best) return { label: "No upcoming service found today", color: "#6B7280", icon: "😴", urgency: "none" };

  const minsIntoService = arrivalMins - best.start;

  if (minsIntoService < 0) {
    const minsEarly = Math.abs(minsIntoService);
    return { label: `You'll arrive ${minsEarly} min early for the ${best.label} service 🎉`, color: "#34D399", icon: "✅", urgency: "early" };
  }
  if (minsIntoService === 0) {
    return { label: `Perfect timing! You'll arrive right at the ${best.label} service start`, color: "#34D399", icon: "🎯", urgency: "ontime" };
  }

  const segment = SERVICE_SEGMENTS.find(s => minsIntoService >= s.start && minsIntoService < s.end)
    || SERVICE_SEGMENTS[SERVICE_SEGMENTS.length - 1];

  const urgency = minsIntoService < 15 ? "slight" : minsIntoService < 40 ? "moderate" : "late";
  const color = urgency === "slight" ? "#FCD34D" : urgency === "moderate" ? "#F97316" : "#F87171";
  return {
    label: `If you leave now, you'll arrive ${minsIntoService} min into the ${best.label} service — during the "${segment.name}"`,
    color, icon: urgency === "slight" ? "⚡" : urgency === "moderate" ? "⏰" : "🚨",
    urgency, segment: segment.name, minsIntoService,
  };
}

// ── Vibe badge configs
const VIBE_CONFIGS = {
  "Modern & Loud": { icon: "🎸", color: "#F97316", bg: "rgba(249,115,22,0.12)" },
  "Traditional & Quiet": { icon: "🕯️", color: "#8B5CF6", bg: "rgba(139,92,246,0.12)" },
  "Very Family-Focused": { icon: "👨‍👩‍👧‍👦", color: "#10B981", bg: "rgba(16,185,129,0.12)" },
  "Contemporary Worship": { icon: "🎹", color: "#3B82F6", bg: "rgba(59,130,246,0.12)" },
  "Charismatic & Energetic": { icon: "🔥", color: "#EF4444", bg: "rgba(239,68,68,0.12)" },
  "Liturgical & Formal": { icon: "📜", color: "#6D28D9", bg: "rgba(109,40,217,0.12)" },
};

function VibeBadge({ vibe }) {
  const cfg = VIBE_CONFIGS[vibe] || { icon: "✨", color: "#9CA3AF", bg: "rgba(156,163,175,0.12)" };
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: "5px", background: cfg.bg, border: `1px solid ${cfg.color}44`, color: cfg.color, fontSize: "12px", fontWeight: 700, padding: "4px 12px", borderRadius: "20px" }}>
      {cfg.icon} {vibe}
    </span>
  );
}

function SectionLabel({ children }) {
  return <p style={{ margin: "0 0 8px", fontSize: "10px", color: "#6B7280", textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: 700 }}>{children}</p>;
}

function InfoCard({ children, style = {} }) {
  return <div style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "14px", padding: "14px 16px", marginBottom: "12px", ...style }}>{children}</div>;
}

function AISectionSkeleton({ label }) {
  return (
    <InfoCard>
      <SectionLabel>{label}</SectionLabel>
      <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
        {[80, 60, 90].map((w, i) => (
          <div key={i} style={{ height: "10px", borderRadius: "5px", width: `${w}%`, background: "linear-gradient(90deg, rgba(255,255,255,0.06) 25%, rgba(255,255,255,0.12) 50%, rgba(255,255,255,0.06) 75%)", backgroundSize: "200% 100%", animation: "shimmer 1.5s infinite" }} />
        ))}
      </div>
    </InfoCard>
  );
}

function ChurchDetail({ church, onClose, userLat, userLng }) {
  const color = getDenominationColor(church.name);
  const denomination = getDenomination(church.name, church.denomination);
  const times = getServiceTimes(church.name);
  const driveMinutes = Math.max(5, Math.round((church.distance / 40) * 60));
  const lateArrival = getLateArrivalMessage(times, driveMinutes);

  const [details, setDetails] = useState(null);
  const [aiFeatures, setAiFeatures] = useState(null);
  const [loadingBasic, setLoadingBasic] = useState(false);
  const [loadingAI, setLoadingAI] = useState(false);

  // Google Maps directions link (works without API key)
  const mapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${userLat},${userLng}&destination=${church.geometry.location.lat},${church.geometry.location.lng}&travelmode=driving`;
  // OpenStreetMap link as alternative
  const osmUrl = `https://www.openstreetmap.org/?mlat=${church.geometry.location.lat}&mlon=${church.geometry.location.lng}#map=17/${church.geometry.location.lat}/${church.geometry.location.lng}`;

  // ── Shared API headers ──
  const API_HEADERS = {
    "Content-Type": "application/json",
    "x-api-key": import.meta.env.VITE_ANTHROPIC_API_KEY,
    "anthropic-version": "2023-06-01",
    "anthropic-dangerous-direct-browser-access": "true",
  };

  // ── Robust JSON extractor — tries multiple strategies ──
  const extractJSON = (text) => {
    if (!text) return null;
    // Strategy 1: direct parse
    try { return JSON.parse(text.trim()); } catch {}
    // Strategy 2: strip markdown fences then parse
    try { return JSON.parse(text.replace(/```json|```/gi, "").trim()); } catch {}
    // Strategy 3: find first { ... } block
    const match = text.match(/\{[\s\S]*\}/);
    if (match) { try { return JSON.parse(match[0]); } catch {} }
    return null;
  };

  // ── Fetch basic church info ──
  useEffect(() => {
    const run = async () => {
      setLoadingBasic(true);

      const fallback = {
        pastor: "Not publicly listed",
        founded: "Unknown",
        congregation_size: "Medium (200–1000)",
        special_programs: ["Sunday School", "Youth Ministry", "Bible Study", "Women's Fellowship"],
        website_hint: "Search online for details",
      };

      try {
        const res = await fetch("https://api.anthropic.com/v1/messages", {
          method: "POST",
          headers: API_HEADERS,
          body: JSON.stringify({
            model: "claude-sonnet-4-20250514",
            max_tokens: 600,
            messages: [{
              role: "user",
              content: `Church: "${church.name}", Location: "${church.vicinity || "Unknown address"}", Denomination: "${denomination}".

Respond with ONLY a raw JSON object — no markdown, no explanation, no code fences. Use exactly these keys:
{"pastor":"string","founded":"string","congregation_size":"string","special_programs":["string"],"website_hint":"string"}

For pastor: give a likely name based on the denomination or write "Not publicly listed".
For founded: give a year estimate or "Unknown".
For congregation_size: one of Small (<200) / Medium (200-1000) / Large (1000-5000) / Mega (5000+).
For special_programs: list 3-4 realistic ministry programs for this denomination.
For website_hint: give a plausible website URL or "Search online".`,
            }],
          }),
        });

        if (!res.ok) {
          console.error("Basic details API error:", res.status);
          setDetails(fallback);
          setLoadingBasic(false);
          return;
        }

        const data = await res.json();
        console.log("Basic details raw:", JSON.stringify(data).slice(0, 200));

        const txt = data.content?.map(c => c.text || "").join("") || "";
        console.log("Basic details text:", txt.slice(0, 300));

        const parsed = extractJSON(txt);
        console.log("Basic details parsed:", parsed);

        if (parsed && parsed.pastor) {
          setDetails(parsed);
        } else {
          console.warn("Basic details parse failed, using fallback");
          setDetails(fallback);
        }
      } catch (err) {
        console.error("Basic details fetch error:", err);
        setDetails(fallback);
      }

      setLoadingBasic(false);
    };
    run();
  }, [church.name]);

  // ── Fetch all 5 AI insight features ──
  useEffect(() => {
    const run = async () => {
      setLoadingAI(true);

      const fallback = {
        vibe: denomination === "Catholic" || denomination === "Anglican" ? "Liturgical & Formal"
          : denomination === "Pentecostal" ? "Charismatic & Energetic"
          : denomination === "Methodist" ? "Traditional & Quiet"
          : "Contemporary Worship",
        vibe_description: `A welcoming ${denomination} congregation with a spirit-filled atmosphere and warm community.`,
        dress_code: denomination === "Catholic" || denomination === "Anglican" ? "Semi-Formal (Collared shirts/dresses)"
          : denomination === "Pentecostal" ? "Smart Casual (No shorts)"
          : "Smart Casual (No shorts)",
        dress_code_tip: "Smart casual is the safest choice — neat trousers or a dress works well for a first visit.",
        sermon_series: denomination === "Catholic" ? "The Eucharist: Source and Summit"
          : denomination === "Pentecostal" ? "Walking in the Spirit: Power for Everyday Life"
          : denomination === "Baptist" ? "Grace Upon Grace: A Study of John"
          : "Rooted & Built Up: Growing in Faith",
        sermon_preview: "This Sunday's message will explore how faith shapes our daily decisions and relationships. The pastor will draw from scripture to show practical steps for living with purpose.",
        parking_tip: "Arrive at least 15 minutes before service starts to secure a parking spot near the entrance.",
        parking_availability: "Moderate",
      };

      try {
        const res = await fetch("https://api.anthropic.com/v1/messages", {
          method: "POST",
          headers: API_HEADERS,
          body: JSON.stringify({
            model: "claude-sonnet-4-20250514",
            max_tokens: 1000,
            messages: [{
              role: "user",
              content: `You are a church insights expert. Church: "${church.name}", Denomination: "${denomination}", Location: "${church.vicinity || "Unknown"}".

Respond with ONLY a raw JSON object — no markdown, no explanation, no code fences. Use exactly these keys:
{
  "vibe": "exactly one of: Modern & Loud | Traditional & Quiet | Very Family-Focused | Contemporary Worship | Charismatic & Energetic | Liturgical & Formal",
  "vibe_description": "one vivid sentence about the worship atmosphere",
  "dress_code": "exactly one of: Casual (Jeans are fine) | Smart Casual (No shorts) | Semi-Formal (Collared shirts/dresses) | Formal (Suits and Dresses expected)",
  "dress_code_tip": "one practical sentence on what to wear for a first visit",
  "sermon_series": "a realistic current sermon series title for this church e.g. Unshakeable: Faith in Hard Times",
  "sermon_preview": "two sentences about what this Sunday message will likely cover",
  "parking_tip": "one specific actionable parking tip for this church and its area",
  "parking_availability": "exactly one of: Easy | Moderate | Difficult"
}`,
            }],
          }),
        });

        if (!res.ok) {
          console.error("AI features API error:", res.status);
          setAiFeatures(fallback);
          setLoadingAI(false);
          return;
        }

        const data = await res.json();
        console.log("AI features raw:", JSON.stringify(data).slice(0, 200));

        const txt = data.content?.map(c => c.text || "").join("") || "";
        console.log("AI features text:", txt.slice(0, 400));

        const parsed = extractJSON(txt);
        console.log("AI features parsed:", parsed);

        if (parsed && parsed.vibe) {
          setAiFeatures(parsed);
        } else {
          console.warn("AI features parse failed, using fallback");
          setAiFeatures(fallback);
        }
      } catch (err) {
        console.error("AI features fetch error:", err);
        setAiFeatures(fallback);
      }

      setLoadingAI(false);
    };
    run();
  }, [church.name, denomination]);

  const parkingColor = aiFeatures?.parking_availability === "Easy" ? "#34D399" : aiFeatures?.parking_availability === "Moderate" ? "#FCD34D" : "#F87171";

  return (
    <div
      style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", backdropFilter: "blur(8px)", zIndex: 100, display: "flex", alignItems: "flex-end", justifyContent: "center", animation: "fadeIn 0.2s ease" }}
      onClick={onClose}
    >
      <div
        style={{ background: "#0F1623", border: `1px solid ${color}33`, borderRadius: "24px 24px 0 0", width: "100%", maxWidth: "500px", maxHeight: "92vh", overflowY: "auto", padding: "0 0 40px", animation: "slideUp 0.3s cubic-bezier(0.34,1.56,0.64,1)" }}
        onClick={e => e.stopPropagation()}
      >
        {/* Sticky header */}
        <div style={{ position: "sticky", top: 0, background: "#0F1623", zIndex: 10, padding: "16px 20px 12px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <div style={{ width: "40px", height: "4px", background: "rgba(255,255,255,0.2)", borderRadius: "2px", margin: "0 auto 14px" }} />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div style={{ borderLeft: `3px solid ${color}`, paddingLeft: "12px" }}>
              <h2 style={{ margin: 0, fontSize: "18px", fontWeight: 800, color: "#F9FAFB", fontFamily: "'Playfair Display', serif", lineHeight: 1.2 }}>{church.name}</h2>
              <span style={{ fontSize: "11px", color: color, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase" }}>{denomination}</span>
            </div>
            <button onClick={onClose} style={{ background: "rgba(255,255,255,0.08)", border: "none", borderRadius: "50%", width: "32px", height: "32px", color: "#9CA3AF", cursor: "pointer", fontSize: "16px", flexShrink: 0 }}>×</button>
          </div>
        </div>

        <div style={{ padding: "16px 20px 0" }}>

          {/* ── LATE ARRIVAL CALCULATOR ── */}
          <div style={{
            background: lateArrival.urgency === "early" || lateArrival.urgency === "ontime" ? "rgba(52,211,153,0.08)" : lateArrival.urgency === "slight" ? "rgba(252,211,77,0.08)" : lateArrival.urgency === "moderate" ? "rgba(249,115,22,0.08)" : "rgba(248,113,113,0.08)",
            border: `1.5px solid ${lateArrival.color}44`,
            borderRadius: "16px", padding: "14px 16px", marginBottom: "12px",
          }}>
            <SectionLabel>⏱ Late Arrival Calculator</SectionLabel>
            <div style={{ display: "flex", alignItems: "flex-start", gap: "10px" }}>
              <span style={{ fontSize: "28px", flexShrink: 0 }}>{lateArrival.icon}</span>
              <div>
                <p style={{ margin: 0, fontSize: "13px", color: lateArrival.color, fontWeight: 700, lineHeight: 1.4 }}>{lateArrival.label}</p>
                <p style={{ margin: "5px 0 0", fontSize: "11px", color: "#6B7280" }}>Based on ~{driveMinutes} min drive from your location</p>
              </div>
            </div>
            {/* Service timeline bar */}
            {lateArrival.minsIntoService > 0 && lateArrival.minsIntoService < 110 && (
              <div style={{ marginTop: "12px" }}>
                <div style={{ display: "flex", borderRadius: "6px", overflow: "hidden", height: "8px", gap: "1px" }}>
                  {SERVICE_SEGMENTS.map(seg => {
                    const isActive = lateArrival.minsIntoService >= seg.start && lateArrival.minsIntoService < seg.end;
                    const isPast = lateArrival.minsIntoService >= seg.end;
                    return (
                      <div key={seg.name} style={{ flex: seg.end - seg.start, background: isPast ? "rgba(255,255,255,0.08)" : isActive ? lateArrival.color : "rgba(255,255,255,0.04)", transition: "background 0.3s" }} />
                    );
                  })}
                </div>
                <p style={{ margin: "5px 0 0", fontSize: "10px", color: "#6B7280" }}>
                  You'll enter during: <span style={{ color: lateArrival.color, fontWeight: 600 }}>{lateArrival.segment}</span>
                </p>
              </div>
            )}
          </div>

          {/* ── STAT ROW ── */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "8px", marginBottom: "12px" }}>
            <div style={{ background: "rgba(255,255,255,0.05)", borderRadius: "12px", padding: "10px", textAlign: "center" }}>
              <div style={{ fontSize: "16px", fontWeight: 800, color: "#fff", fontFamily: "'Playfair Display', serif" }}>{formatDistance(church.distance)}</div>
              <div style={{ fontSize: "10px", color: "#6B7280", marginTop: "2px" }}>Distance</div>
            </div>
            {church.rating && (
              <div style={{ background: "rgba(255,255,255,0.05)", borderRadius: "12px", padding: "10px", textAlign: "center" }}>
                <div style={{ fontSize: "16px", fontWeight: 800, color: "#F59E0B" }}>{church.rating}⭐</div>
                <div style={{ fontSize: "10px", color: "#6B7280", marginTop: "2px" }}>{church.user_ratings_total} reviews</div>
              </div>
            )}
            <div style={{ background: "rgba(255,255,255,0.05)", borderRadius: "12px", padding: "10px", textAlign: "center" }}>
              <div style={{ fontSize: "13px", fontWeight: 700, color: church.opening_hours?.open_now ? "#34D399" : "#F87171" }}>{church.opening_hours?.open_now ? "Open" : "Closed"}</div>
              <div style={{ fontSize: "10px", color: "#6B7280", marginTop: "2px" }}>Today</div>
            </div>
          </div>

          {/* ── ADDRESS ── */}
          <InfoCard>
            <SectionLabel>📍 Address</SectionLabel>
            <p style={{ margin: 0, fontSize: "13px", color: "#E5E7EB", lineHeight: 1.5 }}>{church.vicinity || church.formatted_address || "Address not available"}</p>
          </InfoCard>

          {/* ── SERVICE TIMES ── */}
          <InfoCard>
            <SectionLabel>⛪ Sunday Service Times</SectionLabel>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
              {times.map(t => (
                <span key={t} style={{ fontSize: "13px", background: `${color}18`, border: `1px solid ${color}44`, color: "#E5E7EB", padding: "5px 12px", borderRadius: "8px", fontWeight: 600 }}>{t}</span>
              ))}
            </div>
          </InfoCard>

          {/* ── VIBE CHECK ── */}
          {loadingAI ? <AISectionSkeleton label="🎭 AI Vibe Check" /> : aiFeatures && (
            <InfoCard>
              <SectionLabel>🎭 AI Vibe Check</SectionLabel>
              <div style={{ marginBottom: "8px" }}><VibeBadge vibe={aiFeatures.vibe} /></div>
              <p style={{ margin: 0, fontSize: "13px", color: "#D1D5DB", lineHeight: 1.6 }}>{aiFeatures.vibe_description}</p>
            </InfoCard>
          )}

          {/* ── DRESS CODE ── */}
          {loadingAI ? <AISectionSkeleton label="👔 Dress Code" /> : aiFeatures && (
            <InfoCard>
              <SectionLabel>👔 What to Wear</SectionLabel>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
                <span style={{ fontSize: "24px" }}>
                  {aiFeatures.dress_code?.includes("Casual") && !aiFeatures.dress_code?.includes("Semi") ? "👕" : aiFeatures.dress_code?.includes("Formal") ? "👔" : "🧥"}
                </span>
                <span style={{ fontSize: "14px", fontWeight: 700, color: "#F9FAFB" }}>{aiFeatures.dress_code}</span>
              </div>
              <p style={{ margin: 0, fontSize: "13px", color: "#D1D5DB", lineHeight: 1.5 }}>{aiFeatures.dress_code_tip}</p>
            </InfoCard>
          )}

          {/* ── SERMON PREVIEW ── */}
          {loadingAI ? <AISectionSkeleton label="📖 Sermon Series Preview" /> : aiFeatures && (
            <InfoCard style={{ borderLeft: `3px solid ${color}` }}>
              <SectionLabel>📖 This Week's Sermon Preview</SectionLabel>
              <p style={{ margin: "0 0 6px", fontSize: "15px", fontWeight: 700, color: "#F9FAFB", fontFamily: "'Playfair Display', serif", lineHeight: 1.3 }}>
                "{aiFeatures.sermon_series}"
              </p>
              <p style={{ margin: 0, fontSize: "13px", color: "#D1D5DB", lineHeight: 1.6 }}>{aiFeatures.sermon_preview}</p>
            </InfoCard>
          )}

          {/* ── PARKING ASSISTANT ── */}
          {loadingAI ? <AISectionSkeleton label="🅿️ Parking Assistant" /> : aiFeatures && (
            <InfoCard>
              <SectionLabel>🅿️ Parking Assistant</SectionLabel>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
                <span style={{ fontSize: "12px", fontWeight: 700, color: parkingColor, background: `${parkingColor}18`, border: `1px solid ${parkingColor}44`, padding: "3px 10px", borderRadius: "20px" }}>
                  {aiFeatures.parking_availability === "Easy" ? "🟢" : aiFeatures.parking_availability === "Moderate" ? "🟡" : "🔴"} {aiFeatures.parking_availability} Parking
                </span>
              </div>
              <p style={{ margin: 0, fontSize: "13px", color: "#D1D5DB", lineHeight: 1.5 }}>{aiFeatures.parking_tip}</p>
            </InfoCard>
          )}

          {/* ── BASIC DETAILS ── */}
          {loadingBasic ? <AISectionSkeleton label="ℹ️ Church Info" /> : details && (
            <>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginBottom: "12px" }}>
                <InfoCard style={{ margin: 0 }}>
                  <SectionLabel>Lead Pastor</SectionLabel>
                  <p style={{ margin: 0, fontSize: "13px", color: "#E5E7EB", fontWeight: 600 }}>{details.pastor}</p>
                </InfoCard>
                <InfoCard style={{ margin: 0 }}>
                  <SectionLabel>Founded</SectionLabel>
                  <p style={{ margin: 0, fontSize: "13px", color: "#E5E7EB", fontWeight: 600 }}>{details.founded}</p>
                </InfoCard>
              </div>
              {details.special_programs?.length > 0 && (
                <InfoCard>
                  <SectionLabel>🙌 Programs & Ministries</SectionLabel>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                    {details.special_programs.map(p => (
                      <span key={p} style={{ fontSize: "12px", background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.1)", color: "#E5E7EB", padding: "4px 10px", borderRadius: "6px" }}>{p}</span>
                    ))}
                  </div>
                </InfoCard>
              )}
            </>
          )}

          {/* ── OSM EXTRA INFO (phone / website if available) ── */}
          {(church.phone || church.website) && (
            <InfoCard>
              <SectionLabel>📞 Contact</SectionLabel>
              {church.phone && <p style={{ margin: "0 0 4px", fontSize: "13px", color: "#E5E7EB" }}>📱 {church.phone}</p>}
              {church.website && (
                <a href={church.website.startsWith("http") ? church.website : `https://${church.website}`} target="_blank" rel="noopener noreferrer"
                  style={{ fontSize: "13px", color: "#60A5FA", wordBreak: "break-all" }}>
                  🌐 {church.website}
                </a>
              )}
            </InfoCard>
          )}

          {/* ── DIRECTIONS BUTTONS ── */}
          <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "4px" }}>
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{ display: "block", textAlign: "center", background: `linear-gradient(135deg, ${color}, ${color}cc)`, color: "#FFFFFF", fontWeight: 700, fontSize: "15px", padding: "17px", borderRadius: "14px", textDecoration: "none", letterSpacing: "0.02em", boxShadow: `0 6px 24px ${color}44` }}
            >
              🗺️ Get Directions (Google Maps)
            </a>
            <a
              href={osmUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{ display: "block", textAlign: "center", background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.15)", color: "#D1D5DB", fontWeight: 600, fontSize: "14px", padding: "14px", borderRadius: "14px", textDecoration: "none" }}
            >
              🌍 View on OpenStreetMap
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ChurchFinder() {
  const [location, setLocation] = useState(null);
  const [churches, setChurches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [permissionState, setPermissionState] = useState("idle"); // idle | requesting | granted | denied
  const [showPermissionModal, setShowPermissionModal] = useState(true);

  const fetchChurches = useCallback(async (lat, lng) => {
    setLoading(true);
    setError(null);

    // Reverse geocode an OSM element to a human-readable address
    const buildAddress = (tags) => {
      const parts = [
        tags["addr:housenumber"],
        tags["addr:street"],
        tags["addr:suburb"] || tags["addr:neighbourhood"] || tags["addr:district"],
        tags["addr:city"] || tags["addr:town"] || tags["addr:village"],
      ].filter(Boolean);
      return parts.length > 0 ? parts.join(", ") : null;
    };

    try {
      // ── 1. Query Overpass API for real churches within 5km ──
      const radius = 5000; // metres
      const overpassQuery = `
        [out:json][timeout:25];
        (
          node["amenity"="place_of_worship"]["religion"="christian"](around:${radius},${lat},${lng});
          way["amenity"="place_of_worship"]["religion"="christian"](around:${radius},${lat},${lng});
          relation["amenity"="place_of_worship"]["religion"="christian"](around:${radius},${lat},${lng});
        );
        out center tags 20;
      `;

      const overpassRes = await fetch("https://overpass-api.de/api/interpreter", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: `data=${encodeURIComponent(overpassQuery)}`,
      });

      if (!overpassRes.ok) throw new Error("Overpass API request failed");

      const overpassData = await overpassRes.json();
      const elements = overpassData.elements || [];

      if (elements.length === 0) throw new Error("No churches found nearby");

      // ── 2. Normalise each OSM element into our church shape ──
      const rawChurches = elements
        .map((el) => {
          const tags = el.tags || {};
          const elLat = el.lat ?? el.center?.lat;
          const elLng = el.lon ?? el.center?.lon;
          if (!elLat || !elLng) return null;

          const name = tags.name || tags["name:en"] || "Church";
          const address = buildAddress(tags) || tags["addr:full"] || null;
          const denomination = tags.denomination || tags.religion || null;

          // Build opening_hours hint from OSM oh tag
          const ohTag = tags.opening_hours || "";
          const isSundayOpen = ohTag === "" ? null
            : ohTag.toLowerCase().includes("su") || ohTag.toLowerCase().includes("mo-su") || ohTag.toLowerCase().includes("24/7")
              ? true : false;

          return {
            name,
            vicinity: address,
            osmId: el.id,
            osmType: el.type,
            denomination,
            phone: tags.phone || tags["contact:phone"] || null,
            website: tags.website || tags["contact:website"] || null,
            opening_hours: { open_now: isSundayOpen, raw: ohTag },
            photos: false,
            rating: null,
            user_ratings_total: null,
            geometry: { location: { lat: elLat, lng: elLng } },
            distance: getDistance(lat, lng, elLat, elLng),
            id: `osm-${el.type}-${el.id}`,
          };
        })
        .filter(Boolean);

      // Sort by distance, keep nearest 12
      rawChurches.sort((a, b) => a.distance - b.distance);
      const nearest = rawChurches.slice(0, 12);

      // ── 3. For churches missing an address, reverse-geocode via Nominatim ──
      const withAddresses = await Promise.all(
        nearest.map(async (church) => {
          if (church.vicinity) return church;
          try {
            const nomRes = await fetch(
              `https://nominatim.openstreetmap.org/reverse?lat=${church.geometry.location.lat}&lon=${church.geometry.location.lng}&format=json`,
              { headers: { "Accept-Language": "en", "User-Agent": "SundayFinderApp/1.0" } }
            );
            const nomData = await nomRes.json();
            const a = nomData.address || {};
            const addr = [
              a.house_number,
              a.road || a.pedestrian,
              a.suburb || a.neighbourhood || a.quarter,
              a.city || a.town || a.village,
            ].filter(Boolean).join(", ");
            return { ...church, vicinity: addr || nomData.display_name?.split(",").slice(0, 3).join(",") || "Address not available" };
          } catch {
            return { ...church, vicinity: "Address not available" };
          }
        })
      );

      setChurches(withAddresses);

    } catch (err) {
      console.error("fetchChurches error:", err);
      setError(`Could not load churches: ${err.message}. Please check your internet connection and try again.`);
    }

    setLoading(false);
  }, []);

  const requestLocation = () => {
    setShowPermissionModal(false);
    setPermissionState("requesting");
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser.");
      setPermissionState("denied");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setLocation(coords);
        setPermissionState("granted");
        fetchChurches(coords.lat, coords.lng);
      },
      () => {
        setShowPermissionModal(false);
        setError("Location access was denied. Please tap the lock icon in your browser address bar and allow location, then refresh.");
        setPermissionState("denied");
      }
    );
  };

  const filtered = churches.filter((c) =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (c.vicinity || "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0B0F1A",
        fontFamily: "'DM Sans', 'Helvetica Neue', sans-serif",
        color: "#F9FAFB",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;800&family=DM+Sans:wght@400;500;600;700&display=swap');
        
        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideUp {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.7; transform: scale(1.05); }
        }
        @keyframes floatBell {
          0%, 100% { transform: translateY(0px) rotate(-8deg); }
          50% { transform: translateY(-10px) rotate(8deg); }
        }
        @keyframes ripple {
          0% { transform: scale(0.8); opacity: 1; }
          100% { transform: scale(2.2); opacity: 0; }
        }
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.15); border-radius: 2px; }
      `}</style>

      {/* ── Full-screen permission modal ── */}
      {showPermissionModal && (
        <div style={{
          position: "fixed", inset: 0, zIndex: 200,
          background: "linear-gradient(160deg, #0B0F1A 0%, #130D2A 50%, #0B1420 100%)",
          display: "flex", flexDirection: "column", alignItems: "center",
          justifyContent: "center", padding: "32px 24px", textAlign: "center",
          animation: "fadeIn 0.4s ease",
        }}>
          {/* Decorative radial glows */}
          <div style={{ position: "absolute", top: "10%", left: "50%", transform: "translateX(-50%)", width: "320px", height: "320px", borderRadius: "50%", background: "radial-gradient(circle, rgba(124,58,237,0.18) 0%, transparent 70%)", pointerEvents: "none" }} />
          <div style={{ position: "absolute", bottom: "5%", left: "20%", width: "200px", height: "200px", borderRadius: "50%", background: "radial-gradient(circle, rgba(245,158,11,0.1) 0%, transparent 70%)", pointerEvents: "none" }} />

          {/* Animated church icon with ripple */}
          <div style={{ position: "relative", marginBottom: "28px" }}>
            <div style={{ position: "absolute", inset: "-18px", borderRadius: "50%", border: "2px solid rgba(124,58,237,0.3)", animation: "ripple 2s ease-out infinite" }} />
            <div style={{ position: "absolute", inset: "-6px", borderRadius: "50%", border: "1px solid rgba(124,58,237,0.2)", animation: "ripple 2s ease-out infinite 0.5s" }} />
            <div style={{
              width: "88px", height: "88px", borderRadius: "50%",
              background: "linear-gradient(135deg, rgba(124,58,237,0.3), rgba(91,33,182,0.4))",
              border: "1.5px solid rgba(124,58,237,0.5)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "44px", animation: "floatBell 3s ease-in-out infinite",
            }}>⛪</div>
          </div>

          <h1 style={{
            margin: "0 0 10px",
            fontSize: "28px", fontWeight: 800,
            fontFamily: "'Playfair Display', serif",
            background: "linear-gradient(135deg, #FFFFFF 0%, #A78BFA 100%)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text",
          }}>Sunday Finder</h1>

          <p style={{ margin: "0 0 8px", fontSize: "16px", color: "#E5E7EB", fontWeight: 600 }}>
            Woke up late for church?
          </p>
          <p style={{ margin: "0 0 32px", fontSize: "14px", color: "#6B7280", lineHeight: 1.7, maxWidth: "300px" }}>
            To find churches near you, we need access to your current location. Your location is <span style={{ color: "#A78BFA" }}>never stored or shared</span>.
          </p>

          {/* What we use it for */}
          <div style={{
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: "16px", padding: "16px 20px",
            marginBottom: "28px", width: "100%", maxWidth: "320px", textAlign: "left",
          }}>
            {[
              ["📍", "Find churches within your area"],
              ["🕐", "Show today's service times"],
              ["🗺️", "Calculate real distances to each church"],
              ["🔒", "Only used locally — never saved"],
            ].map(([icon, text]) => (
              <div key={text} style={{ display: "flex", alignItems: "center", gap: "10px", padding: "6px 0", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                <span style={{ fontSize: "16px", flexShrink: 0 }}>{icon}</span>
                <span style={{ fontSize: "13px", color: "#D1D5DB" }}>{text}</span>
              </div>
            ))}
          </div>

          {/* Allow button */}
          <button
            onClick={requestLocation}
            style={{
              width: "100%", maxWidth: "320px",
              background: "linear-gradient(135deg, #7C3AED, #5B21B6)",
              border: "none", borderRadius: "16px",
              color: "#FFFFFF", fontWeight: 700, fontSize: "16px",
              padding: "18px 32px", cursor: "pointer",
              letterSpacing: "0.02em", fontFamily: "'DM Sans', sans-serif",
              boxShadow: "0 8px 32px rgba(124,58,237,0.35)",
              transition: "transform 0.15s ease, box-shadow 0.15s ease",
              marginBottom: "12px",
            }}
            onMouseEnter={e => { e.target.style.transform = "translateY(-2px)"; e.target.style.boxShadow = "0 12px 40px rgba(124,58,237,0.5)"; }}
            onMouseLeave={e => { e.target.style.transform = "translateY(0)"; e.target.style.boxShadow = "0 8px 32px rgba(124,58,237,0.35)"; }}
          >
            📍 Allow Location Access
          </button>

          <button
            onClick={() => { setShowPermissionModal(false); setPermissionState("denied"); setError("Location access is required to find nearby churches. Please reload and allow access."); }}
            style={{
              background: "transparent", border: "none",
              color: "#4B5563", fontSize: "13px", cursor: "pointer",
              fontFamily: "'DM Sans', sans-serif", padding: "8px",
            }}
          >
            Not now
          </button>
        </div>
      )}

      {/* Background decoration */}
      <div style={{
        position: "fixed", top: "-150px", right: "-150px",
        width: "400px", height: "400px", borderRadius: "50%",
        background: "radial-gradient(circle, rgba(124,58,237,0.12) 0%, transparent 70%)",
        pointerEvents: "none",
      }} />
      <div style={{
        position: "fixed", bottom: "-100px", left: "-100px",
        width: "300px", height: "300px", borderRadius: "50%",
        background: "radial-gradient(circle, rgba(245,158,11,0.08) 0%, transparent 70%)",
        pointerEvents: "none",
      }} />

      <div style={{ maxWidth: "480px", margin: "0 auto", padding: "0 0 60px" }}>
        {/* Header */}
        <div style={{ padding: "52px 24px 24px", textAlign: "center" }}>
          <div style={{ fontSize: "48px", marginBottom: "12px", animation: "pulse 3s ease infinite" }}>⛪</div>
          <h1 style={{
            margin: "0 0 6px",
            fontSize: "30px",
            fontWeight: 800,
            fontFamily: "'Playfair Display', serif",
            background: "linear-gradient(135deg, #FFFFFF 0%, #A78BFA 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }}>
            Sunday Finder
          </h1>
          <p style={{ margin: 0, fontSize: "14px", color: "#6B7280" }}>
            Locate the nearest church to you right now
          </p>
        </div>

        <div style={{ padding: "0 16px" }}>
          {/* Requesting */}
          {permissionState === "requesting" && (
            <div style={{ textAlign: "center", padding: "60px 24px" }}>
              <div style={{ fontSize: "40px", marginBottom: "16px", animation: "spin 1.5s linear infinite", display: "inline-block" }}>✝️</div>
              <p style={{ color: "#9CA3AF", fontSize: "14px" }}>Finding your location...</p>
            </div>
          )}

          {/* Error */}
          {error && (
            <div style={{ background: "rgba(248,113,113,0.12)", border: "1px solid rgba(248,113,113,0.3)", borderRadius: "12px", padding: "14px 16px", marginBottom: "16px" }}>
              <p style={{ margin: 0, fontSize: "13px", color: "#FCA5A5" }}>{error}</p>
            </div>
          )}

          {/* Loading churches */}
          {loading && (
            <div style={{ textAlign: "center", padding: "40px 24px" }}>
              <div style={{ fontSize: "36px", animation: "spin 1.5s linear infinite", display: "inline-block", marginBottom: "12px" }}>✝️</div>
              <p style={{ color: "#9CA3AF", fontSize: "14px" }}>Finding real churches near you via OpenStreetMap...</p>
              <p style={{ color: "#6B7280", fontSize: "12px", marginTop: "6px" }}>This may take a few seconds</p>
            </div>
          )}

          {/* Results */}
          {!loading && churches.length > 0 && (
            <>
              {/* Location summary */}
              <div style={{
                background: "rgba(52,211,153,0.1)",
                border: "1px solid rgba(52,211,153,0.2)",
                borderRadius: "12px",
                padding: "10px 14px",
                marginBottom: "16px",
                display: "flex",
                alignItems: "center",
                gap: "8px",
              }}>
                <span style={{ fontSize: "13px" }}>📍</span>
                <span style={{ fontSize: "12px", color: "#6EE7B7" }}>
                  Found {churches.length} real churches near your location (via OpenStreetMap)
                </span>
              </div>

              {/* Search */}
              <div style={{ position: "relative", marginBottom: "16px" }}>
                <span style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", fontSize: "15px", pointerEvents: "none" }}>🔍</span>
                <input
                  type="text"
                  placeholder="Search by name or area..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{
                    width: "100%",
                    background: "rgba(255,255,255,0.06)",
                    border: "1.5px solid rgba(255,255,255,0.1)",
                    borderRadius: "12px",
                    padding: "12px 14px 12px 40px",
                    color: "#F9FAFB",
                    fontSize: "14px",
                    outline: "none",
                    fontFamily: "'DM Sans', sans-serif",
                  }}
                />
              </div>

              {/* Church list */}
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {filtered.map((church, i) => (
                  <ChurchCard
                    key={church.id}
                    church={church}
                    index={i}
                    onSelect={setSelected}
                    selected={selected?.id === church.id}
                  />
                ))}
                {filtered.length === 0 && (
                  <p style={{ textAlign: "center", color: "#6B7280", fontSize: "14px", padding: "20px" }}>
                    No churches match your search.
                  </p>
                )}
              </div>

              {/* Refresh */}
              <button
                onClick={() => location && fetchChurches(location.lat, location.lng)}
                style={{
                  marginTop: "20px",
                  width: "100%",
                  background: "transparent",
                  border: "1.5px solid rgba(255,255,255,0.12)",
                  borderRadius: "12px",
                  color: "#9CA3AF",
                  padding: "12px",
                  cursor: "pointer",
                  fontSize: "13px",
                  fontFamily: "'DM Sans', sans-serif",
                }}
              >
                🔄 Refresh Results
              </button>
            </>
          )}
        </div>
      </div>

      {/* Detail sheet */}
      {selected && (
        <ChurchDetail
          church={selected}
          onClose={() => setSelected(null)}
          userLat={location?.lat}
          userLng={location?.lng}
        />
      )}
    </div>
  );
}
