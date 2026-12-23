import { useEffect, useMemo, useState } from "react";
import {
  Award, Bell, CalendarDays, Check, ChevronDown, Download, GraduationCap,
  Lock, LogIn, LogOut, Megaphone, MessageCircle, Search, Send, ShieldCheck, Sparkles, Star, Trash2,
  Trophy, UserPlus, Users, Volume2, X,
} from "lucide-react";
import { BOOKLET_MERGED_65_94, BOOKLET_NEW_65_94 } from "./booklet65";
import { BOOKLET_NEW_101_103 } from "./booklet101";
import { BOOKLET_NEW_104_106 } from "./booklet104";
import { BOOKLET_NEW_107_109 } from "./booklet107";
import { BOOKLET_NEW_110_112 } from "./booklet110";

/* ================= shared record types ================= */
export type Candidate = {
  id: string; name: string; father: string; dob: string; caste: string;
  cls: string; mobile: string; cnic4: string; avatar: string; color: string;
  status: "Active" | "Inactive"; joinDate: string;
  admitted?: boolean; unlockedDay?: number; course?: number; password?: string;
};
export type NotificationItem = { id: string; text: string; date: string; time: string };
export type TestRecord = {
  id: string; candidate: string; candidateId: string; topic: string;
  score: number; total: number; date: string; time: string;
};
export type ChatMessage = {
  id: string; name: string; avatar: string; color: string; role: string;
  text: string; date: string; time: string;
};
export type Session = { kind: "candidate" | "admin"; candidateId?: string } | null;

export async function api(action: string, args: Record<string, unknown>) {
  const res = await fetch("actions", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ action, args }),
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json || json.error) throw new Error(json?.error || "Request failed");
  return json.data;
}
export async function listCollection<T>(collection: string): Promise<T[]> {
  const data = await api("records.list", { collection });
  return (data.records as { id: string; value: Record<string, unknown> }[]).map(
    (r) => ({ id: r.id, ...r.value }) as T,
  );
}

export const AVATARS = ["🎓", "📚", "⭐", "🌙", "🦁", "🌸", "🚀", "🏏", "🎨", "🦋", "🍎", "✏️"];
export const AVATAR_COLORS = ["#0a7a4b", "#0891b2", "#7c3aed", "#db2777", "#ea580c", "#0369a1", "#65a30d", "#b45309"];
export const CLASSES = ["KG", "Class 1", "Class 2", "Class 3", "Class 4", "Class 5", "Class 6", "Class 7", "Class 8", "Class 9", "Class 10", "Class 11", "Class 12"];
export const levelForClass = (cls: string): number => {
  if (cls === "KG" || /^Class [1-3]$/.test(cls)) return 1;
  if (/^Class [45]$/.test(cls)) return 2;
  if (/^Class [678]$/.test(cls)) return 3;
  if (/^Class (9|10)$/.test(cls)) return 4;
  return 5;
};
export const LEVEL_LABELS = ["", "Level 1 · KG–Class 3", "Level 2 · Class 4–5", "Level 3 · Class 6–8", "Level 4 · Class 9–10", "Youngers · Class 11+"];

export function Avatar({ avatar, color, name, size = 52 }: { avatar?: string; color?: string; name: string; size?: number }) {
  return (
    <span
      className="flex shrink-0 flex-col items-center justify-center rounded-full font-extrabold text-white shadow"
      style={{ width: size, height: size, background: color || "#0a7a4b", fontSize: size * 0.42, lineHeight: 1 }}
      aria-hidden="true"
    >
      <span>{avatar || "🎓"}</span>
      <span style={{ fontSize: Math.max(10, size * 0.24) }}>{(name || "?").trim().charAt(0).toUpperCase()}</span>
    </span>
  );
}

const escHtml = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string));

export function downloadRecordFile(c: Candidate, records: TestRecord[]) {
  const mine = records.filter((r) => r.candidateId === c.id || r.candidate.toLowerCase() === c.name.toLowerCase());
  const best = mine.length ? Math.max(...mine.map((r) => Math.round((r.score / Math.max(1, r.total)) * 100))) : 0;
  const avg = mine.length ? Math.round(mine.reduce((s, r) => s + (r.score / Math.max(1, r.total)) * 100, 0) / mine.length) : 0;
  const rows = mine.map((r, i) =>
    `<tr><td>${i + 1}</td><td>${escHtml(r.topic)}</td><td>${r.score}/${r.total}</td><td>${Math.round((r.score / Math.max(1, r.total)) * 100)}%</td><td>${escHtml(r.date)}</td><td>${escHtml(r.time)}</td></tr>`).join("");
  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${escHtml(c.name)} — Record</title>
<style>body{font-family:Arial,sans-serif;background:#fff8e7;color:#17301f;margin:0;padding:24px}.card{max-width:820px;margin:auto;background:#fffdf6;border:3px solid #0a7a4b;border-radius:24px;padding:28px}h1{color:#065c38;margin:0}table{width:100%;border-collapse:collapse;margin-top:14px}td,th{border:1px solid #e7dcc0;padding:9px;text-align:left}th{background:#e2f4e7}.grid{display:grid;grid-template-columns:1fr 1fr;gap:8px 24px;margin-top:16px}@media(max-width:600px){.grid{grid-template-columns:1fr}}</style></head>
<body><div class="card"><p style="font-weight:bold;color:#b45309">JOJO TUITION CENTER · 03413113193</p>
<h1>${escHtml(c.avatar)} ${escHtml(c.name)} — Proforma &amp; Record</h1>
<div class="grid">
<p><b>Father Name:</b> ${escHtml(c.father)}</p><p><b>Date of Birth:</b> ${escHtml(c.dob)}</p>
<p><b>Caste:</b> ${escHtml(c.caste)}</p><p><b>Class:</b> ${escHtml(c.cls)}</p>
<p><b>Mobile:</b> ${escHtml(c.mobile)}</p><p><b>CNIC Last 4 Digits:</b> ****${escHtml(c.cnic4)}</p>
<p><b>Status:</b> ${escHtml(c.status)}</p><p><b>Join Date:</b> ${escHtml(c.joinDate)}</p>
<p><b>Total Tests:</b> ${mine.length}</p><p><b>Best Score:</b> ${best}% · <b>Average:</b> ${avg}%</p></div>
<h2>Test Records</h2>${mine.length ? `<table><tr><th>#</th><th>Topic / Set</th><th>Score</th><th>%</th><th>Date</th><th>Time</th></tr>${rows}</table>` : "<p>No test records yet.</p>"}
<p style="color:#5c6f60">Downloaded ${escHtml(new Date().toLocaleString())} · JOJO TUITION CENTER</p></div></body></html>`;
  const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `${c.name.replace(/[^\w-]+/g, "_")}-proforma-record.html`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function Proforma({ c, records }: { c: Candidate; records: TestRecord[] }) {
  const mine = records.filter((r) => r.candidateId === c.id || r.candidate.toLowerCase() === c.name.toLowerCase());
  const best = mine.length ? Math.max(...mine.map((r) => Math.round((r.score / Math.max(1, r.total)) * 100))) : 0;
  const avg = mine.length ? Math.round(mine.reduce((s, r) => s + (r.score / Math.max(1, r.total)) * 100, 0) / mine.length) : 0;
  const rows: [string, string][] = [
    ["Candidate Name", c.name], ["Father Name", c.father], ["Date of Birth", c.dob],
    ["Caste", c.caste], ["Class", c.cls], ["Mobile Number", c.mobile],
    ["CNIC Last 4 Digits", `****${c.cnic4}`], ["Status", c.status], ["Join Date", c.joinDate],
    ["Admission (ECE/KG)", c.admitted ? "✅ Admitted" : "⏳ Pending Admission"],
    ["Admission Fee", "Rs. 1,500"],
    ["Booklet Topics Unlocked", `${c.admitted ? Math.max(1, c.unlockedDay || 1) : 1} / ${BOOKLET.length}`],
    ["Total Tests", String(mine.length)], ["Best Score", `${best}%`], ["Average", `${avg}%`],
  ];
  return (
    <div className="overflow-hidden rounded-[1.75rem] bg-[var(--surface)] shadow-sm ring-2 ring-[var(--green)]">
      <div className="hero-pattern flex flex-wrap items-center gap-4 px-5 py-5 text-white">
        <Avatar avatar={c.avatar} color={c.color} name={c.name} size={76} />
        <div className="min-w-0">
          <p className="text-sm font-extrabold uppercase tracking-widest text-[var(--marigold)]">Student Proforma · JOJO TUITION CENTER</p>
          <p className="text-[clamp(1.5rem,6vw,2.2rem)] font-extrabold leading-tight [overflow-wrap:anywhere]">{c.name}</p>
          <p className="font-bold text-white/90">{c.cls} · <span className={c.status === "Active" ? "text-green-200" : "text-red-200"}>{c.status}</span></p>
        </div>
        <button onClick={() => downloadRecordFile(c, records)} className="ml-auto flex items-center gap-2 rounded-full bg-[var(--marigold)] px-4 py-2.5 font-extrabold text-[#4a3200] shadow transition active:scale-95">
          <Download size={17} /> Download Record
        </button>
      </div>
      <dl className="grid gap-x-6 gap-y-3 px-5 py-5 sm:grid-cols-2">
        {rows.map(([k, v]) => (
          <div key={k} className="flex items-baseline justify-between gap-3 border-b border-dashed border-[var(--line)] pb-2">
            <dt className="shrink-0 font-bold text-[var(--muted)]">{k}</dt>
            <dd className="text-right font-extrabold [overflow-wrap:anywhere]">{v || "—"}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function RecordList({ records }: { records: TestRecord[] }) {
  if (!records.length) return <p className="rounded-3xl bg-white px-5 py-8 text-center font-bold text-[var(--muted)] ring-1 ring-[var(--line)]">No test records yet. Test ڏيو، record هتي saved ٿيندو.</p>;
  return (
    <ol className="space-y-2.5">
      {records.map((r, i) => {
        const pct = Math.round((r.score / Math.max(1, r.total)) * 100);
        return (
          <li key={r.id} className="flex flex-wrap items-center gap-3 rounded-3xl bg-[var(--surface)] px-4 py-3 shadow-sm ring-1 ring-[var(--line)]">
            <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-extrabold text-white ${pct >= 70 ? "bg-[var(--green)]" : pct >= 40 ? "bg-[#d97706]" : "bg-[#dc2626]"}`}>{pct}%</span>
            <div className="min-w-0 flex-1">
              <p className="font-extrabold leading-snug [overflow-wrap:anywhere]">{i + 1}. {r.candidate} — {r.topic}</p>
              <p className="text-sm font-bold text-[var(--muted)]">Score {r.score}/{r.total} · {r.date} · {r.time}</p>
            </div>
            <Trophy size={20} className={pct >= 70 ? "text-[var(--marigold)]" : "text-[var(--line)]"} />
          </li>
        );
      })}
    </ol>
  );
}

/* ================= AUTH / HOME ================= */
export function AuthPanel(props: {
  candidates: Candidate[]; session: Session; current?: Candidate;
  onLoginCandidate: (c: Candidate) => void; onAdmin: () => void;
  onSignup: (v: Omit<Candidate, "id">) => Promise<string | null>;
  onLogout: () => void; go: (v: string) => void;
}) {
  const [tab, setTab] = useState<"login" | "signup" | "admin">("login");
  const [loginId, setLoginId] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [f, setF] = useState({ name: "", father: "", dob: "", caste: "", cls: "KG", mobile: "", cnic4: "", avatar: "🎓", color: AVATAR_COLORS[0] });
  const [pw, setPw] = useState("");
  const [loginPw, setLoginPw] = useState("");
  const set = (k: keyof typeof f, v: string) => setF((s) => ({ ...s, [k]: v }));
  const field = "w-full rounded-2xl bg-white px-4 py-3 font-semibold ring-1 ring-[var(--line)] outline-none focus:ring-2 focus:ring-[var(--green)]";

  const signup = async () => {
    setMsg(null);
    if (!f.name.trim() || !f.father.trim() || !f.dob || !f.caste.trim() || !f.cls || !f.mobile.trim() || !f.cnic4.trim()) {
      setMsg("سڀ خانا لازمي آهن — Name, Father, Date of Birth, Caste, Class, Mobile, CNIC Last 4 Digits."); return;
    }
    if (!/^\d{4}$/.test(f.cnic4.trim())) { setMsg("CNIC جا صرف آخري 4 انگ لکو (مثال: 1234). پورو CNIC نه لکو."); return; }
    if (f.mobile.replace(/\D/g, "").length < 10) { setMsg("Mobile number صحيح لکو (گهٽ ۾ گهٽ 10 انگ)."); return; }
    if (pw.trim().length < 4) { setMsg("Password گهٽ ۾ گهٽ 4 اکر جو رکو."); return; }
    if (props.candidates.some((c) => c.name.trim().toLowerCase() === f.name.trim().toLowerCase())) {
      setMsg("هي نالو اڳ ۾ موجود آهي. Candidate Login مان داخل ٿيو."); return;
    }
    setBusy(true);
    const err = await props.onSignup({
      name: f.name.trim(), father: f.father.trim(), dob: f.dob, caste: f.caste.trim(),
      cls: f.cls, mobile: f.mobile.trim(), cnic4: f.cnic4.trim(), avatar: f.avatar,
      color: f.color, status: "Active", joinDate: new Date().toLocaleDateString("en-GB"),
      admitted: false, unlockedDay: 0, course: levelForClass(f.cls), password: pw.trim(),
    });
    setBusy(false);
    if (err) setMsg(err);
  };

  if (props.session) {
    const isAdmin = props.session.kind === "admin";
    return (
      <section className="pop mt-6 rounded-[1.75rem] bg-[var(--surface)] p-5 shadow-sm ring-1 ring-[var(--line)] sm:p-7">
        <div className="flex flex-wrap items-center gap-4">
          <Avatar avatar={isAdmin ? "👑" : props.current?.avatar} color={isAdmin ? "#b45309" : props.current?.color} name={isAdmin ? "Nadeem" : props.current?.name || "?"} size={72} />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-extrabold uppercase tracking-widest text-[var(--green)]">{isAdmin ? "Admin View" : "Candidate"}</p>
            <h2 className="text-3xl font-extrabold [overflow-wrap:anywhere]">{isAdmin ? "Nadeem" : props.current?.name}</h2>
            <p className="font-bold text-[var(--muted)]">{isAdmin ? "Dashboard, candidates, records & chatroom" : `${props.current?.cls} · ${props.current?.status}`}</p>
          </div>
          <button onClick={props.onLogout} className="flex items-center gap-2 rounded-full bg-[#dc2626] px-5 py-3 font-extrabold text-white shadow transition active:scale-95">
            <LogOut size={17} /> Sign Out / Log Out
          </button>
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          <button onClick={() => props.go(isAdmin ? "admin" : "profile")} className="rounded-full bg-[var(--green)] px-5 py-3 font-extrabold text-white shadow">{isAdmin ? "📊 Admin Dashboard" : "🗂️ My Dashboard / Proforma"}</button>
          <button onClick={() => props.go("words")} className="rounded-full bg-white px-5 py-3 font-extrabold ring-1 ring-[var(--line)]">📚 10000 Words</button>
          <button onClick={() => props.go("booklet")} className="rounded-full bg-white px-5 py-3 font-extrabold ring-1 ring-[var(--line)]">🎒 English Booklet</button>
          <button onClick={() => props.go("sindhi")} className="sd rounded-full bg-white px-5 py-2 text-lg font-bold ring-1 ring-[var(--line)]" dir="rtl" lang="sd">سنڌي سيڪشن</button>
          <button onClick={() => props.go("chat")} className="rounded-full bg-white px-5 py-3 font-extrabold ring-1 ring-[var(--line)]">💬 Chatroom</button>
        </div>
      </section>
    );
  }

  return (
    <section className="pop mt-6 rounded-[1.75rem] bg-[var(--surface)] p-5 shadow-sm ring-1 ring-[var(--line)] sm:p-7">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Login and sign up">
        {([["login", "👤 Candidate Login"], ["signup", "🆕 Sign Up"], ["admin", "👑 Admin Login"]] as const).map(([t, label]) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => { setTab(t); setMsg(null); }}
            className={`rounded-full px-4 py-2.5 font-extrabold transition active:scale-95 ${tab === t ? "bg-[var(--green)] text-white shadow" : "bg-white text-[var(--green-dark)] ring-1 ring-[var(--line)]"}`}>
            {label}
          </button>
        ))}
      </div>

      <p className="mt-4 rounded-2xl bg-amber-50 px-4 py-3 font-bold text-amber-900 ring-1 ring-amber-200">
        هي shared app آهي — link وارن سڀني کي saved record نظر اچي ٿو. اصل / private password استعمال نه ڪريو،
        پورو CNIC نه لکو (صرف آخري 4 انگ). Photo upload available ناهي، ان ڪري avatar emoji + رنگ profile pic آهي.
      </p>
      {msg && <p className="mt-3 rounded-2xl bg-red-50 px-4 py-3 font-bold text-red-700 ring-1 ring-red-200" role="status">{msg}</p>}

      {tab === "login" && (
        <div className="mt-5">
          <h2 className="text-2xl font-extrabold">Candidate Login</h2>
          {props.candidates.length === 0 ? (
            <p className="mt-3 font-bold text-[var(--muted)]">اڃا ڪو candidate account ناهي. پهريان Sign Up ڪريو.</p>
          ) : (
            <>
              <label className="mt-3 block font-extrabold">Name of Candidate
                <select value={loginId} onChange={(e) => setLoginId(e.target.value)} className={`${field} mt-1`}>
                  <option value="">— پنهنجو نالو چونڊيو —</option>
                  {props.candidates.map((c) => <option key={c.id} value={c.id}>{c.avatar} {c.name} ({c.cls}) — {c.status}</option>)}
                </select>
              </label>
              {props.candidates.find((x) => x.id === loginId)?.password && (
                <label className="mt-3 block font-extrabold">Password
                  <input type="password" value={loginPw} onChange={(e) => setLoginPw(e.target.value)} placeholder="Password" className={`${field} mt-1`} />
                </label>
              )}
              <div className="mt-3 flex flex-wrap gap-2">
                {props.candidates.slice(0, 12).map((c) => (
                  <button key={c.id} onClick={() => setLoginId(c.id)} className={`flex items-center gap-2 rounded-full py-1.5 pl-1.5 pr-3 font-bold ring-1 transition ${loginId === c.id ? "bg-[var(--green-soft)] ring-[var(--green)]" : "bg-white ring-[var(--line)]"}`}>
                    <Avatar avatar={c.avatar} color={c.color} name={c.name} size={34} /> {c.name}
                  </button>
                ))}
              </div>
              <button
                onClick={() => {
                  const c = props.candidates.find((x) => x.id === loginId);
                  if (!c) { setMsg("پهريان پنهنجو نالو چونڊيو."); return; }
                  if (c.password && c.password !== loginPw) { setMsg("Password غلط آهي. ٻيهر ڪوشش ڪريو يا admin کان پڇو."); return; }
                  props.onLoginCandidate(c);
                }}
                className="mt-5 flex items-center gap-2 rounded-full bg-[var(--green)] px-8 py-3.5 text-lg font-extrabold text-white shadow transition active:scale-95">
                <LogIn size={19} /> Login
              </button>
            </>
          )}
        </div>
      )}

      {tab === "signup" && (
        <div className="mt-5">
          <h2 className="text-2xl font-extrabold">Create Account <span className="sd text-xl text-[var(--green-dark)]" dir="rtl" lang="sd">اڪائونٽ ٺاهيو</span></h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="font-extrabold">Candidate Name *<input value={f.name} onChange={(e) => set("name", e.target.value)} placeholder="Name of Candidate" className={`${field} mt-1`} /></label>
            <label className="font-extrabold">Father Name *<input value={f.father} onChange={(e) => set("father", e.target.value)} placeholder="Father's Name" className={`${field} mt-1`} /></label>
            <label className="font-extrabold">Date of Birth *<input type="date" value={f.dob} onChange={(e) => set("dob", e.target.value)} className={`${field} mt-1`} /></label>
            <label className="font-extrabold">Caste *<input value={f.caste} onChange={(e) => set("caste", e.target.value)} placeholder="Caste / ذات" className={`${field} mt-1`} /></label>
            <label className="font-extrabold">Class *
              <select value={f.cls} onChange={(e) => set("cls", e.target.value)} className={`${field} mt-1`}>
                {CLASSES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </label>
            <label className="font-extrabold sm:col-span-2">Password * <span className="text-red-600">(login لاءِ، گهٽ ۾ گهٽ 4 اکر)</span>
              <input value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Password" className={`${field} mt-1`} />
            </label>
            <label className="font-extrabold">Mobile Number *<input inputMode="tel" value={f.mobile} onChange={(e) => set("mobile", e.target.value)} placeholder="03xx-xxxxxxx" className={`${field} mt-1`} /></label>
            <label className="font-extrabold sm:col-span-2">CNIC Last 4 Digits only * <span className="text-red-600">(full CNIC na likho)</span>
              <input inputMode="numeric" maxLength={4} value={f.cnic4} onChange={(e) => set("cnic4", e.target.value.replace(/\D/g, ""))} placeholder="مثال: 1234" className={`${field} mt-1 tracking-[.4em]`} />
            </label>
          </div>
          <p className="mt-5 font-extrabold">Profile Pic — Avatar Emoji چونڊيو *</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {AVATARS.map((a) => (
              <button key={a} onClick={() => set("avatar", a)} aria-label={`Avatar ${a}`} aria-pressed={f.avatar === a}
                className={`flex h-12 w-12 items-center justify-center rounded-full text-2xl ring-2 transition active:scale-90 ${f.avatar === a ? "bg-[var(--green-soft)] ring-[var(--green)]" : "bg-white ring-[var(--line)]"}`}>{a}</button>
            ))}
          </div>
          <p className="mt-4 font-extrabold">Avatar Colour *</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {AVATAR_COLORS.map((c) => (
              <button key={c} onClick={() => set("color", c)} aria-label={`Avatar colour ${c}`} aria-pressed={f.color === c}
                className={`h-10 w-10 rounded-full ring-2 ring-offset-2 transition active:scale-90 ${f.color === c ? "ring-[var(--ink)]" : "ring-transparent"}`} style={{ background: c }} />
            ))}
            <span className="ml-2 flex items-center gap-2 font-bold text-[var(--muted)]">Preview: <Avatar avatar={f.avatar} color={f.color} name={f.name || "Candidate"} size={52} /></span>
          </div>
          <button onClick={signup} disabled={busy} className="mt-6 flex items-center gap-2 rounded-full bg-[var(--marigold)] px-8 py-3.5 text-lg font-extrabold text-[#4a3200] shadow transition active:scale-95 disabled:opacity-50">
            <UserPlus size={19} /> {busy ? "Saving…" : "Create Account"}
          </button>
        </div>
      )}

      {tab === "admin" && (
        <div className="mt-5">
          <h2 className="text-2xl font-extrabold">Admin Login — Nadeem</h2>
          <p className="mt-2 max-w-xl font-bold text-[var(--muted)]">
            هي Admin View آهي. Shared app ۾ password واري اصل security ناهي، ان ڪري هتي password نه ورتو وڃي ٿو ۽ نه saved ٿئي ٿو.
            Admin dashboard ۾ سڀ candidates، Active/Inactive، proforma ۽ test records آهن.
          </p>
          <button onClick={props.onAdmin} className="mt-4 flex items-center gap-2 rounded-full bg-[#b45309] px-8 py-3.5 text-lg font-extrabold text-white shadow transition active:scale-95">
            <ShieldCheck size={19} /> Open Admin Dashboard — Nadeem
          </button>
        </div>
      )}

      <button onClick={() => props.go("words")} className="mt-6 font-extrabold text-[var(--green-dark)] underline underline-offset-4">
        Login کان سواءِ 10000 Words ڏسو →
      </button>
    </section>
  );
}

/* ================= ADMIN DASHBOARD ================= */
export function AdminDashboard(props: {
  candidates: Candidate[]; records: TestRecord[]; notifications: NotificationItem[];
  onToggle: (c: Candidate) => Promise<void>; onDelete: (c: Candidate) => Promise<void>;
  onAdmissionToggle: (c: Candidate) => Promise<void>;
  onSetPassword: (c: Candidate, password: string) => Promise<void>;
  onSendNotification: (text: string) => Promise<string | null>;
  onDeleteNotification: (n: NotificationItem) => Promise<void>;
}) {
  const [q, setQ] = useState("");
  const [openId, setOpenId] = useState("");
  const [confirmId, setConfirmId] = useState("");
  const [busyId, setBusyId] = useState("");
  const [notifText, setNotifText] = useState("");
  const [notifBusy, setNotifBusy] = useState(false);
  const [pwId, setPwId] = useState("");
  const [pwVal, setPwVal] = useState("");
  const [notifMsg, setNotifMsg] = useState<string | null>(null);
  const list = props.candidates.filter((c) => c.name.toLowerCase().includes(q.trim().toLowerCase()));
  const active = props.candidates.filter((c) => c.status === "Active").length;
  const admitted = props.candidates.filter((c) => c.admitted).length;
  const stats: [string, number, string][] = [
    ["👥 Total Candidates", props.candidates.length, "#0369a1"],
    ["✅ Active", active, "#0a7a4b"],
    ["⛔ Inactive", props.candidates.length - active, "#dc2626"],
    ["🎓 Admitted (Rs.1500)", admitted, "#ea580c"],
    ["📝 Total Tests", props.records.length, "#7c3aed"],
  ];
  return (
    <section className="mt-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {stats.map(([label, n, color]) => (
          <div key={label} className="rounded-[1.5rem] bg-[var(--surface)] px-4 py-4 shadow-sm ring-1 ring-[var(--line)]" style={{ borderTop: `6px solid ${color}` }}>
            <p className="text-[clamp(1.8rem,7vw,2.6rem)] font-extrabold leading-none" style={{ color }}>{n}</p>
            <p className="mt-1 font-extrabold">{label}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-8 flex items-center gap-2 text-2xl font-extrabold"><Users size={24} className="text-[var(--green)]" /> Candidates</h2>
      <label className="mt-3 flex items-center gap-2 rounded-2xl bg-white px-4 ring-1 ring-[var(--line)]">
        <Search size={19} className="shrink-0 text-[var(--green)]" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search candidate by name…" aria-label="Search candidate by name" className="w-full bg-transparent py-3 font-semibold outline-none" />
        {q && <button onClick={() => setQ("")} aria-label="Clear candidate search" className="rounded-full bg-[var(--green-soft)] p-1.5"><X size={15} /></button>}
      </label>

      {list.length === 0 ? (
        <p className="mt-4 rounded-3xl bg-white px-5 py-8 text-center font-bold text-[var(--muted)] ring-1 ring-[var(--line)]">ڪو candidate نه مليو.</p>
      ) : (
        <div className="mt-4 space-y-3">
          {list.map((c) => (
            <article key={c.id} className="rounded-[1.5rem] bg-[var(--surface)] p-4 shadow-sm ring-1 ring-[var(--line)]" style={{ borderLeft: `6px solid ${c.status === "Active" ? "#0a7a4b" : "#dc2626"}` }}>
              <div className="flex flex-wrap items-center gap-3">
                <Avatar avatar={c.avatar} color={c.color} name={c.name} size={58} />
                <div className="min-w-0 flex-1">
                  <p className="text-xl font-extrabold leading-tight [overflow-wrap:anywhere]">{c.name} <span className={`ml-1 rounded-full px-2.5 py-0.5 align-middle text-xs font-extrabold text-white ${c.status === "Active" ? "bg-[var(--green)]" : "bg-[#dc2626]"}`}>{c.status}</span></p>
                  <p className="text-sm font-bold text-[var(--muted)] [overflow-wrap:anywhere]">
                    Father: {c.father} · DOB: {c.dob} · Caste: {c.caste} · {c.cls}<br />
                    📱 {c.mobile} · CNIC ****{c.cnic4} · Joined {c.joinDate}<br />
                    🎓 {LEVEL_LABELS[c.course || levelForClass(c.cls)]} · 🔑 Password: <b>{c.password || "not set"}</b><br />
                    {c.admitted ? "✅ Admitted · Fee Rs. 1,500 paid" : "⏳ Pending Admission · Fee Rs. 1,500"} · Topics unlocked {c.admitted ? Math.max(1, c.unlockedDay || 1) : 1}/{BOOKLET.length}
                  </p>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button disabled={busyId === c.id} onClick={async () => { setBusyId(c.id); await props.onToggle(c); setBusyId(""); }}
                  className={`rounded-full px-4 py-2 font-extrabold text-white shadow transition active:scale-95 disabled:opacity-50 ${c.status === "Active" ? "bg-[#dc2626]" : "bg-[var(--green)]"}`}>
                  {c.status === "Active" ? "⛔ Make Inactive" : "✅ Make Active"}
                </button>
                <button disabled={busyId === c.id} onClick={async () => { setBusyId(c.id); await props.onAdmissionToggle(c); setBusyId(""); }}
                  className={`rounded-full px-4 py-2 font-extrabold text-white shadow transition active:scale-95 disabled:opacity-50 ${c.admitted ? "bg-[#92400e]" : "bg-[#ea580c]"}`}>
                  {c.admitted ? "Un-admit" : "💰 Mark Paid & Admit"}
                </button>
                <button onClick={() => { setPwId(pwId === c.id ? "" : c.id); setPwVal(c.password || ""); }} className="rounded-full bg-white px-4 py-2 font-extrabold ring-1 ring-[var(--line)]">🔑 Password</button>
                {pwId === c.id && (
                  <span className="flex w-full items-center gap-2">
                    <input value={pwVal} onChange={(e) => setPwVal(e.target.value)} className="min-w-0 flex-1 rounded-full bg-white px-4 py-2 font-bold ring-1 ring-[var(--line)]" />
                    <button onClick={async () => { if (pwVal.trim().length < 4) return; await props.onSetPassword(c, pwVal.trim()); setPwId(""); }} className="rounded-full bg-[var(--green)] px-4 py-2 font-extrabold text-white">Save</button>
                  </span>
                )}
                <button onClick={() => setOpenId(openId === c.id ? "" : c.id)} className="flex items-center gap-1 rounded-full bg-white px-4 py-2 font-extrabold ring-1 ring-[var(--line)]">
                  🗂️ View Proforma <ChevronDown size={16} className={openId === c.id ? "rotate-180 transition" : "transition"} />
                </button>
                <button onClick={() => downloadRecordFile(c, props.records)} className="flex items-center gap-1.5 rounded-full bg-[var(--marigold)] px-4 py-2 font-extrabold text-[#4a3200] shadow">
                  <Download size={16} /> Download
                </button>
                {confirmId === c.id ? (
                  <>
                    <button disabled={busyId === c.id} onClick={async () => { setBusyId(c.id); await props.onDelete(c); setBusyId(""); setConfirmId(""); }}
                      className="rounded-full bg-[#dc2626] px-4 py-2 font-extrabold text-white disabled:opacity-50">ها، Delete ڪريو</button>
                    <button onClick={() => setConfirmId("")} className="rounded-full bg-white px-4 py-2 font-extrabold ring-1 ring-[var(--line)]">Cancel</button>
                  </>
                ) : (
                  <button onClick={() => setConfirmId(c.id)} className="flex items-center gap-1.5 rounded-full bg-white px-4 py-2 font-extrabold text-red-700 ring-1 ring-red-200">
                    <Trash2 size={16} /> Delete
                  </button>
                )}
              </div>
              {openId === c.id && <div className="pop mt-4"><Proforma c={c} records={props.records} /></div>}
            </article>
          ))}
        </div>
      )}

      <h2 className="mt-8 flex items-center gap-2 text-2xl font-extrabold"><Megaphone size={23} className="text-[#d97706]" /> Send Notification to All Students</h2>
      <div className="mt-3 rounded-[1.5rem] bg-[var(--surface)] p-4 shadow-sm ring-1 ring-[var(--line)]">
        <label className="font-extrabold">Notification / Notice
          <input value={notifText} onChange={(e) => setNotifText(e.target.value)} maxLength={300} placeholder="Write notification / notice…"
            className="mt-1 w-full rounded-2xl bg-white px-4 py-3 font-semibold ring-1 ring-[var(--line)] outline-none focus:ring-2 focus:ring-[var(--green)]" />
        </label>
        {notifMsg && <p className="mt-2 rounded-2xl bg-amber-50 px-4 py-2.5 font-bold text-amber-900 ring-1 ring-amber-200" role="status">{notifMsg}</p>}
        <button disabled={notifBusy || !notifText.trim()} onClick={async () => {
            setNotifBusy(true); setNotifMsg(null);
            const err = await props.onSendNotification(notifText.trim());
            setNotifBusy(false);
            if (err) setNotifMsg(err); else { setNotifText(""); setNotifMsg("✅ Notification sent to all students."); }
          }}
          className="mt-3 flex items-center gap-2 rounded-full bg-[var(--green)] px-6 py-3 font-extrabold text-white shadow transition active:scale-95 disabled:opacity-50">
          <Send size={16} /> {notifBusy ? "Sending…" : "Send Notification"}
        </button>
        <div className="mt-5"><NotificationsList notifications={props.notifications} onDelete={props.onDeleteNotification} /></div>
      </div>

      <h2 className="mt-8 text-2xl font-extrabold">📝 All Test Records ({props.records.length})</h2>
      <div className="mt-3"><RecordList records={props.records} /></div>
    </section>
  );
}

/* ================= CANDIDATE DASHBOARD ================= */
export function CandidateDashboard({ c, records, notifications, go }: { c: Candidate; records: TestRecord[]; notifications: NotificationItem[]; go: (v: string) => void }) {
  const mine = records.filter((r) => r.candidateId === c.id || r.candidate.toLowerCase() === c.name.toLowerCase());
  const [showCert, setShowCert] = useState(false);
  const latest = mine[0];
  return (
    <section className="mt-6">
      <div className="mb-4"><NotificationsList notifications={notifications} /></div>
      <div className="mb-4"><AdmissionBox candidate={c} /></div>
      <Proforma c={c} records={records} />
      <div className="mt-4 flex flex-wrap gap-2">
        <button onClick={() => downloadRecordFile(c, records)} className="flex items-center gap-2 rounded-full bg-[var(--marigold)] px-5 py-3 font-extrabold text-[#4a3200] shadow transition active:scale-95">
          <Download size={17} /> Download My Record
        </button>
        <button onClick={() => go("test")} className="rounded-full bg-[var(--green)] px-5 py-3 font-extrabold text-white shadow">📝 New Test</button>
        <button onClick={() => go("chat")} className="rounded-full bg-white px-5 py-3 font-extrabold ring-1 ring-[var(--line)]">💬 Chatroom</button>
      </div>
      <p className="mt-3 font-bold text-[var(--muted)]">Download ٿيل HTML file صاف کلي ٿي — ان ۾ proforma + سڄو record آهي.</p>
      <button onClick={() => setShowCert(!showCert)} disabled={!latest}
        className="mt-3 flex items-center gap-2 rounded-full bg-gradient-to-r from-[#6d28d9] to-[#db2777] px-5 py-3 font-extrabold text-white shadow transition active:scale-95 disabled:opacity-50">
        <Award size={17} /> {latest ? "🏅 Certificate for Latest Test" : "🏅 Certificate — pehriyan test ڏيو"}
      </button>
      {showCert && latest && (
        <CertificateView name={c.name} father={c.father} caste={c.caste} topic={latest.topic} score={latest.score} total={latest.total} date={latest.date} time={latest.time} onClose={() => setShowCert(false)} />
      )}
      <h2 className="mt-7 text-2xl font-extrabold">🗂️ My Test Records ({mine.length})</h2>
      <div className="mt-3"><RecordList records={mine} /></div>
    </section>
  );
}

/* ================= CHATROOM ================= */
export function Chatroom(props: {
  messages: ChatMessage[]; session: Session; current?: Candidate;
  onSend: (text: string) => Promise<string | null>;
  onDelete: (m: ChatMessage) => Promise<void>; go: (v: string) => void;
}) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const canChat = props.session?.kind === "admin" || (props.session?.kind === "candidate" && props.current?.status === "Active");
  const send = async () => {
    if (!text.trim() || busy) return;
    setBusy(true); setMsg(null);
    const err = await props.onSend(text.trim());
    setBusy(false);
    if (err) setMsg(err); else setText("");
  };
  return (
    <section className="mt-6">
      <p className="rounded-2xl bg-amber-50 px-4 py-3 font-bold text-amber-900 ring-1 ring-amber-200">
        هي سڀني لاءِ هڪ ئي chatroom آهي — private chat ناهي. ذاتي معلومات (پورو CNIC، password) هتي نه لکو.
      </p>
      <div className="mt-4 space-y-3 rounded-[1.75rem] bg-[var(--surface)] p-4 shadow-sm ring-1 ring-[var(--line)] sm:p-5">
        {props.messages.length === 0 ? (
          <p className="py-8 text-center font-bold text-[var(--muted)]">اڃا ڪو message ناهي. پهريون سلام لکو! 👋</p>
        ) : props.messages.map((m) => (
          <div key={m.id} className="flex items-start gap-3">
            <Avatar avatar={m.avatar} color={m.color} name={m.name} size={46} />
            <div className="min-w-0 flex-1 rounded-3xl rounded-tl-md bg-white px-4 py-3 ring-1 ring-[var(--line)]">
              <p className="flex flex-wrap items-baseline gap-x-2">
                <b className="[overflow-wrap:anywhere]">{m.name}</b>
                {m.role === "admin" && <span className="rounded-full bg-[#b45309] px-2 py-0.5 text-xs font-extrabold text-white">ADMIN</span>}
                <span className="text-xs font-bold text-[var(--muted)]">{m.date} · {m.time}</span>
                {props.session?.kind === "admin" && (
                  <button onClick={() => props.onDelete(m)} aria-label={`Delete message by ${m.name}`} className="ml-auto rounded-full bg-red-50 p-1.5 text-red-700 ring-1 ring-red-200">
                    <Trash2 size={14} />
                  </button>
                )}
              </p>
              <p className="mt-0.5 font-semibold [overflow-wrap:anywhere]">{m.text}</p>
            </div>
          </div>
        ))}
      </div>
      {msg && <p className="mt-3 rounded-2xl bg-red-50 px-4 py-3 font-bold text-red-700 ring-1 ring-red-200" role="status">{msg}</p>}
      {canChat ? (
        <div className="mt-4 flex items-end gap-2">
          <label className="min-w-0 flex-1 font-extrabold">
            <span className="sr-only">Message</span>
            <textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} maxLength={500}
              placeholder={props.session?.kind === "admin" ? "Admin message لکو…" : "Message لکو…"}
              className="w-full rounded-3xl bg-white px-4 py-3 font-semibold ring-1 ring-[var(--line)] outline-none focus:ring-2 focus:ring-[var(--green)]" />
          </label>
          <button onClick={send} disabled={busy || !text.trim()} className="flex shrink-0 items-center gap-2 rounded-full bg-[var(--green)] px-5 py-3.5 font-extrabold text-white shadow transition active:scale-95 disabled:opacity-50">
            <Send size={17} /> {busy ? "…" : "Send"}
          </button>
        </div>
      ) : (
        <div className="mt-4 flex flex-wrap items-center gap-3 rounded-3xl bg-white px-5 py-4 ring-1 ring-[var(--line)]">
          <MessageCircle className="text-[var(--green)]" />
          <p className="min-w-0 flex-1 font-bold">Chat لاءِ Active candidate طور Login ڪريو، يا Admin View کوليو.</p>
          <button onClick={() => props.go("home")} className="rounded-full bg-[var(--green)] px-5 py-2.5 font-extrabold text-white shadow">Login / Sign Up</button>
        </div>
      )}
    </section>
  );
}

/* ================= SINDHI SECTION ================= */
type QA = { q: string; a: string };
function Answer({ a }: { a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-2">
      <button onClick={() => setOpen(!open)} aria-expanded={open}
        className={`rounded-full px-4 py-1.5 text-base font-bold transition active:scale-95 ${open ? "bg-[var(--ink)] text-white" : "bg-[var(--marigold)] text-[#4a3200] shadow"}`}>
        {open ? "جواب لڪايو" : "جواب ڏسو ✓"}
      </button>
      {open && <p className="pop mt-2 rounded-2xl bg-[var(--green-soft)] px-4 py-2.5 font-bold text-[var(--green-dark)] [overflow-wrap:anywhere]">جواب: {a}</p>}
    </div>
  );
}
function QaList({ items }: { items: QA[] }) {
  return (
    <ol className="space-y-3">
      {items.map((it, i) => (
        <li key={i} className="rounded-3xl bg-white px-4 py-3 ring-1 ring-[var(--line)]">
          <p className="font-bold [overflow-wrap:anywhere]">{i + 1}. {it.q}</p>
          <Answer a={it.a} />
        </li>
      ))}
    </ol>
  );
}
function WordTable({ title, head, rows, color }: { title: string; head: [string, string]; rows: [string, string][]; color: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="overflow-hidden rounded-[1.5rem] bg-[var(--surface)] shadow-sm ring-1 ring-[var(--line)]">
      <div className="flex flex-wrap items-center gap-2 px-4 py-3 text-white" style={{ background: color }}>
        <h3 className="flex-1 text-xl font-bold">{title}</h3>
        <button onClick={() => setOpen(!open)} aria-expanded={open} className="rounded-full bg-white/20 px-4 py-1.5 font-bold ring-1 ring-white/50 transition active:scale-95">
          {open ? "جواب لڪايو" : "جواب ڏسو ✓"}
        </button>
      </div>
      <div className="grid grid-cols-2">
        <p className="bg-[var(--green-soft)] px-4 py-2 font-bold">{head[0]}</p>
        <p className="bg-[var(--green-soft)] px-4 py-2 font-bold">{head[1]}</p>
        {rows.map(([a, b], i) => (
          <div key={i} className="contents">
            <p className={`px-4 py-2 font-semibold [overflow-wrap:anywhere] ${i % 2 ? "bg-white" : "bg-[#fffdf6]"}`}>{a}</p>
            <p className={`px-4 py-2 font-bold text-[var(--green-dark)] [overflow-wrap:anywhere] ${i % 2 ? "bg-white" : "bg-[#fffdf6]"} ${open ? "" : "select-none blur-[5px]"}`} aria-hidden={!open}>{b}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

const GRAMMAR: { title: string; color: string; def: string; points: string[]; ex: string[]; practice: QA[] }[] = [
  {
    title: "اسم", color: "#0a7a4b",
    def: "ڪنهن ماڻهو، جاءِ، شيءِ يا جانور جي نالي کي اسم چئبو آهي.",
    points: ["اسم خاص: خاص ماڻهو يا جاءِ جو نالو — علي، ڪراچي، سنڌو.", "اسم عام: عام نالو — ڇوڪرو، شهر، درياهه.", "اسم ذات: شيءِ جو نالو — ڪتاب، قلم، ميز.", "اسم صفت (ڪيفيت): خوبي جو نالو — ايمانداري، بهادري، خوشي."],
    ex: ["علي اسڪول وڃي ٿو. (علي، اسڪول = اسم)", "سنڌو وڏو درياهه آهي. (سنڌو، درياهه = اسم)", "ايمانداري بهترين خوبي آهي. (ايمانداري = اسم)"],
    practice: [
      { q: "جملو: ”فاطمه ڪتاب پڙهي ٿي.“ اسم ڪهڙا آهن؟", a: "فاطمه، ڪتاب" },
      { q: "”ڪراچي“ اسم خاص آهي يا اسم عام؟", a: "اسم خاص (خاص شهر جو نالو)" },
      { q: "”بهادري“ ڪهڙو اسم آهي؟", a: "اسم ڪيفيت / خوبيءَ جو اسم" },
    ],
  },
  {
    title: "ضمير", color: "#0891b2",
    def: "اسم جي بدران استعمال ٿيندڙ لفظ کي ضمير چئبو آهي، جيئن: مان، تون، هو، هوءَ، اسان، توهان، اهي.",
    points: ["ضمير متڪلم: مان، اسان (ڳالهائيندڙ)", "ضمير حاضر: تون، توهان (جنهن سان ڳالهايو وڃي)", "ضمير غائب: هو، هوءَ، اهي (جنهن بابت ڳالهايو وڃي)"],
    ex: ["مان شاگرد آهيان.", "تون ڪيڏانهن وڃين ٿو؟", "هوءَ منهنجي ڀيڻ آهي.", "اهي کيڏن ٿا."],
    practice: [
      { q: "”اسان اسڪول وڃون ٿا.“ ضمير ڪهڙو آهي؟", a: "اسان — ضمير متڪلم" },
      { q: "”هو“ ڪهڙو ضمير آهي؟", a: "ضمير غائب" },
      { q: "خال ڀريو: ___ منهنجو دوست آهي. (هو / مان)", a: "هو" },
    ],
  },
  {
    title: "صفت", color: "#7c3aed",
    def: "جيڪو لفظ اسم جي خوبي، رنگ، قد يا مقدار ٻڌائي، ان کي صفت چئبو آهي.",
    points: ["خوبي: سٺو، بهادر، ايماندار", "رنگ: ڳاڙهو، سائو، اڇو", "قد/ماپ: وڏو، ننڍو، ڊگهو", "مقدار/عدد: ٻه، گهڻا، ٿورا"],
    ex: ["وڏو گهر", "ڳاڙهو گلاب", "بهادر ڇوڪرو", "ٻه ڪتاب"],
    practice: [
      { q: "”سهڻو باغ“ ۾ صفت ڪهڙي آهي؟", a: "سهڻو" },
      { q: "”ٽي ڇوڪريون“ ۾ صفت ڪهڙي آهي؟", a: "ٽي (عدد واري صفت)" },
      { q: "صفت سان جملو ٺاهيو: ”مٺو“", a: "انب مٺو آهي." },
    ],
  },
  {
    title: "فعل", color: "#db2777",
    def: "ڪنهن ڪم ڪرڻ يا ٿيڻ کي ظاهر ڪندڙ لفظ کي فعل چئبو آهي، جيئن: پڙهڻ، لکڻ، کيڏڻ، وڃڻ.",
    points: ["فعل لازم: جنهن کي مفعول جي ضرورت نه هجي — علي ڊوڙي ٿو.", "فعل متعدي: جنهن کي مفعول گهرجي — علي ڪتاب پڙهي ٿو.", "فاعل: ڪم ڪندڙ. مفعول: جنهن تي ڪم ٿئي."],
    ex: ["ٻار کيڏي ٿو. (کيڏي ٿو = فعل)", "ماءُ ماني پچائي ٿي. (پچائي ٿي = فعل)", "پکي اڏامي ٿو."],
    practice: [
      { q: "”استاد سبق سيکاري ٿو.“ فعل ڪهڙو آهي؟", a: "سيکاري ٿو (فعل متعدي)" },
      { q: "”ڇوڪري کلندي آهي.“ فعل لازم يا متعدي؟", a: "فعل لازم" },
      { q: "”علي خط لکي ٿو.“ فاعل ۽ مفعول ٻڌايو.", a: "فاعل: علي، مفعول: خط" },
    ],
  },
  {
    title: "ظرف ۽ ظرف جا قسم", color: "#ea580c",
    def: "جيڪو لفظ فعل جو وقت، جاءِ، نمونو يا مقدار ٻڌائي، ان کي ظرف چئبو آهي.",
    points: [
      "ظرف زمان (وقت): اڄ، سڀاڻي، ڪالهه، هاڻي، صبح جو، رات جو.",
      "ظرف مڪان (جاءِ): هتي، اتي، مٿي، هيٺ، ٻاهر، اندر، ويجهو، پري.",
      "ظرف ريت / تميز (نمونو): تيزيءَ سان، آهستي، خوشيءَ سان، ڌيان سان.",
      "ظرف مقدار / قدر (ڪيترو): گهڻو، ٿورو، تمام، بلڪل، ڪافي.",
    ],
    ex: ["مان سڀاڻي ايندس. (سڀاڻي = ظرف زمان)", "ڪتاب هتي رک. (هتي = ظرف مڪان)", "هو تيزيءَ سان ڊوڙي ٿو. (تيزيءَ سان = ظرف ريت)", "هن گهڻو پڙهيو. (گهڻو = ظرف مقدار)"],
    practice: [
      { q: "”ٻار ٻاهر کيڏي ٿو.“ ظرف جو قسم ٻڌايو.", a: "ٻاهر — ظرف مڪان" },
      { q: "”هو آهستي ڳالهائي ٿو.“ ظرف ڪهڙو آهي؟", a: "آهستي — ظرف ريت/تميز" },
      { q: "”مان ڪالهه آيس.“ ظرف زمان ڪهڙو آهي؟", a: "ڪالهه" },
      { q: "”هن ٿورو کاڌو.“ ظرف مقدار ڪهڙو آهي؟", a: "ٿورو" },
    ],
  },
];

const SINDHI_TABLES: { title: string; head: [string, string]; color: string; rows: [string, string][] }[] = [
  {
    title: "واحد — جمع", head: ["واحد", "جمع"], color: "#0a7a4b",
    rows: [["ڪتاب", "ڪتاب"], ["ڇوڪرو", "ڇوڪرا"], ["ڇوڪري", "ڇوڪريون"], ["ٻلي", "ٻليون"], ["گل", "گل"], ["وڻ", "وڻ"], ["شهر", "شهر"], ["ڳوٺ", "ڳوٺ"], ["استاد", "استاد"], ["شاگرد", "شاگرد"], ["اک", "اکيون"], ["هٿ", "هٿ"], ["پکي", "پکي"], ["مڇي", "مڇيون"], ["ڪرسي", "ڪرسيون"], ["دروازو", "دروازا"], ["رات", "راتيون"], ["ڏينهن", "ڏينهن"], ["ٻار", "ٻار"], ["عورت", "عورتون"]],
  },
  {
    title: "مذڪر — مؤنث", head: ["مذڪر", "مؤنث"], color: "#db2777",
    rows: [["ڇوڪرو", "ڇوڪري"], ["مرد", "عورت"], ["پيءُ", "ماءُ"], ["ڀاءُ", "ڀيڻ"], ["پٽ", "ڌيءَ"], ["ڏاڏو", "ڏاڏي"], ["چاچو", "چاچي"], ["مڙس", "زال"], ["بادشاهه", "راڻي"], ["شهزادو", "شهزادي"], ["شينهن", "شينهڻي"], ["ڪڪڙ", "ڪڪڙي"], ["گهوڙو", "گهوڙي"], ["ڏاند", "ڳئون"], ["مور", "مورڻي"], ["استاد", "استادياڻي"], ["شاگرد", "شاگردياڻي"], ["نوڪر", "نوڪرياڻي"], ["ٻڪرو", "ٻڪري"], ["ڪتو", "ڪتي"]],
  },
  {
    title: "ضد لفظ", head: ["لفظ", "ضد"], color: "#0369a1",
    rows: [["ڏينهن", "رات"], ["سٺو", "خراب"], ["وڏو", "ننڍو"], ["اوچو", "هيٺاهون"], ["گرم", "ٿڌو"], ["سچ", "ڪوڙ"], ["خوشي", "ڏک"], ["امير", "غريب"], ["تيز", "آهستي"], ["نئون", "پراڻو"], ["کليل", "بند"], ["اندر", "ٻاهر"], ["اڳتي", "پوئتي"], ["روشني", "اوندهه"], ["سولو", "ڏکيو"], ["صاف", "ميرو"], ["ڀريل", "خالي"], ["ويجهو", "پري"], ["پهريون", "آخري"], ["زندهه", "مئل"]],
  },
  {
    title: "هم معنيٰ لفظ", head: ["لفظ", "هم معنيٰ"], color: "#7c3aed",
    rows: [["سج", "آفتاب / سج"], ["چنڊ", "ماهتاب"], ["پاڻي", "جل"], ["گهر", "مڪان / رهائش"], ["رستو", "واٽ / راهه"], ["دوست", "يار / ساٿي"], ["خوشي", "سرهائي"], ["ڏک", "غم / تڪليف"], ["وڏو", "عظيم / وڏيرو"], ["سهڻو", "خوبصورت"], ["تيز", "ڦڙتيلو"], ["محنت", "ڪوشش / جاکوڙ"], ["علم", "ڄاڻ"], ["استاد", "سيکاريندڙ"], ["شاگرد", "طالب علم"], ["شهر", "نگر"], ["ٻولي", "زبان"], ["ڳالهه", "بات / ڪٿا"], ["طاقت", "قوت / سگهه"], ["امن", "سڪون / شانتي"]],
  },
];

const SINDHI_QA: QA[] = [
  { q: "سنڌ جي گاديءَ جو هنڌ ڪهڙو آهي؟", a: "ڪراچي" },
  { q: "سنڌ جو وڏو درياهه ڪهڙو آهي؟", a: "سنڌو درياهه" },
  { q: "شاهه عبداللطيف ڀٽائيءَ جي ڪتاب جو نالو ڇا آهي؟", a: "شاهه جو رسالو" },
  { q: "سنڌي ٻوليءَ جا اکر ڪيترا آهن؟", a: "52 اکر" },
  { q: "”اسم“ جي تعريف لکو.", a: "ڪنهن ماڻهو، جاءِ، شيءِ يا جانور جي نالي کي اسم چئبو آهي." },
  { q: "پاڪستان جو قومي ترانو ڪنهن لکيو؟", a: "حفيظ جالندري" },
  { q: "موهن جو دڙو ڪهڙي ضلعي ۾ آهي؟", a: "لاڙڪاڻو ضلعو" },
  { q: "سنڌ جو مشهور لوڪ ساز ڪهڙو آهي؟", a: "يڪتارو ۽ چپڙي، بوڻيندو، الغوزو" },
];
const SINDHI_MCQ: QA[] = [
  { q: "”مان اسڪول وڃان ٿو.“ ۾ ضمير ڪهڙو آهي؟ (الف) اسڪول (ب) مان (ج) وڃان (د) ٿو", a: "(ب) مان" },
  { q: "”وڏو“ جو ضد ڪهڙو آهي؟ (الف) اوچو (ب) ڊگهو (ج) ننڍو (د) ڳرو", a: "(ج) ننڍو" },
  { q: "”ڇوڪري“ جو جمع ڪهڙو آهي؟ (الف) ڇوڪرا (ب) ڇوڪريون (ج) ڇوڪري (د) ڇوڪر", a: "(ب) ڇوڪريون" },
  { q: "ڪهڙو لفظ ظرف زمان آهي؟ (الف) هتي (ب) تيزيءَ سان (ج) سڀاڻي (د) گهڻو", a: "(ج) سڀاڻي" },
  { q: "”بهادر ڇوڪرو“ ۾ صفت ڪهڙي آهي؟ (الف) ڇوڪرو (ب) بهادر (ج) ٻئي (د) ڪو به نه", a: "(ب) بهادر" },
  { q: "”ڪڪڙ“ جو مؤنث ڪهڙو آهي؟ (الف) ڪڪڙي (ب) بدڪ (ج) مورڻي (د) ڪبوتر", a: "(الف) ڪڪڙي" },
  { q: "ماضيءَ جو جملو ڪهڙو آهي؟ (الف) مان پڙهان ٿو (ب) مون پڙهيو (ج) مان پڙهندس (د) پڙهه", a: "(ب) مون پڙهيو" },
  { q: "”سچ“ جو هم معنيٰ ڪهڙو آهي؟ (الف) ڪوڙ (ب) حق / سچائي (ج) ڳالهه (د) خبر", a: "(ب) حق / سچائي" },
];
const SINDHI_FILL: QA[] = [
  { q: "علي ___ وڃي ٿو. (اسڪول / ڪتاب / مٺو)", a: "اسڪول" },
  { q: "سج ___ کان نڪري ٿو. (اولهه / اوڀر / اتر)", a: "اوڀر" },
  { q: "اسان پاڪستان جا ___ آهيون. (شهري / شهر / شهريت)", a: "شهري" },
  { q: "ماءُ ___ پچائي ٿي. (ماني / پاڻي / ڪتاب)", a: "ماني" },
  { q: "پکي آسمان ۾ ___ ٿو. (اڏامي / ڊوڙي / ترندو)", a: "اڏامي" },
  { q: "محنت ڪندڙ ___ ٿيندو آهي. (ناڪام / ڪامياب / سست)", a: "ڪامياب" },
  { q: "ٻار ___ کيڏن ٿا. (ٻاهر / ڪالهه / گهڻو)", a: "ٻاهر" },
  { q: "هوءَ منهنجي ___ آهي. (ڀاءُ / ڀيڻ / پٽ)", a: "ڀيڻ" },
];
const SINDHI_TF: QA[] = [
  { q: "سنڌو درياهه سنڌ مان وهي ٿو.", a: "صحيح ✓" },
  { q: "”مان“ ضمير غائب آهي.", a: "غلط ✗ — ”مان“ ضمير متڪلم آهي." },
  { q: "”رات“ جو ضد ”ڏينهن“ آهي.", a: "صحيح ✓" },
  { q: "فعل ڪم کي ظاهر ڪري ٿو.", a: "صحيح ✓" },
  { q: "”هتي“ ظرف زمان آهي.", a: "غلط ✗ — ”هتي“ ظرف مڪان آهي." },
  { q: "ڪراچي سنڌ جي گاديءَ جو هنڌ آهي.", a: "صحيح ✓" },
  { q: "”ڇوڪرا“ واحد آهي.", a: "غلط ✗ — ”ڇوڪرا“ جمع آهي، واحد ”ڇوڪرو“ آهي." },
  { q: "صفت اسم جي خوبي ٻڌائي ٿي.", a: "صحيح ✓" },
];
const PAHAKA: [string, string][] = [
  ["ٻه ٻيڙين تي پير رکڻ وارو ٻڏي ٿو.", "هڪ وقت ٻه ڪم ڪرڻ وارو ناڪام ٿئي ٿو."],
  ["هٿن سان ڏنو، پيرن سان ڳولڻو پيو.", "پنهنجي شيءِ ٻئي کي ڏئي پوءِ پريشان ٿيڻ."],
  ["جتي وڻ ناهي، اتي ڪانڊيرو به وڻ آهي.", "جتي سٺو ماڻهو نه هجي، اتي معمولي ماڻهو به وڏو لڳي ٿو."],
  ["اڄ جو ڪم سڀاڻي تي نه ڇڏ.", "ڪم وقت تي ڪرڻ گهرجي."],
  ["ٻڌڻ ۾ سولو، ڪرڻ ۾ ڏکيو.", "ڳالهه ڪرڻ آسان، عمل ڪرڻ مشڪل آهي."],
  ["پنهنجو گهر، پنهنجو راڄ.", "پنهنجي جاءِ تي ماڻهو آزاد ۽ خوش رهي ٿو."],
  ["سچ جي ٻيڙي لڏي پر ٻڏي نه.", "سچ وارو آخر ڪامياب ٿئي ٿو."],
  ["محنت جو ڦل مٺو ٿيندو آهي.", "محنت جو نتيجو سٺو نڪري ٿو."],
  ["ننڍو وات، وڏي ڳالهه.", "ننڍي عمر يا حيثيت واري جو وڏيون ڳالهيون ڪرڻ."],
  ["جيڪو کوٽي ٿو، سو ئي ڪري ٿو.", "ٻئي لاءِ برائي سوچيندڙ پاڻ نقصان کائي ٿو."],
  ["هڪ هٿ سان تاڙي نه وڄندي آهي.", "جهيڙي ۾ ٻنهي ڌرين جو هٿ هوندو آهي."],
  ["علم روشني آهي، جهالت اوندهه آهي.", "علم سان زندگي روشن ٿئي ٿي."],
  ["ٻار گهر جو ڏيئو آهي.", "ٻار گهر جي رونق ۽ خوشي آهي."],
  ["وقت وڏو استاد آهي.", "وقت ماڻهوءَ کي گهڻو ڪجهه سيکاري ٿو."],
  ["ٻولي مٺي، دل کٽي.", "مٺي ڳالهه سان ماڻهن جون دليون کٽجن ٿيون."],
];

/* Sindhi Section counts — auto-calculated from the data arrays above */
export const SINDHI_ITEM_COUNT =
  GRAMMAR.reduce((s, g) => s + g.practice.length, 0) +
  SINDHI_TABLES.reduce((s, t) => s + t.rows.length, 0) +
  SINDHI_QA.length + SINDHI_MCQ.length + SINDHI_FILL.length + SINDHI_TF.length +
  PAHAKA.length;
export const SINDHI_LESSON_COUNT =
  GRAMMAR.length + SINDHI_TABLES.length + 2 + 4 + 4 + 1; // grammar + tables + sentences(2) + writing(4) + practice sets(4) + pahaka(1)

export function SindhiSection() {
  const [part, setPart] = useState("grammar");
  const parts: [string, string][] = [
    ["grammar", "سنڌي گرامر"], ["tables", "واحد جمع · مذڪر مؤنث · ضد · هم معنيٰ"],
    ["sentences", "جملا ۽ زمان"], ["writing", "خط · درخواست · مضمون"],
    ["practice", "سوال جواب · MCQ · خال ڀريو · صحيح غلط"], ["pahaka", "پهاڪا ۽ چوڻيون"],
  ];
  return (
    <section dir="rtl" lang="sd" className="sd mt-6 text-lg">
      <div className="flex flex-wrap gap-2">
        {parts.map(([id, label]) => (
          <button key={id} onClick={() => setPart(id)} aria-pressed={part === id}
            className={`rounded-full px-4 py-2 font-bold transition active:scale-95 ${part === id ? "bg-[var(--green)] text-white shadow" : "bg-white text-[var(--green-dark)] ring-1 ring-[var(--line)]"}`}>
            {label}
          </button>
        ))}
      </div>

      {part === "grammar" && (
        <div className="mt-5 space-y-5">
          {GRAMMAR.map((g) => (
            <article key={g.title} className="overflow-hidden rounded-[1.75rem] bg-[var(--surface)] shadow-sm ring-1 ring-[var(--line)]">
              <h3 className="px-5 py-3 text-2xl font-bold text-white" style={{ background: g.color }}>{g.title}</h3>
              <div className="px-5 py-4">
                <p className="rounded-2xl bg-amber-50 px-4 py-3 font-bold ring-1 ring-amber-200">تعريف: {g.def}</p>
                <ul className="mt-3 list-disc space-y-1.5 pr-6 font-semibold">
                  {g.points.map((p) => <li key={p} className="[overflow-wrap:anywhere]">{p}</li>)}
                </ul>
                <h4 className="mt-4 font-bold text-[var(--green-dark)]">مثال:</h4>
                <ul className="list-disc space-y-1 pr-6 font-semibold">
                  {g.ex.map((e) => <li key={e}>{e}</li>)}
                </ul>
                <h4 className="mt-4 font-bold text-[var(--green-dark)]">مشق — جواب سان:</h4>
                <div className="mt-2"><QaList items={g.practice} /></div>
              </div>
            </article>
          ))}
        </div>
      )}

      {part === "tables" && (
        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          {SINDHI_TABLES.map((t) => <WordTable key={t.title} {...t} />)}
        </div>
      )}

      {part === "sentences" && (
        <div className="mt-5 space-y-5">
          <article className="rounded-[1.75rem] bg-[var(--surface)] p-5 shadow-sm ring-1 ring-[var(--line)]">
            <h3 className="text-2xl font-bold text-[var(--green-dark)]">جملن جا قسم</h3>
            <ul className="mt-3 list-disc space-y-2 pr-6 font-semibold">
              <li><b>بيانيه جملو:</b> خبر ڏئي ٿو. مثال: علي شاگرد آهي.</li>
              <li><b>سواليه جملو:</b> سوال پڇي ٿو. مثال: ڇا تون شاگرد آهين؟</li>
              <li><b>حڪميه جملو:</b> حڪم ڏئي ٿو. مثال: دروازو کول.</li>
              <li><b>درخواستي جملو:</b> نرميءَ سان چوي ٿو. مثال: مهرباني ڪري منهنجي مدد ڪريو.</li>
              <li><b>تعجبيه جملو:</b> حيرت يا خوشي ظاهر ڪري ٿو. مثال: واهه! ڪيترو سهڻو گل آهي!</li>
              <li><b>منفي جملو:</b> انڪار ڪري ٿو. مثال: مان اڄ اسڪول نه ويندس.</li>
            </ul>
            <h4 className="mt-4 font-bold text-[var(--green-dark)]">مشق — جواب سان:</h4>
            <div className="mt-2"><QaList items={[
              { q: "”ڇا هو اچي ٿو؟“ ڪهڙو جملو آهي؟", a: "سواليه جملو" },
              { q: "”ڪتاب کول.“ ڪهڙو جملو آهي؟", a: "حڪميه جملو" },
              { q: "”واهه! تون پاس ٿي وئين!“ ڪهڙو جملو آهي؟", a: "تعجبيه جملو" },
              { q: "بيانيه جملو ٺاهيو.", a: "اسان جو اسڪول وڏو آهي." },
            ]} /></div>
          </article>
          <article className="rounded-[1.75rem] bg-[var(--surface)] p-5 shadow-sm ring-1 ring-[var(--line)]">
            <h3 className="text-2xl font-bold text-[var(--green-dark)]">زمان — حال، ماضي، مستقبل</h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              {[
                ["زمان حال (هاڻي)", "#0a7a4b", "مان پڙهان ٿو.\nهوءَ لکي ٿي.\nٻار کيڏن ٿا."],
                ["زمان ماضي (گذريل)", "#0369a1", "مون پڙهيو.\nهن لکيو.\nٻارن کيڏيو."],
                ["زمان مستقبل (ايندڙ)", "#db2777", "مان پڙهندس.\nهوءَ لکندي.\nٻار کيڏندا."],
              ].map(([t, color, ex]) => (
                <div key={t} className="rounded-3xl bg-white p-4 ring-1 ring-[var(--line)]" style={{ borderTop: `6px solid ${color}` }}>
                  <h4 className="font-bold" style={{ color }}>{t}</h4>
                  {ex.split("\n").map((line) => <p key={line} className="font-semibold">{line}</p>)}
                </div>
              ))}
            </div>
            <h4 className="mt-4 font-bold text-[var(--green-dark)]">مشق — زمان بدلايو:</h4>
            <div className="mt-2"><QaList items={[
              { q: "”مان خط لکان ٿو.“ کي ماضيءَ ۾ بدلايو.", a: "مون خط لکيو." },
              { q: "”هو اسڪول ويو.“ کي مستقبل ۾ بدلايو.", a: "هو اسڪول ويندو." },
              { q: "”ٻار کيڏندا.“ ڪهڙو زمان آهي؟", a: "زمان مستقبل" },
              { q: "”هوءَ ماني پچائي ٿي.“ کي ماضيءَ ۾ بدلايو.", a: "هن ماني پچائي." },
            ]} /></div>
          </article>
        </div>
      )}

      {part === "writing" && (
        <div className="mt-5 space-y-5">
          {[
            {
              title: "خط جو نمونو — دوست ڏانهن", color: "#0a7a4b",
              body: "پيارا دوست احمد،\nالسلام عليڪم!\nاميد آهي ته تون خيريت سان هوندين. مان هتي ٺيڪ آهيان ۽ روز اسڪول وڃان ٿو. اسان جي اسڪول ۾ راندين جو هفتو شروع ٿيو آهي. مان ڪرڪيٽ ٽيم ۾ چونڊجي ويو آهيان. تون به پنهنجي پڙهائيءَ جو حال لکج. چاچي ۽ چاچيءَ کي منهنجا سلام چئج.\nتنهنجو دوست،\nعلي",
              note: "خط جا حصا: سلام، حال احوال، اصل ڳالهه، سلام پهچائڻ، نالو.",
            },
            {
              title: "درخواست جو نمونو — موڪل لاءِ", color: "#0369a1",
              body: "خدمت ۾،\nهيڊ ماستر صاحب،\nگورنمينٽ پرائمري اسڪول، ____\nموضوع: ٻن ڏينهن جي موڪل لاءِ درخواست\nجناب عالي!\nگذارش آهي ته منهنجي گهر ۾ شادي آهي، ان ڪري مان تاريخ ____ کان ____ تائين اسڪول اچي نه سگهندس. مهرباني ڪري مون کي ٻن ڏينهن جي موڪل ڏني وڃي. مان توهان جو ٿورائتو رهندس.\nتوهان جو فرمانبردار شاگرد،\nنالو: ____ ڪلاس: ____ رول نمبر: ____",
              note: "درخواست جا حصا: خدمت ۾، موضوع، گذارش، ٿورو مڃڻ، نالو/ڪلاس/رول نمبر.",
            },
            {
              title: "مضمون جو نمونو — منهنجو اسڪول", color: "#7c3aed",
              body: "منهنجي اسڪول جو نالو جو جو ٽيوشن سينٽر آهي. هي اسڪول اسان جي ڳوٺ ۾ آهي. اسڪول جي عمارت سهڻي ۽ صاف آهي. اسان جا استاد محنتي ۽ مهربان آهن. هو اسان کي پيار سان پڙهائين ٿا. اسڪول ۾ هڪ وڏو ميدان آهي، جتي اسان کيڏون ٿا. مون کي پنهنجو اسڪول ڏاڍو وڻي ٿو. مان روز وقت تي اسڪول وڃان ٿو ۽ ڌيان سان پڙهان ٿو.",
              note: "مضمون جا حصا: شروعات (تعارف)، وچ (تفصيل)، پڇاڙي (پنهنجو خيال). ٻيا موضوع: منهنجي ماءُ، وڻن جا فائدا، پاڪستان، محنت جي عظمت.",
            },
            {
              title: "مضمون جو نمونو — وڻن جا فائدا", color: "#65a30d",
              body: "وڻ اسان جا دوست آهن. وڻ اسان کي ڇانوَ، ميوو ۽ صاف هوا ڏين ٿا. وڻن سان مينهن وڌيڪ پوي ٿو ۽ گرمي گهٽ ٿئي ٿي. پکي وڻن تي آکيرا ٺاهين ٿا. اسان کي وڌيڪ وڻ پوکڻ گهرجن ۽ وڻ ڪٽڻ کان بچڻ گهرجي. هر شاگرد کي هڪ وڻ پوکي ان جي سار سنڀال ڪرڻ گهرجي.",
              note: "مشق: ”منهنجي ماءُ“ تي ڏهه جملا لکو — نالو، ڪم، خوبيون، توهان لاءِ محبت، دعا.",
            },
          ].map((w) => (
            <article key={w.title} className="overflow-hidden rounded-[1.75rem] bg-[var(--surface)] shadow-sm ring-1 ring-[var(--line)]">
              <h3 className="px-5 py-3 text-2xl font-bold text-white" style={{ background: w.color }}>{w.title}</h3>
              <div className="px-5 py-4">
                {w.body.split("\n").map((line, i) => <p key={i} className="font-semibold [overflow-wrap:anywhere]">{line}</p>)}
                <p className="mt-3 rounded-2xl bg-[var(--green-soft)] px-4 py-2.5 font-bold text-[var(--green-dark)]">{w.note}</p>
              </div>
            </article>
          ))}
        </div>
      )}

      {part === "practice" && (
        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          {[
            ["سوال — جواب", SINDHI_QA, "#0a7a4b"],
            ["MCQ — صحيح چونڊيو", SINDHI_MCQ, "#0369a1"],
            ["خال ڀريو", SINDHI_FILL, "#db2777"],
            ["صحيح يا غلط", SINDHI_TF, "#ea580c"],
          ].map(([title, items, color]) => (
            <article key={title as string} className="overflow-hidden rounded-[1.75rem] bg-[var(--surface)] shadow-sm ring-1 ring-[var(--line)]">
              <h3 className="px-5 py-3 text-2xl font-bold text-white" style={{ background: color as string }}>{title as string}</h3>
              <div className="px-4 py-4"><QaList items={items as QA[]} /></div>
            </article>
          ))}
        </div>
      )}

      {part === "pahaka" && (
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {PAHAKA.map(([p, m], i) => (
            <article key={p} className="rounded-[1.5rem] bg-[var(--surface)] p-4 shadow-sm ring-1 ring-[var(--line)]" style={{ borderRight: `6px solid ${AVATAR_COLORS[i % AVATAR_COLORS.length]}` }}>
              <p className="text-xl font-bold [overflow-wrap:anywhere]">🌿 {p}</p>
              <Answer a={m} />
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

/* ================= ADMISSION / NOTIFICATIONS / CERTIFICATE / DEMO ================= */
export const ADMISSION_FEE = 1500;
const waLink = (name?: string) =>
  `https://wa.me/923413113193?text=${encodeURIComponent(name ? `Assalam-o-Alaikum! I am ${name}. I want admission in ECE/KG (Fee Rs.${ADMISSION_FEE}) at JOJO Tuition Center.` : "Assalam-o-Alaikum! I want admission in ECE/KG at JOJO Tuition Center.")}`;
const smsLink = (name?: string) =>
  `sms:+923413113193?&body=${encodeURIComponent(name ? `Admission: ${name} ECE/KG Fee ${ADMISSION_FEE}` : "Admission request JOJO Tuition")}`;

export function AdmissionBox({ candidate }: { candidate?: Candidate }) {
  if (candidate?.admitted) {
    return (
      <div className="rounded-[1.5rem] bg-gradient-to-br from-[#dcfce7] to-[#bbf7d0] p-5 ring-2 ring-[var(--green)]">
        <h3 className="text-2xl font-extrabold">🎉 Admission Confirmed!</h3>
        <p className="mt-1 font-bold [overflow-wrap:anywhere]">{candidate.name} · Class: <b>{candidate.cls}</b> · Fee Paid: <b className="text-2xl text-[var(--green-dark)]">Rs. {ADMISSION_FEE.toLocaleString()}</b></p>
        <p className="font-bold text-[var(--green-dark)]">You can now access day-by-day subjects. Pass a topic test (70%+) to unlock the next topic.</p>
      </div>
    );
  }
  return (
    <div className="rounded-[1.5rem] bg-gradient-to-br from-[#ffedd5] to-[#fed7aa] p-5 ring-[3px] ring-[#ea580c]">
      <h3 className="text-2xl font-extrabold text-[#9a3412]">🎓 Admission &amp; Fees — ECE &amp; KG Only</h3>
      <p className="mt-1 font-bold">{candidate ? <>{candidate.name} · Class: <b>{candidate.cls}</b> · ⏳ Pending Admission</> : "Admission Open — ECE (Play Group) & KG (Nursery)"}</p>
      <p className="mt-1 text-[clamp(1.6rem,6vw,2.2rem)] font-extrabold leading-tight text-[var(--green-dark)]">💰 Fixed Fee: Rs. {ADMISSION_FEE.toLocaleString()}</p>
      <p className="font-semibold text-[#7c2d12]">Only ECE &amp; KG admissions are open. Fee is fixed Rs. 1500. Pending admission: only Topic 1 preview khullo آهي.</p>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <a href={waLink(candidate?.name)} target="_blank" rel="noopener" className="rounded-full bg-gradient-to-r from-[#25D366] to-[#128C7E] px-5 py-3 text-center font-extrabold text-white shadow transition active:scale-95">🟢 WhatsApp 0341-3113193</a>
        <a href={smsLink(candidate?.name)} className="rounded-full bg-gradient-to-r from-[#0369a1] to-[#1e40af] px-5 py-3 text-center font-extrabold text-white shadow transition active:scale-95">📩 SMS 0341-3113193</a>
      </div>
      <p className="mt-2 text-sm font-bold text-[#7c2d12]">After you pay &amp; contact, the Owner will mark you Admitted here → then all subjects open day by day.</p>
    </div>
  );
}

export function NotificationsList({ notifications, onDelete }: { notifications: NotificationItem[]; onDelete?: (n: NotificationItem) => Promise<void> }) {
  return (
    <div>
      <h3 className="flex items-center gap-2 text-2xl font-extrabold"><Bell size={22} className="text-[#d97706]" /> 📢 Notifications</h3>
      {notifications.length === 0 ? (
        <p className="mt-2 rounded-3xl bg-white px-5 py-5 font-bold text-[var(--muted)] ring-1 ring-[var(--line)]">No notifications yet.</p>
      ) : (
        <div className="mt-2 space-y-2">
          {notifications.map((n) => (
            <div key={n.id} className="flex items-start gap-3 rounded-2xl bg-[#fef3c7] px-4 py-3 ring-1 ring-[#f59e0b]" style={{ borderLeft: "6px solid #f59e0b" }}>
              <div className="min-w-0 flex-1">
                <p className="font-bold [overflow-wrap:anywhere]">{n.text}</p>
                <p className="text-sm font-semibold text-[var(--muted)]">{n.date} · {n.time}</p>
              </div>
              {onDelete && (
                <button onClick={() => onDelete(n)} aria-label="Delete notification" className="shrink-0 rounded-full bg-white p-2 text-red-700 ring-1 ring-red-200"><Trash2 size={15} /></button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function CertificateView(props: { name: string; father?: string; caste?: string; topic: string; score: number; total: number; date: string; time?: string; onClose?: () => void }) {
  const pct = Math.round((props.score / Math.max(1, props.total)) * 100);
  return (
    <div className="pop mt-4 rounded-[1.5rem] bg-[#fffdf7] p-5 text-center shadow ring-4 ring-double ring-[#b45309] sm:p-8" style={{ border: "6px double #b45309" }}>
      <p className="text-5xl" aria-hidden="true">🏅</p>
      <p className="mt-1 text-[clamp(1.5rem,6vw,2.2rem)] font-extrabold tracking-wide text-[#b45309]">JOJO TUITION CENTER</p>
      <p className="text-xl font-extrabold text-[#0369a1]">Certificate of Achievement</p>
      <div className="mx-auto my-4 h-0.5 max-w-md bg-gradient-to-r from-transparent via-[#b45309] to-transparent" />
      <p className="font-semibold">This certificate is proudly presented to</p>
      <p className="mt-1 text-[clamp(1.7rem,7vw,2.6rem)] font-extrabold leading-tight text-[var(--green)] underline underline-offset-8 [overflow-wrap:anywhere]">{props.name}</p>
      <p className="mt-3 font-semibold [overflow-wrap:anywhere]">Son/Daughter of <b>{props.father || "—"}</b><br />Caste: <b>{props.caste || "—"}</b></p>
      <p className="mt-3 font-semibold">for successfully passing the English test in</p>
      <p className="text-xl font-extrabold [overflow-wrap:anywhere]">{props.topic}</p>
      <p className="mt-3 inline-block rounded-2xl bg-[#ffedd5] px-6 py-2 text-2xl font-extrabold text-[#b45309] ring-2 ring-[#b45309]">{props.score} / {props.total} ({pct}%)</p>
      <p className="mt-2 font-semibold text-[var(--muted)]">Date: {props.date}{props.time ? ` · Time: ${props.time}` : ""}</p>
      <div className="mt-10 flex flex-wrap items-end justify-between gap-6 text-left font-bold">
        <p className="min-w-[9rem] border-t-2 border-[var(--ink)] pt-1.5">Teacher Signature</p>
        <p className="min-w-[9rem] border-t-2 border-[var(--ink)] pt-1.5">Nadeem Muhammed Sohu<br /><span className="font-semibold text-[var(--muted)]">(Owner)</span></p>
      </div>
      {props.onClose && (
        <button onClick={props.onClose} className="mt-6 rounded-full bg-[var(--green)] px-6 py-2.5 font-extrabold text-white shadow transition active:scale-95">Close Certificate</button>
      )}
    </div>
  );
}

export function DemoPopup({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null;
  const rows: [string, string][] = [
    ["🧸 ECE (Play Group)", "Admission Open"],
    ["🎨 KG (Nursery)", "Admission Open"],
    ["📖 Day-by-Day English Practice", "Daily"],
    ["🎤 Voice Booklet (English UK + Sindhi)", "Free"],
    ["🏅 Certificates", "Included"],
  ];
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#0f172a]/85 px-3 pb-6 pt-[max(1rem,var(--safe-area-inset-top))]" role="dialog" aria-modal="true" aria-label="Free Demo Class">
      <div className="flex min-h-full items-center justify-center">
        <div className="demo-pop w-full max-w-xl rounded-[1.75rem] bg-gradient-to-br from-[#0ea5e9] via-[#6366f1] to-[#db2777] p-1 shadow-2xl">
          <div className="rounded-[1.6rem] bg-white p-5 text-center sm:p-7">
            <p className="demo-twinkle text-2xl tracking-[.35em]" aria-hidden="true">✨🎓⭐📚🎉⭐🎓✨</p>
            <h2 className="mt-1 bg-gradient-to-r from-[#16a34a] via-[#0369a1] to-[#db2777] bg-clip-text text-[clamp(1.8rem,7vw,2.6rem)] font-extrabold leading-tight text-transparent">FREE DEMO CLASS</h2>
            <p className="font-extrabold text-[#0369a1]">JOJO TUITION CENTER — Welcome!</p>
            <p className="mt-2 font-semibold text-slate-700">We currently admit <b>ECE &amp; KG</b> classes.<br />Small classes, strong basics, loving teachers.</p>
            <div className="mx-auto mt-4 grid max-w-md gap-2 text-left">
              {rows.map(([a, b], i) => (
                <p key={a} className="demo-slide flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#f0fdf4] px-4 py-2.5 font-extrabold ring-2 ring-[#bbf7d0]" style={{ animationDelay: `${0.1 * (i + 1)}s` }}>
                  <span className="[overflow-wrap:anywhere]">{a}</span><span className="text-[var(--green)]">{b}</span>
                </p>
              ))}
            </div>
            <p className="demo-pulse mx-auto mt-4 max-w-md rounded-[1.1rem] bg-[#ffedd5] px-4 py-3 text-xl font-extrabold text-[#9a3412] ring-[3px] ring-dashed ring-[#ea580c]">💰 Fixed Admission Fee: Rs. 1,500</p>
            <div className="mt-4 grid gap-2">
              <a href={waLink()} target="_blank" rel="noopener" className="rounded-full bg-gradient-to-r from-[#25D366] to-[#128C7E] px-5 py-3.5 font-extrabold text-white shadow">🟢 WhatsApp 0341-3113193</a>
              <a href={smsLink()} className="rounded-full bg-gradient-to-r from-[#0369a1] to-[#1e40af] px-5 py-3.5 font-extrabold text-white shadow">📩 SMS 0341-3113193</a>
              <button onClick={onClose} className="rounded-full bg-gradient-to-r from-[#0369a1] to-[#16a34a] px-5 py-3.5 font-extrabold text-white shadow transition active:scale-95">Continue to App</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ================= ENGLISH BOOKLET ================= */
type BookletTopic = { title: string; emoji: string; color: string; isNew: boolean; items: { e: string; s: string; p: string; added?: boolean }[] };
const bt = (title: string, emoji: string, color: string, raw: string): BookletTopic => ({
  title, emoji, color, isNew: false,
  items: raw.split(";").map((x) => { const [e, s, p] = x.split("~"); return { e: e.trim(), s: s.trim(), p: (p || "⭐").trim() }; }),
});
/* Truly new Topics 21–34: every entry carries a NEW badge */
const btn = (title: string, emoji: string, color: string, raw: string): BookletTopic => {
  const t = bt(title, emoji, color, raw);
  return { ...t, items: t.items.map((it) => ({ ...it, added: true })) };
};
const BOOKLET_RAW: BookletTopic[] = [
  bt("A to Z — Apple to Zoo", "🍎", "#16a34a", "A — Apple~صوف~🍎;B — Ball~بال~⚽;C — Cat~ٻلي~🐱;D — Dog~ڪتو~🐶;E — Elephant~هاٿي~🐘;F — Fish~مڇي~🐟;G — Goat~ٻڪري~🐐;H — Hen~ڪڪڙي~🐔;I — Ice cream~آئيس ڪريم~🍦;J — Jug~جڳ~🏺;K — Kite~پتنگ~🪁;L — Lion~شينهن~🦁;M — Mango~انب~🥭;N — Nose~نڪ~👃;O — Orange~مالٽو~🍊;P — Parrot~طوطو~🦜;Q — Queen~راڻي~👸;R — Rabbit~سهو~🐰;S — Sun~سج~☀️;T — Tiger~چيتو~🐯;U — Umbrella~ڇٽي~☂️;V — Van~وين~🚐;W — Watch~گھڙي~⌚;X — X-ray~ايڪس ري~🩻;Y — Yak~ياڪ~🐂;Z — Zoo~چڙيا گهر~🦁"),
  bt("Vegetables — ڀاڄيون", "🥕", "#65a30d", "Potato~پٽاٽو~🥔;Tomato~ٽماٽو~🍅;Onion~بصر~🧅;Garlic~ٿوم~🧄;Carrot~گجر~🥕;Brinjal~واڱڻ~🍆;Cucumber~ڪڪڙي~🥒;Cauliflower~گل گوبي~🥦;Cabbage~بند گوبي~🥬;Spinach~پالڪ~🥬;Peas~مٽر~🫛;Chilli~مرچ~🌶️;Pumpkin~ڪدو~🎃;Radish~مولي~🥕;Lady finger~ڀينڊي~🥒;Bitter gourd~ڪريلو~🥒;Bottle gourd~لوڪي~🥒;Turnip~گوگڙو~🥔;Sweet potato~شڪر قندي~🍠;Corn~مڪئي~🌽"),
  bt("Fruits — ميوا", "🍌", "#f59e0b", "Apple~صوف~🍎;Banana~ڪيلو~🍌;Mango~انب~🥭;Orange~مالٽو~🍊;Grapes~انگور~🍇;Watermelon~ڇانهين~🍉;Pineapple~انناس~🍍;Strawberry~اسٽرابيري~🍓;Peach~آڙو~🍑;Pear~ناشپاتي~🍐;Guava~زيتون / امرود~🍈;Pomegranate~ڏاڙهون~🍎;Dates~کجور~🌴;Lemon~ليمو~🍋;Papaya~پپيتو~🍈;Cherry~چيري~🍒;Coconut~ناريل~🥥;Melon~گدرو~🍈;Plum~آلو بخارو~🍑;Fig~انجير~🍈"),
  bt("Things — شيون", "🏠", "#0369a1", "Chair~ڪرسي~🪑;Table~ميز~🪑;Bed~بسترو~🛏️;Door~دروازو~🚪;Window~دري~🪟;Key~چاٻي~🔑;Clock~گھڙي~🕐;Mirror~آئينو~🪞;Bottle~بوتل~🍾;Glass~گلاس~🥛;Plate~پليٽ~🍽️;Spoon~چمچو~🥄;Knife~ڇري~🔪;Fan~پکو~🌀;Lamp~ڏيئو~💡;Phone~فون~📱;Car~ڪار~🚗;Bicycle~سائيڪل~🚲;House~گهر~🏠;Tree~وڻ~🌳"),
  bt("Family Relationship — خاندان", "👨‍👩‍👧", "#db2777", "Father~پيءُ~👨;Mother~ماءُ~👩;Brother~ڀاءُ~👦;Sister~ڀيڻ~👧;Son~پٽ~👦;Daughter~ڌيءَ~👧;Grandfather~ڏاڏو~👴;Grandmother~ڏاڏي~👵;Uncle~چاچو~👨;Aunt~چاچي~👩;Cousin~سوٽ~🧑;Husband~مڙس~🤵;Wife~زال~👰;Baby~ٻار~👶;Child~ٻار~🧒;Family~خاندان~👨‍👩‍👧‍👦;Parents~والدين~👨‍👩;Friend~دوست~🤝;Teacher~استاد~👨‍🏫;Student~شاگرد~🎒"),
  bt("Feminine and Masculine", "♂️♀️", "#7c3aed", "King — Queen~بادشاهه — راڻي~👑;Father — Mother~پيءُ — ماءُ~👨‍👩;Brother — Sister~ڀاءُ — ڀيڻ~👦👧;Son — Daughter~پٽ — ڌيءَ~👦👧;Boy — Girl~ڇوڪرو — ڇوڪري~👦👧;Man — Woman~مرد — عورت~👨👩;Husband — Wife~مڙس — زال~🤵👰;Prince — Princess~شهزادو — شهزادي~🤴👸;Actor — Actress~اداڪار — اداڪاره~🎭;Hero — Heroine~هيرو — هيروئن~🦸;Lion — Lioness~شينهن — شينهڻي~🦁;Tiger — Tigress~چيتو — چيتي~🐯;Dog — Bitch~ڪتو — ڪتي~🐶;Horse — Mare~گهوڙو — گهوڙي~🐴;Bull — Cow~ڏاند — ڳئون~🐂;Cock — Hen~ڪڪڙ — ڪڪڙي~🐓;Peacock — Peahen~مور — مورڻي~🦚;Uncle — Aunt~چاچو — چاچي~👨👩;Grandfather — Grandmother~ڏاڏو — ڏاڏي~👴👵;Nephew — Niece~ڀائٽيو — ڀائٽي~👦👧"),
  bt("Singular and Plural", "1️⃣", "#0891b2", "Book — Books~ڪتاب — ڪتاب~📚;Pen — Pens~قلم — قلم~🖊️;Cat — Cats~ٻلي — ٻليون~🐱;Box — Boxes~دٻو — دٻا~📦;Bus — Buses~بس — بسون~🚌;Class — Classes~ڪلاس — ڪلاس~🏫;Baby — Babies~ٻار — ٻار~👶;City — Cities~شهر — شهر~🏙️;Leaf — Leaves~پن — پن~🍃;Knife — Knives~ڇري — ڇريون~🔪;Man — Men~مرد — مرد~👨;Woman — Women~عورت — عورتون~👩;Child — Children~ٻار — ٻار~🧒;Foot — Feet~پير — پير~🦶;Tooth — Teeth~ڏند — ڏند~🦷;Mouse — Mice~ڪئو — ڪئا~🐭;Sheep — Sheep~رڍ — رڍون~🐑;Fish — Fish~مڇي — مڇيون~🐟;Mango — Mangoes~انب — انب~🥭;Potato — Potatoes~پٽاٽو — پٽاٽا~🥔"),
  bt("School Material Names", "🎒", "#ea580c", "Book~ڪتاب~📖;Notebook~ڪاپي~📓;Pen~قلم~🖊️;Pencil~پينسل~✏️;Eraser~رٻڙ~🧽;Sharpener~شارپنر~✏️;Ruler~اسڪيل~📏;Bag~ٿيلهو~🎒;Blackboard~ڪارو بورڊ~⬛;Whiteboard~اڇو بورڊ~⬜;Chalk~چاڪ~🖍️;Marker~مارڪر~🖊️;Desk~ڊيسڪ~🪑;Bench~بينچ~🪑;Bell~گھنٽي~🔔;Map~نقشو~🗺️;Globe~گلوب~🌍;Scissors~قينچي~✂️;Glue~گوند~🧴;Colour~رنگ~🎨;Paper~ڪاغذ~📄;File~فائيل~📁;Computer~ڪمپيوٽر~💻;Library~ڪتب خانو~📚"),
  bt("Verbs — فعل", "🏃", "#16a34a", "Go~وڃڻ~🚶;Come~اچڻ~👋;Eat~کائڻ~🍽️;Drink~پيئڻ~🥛;Read~پڙهڻ~📖;Write~لکڻ~✍️;Play~کيڏڻ~⚽;Run~ڊوڙڻ~🏃;Jump~ٽپڻ~🤸;Sing~ڳائڻ~🎤;Dance~ناچڻ~💃;Sleep~سمهڻ~😴;Wake up~جاڳڻ~🌅;Sit~ويهڻ~🪑;Stand~بيهڻ~🧍;Open~کولڻ~🚪;Close~بند ڪرڻ~🚪;Buy~خريد ڪرڻ~🛒;Sell~وڪڻڻ~🏪;Teach~سيکارڻ~👨‍🏫;Learn~سکڻ~📚;Speak~ڳالهائڻ~🗣️;Listen~ٻڌڻ~👂;Watch~ڏسڻ~👀;Help~مدد ڪرڻ~🤝"),
  bt("Nouns — اسم", "🏷️", "#0369a1", "Ali (Person)~علي — ماڻهو~👦;Karachi (Place)~ڪراچي — جاءِ~🏙️;Book (Thing)~ڪتاب — شيءِ~📖;Dog (Animal)~ڪتو — جانور~🐶;Mango (Fruit)~انب — ميوو~🥭;School (Place)~اسڪول — جاءِ~🏫;Teacher (Person)~استاد — ماڻهو~👨‍🏫;River (Place)~درياهه — جاءِ~🌊;Car (Thing)~ڪار — شيءِ~🚗;Love (Feeling)~محبت — احساس~❤️;Happiness~خوشي~😊;Honesty~ايمانداري~✅;Bravery~بهادري~🦁;Knowledge~علم~📚;Pakistan~پاڪستان~🇵🇰;Sindh~سنڌ~🗺️;Monday~سومر~📅;January~جنوري~📅;Gold~سون~🥇;Water~پاڻي~💧"),
  bt("Adverbs and Parts of Speech", "🧩", "#db2777", "Noun — Book~اسم — ڪتاب~📖;Pronoun — He/She~ضمير — هو/هوءَ~👤;Verb — Run~فعل — ڊوڙڻ~🏃;Adjective — Big~صفت — وڏو~🐘;Adverb — Quickly~ظرف — تيزي سان~⚡;Preposition — In/On~حرف جر — ۾/تي~📍;Conjunction — And~حرف عطف — ۽~➕;Interjection — Wow!~حرف ندا — واهه!~😲;Quickly~تيزي سان~⚡;Slowly~آهستي~🐢;Happily~خوشي سان~😊;Sadly~ڏک سان~😢;Always~هميشه~♾️;Never~ڪڏهن به نه~🚫;Today~اڄ~📅;Tomorrow~سڀاڻي~📅;Here~هتي~📍;There~اتي~📍;Very~تمام~🔥;Beautifully~سهڻي نموني~🌸"),
  bt("Second and Third Forms", "🔢", "#7c3aed", "Go — Went — Gone~وڃڻ~🚶;Eat — Ate — Eaten~کائڻ~🍽️;Drink — Drank — Drunk~پيئڻ~🥛;Write — Wrote — Written~لکڻ~✍️;Read — Read — Read~پڙهڻ~📖;Play — Played — Played~کيڏڻ~⚽;Run — Ran — Run~ڊوڙڻ~🏃;Come — Came — Come~اچڻ~👋;See — Saw — Seen~ڏسڻ~👀;Take — Took — Taken~وٺڻ~✋;Give — Gave — Given~ڏيڻ~🎁;Buy — Bought — Bought~خريد ڪرڻ~🛒;Teach — Taught — Taught~سيکارڻ~👨‍🏫;Sing — Sang — Sung~ڳائڻ~🎤;Speak — Spoke — Spoken~ڳالهائڻ~🗣️;Break — Broke — Broken~ڀڃڻ~💥;Choose — Chose — Chosen~چونڊڻ~✅;Drive — Drove — Driven~هلائڻ~🚗;Forget — Forgot — Forgotten~وسارڻ~🧠;Begin — Began — Begun~شروع ڪرڻ~▶️"),
  bt("Regular Speaking Sentences", "💬", "#0891b2", "Good morning~صبح جو سلام~🌅;How are you?~توهان ڪيئن آهيو؟~😊;I am fine~مان ٺيڪ آهيان~✅;Thank you~مهرباني~🙏;Please sit down~مهرباني ڪري ويهو~🪑;Please stand up~مهرباني ڪري بيهو~🧍;Open your book~پنهنجو ڪتاب کوليو~📖;Close your book~پنهنجو ڪتاب بند ڪريو~📕;Listen to me~مون کي ٻڌو~👂;Repeat after me~مون کان پوءِ ورجايو~🔁;May I come in?~ڇا مان اندر اچان؟~🚪;May I go out?~ڇا مان ٻاهر وڃان؟~🚪;I do not understand~مون کي سمجهه ۾ نه آيو~❓;Please speak slowly~آهستي ڳالهايو~🐢;What is your name?~توهان جو نالو ڇا آهي؟~🏷️;My name is Ali~منهنجو نالو علي آهي~👦;Where are you going?~توهان ڪيڏانهن وڃو ٿا؟~🧭;I am going to school~مان اسڪول وڃان ٿو~🏫;See you tomorrow~سڀاڻي ملنداسين~👋;Goodbye~الله حافظ~👋"),
  bt("This That These Those", "👉", "#ea580c", "This is a book~هي ڪتاب آهي — ويجهو هڪ~📖;That is a book~هو ڪتاب آهي — پري هڪ~📖;These are books~هي ڪتاب آهن — ويجهو گهڻا~📚;Those are books~هو ڪتاب آهن — پري گهڻا~📚;This is my pen~هي منهنجو قلم آهي~🖊️;That is your pen~هو توهان جو قلم آهي~🖊️;These are my friends~هي منهنجا دوست آهن~👬;Those are birds~هو پکي آهن~🐦;This is a cat~هي ٻلي آهي~🐱;That is a dog~هو ڪتو آهي~🐶;These are mangoes~هي انب آهن~🥭;Those are trees~هو وڻ آهن~🌳"),
  bt("My Our Your — Possessive", "👤", "#16a34a", "My book~منهنجو ڪتاب~📖;Your book~توهان جو ڪتاب~📖;Our school~اسان جو اسڪول~🏫;His pen~هن جو قلم — ڇوڪرو~🖊️;Her pen~هن جو قلم — ڇوڪري~🖊️;Their house~انهن جو گهر~🏠;My father~منهنجو پيءُ~👨;Your mother~توهان جي ماءُ~👩;Our teacher~اسان جو استاد~👨‍🏫;My name~منهنجو نالو~🏷️;Your name~توهان جو نالو~🏷️;Our country~اسان جو ملڪ~🇵🇰"),
  bt("12 Tenses Basics", "⏰", "#0369a1", "1 Present Simple — I play~مان کيڏان ٿو~⚽;2 Present Continuous — I am playing~مان کيڏي رهيو آهيان~⚽;3 Present Perfect — I have played~مان کيڏي چڪو آهيان~✅;4 Present Perfect Continuous — I have been playing~مان کيڏندو رهيو آهيان~🔁;5 Past Simple — I played~مون کيڏيو~⚽;6 Past Continuous — I was playing~مان کيڏي رهيو هوس~⚽;7 Past Perfect — I had played~مان کيڏي چڪو هوس~✅;8 Past Perfect Continuous — I had been playing~مان کيڏندو رهيو هوس~🔁;9 Future Simple — I will play~مان کيڏندس~🔮;10 Future Continuous — I will be playing~مان کيڏي رهيو هوندس~🔮;11 Future Perfect — I will have played~مان کيڏي چڪو هوندس~🔮;12 Future Perfect Continuous — I will have been playing~مان کيڏندو رهيو هوندس~🔮"),
  bt("Sentence Types — Simple Sentences", "✏️", "#db2777", "Statement — Ali is a student~بيان — علي شاگرد آهي~👦;Question — Are you a student?~سوال — ڇا توهان شاگرد آهيو؟~❓;Command — Open the door~حڪم — دروازو کوليو~🚪;Request — Please help me~درخواست — مهرباني ڪري مدد ڪريو~🙏;Exclamation — Wow! Beautiful!~تعجب — واهه! سهڻو!~😲;I am a student~مان شاگرد آهيان~🎒;She is my sister~هوءَ منهنجي ڀيڻ آهي~👧;We play cricket~اسان ڪرڪيٽ کيڏون ٿا~🏏;Birds fly in the sky~پکي آسمان ۾ اڏن ٿا~🐦;The sun rises in the east~سج اوڀر کان نڪري ٿو~🌅;I love my country~مون کي پنهنجي ملڪ سان محبت آهي~🇵🇰;Honesty is the best policy~ايمانداري بهترين پاليسي آهي~✅"),
  bt("Animals — Wild and Pet", "🦁", "#65a30d", "Lion — Wild~شينهن — جهنگلي~🦁;Tiger — Wild~چيتو — جهنگلي~🐯;Elephant — Wild~هاٿي — جهنگلي~🐘;Monkey — Wild~باندر — جهنگلي~🐵;Bear — Wild~رڇ — جهنگلي~🐻;Wolf — Wild~بگهڙ — جهنگلي~🐺;Fox — Wild~لومڙ — جهنگلي~🦊;Deer — Wild~هرڻ — جهنگلي~🦌;Dog — Pet~ڪتو — پالتو~🐶;Cat — Pet~ٻلي — پالتو~🐱;Cow — Pet~ڳئون — پالتو~🐄;Goat — Pet~ٻڪري — پالتو~🐐;Horse — Pet~گهوڙو — پالتو~🐴;Donkey — Pet~گڏهه — پالتو~🫏;Buffalo — Pet~مينهن — پالتو~🐃;Camel — Pet~اٺ — پالتو~🐪;Rabbit — Pet~سهو — پالتو~🐰;Sheep — Pet~رڍ — پالتو~🐑;Hen — Pet~ڪڪڙي — پالتو~🐔;Duck — Pet~بدڪ — پالتو~🦆"),
  bt("Birds Names — پکي", "🦜", "#0891b2", "Parrot~طوطو~🦜;Pigeon~ڪبوتر~🕊️;Sparrow~جهرڪي~🐦;Crow~ڪانءُ~🐦‍⬛;Peacock~مور~🦚;Owl~چٻرو~🦉;Eagle~عقاب~🦅;Duck~بدڪ~🦆;Hen~ڪڪڙي~🐔;Cock~ڪڪڙ~🐓;Swan~هنس~🦢;Flamingo~گلابي پکي~🦩;Penguin~پينگوئن~🐧;Kingfisher~مڇي خور پکي~🐦;Woodpecker~ڪاٺ ڪٽڻ وارو پکي~🐦;Nightingale~بلبل~🐦;Dove~فاخته~🕊️;Hawk~باز~🦅;Ostrich~شتر مرغ~🦩;Turkey~ٽرڪي~🦃"),
  bt("Human Body — جسم جا حصا", "🧍", "#be123c", "Head~مٿو~🗣️;Hair~وار~💇;Eye~اک~👁️;Ear~ڪن~👂;Nose~نڪ~👃;Mouth~وات~👄;Teeth~ڏند~🦷;Tongue~زبان~👅;Neck~ڳچي~🧣;Shoulder~ڪلهو~💪;Arm~ٻانهن~💪;Hand~هٿ~✋;Finger~آڱر~☝️;Chest~ڇاتي~🫁;Heart~دل~❤️;Stomach~پيٽ~🫃;Back~پٺي~🧍;Leg~ٽنگ~🦵;Knee~گوڏو~🦵;Foot~پير~🦶;Brain~دماغ~🧠;Bone~هڏو~🦴;Blood~رت~🩸;Skin~چمڙي~✋"),
  // ---- New topics (Part 2/3) — labeled NEW ----
  bt("Verbs — فعل (Part 2)", "🏃", "#16a34a", "Go~وڃڻ~🚶;Come~اچڻ~👋;Eat~کائڻ~🍽️;Drink~پيئڻ~🥛;Read~پڙهڻ~📖;Write~لکڻ~✍️;Play~کيڏڻ~⚽;Run~ڊوڙڻ~🏃;Jump~ٽپڻ~🤸;Sing~ڳائڻ~🎤;Dance~ناچڻ~💃;Sleep~سمهڻ~😴;Wake up~جاڳڻ~🌅;Sit~ويهڻ~🪑;Stand~بيهڻ~🧍;Open~کولڻ~🚪;Close~بند ڪرڻ~🚪;Buy~خريد ڪرڻ~🛒;Sell~وڪڻڻ~🏪;Teach~سيکارڻ~👨‍🏫;Learn~سکڻ~📚;Speak~ڳالهائڻ~🗣️;Listen~ٻڌڻ~👂;Watch~ڏسڻ~👀;Help~مدد ڪرڻ~🤝;Think~سوچڻ~🤔;Know~ڄاڻڻ~🧠;Ask~پڇڻ~❓;Answer~جواب ڏيڻ~💬;Wait~انتظار ڪرڻ~⏳;Stop~روڪڻ~🛑;Start~شروع ڪرڻ~▶️;Finish~ختم ڪرڻ~🏁;Try~ڪوشش ڪرڻ~💪;Win~کٽڻ~🏆;Lose~هارڻ~😞;Laugh~کلڻ~😂;Cry~رُئڻ~😢;Smile~مرڪڻ~😊;Shout~رڙ ڪرڻ~📢;Hold~جهلڻ~✊;Push~ڌڪڻ~👊;Pull~ڇڪڻ~🫳;Throw~اڇلڻ~🎯;Catch~جهلڻ~🤲;Break~ڀڃڻ~💥;Fix~ٺيڪ ڪرڻ~🔧;Cut~ڪپڻ~✂️;Wash~ڌوئڻ~🧼;Cook~پچائڻ~🍳"),
  bt("Adjectives — صفت", "🌈", "#f59e0b", "Good~سٺو~👍;Bad~خراب~👎;Hot~گرم~🔥;Cold~ٿڌو~❄️;New~نئون~🆕;Old~پراڻو~📜;Happy~خوش~😊;Sad~اداس~😢;Fast~تيز~⚡;Slow~سست~🐢;Easy~آسان~✅;Hard~ڏکيو~💪;Clean~صاف~🧹;Dirty~گندو~🗑️;Strong~مضبوط~💪;Weak~ڪمزور~🍃;Rich~امير~💰;Poor~غريب~🥺;Beautiful~سهڻو~🌸;Ugly~بدصورت~👹;Young~نوجوان~👦;Empty~خالي~📭;Full~ڀريل~📬;Light~هلڪو~🪶;Heavy~ڳرو~🪨;Bright~روشن~☀️;Dark~اونداهو~🌑;True~سچو~✅;False~ڪوڙو~❌;Sweet~مٺو~🍯;Sour~کٽو~🍋;Bitter~ڪڙو~🤢;Spicy~تکو~🌶️;Salty~لوڻيالو~🧂;Soft~نرم~🛏️;Sharp~تکو~🔪;Kind~مهربان~🤗;Cruel~ظالم~😠;Honest~ايماندار~🙌;Lazy~سست~😪;Brave~بهادر~🦁;Quiet~خاموش~🤫;Loud~وڏي آواز وارو~📢;Busy~مصروف~🏃;Free~آزاد~🕊️;Safe~محفوظ~🛡️;Dangerous~خطري وارو~⚠️;Useful~ڪارآمد~🔧;Big~وڏو~🐘;Useless~بي ڪار~🚫"),
  bt("Animals — جانور", "🐘", "#65a30d", "Dog~ڪتو~🐶;Cat~ٻلي~🐱;Cow~ڳئون~🐄;Goat~ٻڪري~🐐;Horse~گهوڙو~🐴;Buffalo~مينهن~🐃;Camel~اٺ~🐪;Donkey~گڏهه~🫏;Sheep~رڍ~🐑;Rabbit~سهو~🐰;Lion~شينهن~🦁;Tiger~چيتو~🐯;Elephant~هاٿي~🐘;Monkey~باندر~🐵;Bear~رڇ~🐻;Wolf~بگهڙ~🐺;Fox~لومڙ~🦊;Deer~هرڻ~🦌;Snake~نانگ~🐍;Frog~ڏيڏر~🐸;Turtle~ڪمي~🐢;Crab~ڪيڪڙو~🦀;Fish~مڇي~🐟;Shark~شارڪ~🦈;Whale~وهيل~🐋;Dolphin~ڊولفن~🐬;Crocodile~واڳون~🐊;Squirrel~نوريئڙو~🐿️;Rat~ڪئو~🐀;Mouse~ننڍو ڪئو~🐭;Bat~چمڙو~🦇;Owl~چٻرو~🦉;Peacock~مور~🦚;Parrot~طوطو~🦜;Pigeon~ڪبوتر~🕊️;Crow~ڪانءُ~🐦‍⬛;Sparrow~جهرڪي~🐦;Eagle~عقاب~🦅;Duck~بدڪ~🦆;Hen~ڪڪڙي~🐔;Cock~ڪڪڙ~🐓;Turkey~ٽرڪي~🦃;Ostrich~شتر مرغ~🦩;Penguin~پينگوئن~🐧;Swan~هنس~🦢;Ant~ماڪوڙي~🐜;Bee~ماکي جي مک~🐝;Butterfly~پوپٽ~🦋;Mosquito~مڇر~🦟;Spider~مڪڙي~🕷️"),
  bt("Body — جسم", "🧍", "#be123c", "Head~مٿو~🗣️;Hair~وار~💇;Eye~اک~👁️;Ear~ڪن~👂;Nose~نڪ~👃;Mouth~وات~👄;Teeth~ڏند~🦷;Tongue~زبان~👅;Neck~ڳچي~🧣;Shoulder~ڪلهو~💪;Arm~ٻانهن~💪;Hand~هٿ~✋;Finger~آڱر~☝️;Chest~ڇاتي~🫁;Heart~دل~❤️;Stomach~پيٽ~🫃;Back~پٺي~🧍;Leg~ٽنگ~🦵;Knee~گوڏو~🦵;Foot~پير~🦶;Brain~دماغ~🧠;Bone~هڏو~🦴;Blood~رت~🩸;Skin~چمڙي~✋;Face~منهن~😊;Lip~چپ~👄;Chin~کاڏي~😬;Cheek~ڳل~😊;Forehead~پيشاني~😐;Thumb~آڱوٺو~👍"),
  bt("25. Food & Drinks — کاڌو ۽ پيئڻ", "🍽️", "#f59e0b", "Water~پاڻي~💧;Bread~روٽي~🍞;Rice~چانور~🍚;Milk~کير~🥛;Tea~چانهه~🍵;Fruit~ميوو~🍎;Vegetable~ڀاڄي~🥬;Meat~گوشت~🍖;Egg~آنو~🥚;Salt~لوڻ~🧂;Sugar~کنڊ~🍬;Apple~صوف~🍎;Banana~ڪيلو~🍌;Mango~انب~🥭;Orange~مالٽو~🍊;Grapes~انگور~🍇;Onion~بصر~🧅;Potato~پٽاٽو~🥔;Tomato~ٽماٽو~🍅;Chicken~مرغي~🍗;Fish~مڇي~🐟;Butter~مکڻ~🧈;Cheese~پنير~🧀;Sweet~مٺائي~🍬;Breakfast~ناشتو~🍳;Lunch~منجهند جو کاڌو~🍱;Dinner~رات جو کاڌو~🍽️;Coffee~ڪافي~☕;Juice~جوس~🧃;Biscuit~بسڪٽ~🍪;Cake~ڪيڪ~🍰;Honey~ماکي~🍯;Yogurt~ڏهي~🥛;Ice cream~آئيس ڪريم~🍦;Chocolate~چاڪليٽ~🍫;Soup~سوپ~🍲;Salad~سلاد~🥗;Sandwich~سينڊوچ~🥪;Pizza~پيزا~🍕;Burger~برگر~🍔"),
  bt("24. Weather & Nature — موسم ۽ فطرت", "🌦️", "#16a34a", "Sun~سج~☀️;Moon~چنڊ~🌙;Star~تارو~⭐;Sky~آسمان~🌌;Cloud~ڪڪر~☁️;Rain~مينهن~🌧️;Wind~هوا~💨;Snow~برف~❄️;Fire~باهه~🔥;Earth~زمين~🌍;Sea~سمنڊ~🌊;River~درياهه~🏞️;Mountain~جبل~⛰️;Forest~جنگل~🌲;Field~ميدان~🌾;Stone~پٿر~🪨;Sand~ريت~🏖️;Mud~گپ~🟤;Summer~اونهارو~☀️;Winter~سيارو~❄️;Spring~بهار~🌸;Autumn~سرءُ~🍂;Weather~موسم~🌤️;Air~هوا~💨;Storm~طوفان~⛈️;Thunder~گجگوڙ~⚡;Lightning~وڄ~🌩️;Rainbow~انڊلٺ~🌈;Fog~ڌنڌ~🌫️;Dew~ماڪ~💧;Ice~برف~🧊;Flood~ٻوڏ~🌊;Earthquake~زلزلو~🌍;Island~ٻيٽ~🏝️;Desert~ريگستان~🏜️;Lake~ڍنڍ~🏞️;Pond~تلاءُ~🪷;Waterfall~آبشار~💦;Valley~وادي~🏞️;Tree~وڻ~🌳"),
  // ---- Part 2 ----
  bt("Education — تعليم", "📚", "#0369a1", "School~اسڪول~🏫;College~ڪاليج~🏛️;University~يونيورسٽي~🎓;Teacher~استاد~👨‍🏫;Student~شاگرد~🎒;Class~ڪلاس~🏫;Lesson~سبق~📖;Book~ڪتاب~📚;Notebook~ڪاپي~📓;Pen~قلم~🖊️;Pencil~پينسل~✏️;Eraser~رٻڙ~🧽;Ruler~اسڪيل~📏;Bag~ٿيلهو~🎒;Board~تختو~⬛;Chalk~چاڪ~🖍️;Exam~امتحان~📝;Test~جاچ~✅;Result~نتيجو~📊;Degree~ڊگري~🎓;Diploma~ڊپلوما~📜;Scholarship~اسڪالرشپ~💰;Homework~گهر جو ڪم~📝;Library~ڪتب خانو~📚;Laboratory~تجربي گاهه~🔬;Attendance~حاضري~✅;Holiday~موڪل~🏖️;Timetable~وقت جو خاڪو~📅;Subject~مضمون~📘;Knowledge~ڄاڻ~🧠"),
  bt("Health — صحت", "🏥", "#be123c", "Health~صحت~💪;Doctor~ڊاڪٽر~👨‍⚕️;Nurse~نرس~👩‍⚕️;Hospital~اسپتال~🏥;Medicine~دوا~💊;Tablet~گوري~💊;Syrup~شربت~🍯;Injection~انجيڪشن~💉;Fever~تپ~🌡️;Cough~کنگهه~😷;Cold~زڪام~🤧;Headache~مٿي جو سور~🤕;Pain~سور~😣;Wound~زخم~🩹;Injury~سٽ~🤕;Blood~رت~🩸;Bandage~پٽي~🩹;Surgery~سرجري~🏥;Ambulance~ايمبوليئنس~🚑;Emergency~هنگامي حالت~🚨;Sick~بيمار~🤒;Healthy~صحتمند~💪;Tired~ٿڪل~😴;Hungry~بکيو~🍽️;Thirsty~اُڃايل~🥤;Sleep~ننڊ~😴;Exercise~ورزش~🏃;Clean~صاف~🧼;Hygiene~صفائي~🧴;First aid~ابتدائي امداد~🩹"),
  bt("30. Feelings & Emotions — جذبا ۽ احساس", "😊", "#db2777", "Love~پيار~❤️;Hate~نفرت~💔;Happy~خوش~😊;Sad~اداس~😢;Angry~ڪاوڙيل~😠;Afraid~ڊنل~😨;Surprise~حيرت~😲;Shy~شرمايل~😳;Proud~فخر وارو~😌;Sorry~معاف~🙏;Thank~ٿورو مڃڻ~🙏;Hope~اميد~🌟;Wish~خواهش~🌠;Trust~ڀروسو~🤝;Care~پرواهه~🤗;Joy~خوشي~😄;Grief~غم~😭;Fear~ڊپ~😱;Anger~ڪاوڙ~😡;Jealous~حسد وارو~😒;Lonely~اڪيلو~😔;Bored~بيزار~😑;Excited~پرجوش~🤩;Calm~پرسڪون~😌;Nervous~گهٻرايل~😰;Confused~منجهيل~😕;Confident~خود اعتماد~😎;Grateful~ٿورائتو~🙏;Guilty~قصوروار~😞;Innocent~بي گناهه~😇"),
  bt("City — شهر", "🏙️", "#0369a1", "Road~رستو~🛣️;Street~گهٽي~🏘️;City~شهر~🏙️;Village~ڳوٺ~🏡;Market~بازار~🏪;Shop~دڪان~🏬;Hospital~اسپتال~🏥;Bank~بينڪ~🏦;School~اسڪول~🏫;Mosque~مسجد~🕌;Temple~مندر~🛕;Park~پارڪ~🌳;Garden~باغ~🌺;Bridge~پل~🌉;Bus stop~بس اسٽاپ~🚏;Station~اسٽيشن~🚉;Airport~هوائي اڏو~✈️;Hotel~هوٽل~🏨;Restaurant~ريسٽورنٽ~🍽️;Cinema~سينيما~🎬;Museum~عجائب گهر~🏛️;Library~ڪتب خانو~📚;Post office~ڊاڪ خانو~📮;Police station~پوليس ٿاڻو~🚓;Fire station~باهه وسائيندڙ ٿاڻو~🚒;Traffic~ٽريفڪ~🚦;Signal~سگنل~🚦;Corner~ڪنڊ~📐;Crossing~چوراهو~🚸;Map~نقشو~🗺️"),
  bt("Home — گهر", "🏠", "#ea580c", "House~گهر~🏠;Door~دروازو~🚪;Window~دري~🪟;Wall~ڀت~🧱;Floor~فرش~🟫;Roof~ڇت~🏠;Room~ڪمرو~🚪;Kitchen~باورچي خانو~🍳;Bathroom~غسل خانو~🚿;Bedroom~سمهڻ وارو ڪمرو~🛏️;Chair~ڪرسي~🪑;Table~ميز~🪑;Bed~بسترو~🛏️;Sofa~صوفو~🛋️;Fan~پکو~🌀;Lamp~ڏيئو~💡;Mirror~آئينو~🪞;Clock~گھڙي~🕐;Curtain~پرده~🪟;Carpet~قالين~🟥;Key~چاٻي~🔑;Box~دٻو~📦;Bag~ٿيلهو~🎒;Towel~توليو~🧻;Soap~صابڻ~🧼;Brush~برش~🪥;Comb~ڪنگهي~💇;Bulb~بلب~💡;Switch~سوئچ~🔘;Phone~فون~📱"),
  bt("23. Days, Months & Time — ڏينهن، مهينا ۽ وقت", "📅", "#7c3aed", "Day~ڏينهن~📅;Night~رات~🌙;Morning~صبح~🌅;Evening~شام~🌆;Today~اڄ~📅;Tomorrow~سڀاڻي~📅;Yesterday~ڪالهه~📅;Week~هفتو~📅;Month~مهينو~📅;Year~سال~📅;Hour~ڪلاڪ~🕐;Minute~منٽ~⏱️;Second~سيڪنڊ~⏱️;Time~وقت~⏰;Clock~گھڙي~🕐;Watch~گھڙي~⌚;Noon~منجهند~☀️;Afternoon~ٽپهري~🌤️;Midnight~اڌ رات~🌌;Dawn~سوير~🌄;Dusk~سانجهي~🌇;Early~سویر~🌅;Late~دير~🌙;Always~هميشه~♾️;Never~ڪڏهن به نه~🚫;Sometimes~ڪڏهن ڪڏهن~🔄;Often~اڪثر~🔁;Rarely~گهٽ ئي~🤏;Daily~روزانو~📅;Now~هاڻي~⏰"),
  bt("22. Numbers & Counting — انگ ۽ ڳڻپ", "🔢", "#16a34a", "One~هڪ~1️⃣;Two~ٻه~2️⃣;Three~ٽي~3️⃣;Four~چار~4️⃣;Five~پنج~5️⃣;Six~ڇهه~6️⃣;Seven~ست~7️⃣;Eight~اٺ~8️⃣;Nine~نو~9️⃣;Ten~ڏهه~🔟;Eleven~يارنهن~1️⃣1️⃣;Twelve~ٻارهن~1️⃣2️⃣;Thirteen~تيرهن~1️⃣3️⃣;Fourteen~چوڏهن~1️⃣4️⃣;Fifteen~پندرهن~1️⃣5️⃣;Sixteen~سورهن~1️⃣6️⃣;Seventeen~سترهن~1️⃣7️⃣;Eighteen~ارڙهن~1️⃣8️⃣;Nineteen~اوڻيهه~1️⃣9️⃣;Twenty~ويهه~2️⃣0️⃣;Thirty~ٽيهه~3️⃣0️⃣;Forty~چاليهه~4️⃣0️⃣;Fifty~پنجاهه~5️⃣0️⃣;Sixty~سٺ~6️⃣0️⃣;Seventy~ستر~7️⃣0️⃣;Eighty~اسي~8️⃣0️⃣;Ninety~نوي~9️⃣0️⃣;Hundred~سو~1️⃣0️⃣0️⃣;Thousand~هزار~1️⃣0️⃣0️⃣0️⃣;Million~ڏهه لک~🔢"),
  bt("21. Colours & Shapes — رنگ ۽ شڪلون", "🎨", "#db2777", "Red~ڳاڙهو~🔴;Blue~نيرو~🔵;Green~سائو~🟢;Yellow~پيلو~🟡;Black~ڪارو~⚫;White~اڇو~⚪;Orange~نارنگي~🟠;Pink~گلابي~🩷;Brown~ڀورو~🟤;Grey~سرمئي~🩶;Purple~واڱڻائي~🟣;Gold~سونهري~🟡;Silver~چانديءَ جهڙو~⚪;Cream~ڪريم رنگ~🟨;Dark~اونداهو~⚫;Light~هلڪو~⚪;Bright~روشن~✨;Color~رنگ~🎨;Shade~ڇانوَ~🌑;Paint~رنگ ڪرڻ~🖌️"),
  // ---- Part 3 ----
  bt("Verbs — فعل (Part 3)", "🏃", "#16a34a", "Walk~هلڻ~🚶;Run~ڊوڙڻ~🏃;Jump~ٽپڻ~🤸;Climb~چڙهڻ~🧗;Swim~ترڻ~🏊;Fly~اڏامڻ~🕊️;Drive~هلائڻ~🚗;Carry~کڻڻ~🎒;Lift~کڻڻ~🏋️;Drop~ڪيرائڻ~⬇️;Pick~کڻڻ~🤏;Put~رکڻ~📥;Take out~ڪڍڻ~📤;Bring~آڻڻ~📦;Send~موڪلڻ~📨;Receive~وصول ڪرڻ~📬;Show~ڏيکارڻ~👁️;Hide~لڪائڻ~🙈;Find~ڳولڻ~🔍;Lose~وڃائڻ~😞;Keep~سنڀالڻ~🗄️;Give back~واپس ڏيڻ~🔄;Borrow~اڌارو وٺڻ~📥;Lend~اڌارو ڏيڻ~📤;Pay~ادا ڪرڻ~💵;Count~ڳڻڻ~🔢;Measure~ماپڻ~📏;Weigh~تورڻ~⚖️;Compare~ڀيٽڻ~⚖️;Choose~چونڊڻ~✅;Decide~فيصلو ڪرڻ~🤔;Plan~منصوبو ٺاهڻ~📋;Prepare~تيار ڪرڻ~🛠️;Practice~مشق ڪرڻ~📝;Repeat~ورجائڻ~🔁;Remember~ياد رکڻ~🧠;Forget~وسارڻ~🧠;Understand~سمجهڻ~💡;Explain~سمجهائڻ~🗣️;Describe~بيان ڪرڻ~📝;Tell~ٻڌائڻ~🗣️;Say~چوڻ~💬;Talk~ڳالهائڻ~🗨️;Call~سڏڻ~📞;Meet~ملڻ~🤝;Visit~گهمڻ~🏠;Travel~سفر ڪرڻ~✈️;Return~واپس اچڻ~🔙;Stay~رهڻ~🏠;Live~رهڻ~🏡"),
  bt("Adjectives — صفت (Part 3)", "🌈", "#f59e0b", "Tall~ڊگهو~📏;Short~ننڍو قد وارو~📏;Wide~ويڪرو~↔️;Narrow~سوڙهو~↕️;Thick~ٿلهو~🟫;Thin~سنهو~📄;Deep~اونهو~🌊;Shallow~ٿورو اونهو~🏖️;Straight~سڌو~➡️;Curved~وڪڙيل~🔄;Round~گول~⭕;Square~چورس~⬛;Flat~سطحي~⬜;Sharp~تکو~🔪;Blunt~مڏو~🔪;Smooth~هموار~🪞;Rough~کرو~🪨;Sticky~چپڪندڙ~🍯;Slippery~ترڪندڙ~🧊;Wet~آلو~💧;Dry~سڪل~🏜️;Fresh~تازو~🌿;Rotten~سڙيل~🍂;Raw~ڪچو~🥩;Ripe~پڪل~🍎;Empty~خالي~📭;Full~ڀريل~📬;Open~کليل~🚪;Closed~بند~🚪;Broken~ڀڳل~💔;Whole~سڄو~🔵;Half~اڌ~🌗;Double~ٻيڻو~2️⃣;Single~اڪيلو~1️⃣;Same~ساڳيو~🟰;Different~مختلف~🔄;Similar~ملندڙ جلندڙ~🟰;Special~خاص~⭐;Ordinary~عام~🔘;Famous~مشهور~🌟;Unknown~اڻ ڄاتل~❓;Ancient~قديم~🏛️;Modern~جديد~🆕;Local~مقامي~📍;Foreign~ڏيهي نه، پرڏيهي~🌍;Natural~قدرتي~🌿;Artificial~هٿرادو~🤖;Real~اصلي~✅;Fake~جعلي~❌;Cheap~سستو~💰;Expensive~مهانگو~💎"),
  bt("Animals — جانور (Part 3)", "🦁", "#65a30d", "Leopard~چيتو~🐆;Cheetah~چيتو~🐆;Hyena~چراخ~🐺;Jackal~گدڙ~🐺;Wild boar~جهنگلي سوئر~🐗;Hedgehog~ڪنڊيرو~🦔;Porcupine~سيهڙ~🦔;Otter~اود~🦦;Beaver~بيور~🦫;Kangaroo~ڪينگرو~🦘;Koala~ڪوالا~🐨;Panda~پانڊا~🐼;Giraffe~زرافو~🦒;Zebra~زيبرا~🦓;Hippo~دريائي گهوڙو~🦛;Rhino~گينڊو~🦏;Gorilla~گوريلا~🦍;Chimpanzee~چمپينزي~🐒;Sloth~سست جانور~🦥;Armadillo~آرميڊيلو~🦔;Chameleon~گرگٽ~🦎;Lizard~ڪرڙي~🦎;Gecko~ڇپڪلي~🦎;Scorpion~وڇون~🦂;Centipede~ڪانڪڙ~🐛;Millipede~سَو پيرو~🐛;Snail~گونگهو~🐌;Earthworm~زميني ڪيئون~🪱;Leech~جونڪ~🪱;Starfish~تارو مڇي~⭐;Jellyfish~جيلي مڇي~🪼;Octopus~آڪٽوپس~🐙;Squid~اسڪوئڊ~🦑;Lobster~لوبسٽر~🦞;Prawn~جهينگو~🦐;Seal~سيل~🦭;Walrus~والرس~🦭;Sea lion~سامونڊي شينهن~🦭;Mole~مول~🐭;Weasel~ويسل~🦡;Badger~بيجر~🦡;Skunk~اسڪنڪ~🦨;Raccoon~ريڪون~🦝;Camel~اٺ~🐪;Llama~لاما~🦙;Reindeer~رينڊيئر~🦌;Moose~موس~🦌;Bison~بائسن~🦬;Ox~ڏاند~🐂;Mule~خچر~🫏"),
  bt("Birds — پکي (Part 2)", "🦜", "#0891b2", "Nightingale~بلبل~🐦;Bulbul~بلبل~🐦;Myna~مينا~🐦;Cuckoo~ڪوئل~🐦;Koel~ڪوئل~🐦;Woodpecker~ڪاٺ ڪٽڻ وارو پکي~🐦;Kingfisher~مڇي خور پکي~🐦;Heron~بگلو~🦩;Stork~لڪلڪ~🦩;Crane~ڪونج~🦩;Falcon~شاهين~🦅;Hawk~باز~🦅;Vulture~ڳجهه~🦅;Kite~سرڻ~🦅;Osprey~مڇي باز~🦅;Pelican~پيليڪن~🦩;Seagull~سامونڊي پکي~🐦;Albatross~الباٽراس~🐦;Cormorant~پاڻيءَ ۾ ٻڏندڙ پکي~🐦;Flamingo~گلابي پکي~🦩;Macaw~مڪائو~🦜;Cockatoo~ڪاڪاٽو~🦜;Budgie~ننڍو طوطو~🦜;Canary~ڪناري پکي~🐦;Finch~فنچ~🐦;Robin~روبن~🐦;Swallow~ابابيل~🐦;Swift~تيز اڏامندڙ پکي~🐦;Hummingbird~همنگ برڊ~🐦;Peacock~مور~🦚;Peahen~مورڻي~🦚;Turkey~ٽرڪي~🦃;Guinea fowl~گني فاؤل~🐔;Quail~بٽير~🐦;Partridge~تتر~🐦;Pheasant~تتر~🐦;Dove~فاخته~🕊️;Pigeon~ڪبوتر~🕊️;Bat~چمڙو~🦇;Ostrich~شتر مرغ~🦩;Emu~ايمو~🦩;Penguin~پينگوئن~🐧;Swan~هنس~🦢;Goose~هنج~🦢;Duck~بدڪ~🦆;Drake~نر بدڪ~🦆;Chick~چوزو~🐤;Nest~آکيرو~🪹;Feather~کنڀ~🪶;Sparrow~جهرڪي~🐦"),
  bt("Things — شيون (Part 2)", "🏠", "#0369a1", "Bottle~بوتل~🍾;Glass~گلاس~🥛;Cup~پيالو~☕;Plate~پليٽ~🍽️;Spoon~چمچو~🥄;Fork~ڪانٽو~🍴;Knife~ڇري~🔪;Pot~برتن~🍲;Pan~تئو~🍳;Kettle~ڪيٽلي~🫖;Stove~چلهو~🔥;Fridge~فرج~🧊;Oven~تندور~🔥;Washing machine~ڌلائي مشين~🧺;Iron~استري~🔨;Broom~ٻهاري~🧹;Mop~پوچو~🧽;Bucket~بالٽي~🪣;Dustbin~ڪچري جو دٻو~🗑️;Scissors~قينچي~✂️;Hammer~هٿوڙو~🔨;Screwdriver~پيچ ڪش~🔧;Pliers~پلاس~🔧;Drill~ڊرل~🔩;Saw~آري~🪚;Axe~ڪهاڙي~🪓;Shovel~بيلچو~⛏️;Spade~پاوڙو~⛏️;Rope~رسي~🪢;Wire~تار~🔌;Chain~زنجير~⛓️;Lock~تالو~🔒;Key~چاٻي~🔑;Ladder~ڏاڪڻ~🪜;Stool~اسٽول~🪑;Bench~بينچ~🪑;Shelf~شيلف~📚;Drawer~خانو~🗄️;Cupboard~الماري~🗄️;Almirah~الماري~🗄️;Mattress~گدو~🛏️;Pillow~تکيو~🛏️;Blanket~ڪمبل~🛏️;Sheet~چادر~🛏️;Towel~توليو~🧻;Curtain~پرده~🪟;Carpet~قالين~🟥;Mat~تڏو~🟫;Candle~ميڻ بتي~🕯️;Matchbox~ماچيس~🔥"),
  bt("32. Clothes & Accessories — ڪپڙا ۽ سامان", "👕", "#db2777", "Shirt~قميص~👔;Pants~پتلون~👖;Trousers~پتلون~👖;Jeans~جينز~👖;Shorts~نڪر~🩳;Dress~وڳو~👗;Frock~فراڪ~👗;Skirt~اسڪرٽ~👗;Saree~ساڙهي~🥻;Shalwar~شلوار~👖;Kameez~قميص~👕;Dupatta~دوپٽو~🧣;Scarf~دوپٽو~🧣;Shawl~شال~🧣;Sweater~سوئيٽر~🧥;Jacket~جئڪٽ~🧥;Coat~ڪوٽ~🧥;Waistcoat~واسڪوٽ~🦺;Suit~سوٽ~🤵;Tie~ٽائي~👔;Belt~پٽو~🩹;Sock~جراب~🧦;Stocking~جراب~🧦;Shoe~جوتو~👞;Boot~بوٽ~🥾;Sandal~چپل~🩴;Slipper~چپل~🩴;Hat~ٽوپي~🎩;Cap~ٽوپي~🧢;Helmet~هيلمٽ~⛑️;Glove~دستانو~🧤;Ring~منڊي~💍;Watch~گھڙي~⌚;Glasses~عينڪ~👓;Sunglasses~ڌوپ واري عينڪ~🕶️;Earring~والو~💎;Necklace~هار~📿;Bangle~چوڙي~💍;Bracelet~ڪنگڻ~📿;Button~بٽڻ~🔘;Zipper~زپ~🧵;Pocket~کيسو~👖;Uniform~يونيفارم~🎒;Cloth~ڪپڙو~🧵;Fabric~ڪپڙو~🧵;Cotton~ڪپهه~🌿;Silk~ريشم~🧵;Wool~اُن~🐑;Leather~چمڙو~🐄;Handkerchief~رومال~🧕"),
  bt("Family — خاندان (Part 2)", "👨‍👩‍👧", "#db2777", "Great grandfather~پرڏاڏو~👴;Great grandmother~پرڏاڏي~👵;Maternal grandfather~نانو~👴;Maternal grandmother~ناني~👵;Paternal grandfather~ڏاڏو~👴;Paternal grandmother~ڏاڏي~👵;Maternal uncle~مامو~👨;Maternal aunt~ماسي~👩;Paternal uncle~چاچو~👨;Paternal aunt~چاچي~👩;Father-in-law~سهرو~👨;Mother-in-law~سس~👩;Brother-in-law~سالو~👨;Sister-in-law~سالي~👩;Son-in-law~ناٺي~👨;Daughter-in-law~ننهن~👩;Nephew~ڀائٽيو~👦;Niece~ڀائٽي~👧;Grandson~پوٽو~👦;Granddaughter~پوٽي~👧;Stepfather~سوٽيلو پيءُ~👨;Stepmother~سوٽيلي ماءُ~👩;Stepbrother~سوٽيلو ڀاءُ~👦;Stepsister~سوٽيلي ڀيڻ~👧;Orphan~يتيم~🥺;Twin~جاڙا~👯;Elder brother~وڏو ڀاءُ~👨;Younger brother~ننڍو ڀاءُ~👦;Elder sister~وڏي ڀيڻ~👩;Younger sister~ننڍي ڀيڻ~👧;Relative~مائٽ~👨‍👩‍👧;Neighbor~پاڙيسري~🏠;Guest~مهمان~🙋;Host~ميزبان~🏠;Friend~دوست~🤝;Best friend~گهرو دوست~💕;Classmate~هم ڪلاس~🎒;Roommate~هم ڪمرو~🛏️;Colleague~ساٿي~👥;Boss~مالڪ~👔"),
  bt("Question Words — سوال", "❓", "#7c3aed", "What~ڇا~❓;Who~ڪير~👤;Where~ڪٿي~📍;When~ڪڏهن~🕐;Why~ڇو~🤔;How~ڪيئن~🔧;Which~ڪهڙو~🔢;Whose~ڪنهن جو~👤;Whom~ڪنهن کي~👤;How many~ڪيترا~🔢;How much~ڪيترو~💰;How long~ڪيترو وقت~⏰;How far~ڪيترو پري~📏;How old~عمر ڪيتري~🎂;What time~ڪهڙو وقت~🕐;What color~ڪهڙو رنگ~🎨;Yes~ها~✅;No~نه~❌;Maybe~شايد~🤷;Of course~يقينن~👍;Please~مهرباني ڪري~🙏;Thank you~مهرباني~🙏;Sorry~معاف~😔;Excuse me~معاف ڪريو~🙋;Welcome~ڀلي ڪري آيا~🤗;Goodbye~الله حافظ~👋;Hello~سلام~👋;Hi~هيلو~👋;Good morning~صبح جو سلام~🌅;Good night~رات جو سلام~🌙"),
  // ---- Topics 21–34: truly new topics (21/22/23/24/25/30/32 merged into existing Part 2/3 topics above) ----
  btn("26. Occupations — ڪم ۽ پيشا", "👨‍🔧", "#0369a1", "Teacher~استاد~👨‍🏫;Doctor~ڊاڪٽر~👨‍⚕️;Nurse~نرس~👩‍⚕️;Engineer~انجنيئر~👷;Farmer~هاري~👨‍🌾;Driver~ڊرائيور~🚗;Police~پوليس~👮;Soldier~سپاهي~💂;Tailor~درزي~🪡;Carpenter~ڪاٺي~🪚;Mason~راج~🧱;Painter~رنگ ساز~🎨;Plumber~پلمبر~🔧;Electrician~اليڪٽريشن~⚡;Barber~نائي~💈;Cook~باورچي~👨‍🍳;Baker~نانبائي~🥖;Fisherman~مهاڻو~🎣;Gardener~مالي~🌱;Shopkeeper~دڪاندار~🏪;Clerk~ڪلرڪ~🗂️;Manager~منتظم~💼;Pilot~پائلٽ~✈️;Postman~ڊاڪيا~📮;Watchman~چوڪيدار~🛡️;Sweeper~صفائي ڪار~🧹;Singer~ڳائڻو~🎤;Actor~اداڪار~🎭;Writer~ليکڪ~✍️;Businessman~واپاري~💼"),
  btn("27. Places & Transport — جاءِ ۽ سفر", "🚌", "#0891b2", "School~اسڪول~🏫;College~ڪاليج~🎓;Hospital~اسپتال~🏥;Market~بازار~🏪;Mosque~مسجد~🕌;Temple~مندر~🛕;Bank~بينڪ~🏦;Post office~ڊاڪ خانو~📮;Police station~ٿاڻو~🚓;Railway station~ريلوي اسٽيشن~🚉;Bus stop~بس اسٽاپ~🚏;Airport~هوائي اڏو~✈️;Park~باغ~🌳;Playground~ميدان~🏟️;Library~ڪتب خانو~📚;Restaurant~هوٽل~🍽️;Hotel~هوٽل~🏨;Shop~دڪان~🏬;Factory~ڪارخانو~🏭;Office~آفيس~🏢;Bridge~پل~🌉;Road~رستو~🛣️;Street~گلي~🛣️;City~شهر~🏙️;Village~ڳوٺ~🏡;Car~ڪار~🚗;Bus~بس~🚌;Truck~ٽرڪ~🚚;Van~وين~🚐;Train~ريل~🚆;Aeroplane~جهاز~✈️;Ship~جهاز~🚢;Boat~ٻيڙي~⛵;Bicycle~سائيڪل~🚲;Motorcycle~موٽر سائيڪل~🏍️;Rickshaw~رڪشا~🛺"),
  btn("28. Opposite Words — مخالف لفظ", "↔️", "#7c3aed", "Big — Small~وڏو — ننڍو~🐘🐜;Tall — Short~ڊگهو — ننڍو~📏;Long — Short~ڊگهو — مختصر~➖;Hot — Cold~گرم — ٿڌو~🔥🥶;Day — Night~ڏينهن — رات~☀️🌙;Up — Down~مٿي — هيٺ~⬆️⬇️;In — Out~اندر — ٻاهر~📥📤;Open — Close~کليل — بند~🚪;Fast — Slow~تيز — آهستي~🐇🐢;Happy — Sad~خوش — اداس~😊😢;Rich — Poor~امير — غريب~💰🪙;Clean — Dirty~صاف — گندو~✨🗑️;Full — Empty~ڀريل — خالي~🍶;Hard — Soft~سخت — نرم~🪨🧸;Old — New~پراڻو — نئون~👴👶;Black — White~ڪارو — اڇو~⬛⬜;Left — Right~کاٻو — ساڄو~⬅️➡️;Above — Below~مٿان — هيٺ~⬆️⬇️;Before — After~اڳ — پوءِ~⏪⏩;Easy — Difficult~آسان — مشڪل~✅❌;Truth — Lie~سچ — ڪوڙ~✅🤥;Love — Hate~محبت — نفرت~❤️💔;Give — Take~ڏيڻ — وٺڻ~🎁✋;Buy — Sell~خريد — وڪرو~🛒🏪;Win — Lose~کٽڻ — هارائڻ~🏆❌;Start — Finish~شروع — ختم~▶️🏁;Near — Far~ويجهو — پري~📍🗺️;Heavy — Light~ڳرو — هلڪو~⚖️🪶;Wet — Dry~گِلو — سُڪو~💧☀️;Brave — Coward~بهادر — ڊڄڻو~🦁🐭"),
  btn("29. Action Words — Extra Verbs", "🏃‍♂️", "#16a34a", "Begin~شروع ڪرڻ~▶️;Finish~ختم ڪرڻ~🏁;Bring~آڻڻ~📦;Take~وٺڻ~✋;Give~ڏيڻ~🎁;Send~موڪلڻ~📤;Receive~وصول ڪرڻ~📥;Show~ڏيکارڻ~👀;Hide~لڪائڻ~🙈;Find~ڳولڻ~🔍;Lose~وڃائڻ~❌;Keep~رکڻ~📦;Hold~جهلڻ~✊;Drop~ڦٽڪڻ~⬇️;Lift~کڻڻ~🏋️;Push~ڌڪڻ~👐;Pull~ڇڪڻ~🤏;Turn~موڙڻ~🔄;Twist~مروڙڻ~🌀;Shake~لاهڻ~🫨;Break~ڀڃڻ~💥;Fix~ٺيڪ ڪرڻ~🔧;Build~اڏڻ~🏗️;Burn~ساڙڻ~🔥;Freeze~ڄمائڻ~🧊;Melt~ڳرڻ~💧;Boil~اُبالڻ~♨️;Fry~تَلڻ~🍳;Bake~سيڪڻ~🥖;Taste~چکڻ~👅;Smell~سنگهڻ~👃;Touch~ڇُهڻ~👆;Hear~ٻڌڻ~👂;See~ڏسڻ~👀;Feel~محسوس ڪرڻ~💗;Jump~ٽپڻ~🤸;Hop~ٽپڪو ڏيڻ~🐇;Skip~رسي ٽپڻ~🪢;Slide~سرڪڻ~🛝;Swing~جهولا~🛝;Ride~سوار ٿيڻ~🚲;Drive~هلائڻ~🚗;Fly~اڏڻ~✈️;Sail~ٻيڙي هلائڻ~⛵;Swim~ترڻ~🏊;Dive~ٽُٻي هڻڻ~🤿;Climb~چڙهڻ~🧗;Dig~کارڻ~⛏️;Plant~پوکڻ~🌱;Water~پاڻي ڏيڻ~💧;Pick~چونڊڻ~🤏;Choose~چونڊ ڪرڻ~✅;Share~ونڊڻ~🤝;Help~مدد ڪرڻ~👐;Care~خيال رکڻ~💗;Love~پيار ڪرڻ~❤️;Like~پسند ڪرڻ~👍;Want~گهرڻ~🙋;Need~ضرورت هئڻ~❗;Try~ڪوشش ڪرڻ~💪;Work~ڪم ڪرڻ~🛠️;Rest~آرام ڪرڻ~🛌;Wait~انتظار ڪرڻ~⏳"),
  btn("31. Sports & Games — رانديون ۽ راند", "🏏", "#ea580c", "Cricket~ڪرڪيٽ~🏏;Football~فٽبال~⚽;Hockey~هاڪي~🏑;Tennis~ٽينس~🎾;Badminton~بيڊمنٽن~🏸;Table tennis~ٽيبل ٽينس~🏓;Volleyball~والي بال~🏐;Basketball~باسڪٽبال~🏀;Kabaddi~ڪبدي~🤼;Wrestling~ڪشتي~🤼;Boxing~باڪسنگ~🥊;Running~ڊوڙ~🏃;Race~ڊوڙ جو مقابلو~🏁;Swimming~ترڻ~🏊;Cycling~سائيڪل هلائڻ~🚲;Chess~شطرنج~♟️;Ludo~لوڊو~🎲;Cards~تاش~🃏;Carrom~ڪيرم~🎯;Kite flying~پتنگ بازي~🪁;Hide and seek~لڪ لڪوٽي~🙈;Hopscotch~ٽپڪا~🪨;Marbles~ڪنچا~🎯;Skipping~رسي ٽپ~🪢;Swing~جهولو~🛝;Slide~سلائيڊ~🛝;Seesaw~پيپا~🛝;Player~رانديگر~🧍;Team~ٽيم~👥;Captain~ڪپتان~🎽;Coach~ڪوچ~👨‍🏫;Referee~ريفري~🧑‍⚖️;Winner~کٽيندڙ~🏆;Loser~هارائيندڙ~😢;Prize~انعام~🏅;Medal~ميڊل~🥇;Trophy~ٽرافي~🏆;Stadium~اسٽيڊيم~🏟️;Match~ميچ~🎯;Practice~مشق~🔁"),
  btn("33. Prepositions — حرف جر", "📍", "#0369a1", "In~۾~📥;On~تي~⬆️;Under~هيٺ~⬇️;Over~مٿان~⬆️;Above~مٿي~⬆️;Below~هيٺ~⬇️;Near~ويجهو~📍;Far~پري~🗺️;Behind~پٺيان~⬅️;In front of~سامهون~➡️;Beside~ڀرسان~↔️;Between~وچ ۾~↔️;Among~وچ ۾ (گهڻن ۾)~👥;Inside~اندر~📥;Outside~ٻاهر~📤;Into~اندر~📥;Out of~ٻاهر~📤;Up~مٿي~⬆️;Down~هيٺ~⬇️;To~ڏانهن~➡️;From~کان~⬅️;With~سان~🤝;Without~بنا~🚫;For~لاءِ~🎁;About~بابت~💬;After~پوءِ~⏩;Before~اڳ~⏪;During~دوران~⏳;Until~تائين~🏁;Since~کان وٺي~🕰️;By~طرفان~➡️;At~تي~📍;Across~پار~↔️;Through~مان~🚪;Along~سان سان~🛣️;Around~چوڌاري~🔄;Against~خلاف~⚔️;Towards~ڏانهن~➡️;Upon~تي~⬆️;Within~اندر~📥"),
  btn("34. Good Manners & Daily Routine — سٺا اخلاق ۽ روزاني ڪم", "🌅", "#65a30d", "Wake up early~سوير اُٿڻ~🌅;Brush teeth~ڏند صاف ڪرڻ~🪥;Wash face~منهن ڌوئڻ~🧼;Take a bath~غسل ڪرڻ~🚿;Wear clothes~ڪپڙا پائڻ~👕;Eat breakfast~ناشتو ڪرڻ~🍳;Go to school~اسڪول وڃڻ~🏫;Study~پڙهڻ~📚;Do homework~گهر جو ڪم ڪرڻ~📝;Play~کيڏڻ~⚽;Eat lunch~منجهند جو کاڌو کائڻ~🍱;Rest~آرام ڪرڻ~🛌;Help mother~ماءُ جي مدد ڪرڻ~👩;Water plants~ٻوٽن کي پاڻي ڏيڻ~🌱;Feed pets~پالتو جانورن کي کارائڻ~🐕;Say please~مهرباني ڪري چو~🙏;Say thank you~مهرباني چو~🙏;Say sorry~معاف ڪجو چو~😔;Say salaam~سلام چو~🤝;Speak softly~آهستي ڳالهائو~🤫;Wait for turn~موڙ جو انتظار ڪرڻ~⏳;Share toys~رانديون ونڊڻ~🧸;Keep clean~صفائي رکڻ~✨;Throw trash in bin~ڪچرو ڪچري دان ۾ اڇلائڻ~🗑️;Respect elders~وڏن جو احترام ڪرڻ~👴;Love youngers~ننڍن سان پيار ڪرڻ~👶;Obey parents~والدين جو چوڻ مڃڻ~👨‍👩;Obey teachers~استاد جو چوڻ مڃڻ~👨‍🏫;Be honest~ايماندار رهڻ~✅;Be kind~مهربان رهڻ~💗;Be polite~شائستہ رهڻ~🎩;Be patient~صبر ڪرڻ~🧘;Read daily~روز پڙهڻ~📖;Write neatly~صاف لکڻ~✍️;Listen carefully~ڌيان سان ٻڌڻ~👂;Sleep early~سوير سمهڻ~🌙;Say goodnight~شب بخير چو~🌙;Take care of things~شين جو خيال رکڻ~🧸;Be on time~وقت تي اچڻ~⏰;Be friendly~دوستانه رهڻ~🤝"),
  // ---- Topics 35–64: new numbered topics (38/53/51/64/61/36/59/48/57/62 merged into existing topics below) ----
  btn("35. Musical Instruments — ساز ۽ موسيقي", "🎵", "#db2777", "Harmonium~هارمونيم~🪗;Tabla~طبلو~🥁;Dhol~ڍول~🥁;Flute~بانسري~🪈;Guitar~گٽار~🎸;Piano~پيانو~🎹;Violin~وائلن~🎻;Drum~ڊرم~🥁;Cymbal~جھانجھ~🥏;Bell~گھنٽي~🔔;Tambourine~ڏف~🪘;Sarangi~سارنگي~🎻;Sitar~ستار~🪕;Shehnai~شهنائي~🎺;Trumpet~ترم~🎺;Bugle~بِگل~📯;Horn~سينگ~📯;Bagpipe~بانسري~🪈;Xylophone~زائلو فون~🎹;Banjo~بينجو~🪕;Ukulele~يوڪوليلي~🪕;Harp~بربط~🪕;Saxophone~سيڪسوفون~🎷;Clarinet~ڪليرنيٽ~🎷;Keyboard~ڪي بورڊ~🎹;Mouth organ~مُنهن واجو~🪗;Singer~ڳائڻو~🎤;Musician~موسيقار~🎼;Song~گيت~🎵;Music~موسيقي~🎶;Tune~ڌن~🎼;Rhythm~تال~🥁;Note~سر~🎵;Concert~محفل~🎤;Stage~اسٽيج~🎭"),
  btn("37. Grammar — Pronouns & Conjunctions — ضمير ۽ حرف عطف", "🔤", "#7c3aed", "I~مان~🙋;You~تون / توهان~👤;He~هو~👦;She~هوءَ~👧;It~اهو / اها~📦;We~اسان~👥;They~اهي~👥;Me~مون کي~🙋;Him~هن کي~👦;Her~هن کي~👧;Us~اسان کي~👥;Them~انهن کي~👥;My~منهنجو~📖;Your~تنهنجو~📖;His~هن جو~🖊️;Her — possessive~هن جو~🖊️;Its~ان جو~📦;Our~اسان جو~🏫;Their~انهن جو~🏠;Mine~منهنجو~🙋;Yours~تنهنجو~👤;Ours~اسان جو~👥;Theirs~انهن جو~👥;Myself~پاڻ~🙋;Yourself~پاڻ~👤;Himself~پاڻ~👦;Herself~پاڻ~👧;Ourselves~پاڻ~👥;Themselves~پاڻ~👥;And~۽~➕;But~پر~🔄;Or~يا~🔀;Because~ڇاڪاڻ ته~🔗;So~تنهنڪري~➡️;If~جيڪڏهن~❓;Though~جيتوڻيڪ~🔄;Although~جيتوڻيڪ~🔄;While~جڏهن~⏳;Until~تائين~🏁;Unless~جي نه~🚫;Since~کان وٺي~🕰️;As~جيئن~🟰;That~ته~🔗;When~جڏهن~⏰;Where~جتي~📍;What~ڇا~❓;Who~ڪير~👤;Whom~ڪنهن کي~👤;Which~ڪهڙو~🔍;Whose~ڪنهن جو~🏷️"),
  btn("39. Sight Words & Common Words — عام لفظ", "🧠", "#0369a1", "The~اهو / اها~🔤;A~هڪ~1️⃣;An~هڪ~1️⃣;This~هي~👉;That~هو~👉;These~هي~👉;Those~هو~👉;Here~هتي~📍;There~اتي~📍;Now~هاڻي~⏱️;Then~پوءِ~➡️;Very~تمام~🔥;Too~به~🔺;Also~پڻ~➕;Only~صرف~1️⃣;All~سڀ~💯;Some~ڪجهه~🔢;Many~گهڻا~🔢;Few~ٿورا~🔢;More~وڌيڪ~➕;Less~گهٽ~➖;Most~گهڻو~💯;Much~گهڻو~💯;Little~ننڍڙو~🐜;Big~وڏو~🐘;Small~ننڍو~🐜;Good~سٺو~👍;Bad~خراب~👎;New~نئون~🆕;Old~پراڻو~👴;Young~نوجوان~🧑;Happy~خوش~😊;Sad~اداس~😢;Yes~ها~✅;No~نه~❌;Not~نه~🚫;Can~سگهڻ~💪;Cannot~نه سگهڻ~🚫;Will~ڪندو~🔮;Would~ڪندو (شايد)~💭;Should~گهرجي~✅;Must~لازمي~❗;May~شايد~🤔;Might~شايد~💭;Do~ڪرڻ~✅;Does~ڪري ٿو~✅;Did~ڪيو~✅;Have~رکڻ~🤲;Has~رکي ٿو~🤲;Had~رکيو~🤲;Is~آهي~🟰;Am~آهيان~🟰;Are~آهن~🟰;Was~هو~⏪;Were~هئا~⏪"),
  btn("40. Good Habits & Safety — سٺيون عادتون ۽ حفاظت", "🛡️", "#16a34a", "Wash hands before eating~کائڻ کان اڳ هٿ ڌوئڻ~🧼;Brush teeth twice a day~ڏينهن ۾ ٻه ڀيرا ڏند صاف ڪرڻ~🪥;Take a bath daily~روز غسل ڪرڻ~🚿;Wear clean clothes~صاف ڪپڙا پائڻ~👕;Comb your hair~وار ڳنڍڻ~💇;Cut your nails~نَنهُ ڪٽڻ~💅;Drink clean water~صاف پاڻي پيئڻ~💧;Eat fruits and vegetables~ميوو ۽ ڀاڄيون کائڻ~🍎;Sleep early~سوير سمهڻ~🌙;Wake up early~سوير اُٿڻ~🌅;Exercise daily~روز ورزش ڪرڻ~🏃;Do not waste food~کاڌو ضايع نه ڪرڻ~🍽️;Do not waste water~پاڻي ضايع نه ڪرڻ~💧;Save electricity~بجلي بچائڻ~💡;Keep your room clean~پنهنجو ڪمرو صاف رکڻ~🧹;Do not play with fire~باهه سان نه کيڏڻ~🔥;Do not play with knife~ڇري سان نه کيڏڻ~🔪;Do not play on road~رستي تي نه کيڏڻ~🛣️;Look before crossing~پار ڪرڻ کان اڳ ڏسڻ~👀;Use zebra crossing~زيبرا ڪراسنگ استعمال ڪرڻ~🦓;Wear helmet~هيلمٽ پائڻ~⛑️;Wear seat belt~سيٽ بيلٽ پائڻ~🚗;Do not talk to strangers~اوپري ماڻهوءَ سان نه ڳالهائڻ~🚫;Do not touch wires~تارن کي نه ڇُهڻ~⚡;Keep medicines away~دوائون پري رکڻ~💊;Do not run on stairs~ڏاڪڙين تي نه ڊوڙڻ~🪜;Cover mouth when sneezing~ڇڪڻ وقت وات ڍڪڻ~🤧;Call for help~مدد لاءِ سڏ ڪرڻ~📞;Know your address~پنهنجو پتو ڄاڻڻ~🏠;Know your parents' number~والدين جو نمبر ڄاڻڻ~📱;Emergency number 15~ايمرجنسي نمبر 15~🚑;Police number 15~پوليس نمبر 15~👮;Fire brigade 16~فائر برگيڊ 16~🚒;Edhi ambulance 115~ادهي ايمبولينس 115~🚑;Be safe~محفوظ رهو~🛡️;Be careful~محتاط رهو~⚠️;Be alert~هوشيار رهو~👀;Be honest~ايماندار رهو~✅;Be kind~مهربان رهو~💗;Be helpful~مددگار رهو~🤝"),
  btn("41. Flowers & Plants — گل ۽ ٻوٽا", "🌺", "#db2777", "Rose~گلاب~🌹;Lotus~ڪنول~🪷;Sunflower~سورج مکي~🌻;Tulip~ٽيولپ~🌷;Lily~سوسن~🌸;Jasmine~چنبلي~🌼;Marigold~گينڊو~🌼;Hibiscus~گڊھل~🌺;Orchid~اورڪڊ~🌺;Daisy~ڊيزي~🌼;Poppy~پوسٽ~🌺;Chrysanthemum~گلابي~🌼;Daffodil~نرگس~🌼;Iris~ڪيڪڙي~🌸;Lavender~لاوينڊر~💜;Carnation~قرنفل~🌸;Peony~پيئوني~🌸;Dahlia~ڊاهليا~🌸;Petunia~پيٽونيا~🌸;Bougainvillea~بوگن ويليا~🌺;Plant~ٻوٽو~🪴;Tree~وڻ~🌳;Seed~ٻج~🌱;Root~پاڙ~🌱;Stem~ڏانڊي~🌿;Leaf~پن~🍃;Branch~ٽاري~🌿;Flower~گل~🌸;Fruit~ميوو~🍎;Bud~ڪلي~🌷;Petal~گل جو پن~🌸;Thorn~ڪنڊو~🌵;Grass~گاھ~🌿;Weed~گاھ پوک~🌿;Cactus~ڪئڪٽس~🌵;Bamboo~بانس~🎋;Pine~ديودار~🌲;Palm~کجي~🌴;Neem~نيم~🌳;Banyan~برگد~🌳;Mango tree~انب جو وڻ~🌳;Soil~مٽي~🟫;Gardener~مالي~🧑‍🌾;Garden~باغ~🌷;Flower pot~گلدان~🪴;Watering can~پاڻي ڏيڻ وارو~🚿"),
  btn("42. Insects & Small Creatures — ڪيڙا ۽ ننڍا جاندار", "🐜", "#65a30d", "Ant~ڪئي~🐜;Bee~مکي~🐝;Butterfly~تتلي~🦋;Moth~پتنگو~🦋;Mosquito~مڇر~🦟;Fly~مک~🪰;Housefly~گهر جي مک~🪰;Spider~مڪڙي~🕷️;Cockroach~ڪاڪروچ~🪳;Cricket~جھينگر~🦗;Grasshopper~ٽِڏ~🦗;Ladybug~ليڊي بگ~🐞;Beetle~ڀونرو~🪲;Dragonfly~پتنگي~🪰;Firefly~جگنو~✨;Termite~ڏيمڪ~🐜;Wasp~ڀونرو~🐝;Hornet~وڏو ڀونرو~🐝;Caterpillar~ڪئٽرپلر~🐛;Worm~ڪيڙو~🪱;Earthworm~ڌرتي ڪيڙو~🪱;Snail~گھونگھو~🐌;Slug~گھونگھو~🐌;Scorpion~وڇو~🦂;Centipede~ڪئنچو~🐛;Millipede~گوڙي~🐛;Lizard~ڪرڙ~🦎;Gecko~گھر ڪرڙ~🦎;Chameleon~گرگٽ~🦎;Frog~ڏيڏر~🐸;Toad~ڏيڏر~🐸;Turtle~ڪَچُو~🐢;Tortoise~ڪَچُو~🐢;Crab~ڪيڪڙو~🦀;Lobster~لوبسٽر~🦞;Prawn~جھينگا~🦐;Octopus~آڪٽوپس~🐙;Squid~اسڪوئڊ~🦑;Jellyfish~جيلي مڇي~🪼;Starfish~تارو مڇي~⭐;Spider web~مڪڙي جو ڄار~🕸️;Anthill~ڪئين جي آلو~🪹;Beehive~مکين جو ڇت~🐝;Cocoon~ڪوڪون~🐛;Shell~سِپ~🐚;Sting~ڏنگ~🐝"),
  btn("43. Tools & Hardware — اوزار ۽ هٿيار", "🔨", "#ea580c", "Hammer~ھٿوڙو~🔨;Screwdriver~اسڪرو ڊرائيور~🪛;Screw~اسڪرو~🔩;Nail~ڪنڊو~🪛;Pliers~چمٽي~🛠️;Wrench~رنچ~🔧;Spanner~اسپينر~🔧;Saw~آري~🪚;Axe~ڪهاڙي~🪓;Chisel~چھڻي~🛠️;Drill~ڊرل~🪛;Measuring tape~ماپو ٽيپ~📏;Ruler~اسڪيل~📏;Level~ليول~📐;Plumb line~ساهول~🧵;Spade~بيلچا~⛏️;Shovel~کوڙي~⛏️;Hoe~ڪوڏيو~⛏️;Sickle~ڏاتري~🌾;Pickaxe~ڪُڌال~⛏️;Crowbar~ڪنڊي~🪝;File~ريتي~🛠️;Sandpaper~ريتي ڪاغذ~📄;Paint brush~رنگ برش~🖌️;Bucket~بالٽي~🪣;Ladder~ڏاڪڻي~🪜;Stool~پيدو~🪑;Wheelbarrow~ريڙهي~🛒;Rope~رسي~🪢;Wire~تار~🔌;Chain~زنجير~⛓️;Lock~تالو~🔒;Key~چاٻي~🔑;Padlock~تالو~🔒;Hinge~قلاب~🚪;Bolt~ٻوٽي~🔩;Nut~نٽ~🔩;Washer~واشر~⚙️;Spring~اسپرنگ~🌀;Pipe~پائپ~🚰;Valve~والو~🚰;Pump~پمپ~⛽;Motor~موٽر~⚙️;Generator~جنريٽر~⚡;Welding machine~ويلڊنگ مشين~🔥;Grinder~گرائنڊر~⚙️;Blade~بليڊ~🔪;Scissors~قينچي~✂️;Glue~گوند~🧴;Toolbox~اوزارن جو دٻو~🧰"),
  btn("44. Vehicles & Machines — گاڏيون ۽ مشينون", "🚜", "#0891b2", "Car~ڪار~🚗;Bus~بس~🚌;Truck~ٽرڪ~🚚;Van~وين~🚐;Jeep~جيپ~🚙;Taxi~ٽيڪسي~🚕;Rickshaw~رڪشا~🛺;Auto rickshaw~آٽو رڪشا~🛺;Motorcycle~موٽر سائيڪل~🏍️;Scooter~اسڪوٽر~🛵;Bicycle~سائيڪل~🚲;Tractor~ٽريڪٽر~🚜;Bulldozer~بلڊوزر~🚜;Excavator~کدائي مشين~🚜;Crane~ڪرين~🏗️;Mixer truck~مڪسر ٽرڪ~🚛;Dumper~ڊمپر~🚛;Fire engine~فائر برگيڊ~🚒;Ambulance~ايمبولينس~🚑;Police van~پوليس وين~🚓;School bus~اسڪول بس~🚌;Train~ريل~🚆;Goods train~مال گاڏي~🚂;Metro~ميٽرو~🚇;Tram~ٽرام~🚋;Aeroplane~جهاز~✈️;Helicopter~هيلي ڪاپٽر~🚁;Rocket~راڪيٽ~🚀;Spaceship~خلائي جهاز~🚀;Ship~جهاز~🚢;Boat~ٻيڙي~⛵;Ferry~فیری~⛴️;Yacht~ننڍڙو جهاز~🛥️;Submarine~آبدوز~🚤;Tanker~ٽينڪر~🚛;Oil tanker~تيل جو ٽينڪر~🛢️;Sewing machine~سلائي مشين~🪡;Washing machine~ڌوئڻ جي مشين~🧺;Refrigerator~فرج~🧊;Air conditioner~ايئر ڪنڊيشنر~❄️;Fan~پکو~🌀;Television~ٽي وي~📺;Radio~ريڊيو~📻;Computer~ڪمپيوٽر~💻;Printer~پرنٽر~🖨️;Camera~ڪئميرا~📷;Telephone~ٽيليفون~☎️;Mobile phone~موبائل فون~📱;Lift~لفٽ~🛗;Escalator~ايسڪليٽر~🛗"),
  btn("45. Face & Body Actions — چهرو ۽ جسم جا عمل", "🖐️", "#be123c", "Look~ڏسڻ~👀;See~ڏسڻ~👁️;Watch~غور سان ڏسڻ~📺;Stare~گهوڙي وانگر ڏسڻ~👀;Blink~اک ڇنڀڻ~👁️;Wink~اک مٽڪڻ~😉;Smile~مرڪڻ~😊;Laugh~کِلڻ~😂;Cry~روئڻ~😢;Sneeze~ڇڪڻ~🤧;Cough~کنگھ لڳڻ~😷;Yawn~ڄٻاڙو کائڻ~🥱;Breathe~ساه کڻڻ~🌬️;Snore~کَروَٽ~😴;Whisper~ڪن ۾ ڳالهائڻ~🤫;Shout~رڙ ڪرڻ~📢;Speak~ڳالهائڻ~🗣️;Sing~ڳائڻ~🎤;Lick~چاٽڻ~👅;Bite~چڪڻ~🦷;Chew~چٻاڙڻ~🦷;Blow~ڦوڪڻ~🌬️;Kiss~چميو~😘;Nod~مٿو لوڏڻ~🙆;Shake head~مٿو ڌوڻ~🙅;Point~آڱر سان نشان ڏيڻ~👉;Clap~تاڙيون وڄائڻ~👏;Wave~هٿ لوڏڻ~👋;Clench~مٺي ڪرڻ~✊;Scratch~کارڻ~🖐️;Tap~ٿڦڪو ڏيڻ~👆;Punch~مک ڏيڻ~👊;Kick~لات هڻڻ~🦵;Stomp~پير هڻڻ~🦶;Squat~ڪُلهن تي ويهڻ~🧎;Bend~جھڪڻ~🙇;Kneel~گوڏن ڀر ويهڻ~🧎;Bow~جهڪي سلام ڪرڻ~🙇;Jump~ٽپڻ~🤸;Dance~ناچڻ~💃;Walk~هلڻ~🚶;Run~ڊوڙڻ~🏃;Sit~ويهڻ~🪑;Stand~بيهڻ~🧍;Lie down~ليٽڻ~🛌;Stretch~ماڻڪائي ڪرڻ~🤸;Turn~موڙڻ~🔄;Spin~گول گول گهمڻ~🌀;Balance~توازن رکڻ~⚖️"),
  btn("46. Computer & Technology — ڪمپيوٽر ۽ ٽيڪنالاجي", "💻", "#0369a1", "Computer~ڪمپيوٽر~💻;Laptop~ليپ ٽاپ~💻;Desktop~ڊيسڪ ٽاپ~🖥️;Monitor~مانيٽر~🖥️;Keyboard~ڪي بورڊ~⌨️;Mouse~مائوس~🖱️;Touchpad~ٽچ پيڊ~🖱️;Printer~پرنٽر~🖨️;Scanner~اسڪينر~📠;Speaker~اسپيڪر~🔊;Headphone~هيڊفون~🎧;Microphone~مائڪ~🎤;Webcam~ويب ڪيم~📷;USB cable~يو ايس بي ڪيبل~🔌;Charger~چارجر~🔌;Power bank~پاور بينڪ~🔋;Battery~بيٽري~🔋;Pen drive~پين ڊرائيو~💾;Hard disk~هارڊ ڊسڪ~💽;CD~سي ڊي~💿;DVD~ڊي وي ڊي~📀;Memory card~ميموري ڪارڊ~💳;Tablet~ٽيبليٽ~📱;Smartphone~اسمارٽ فون~📱;SIM card~سم ڪارڊ~💳;Internet~انٽرنيٽ~🌐;WiFi~وائي فائي~📶;Router~روٽر~📡;Website~ويب سائيٽ~🌐;Email~اي ميل~📧;Password~پاسورڊ~🔐;Username~يوزر نيم~👤;File~فائيل~📁;Folder~فولڊر~📁;Document~دستاويز~📄;Photo~تصوير~📷;Video~وڊيو~🎬;Music~موسيقي~🎵;Game~راند~🎮;App~ايپ~📲;Screen~اسڪرين~📺;Software~سافٽ ويئر~💿;Hardware~هارڊ ويئر~🖥️;Program~پروگرام~📜;Download~ڊائون لوڊ~⬇️;Upload~اپ لوڊ~⬆️;Search~ڳولڻ~🔍;Click~ڪلڪ ڪرڻ~🖱️;Type~ٽائيپ ڪرڻ~⌨️;Save~محفوظ ڪرڻ~💾;Print~پرنٽ ڪرڻ~🖨️;Online~آن لائين~🌐;Offline~آف لائين~📴"),
  btn("47. Animal Sounds & Homes — جانورن جون آوازون ۽ گهر", "🐄", "#65a30d", "Lion — roars~شينهن — ڊاڪو~🦁;Tiger — growls~چيتو — ڳوڙهو~🐯;Dog — barks~ڪتو — ڀونڪي ٿو~🐶;Cat — meows~ٻلي — مياو~🐱;Cow — moos~ڳئون — رنبي ٿي~🐄;Goat — bleats~ٻڪري — مينميا~🐐;Sheep — bleats~رڍ — مينميا~🐑;Horse — neighs~گهوڙو — هنڊاڙي~🐴;Donkey — brays~گڏهه — ڍنڍوڪ~🫏;Camel — grunts~اٺ — ڳوڙهو~🐪;Elephant — trumpets~هاٿي — چيخي~🐘;Monkey — chatters~باندر — چٽ چٽ~🐵;Bear — growls~رڇ — ڳوڙهو~🐻;Wolf — howls~بگهڙ — وڄون~🐺;Fox — yelps~لومڙ — رڙ~🦊;Mouse — squeaks~چوهو — چِٽ~🐭;Snake — hisses~نانگ — ڦوڪ~🐍;Frog — croaks~ڏيڏر — ڪوڪ~🐸;Crow — caws~ڪانءُ — ڪان ڪان~🐦‍⬛;Parrot — talks~طوطو — ڳالهائي~🦜;Sparrow — chirps~جهرڪي — چھن چھن~🐦;Peacock — cries~مور — ڪيڪو~🦚;Owl — hoots~چٻرو — هو هو~🦉;Rooster — crows~ڪڪڙ — ڪوڪڙو ڪو~🐓;Hen — clucks~ڪڪڙي — ڪڙڪ~🐔;Duck — quacks~بدڪ — ڪوئڪ~🦆;Bee — buzzes~مکي — ڀنڀن~🐝;Fly — buzzes~مک — ڀنڀن~🪰;Cricket — chirps~جھينگر — چھن چھن~🦗;Lion's den~شينهن جي غار~🦁;Dog's kennel~ڪتي جو گهر~🐕;Cat's bed~ٻلي جي جاءِ~🐱;Cow's shed~ڳئون جو واڙو~🐄;Horse's stable~گهوڙي جو اصطبل~🐴;Sheep's pen~رڍن جو واڙو~🐑;Hen's coop~ڪڪڙن جو واڙو~🐔;Bee's hive~مکين جو ڇت~🐝;Bird's nest~پکيءَ جو آلو~🪹;Ant's hill~ڪئين جو آلو~🪹;Spider's web~مڪڙي جو ڄار~🕸️;Fish's pond~مڇي جو تلاءُ~🐟;Rabbit's burrow~سهي جو ٻَر~🐰;Mouse's hole~چوهي جو سوراخ~🐭;Snake's pit~نانگ جو ٻَر~🐍;Bear's cave~رڇ جي غار~🐻"),
  btn("49. Market & Shopping — بازار ۽ خريداري", "🛒", "#ea580c", "Market~بازار~🏪;Shop~دڪان~🏬;Mall~مال~🏬;Supermarket~سپر مارڪيٽ~🛒;Grocery shop~ڪرياڻي دڪان~🏪;Bakery~نانبائي~🥖;Butcher~قصائي~🥩;Fruit shop~ميون جو دڪان~🍎;Vegetable shop~ڀاڄين جو دڪان~🥕;Cloth shop~ڪپڙن جو دڪان~👕;Shoe shop~جوتن جو دڪان~👟;Bookshop~ڪتابن جو دڪان~📚;Toy shop~رانديڪن جو دڪان~🧸;Sweet shop~مٺائي جو دڪان~🍬;Tea shop~چانهه جو دڪان~🍵;Medical store~دوائن جو دڪان~💊;Mobile shop~موبائل جو دڪان~📱;Jewellery shop~زيورن جو دڪان~💍;Hardware shop~هارڊويئر جو دڪان~🔨;Stall~اسٽال~🏪;Vendor~وڪڻندڙ~🧑‍🌾;Shopkeeper~دڪاندار~🧑‍💼;Customer~گاھڪ~🧑;Buyer~خريد ڪندڙ~🛒;Seller~وڪرو ڪندڙ~💰;Price~قيمت~🏷️;Rate~ريٽ~💵;Discount~رعايت~🏷️;Sale~سيل~🔖;Bargain~تڪرار~💬;Bill~بل~🧾;Receipt~رسيد~🧾;Cash~نقد~💵;Change~کُل~🪙;Coin~سڪو~🪙;Note~نوٽ~💵;Money~پئسا~💰;Wallet~بٽئو~👛;Purse~پرس~👛;Bag~ٿيلهو~🛍️;Shopping bag~شاپنگ بيگ~🛍️;Trolley~ٽرالي~🛒;Basket~ٽوڪري~🧺;Weighing scale~تارازو~⚖️;Kg~ڪلو~⚖️;Gram~گرام~⚖️;Dozen~درجن~🔢;Pack~پيڪٽ~📦;Box~دٻو~📦;Bottle~بوتل~🍾;Bag (sack)~ڪٽڙو~📦;Open~کليل~🚪;Closed~بند~🚪;Open now~هاڻي کليل~✅;Closed now~هاڻي بند~❌;Buy~خريد ڪريو~🛒;Sell~وڪرو ڪريو~💰;Pay~ادا ڪريو~💵;Take change~ڪل وٺو~🪙;Thank you~مهرباني~🙏"),
  btn("50. Travel & Directions — سفر ۽ رستا", "🧭", "#0891b2", "Travel~سفر~✈️;Trip~سير~🧳;Journey~سفر~🚆;Tour~گشت~🗺️;Map~نقشو~🗺️;Globe~گلوب~🌍;Compass~قطب نما~🧭;Road~رستو~🛣️;Highway~هاءِ وي~🛣️;Street~گلي~🛣️;Lane~پٽڙي~🛣️;Path~پيچرو~🛤️;Bridge~پل~🌉;Flyover~فلائي اوور~🌉;Tunnel~سرنگ~🚇;Crossroad~چوڪ~➕;Roundabout~گول چڪر~🔄;Traffic light~ٽريفڪ لائٽ~🚦;Zebra crossing~زيبرا ڪراسنگ~🦓;Footpath~پيادل رستو~🚶;Sign board~سائن بورڊ~🪧;Milestone~ميل پٿر~🪨;Direction~طرف~🧭;North~اتر~⬆️;South~ڏکڻ~⬇️;East~اوڀر~➡️;West~اولهه~⬅️;Left~کاٻو~⬅️;Right~ساڄو~➡️;Straight~سڌو~⬆️;Turn left~کاٻو موڙ~↰;Turn right~ساڄو موڙ~↱;Go straight~سڌو وڃو~⬆️;Stop~بيهو~🛑;Wait~انتظار ڪريو~⏳;Go~وڃو~➡️;Come~اچو~⬅️;Near~ويجهو~📍;Far~پري~🗺️;Here~هتي~📍;There~اتي~📍;Where?~ڪٿي؟~❓;How far?~ڪيترو پري؟~📏;Bus stop~بس اسٽاپ~🚏;Railway station~ريلوي اسٽيشن~🚉;Airport~هوائي اڏو~✈️;Taxi stand~ٽيڪسي اسٽينڊ~🚕;Ticket~ٽڪيٽ~🎫;Ticket counter~ٽڪيٽ کڻڻ جي جاءِ~🎫;Platform~پليٽ فارم~🚉;Luggage~سامان~🧳;Suitcase~سوٽ ڪيس~🧳;Passport~پاسپورٽ~🛂;Visa~ويزا~🛂;Hotel~هوٽل~🏨;Booking~بڪنگ~📅"),
  btn("52. Festivals & Celebrations — تيوهار ۽ خوشيون", "🎉", "#db2777", "Festival~تيوهار~🎉;Celebration~خوشي~🎊;Party~پارٽي~🥳;Birthday~جنم ڏينهن~🎂;Anniversary~سالگره~💍;Wedding~شادي~💒;Engagement~منڱني~💍;Eid-ul-Fitr~عيد الفطر~🌙;Eid-ul-Adha~عيد الاضحى~🐑;Eid Milad-un-Nabi~عيد ميلاد النبي~🕌;Muharram~محرم~🌙;Ramadan~رمضان~🌙;Shab-e-Barat~شب برات~🌙;Independence Day~آزادي جو ڏينهن~🇵🇰;Defence Day~دفاع جو ڏينهن~🎖️;Pakistan Day~پاڪستان ڏينهن~🇵🇰;Diwali~دياري~🪔;Holi~هولي~🎨;Christmas~ڪرسمس~🎄;New Year~نئون سال~🎆;Basant~بسنت~🪁;Urs~عرس~🕌;Mela~ميلو~🎪;Carnival~ڪارنيول~🎡;Fair~ميلو~🎠;Fireworks~آتش بازي~🎆;Sparkler~فُل جھڙي~✨;Candle~ميڻ بتي~🕯️;Lantern~لالٽين~🏮;Decoration~سينگار~🎀;Garland~گجرا~🌼;Ribbon~فيٽو~🎀;Balloon~غبارو~🎈;Gift~تحفو~🎁;Present~تحفو~🎁;Card~ڪارڊ~💌;Cake~ڪيڪ~🎂;Sweets~مٺائي~🍬;Dance~ناچ~💃;Music~موسيقي~🎶;Song~گيت~🎵;Prayer~دعا~🤲;Greeting~سلام~🤝;Happy Eid~عيد مبارڪ~🌙;Happy Birthday~جنم ڏينهن مبارڪ~🎂;Congratulations~مبارڪون~🎉;Best wishes~نيڪ تمنائون~🌟;Family gathering~خانداني گڏجاڻي~👨‍👩‍👧‍👦;New clothes~نوان ڪپڙا~👕;Sweet dish~مٺو کاڌو~🍮;Guests~مهمان~🧑‍🤝‍🧑;Host~ميزبان~🏠;Invitation~دعوت~💌;Happiness~خوشي~😊"),
  btn("54. Farm & Village Words — فارم ۽ ڳوٺ جا لفظ", "🚜", "#65a30d", "Farm~فارم~🚜;Village~ڳوٺ~🏡;Farmer~هاري~👨‍🌾;Field~کيت~🌾;Crop~فصل~🌾;Wheat~ڪڻڪ~🌾;Rice~چانور~🌾;Cotton~ڪپھ~🌿;Sugarcane~ڪمند~🎋;Maize~مڪئي~🌽;Barley~جوَ~🌾;Millet~ٻاجھري~🌾;Lentil~دال~🫘;Gram~چڻا~🫘;Plough~هر~🪓;Tractor~ٽريڪٽر~🚜;Harvester~فصل ڪٽيندڙ~🚜;Water pump~پاڻي پمپ~⛽;Tube well~ٽيوب ويل~🚰;Canal~واهه~🌊;Well~کوهه~🕳️;Bullock cart~ڏاند گاڏي~🐂;Cow~ڳئون~🐄;Buffalo~مينهن~🐃;Bull~ڏاند~🐂;Ox~ٻيل~🐂;Calf~وڇڙو~🐄;Goat~ٻڪري~🐐;Sheep~رڍ~🐑;Lamb~وڇڙي~🐑;Hen~ڪڪڙي~🐔;Rooster~ڪڪڙ~🐓;Ducks~بدڪ~🦆;Horse~گهوڙو~🐴;Donkey~گڏهه~🫏;Camel~اٺ~🐪;Dog~ڪتو~🐶;Cat~ٻلي~🐱;Hay~گاھ~🌾;Straw~پوکڙ~🌾;Grain~داڻا~🌾;Barn~ڪوٺڙي~🏚️;Granary~اناج خاني~🏚️;Fence~واڙ~🚧;Hut~جھوپڙي~🛖;Mud house~مٽيءَ جو گهر~🏚️;Brick~سِر~🧱;Cart~گاڏي~🛒;Wheel~پيهو~🛞;Rope~رسي~🪢;Sickle~ڏاتري~🌾;Spade~بيلچا~⛏️;Hoe~ڪوڏيو~⛏️;Bucket~بالٽي~🪣;Milk~کير~🥛;Butter~مکڻ~🧈;Ghee~گھِيو~🧈;Curd~دئي~🥣;Manure~ڀاڻ~🪴;Harvest~فصل ڪٽڻ~🌾;Watering~پاڻي ڏيڻ~💧;Sunrise~سج اڀرڻ~🌅;Sunset~سج لهڻ~🌇"),
  btn("55. Sea & Ocean Words — سمنڊ ۽ ساگر جا لفظ", "🌊", "#0369a1", "Sea~سمنڊ~🌊;Ocean~ساگر~🌊;Beach~سامونڊي ڪنارو~🏖️;Shore~ڪنارو~🏖️;Coast~ساحل~🏖️;Island~ٻيٽ~🏝️;Wave~لهر~🌊;Tide~جوار~🌊;Current~وهڪرو~🌊;Sand~سِڪ~🏖️;Pebble~ڳوڙهو~🪨;Rock~پٿر~🪨;Cliff~ڪَنڌي~⛰️;Coral~مرجان~🪸;Reef~پاڻي هيٺ پٿر~🪸;Seaweed~سامونڊي گاھ~🌿;Shell~سِپ~🐚;Pearl~موتي~🫧;Salt~لوڻ~🧂;Sea water~سمنڊ جو پاڻي~🌊;Fish~مڇي~🐟;Shark~شارڪ~🦈;Whale~ويل~🐋;Dolphin~ڊولفن~🐬;Octopus~آڪٽوپس~🐙;Squid~اسڪوئڊ~🦑;Crab~ڪيڪڙو~🦀;Lobster~لوبسٽر~🦞;Prawn~جھينگا~🦐;Starfish~تارو مڇي~⭐;Jellyfish~جيلي مڇي~🪼;Seahorse~سامونڊي گهوڙو~🐴;Sea turtle~سامونڊي ڪَچُو~🐢;Sea snake~سامونڊي نانگ~🐍;Stingray~اسٽنگري~🐟;Eel~بام مڇي~🐍;Angelfish~فرشتي مڇي~🐠;Clownfish~مسخرو مڇي~🐠;Swordfish~تلوار مڇي~🗡️;Flying fish~اڏامندڙ مڇي~🐟;Boat~ٻيڙي~⛵;Ship~جهاز~🚢;Sail~ٻادَل~⛵;Anchor~لنگر~⚓;Compass~قطب نما~🧭;Map~نقشو~🗺️;Fisherman~مهاڳير~🎣;Net~ڄار~🕸️;Hook~ڪانٽو~🪝;Diving~ٽُٻي~🤿;Swimming~ترڻ~🏊;Lifeguard~لائف گارڊ~🛟;Storm~طوفان~🌪️;Flood~ٻوڏ~🌊;Lighthouse~روشني گهر~🗼;Harbor~بندرگاهه~⚓"),
  btn("56. Space & Planets — خلا ۽ سيارا", "🪐", "#7c3aed", "Space~خلا~🌌;Universe~ڪائنات~🌌;Galaxy~ڪهڪشان~🌌;Solar system~شمسي نظام~☀️;Sun~سج~☀️;Moon~چنڊ~🌙;Earth~ڌرتي~🌍;Planet~سيارو~🪐;Mercury~عطارد~☿;Venus~زهره~♀️;Mars~مریخ~♂️;Jupiter~مشتري~♃;Saturn~زحل~🪐;Uranus~يورينس~♅;Neptune~نيپچون~♆;Pluto~پلوٽو~♇;Star~تارو~⭐;Shooting star~ٽٽندڙ تارو~🌠;Comet~دمدار تارو~☄️;Asteroid~ننڍو سيارو~☄️;Meteor~شهابو~☄️;Meteorite~پٿر~🪨;Constellation~برج~✨;North Star~قطب تارو~🌟;Milky Way~ڪهڪشان~🌌;Orbit~مدار~🛰️;Gravity~ڪشش ثقل~🧲;Eclipse~گرھڻ~🌑;Solar eclipse~سج گرھڻ~🌑;Lunar eclipse~چنڊ گرھڻ~🌕;Full moon~پورو چنڊ~🌕;Half moon~اڌ چنڊ~🌗;New moon~نئون چنڈ~🌑;Crescent~چنڊ~🌙;Light year~نوري سال~📏;Rocket~راڪيٽ~🚀;Spaceship~خلائي جهاز~🚀;Satellite~سيارچو~🛰️;Space station~خلائي اسٽيشن~🛰️;Astronaut~خلا باز~👨‍🚀;Space suit~خلائي سوٽ~🧑‍🚀;Telescope~دوربين~🔭;Observatory~رصدگاهه~🔭;Launch~اڏام~🚀;Landing~لهڻ~🛬;Space travel~خلائي سفر~🚀;Light~روشني~💡;Dark~اوندهه~🌑;Night sky~رات جو آسمان~🌌;Day sky~ڏينهن جو آسمان~🌤️;Cloud~بادل~☁️;Atmosphere~فضا~🌫️;Oxygen~آڪسيجن~🫁;Alien~خلائي مخلوق~👽;UFO~اڏامندڙ طشترِي~🛸"),
  btn("58. Story Words & Fairy Tale Characters — ڪهاڻيءَ جا لفظ ۽ پريون", "🧚", "#db2777", "Story~ڪهاڻي~📖;Tale~قصو~📖;Fairy tale~پريءَ جي ڪهاڻي~🧚;Fable~جانورن جي ڪهاڻي~🦊;Folk tale~لوڪ ڪهاڻي~📖;Moral~سبق~✅;Beginning~شروعات~▶️;Middle~وچ~⏭️;End~آخر~🏁;Character~ڪردار~🧑;Hero~هيرو~🦸;Heroine~هيروئن~🦸‍♀️;Villain~ولن~😈;King~بادشاهه~🤴;Queen~راڻي~👸;Prince~شهزادو~🤴;Princess~شهزادي~👸;Knight~نائٹ~⚔️;Dragon~اژدها~🐉;Monster~ڏيڏر راڪشس~👹;Giant~ديو~🗿;Witch~جادوگرڻي~🧙‍♀️;Wizard~جادوگر~🧙;Fairy~پري~🧚;Angel~فرشتو~👼;Ghost~ڀوت~👻;Goblin~بونا~👺;Mermaid~جل پري~🧜‍♀️;Unicorn~اڪن~🦄;Magic~جادو~✨;Spell~منتر~🪄;Wand~جادوئي ڇڙي~🪄;Magic carpet~جادوئي قالين~🧞;Lamp~جادوئي چراغ~🪔;Treasure~خزانو~💎;Gold~سون~🪙;Chest~صندوق~🧰;Castle~قلعو~🏰;Tower~برج~🗼;Palace~محل~🏯;Cottage~ننڍو گهر~🏡;Forest~جهنگل~🌲;Cave~غار~🕳️;River~درياهه~🌊;Bridge~پل~🌉;Gate~دروازو~🚪;Key~چاٻي~🔑;Sword~تلوار~⚔️;Shield~ڍال~🛡️;Crown~تاج~👑;Throne~تخت~🪑;Horse~گهوڙو~🐴;Dragon egg~اژدها جو آنا~🥚;Happy ending~خوشحال آخر~😊"),
  btn("60. Water & Electricity — پاڻي ۽ بجلي", "💧", "#0891b2", "Water~پاڻي~💧;Tap~نل~🚰;Tap water~نل جو پاڻي~🚰;Well~کوهه~🕳️;Hand pump~هٿ پمپ~⛽;Motor pump~موٽر پمپ~⛽;Water tank~پاڻي جو ٽينڪ~🛢️;Bucket~بالٽي~🪣;Mug~مگ~🍵;Bottle~بوتل~🍾;Glass~گلاس~🥛;Pipe~پائپ~🚰;Water filter~پاڻي فلٽر~💧;Boiled water~اُبليل پاڻي~♨️;Cold water~ٿڌو پاڻي~🧊;Hot water~گرم پاڻي~🔥;River~درياهه~🌊;Canal~واهه~🌊;Pond~تلاءُ~🪷;Lake~ڍنڍ~🏞️;Rain~مينهن~🌧️;Clouds~بادل~☁️;Flood~ٻوڏ~🌊;Drought~ڏڪار~🏜️;Dam~بند~🏞️;Reservoir~ذخيرو~🏞️;Electricity~بجلي~⚡;Electric wire~بجليءَ جو تار~🔌;Pole~کمبو~🪜;Bulb~بلب~💡;Tube light~ٽيوب لائٽ~💡;Lamp~ڏيئو~💡;Torch~بتي~🔦;Switch~سوئچ~🔘;Socket~ساڪٽ~🔌;Plug~پلگ~🔌;Battery~بيٽري~🔋;Charger~چارجر~🔌;Solar panel~سولر پينل~☀️;Generator~جنريٽر~⚡;Fan~پکو~🌀;AC~اي سي~❄️;Fridge~فرج~🧊;Iron~استري~🧺;Light~روشني~💡;Darkness~اوندهه~🌑;Save water~پاڻي بچايو~💧;Save electricity~بجلي بچايو~⚡;Switch off~بند ڪريو~🔌;Do not waste~ضايع نه ڪريو~🚫"),
  btn("63. Community Helpers & Safety — سماجي مددگار ۽ حفاظت", "👮", "#0369a1", "Community~سماج~🏘️;Helper~مددگار~🤝;Neighbour~پاڙيسري~🏘️;Friend~دوست~🤝;Police officer~پوليس آفيسر~👮;Traffic police~ٽريفڪ پوليس~🚦;Firefighter~فائر فائائٽر~🧑‍🚒;Ambulance driver~ايمبولينس ڊرائيور~🚑;Doctor~ڊاڪٽر~👨‍⚕️;Nurse~نرس~👩‍⚕️;Pharmacist~دواساز~💊;Teacher~استاد~👨‍🏫;Postman~ڊاڪيا~📮;Newspaper man~اخبار وارو~📰;Milkman~ڌوپيرو~🥛;Grocer~ڪرياڻي وارو~🛒;Tailor~درزي~🪡;Barber~نائي~💈;Carpenter~ڪاٺي~🪚;Electrician~اليڪٽريشن~⚡;Plumber~پلمبر~🚰;Mason~mason / راج~🧱;Painter~رنگ ساز~🎨;Gardener~مالي~🌱;Cleaner~صفائي ڪار~🧹;Driver~ڊرائيور~🚗;Bus conductor~بس ڪنڊڪٽر~🚌;Shopkeeper~دڪاندار~🏪;Bank clerk~بينڪ ڪلرڪ~🏦;Soldier~سپاهي~💂;Security guard~سيڪيورٽي گارڊ~🛡️;Watchman~چوڪيدار~🛡️;Village head~ڳوٺ جو وڏو~🧓;Councillor~ڪائونسلر~🏛️;Mayor~ميئر~🏙️;Safety~حفاظت~🛡️;Danger~خطرو~⚠️;Warning~خبرداري~⚠️;Emergency~ايمرجنسي~🚨;Accident~حادثو~💥;Injured~زخمي~🩹;Help!~مدد!~🆘;Call 15~15 تي سڏ ڪريو~📞;Call 16~16 تي سڏ ڪريو~📞;Call 115~115 تي سڏ ڪريو~📞;Police station~ٿاڻو~🚓;Fire station~فائر اسٽيشن~🚒;Hospital~اسپتال~🏥;Safe place~محفوظ جاءِ~🏠;Lost and found~وڃايل ۽ لڌل~🔍;First aid~ابتدائي امداد~🩹;Look both ways~ٻنهي طرفن ڏسو~👀;Walk on footpath~پيادل رستي تي هلو~🚶;Do not run on road~رستي تي نه ڊوڙو~🚫;Wear helmet~هيلمٽ پائيو~⛑️"),
  // ---- Topics 65–94: new numbered topics (rest merged into existing topics) ----
  ...BOOKLET_NEW_65_94.map(([t, e, c, r]) => btn(t, e, c, r)),
  // ---- Topics 101–112: new numbered topics (107–112 supplied twice, once only) ----
  ...[...BOOKLET_NEW_101_103, ...BOOKLET_NEW_104_106, ...BOOKLET_NEW_107_109, ...BOOKLET_NEW_110_112]
    .map(([t, e, c, r]) => btn(t, e, c, r)),
];

/* MORE words added to the SAME 20 base topics (no duplicate topics).
   Deduplicated within each topic when merged below: entries already in
   that topic are skipped (Queen/Umbrella/Van in A to Z, Nephew–Niece in
   Feminine, Here/There/Quickly/Slowly/Beautifully in Adverbs, Drink in
   Second/Third Forms, Our country in Possessive, Horse in Animals).
   Added entries are marked with a small NEW badge. */
const BOOKLET_MORE: Record<string, string> = {
  "A to Z — Apple to Zoo": "A — Ant~ڪئي~🐜;A — Aeroplane~جهاز~✈️;B — Bag~ٿيلهو~🎒;B — Bird~پکي~🐦;B — Bread~ماني~🍞;B — Book~ڪتاب~📖;C — Cup~پيالو~☕;C — Car~ڪار~🚗;D — Duck~بدڪ~🦆;D — Drum~ڍولڪ~🥁;E — Egg~آنو~🥚;E — Engine~انجڻ~🚂;F — Flower~گل~🌸;F — Fan~پکو~🌀;G — Grapes~انگور~🍇;G — Glass~گلاس~🥛;H — Hat~ٽوپي~👒;H — Horse~گهوڙو~🐴;I — Ink~مس~🖋️;I — Iron~لوهه~🔩;J — Jacket~جئڪٽ~🧥;J — Joker~مسخرو~🃏;K — Key~چاٻي~🔑;K — King~بادشاهه~🤴;L — Lock~تالو~🔒;L — Lamp~ڏيئو~💡;M — Moon~چنڊ~🌙;M — Milk~کير~🥛;N — Nest~آکيرو~🪹;N — Net~ڄار~🕸️;O — Owl~چٻرو~🦉;O — Oil~تيل~🛢️;P — Pen~قلم~🖊️;P — Pot~برتن~🍲;Q — Quilt~رضائي~🛌;R — Ring~منڊي~💍;R — Rose~گلاب~🌹;S — Star~تارو~⭐;S — Ship~جهاز~🚢;T — Tree~وڻ~🌳;T — Train~ريل~🚆;U — Unicorn~اڪ سڱو گهوڙو~🦄;V — Violin~وائلن~🎻;W — Water~پاڻي~💧;W — Window~دري~🪟;X — Xylophone~زائلوفون~🎹;X — Xmas~ڪرسمس~🎄;Y — Yellow~پيلو~💛;Y — Yacht~ٻيڙي~⛵;Z — Zebra~زيبرا~🦓;Z — Zip~زپ~🤐",
  "Vegetables — ڀاڄيون": "Ginger~ادرڪ~🫚;Green chilli~سائي مرچ~🌶️;Capsicum~شملا مرچ~🫑;Fenugreek~ميٿي~🌿;Coriander~ڌاڻا~🌿;Mint~ڦودنو~🌿;Drumstick~سهانجڻي ڦلي~🌿;Snake gourd~چچڙي~🥒;Ridge gourd~توري~🥒;Pointed gourd~پره~🥒;Ash gourd~پيٺو~🥒;Yam~سوري~🥔;Taro~اروي~🥔;Beetroot~چقندر~🍠;Broccoli~بروڪلي~🥦;Mushroom~کنڀي~🍄;Bean~سيم~🫘;Broad bean~ڦلي~🫛;Cluster bean~گوار~🫛;Lettuce~سلاد پتا~🥬;Celery~سلري~🌿;Leek~گندنا~🧅;Spring onion~سائي بصر~🧅;Olive~زيتون~🫒;Soybean~سويابين~🫘;Sweet corn~مٺي مڪئي~🌽",
  "Fruits — ميوا": "Apricot~خوباني~🍑;Avocado~مکڻ ڦل~🥑;Blackberry~ڪاري ٻيري~🫐;Blueberry~نيري ٻيري~🫐;Custard apple~شريفو~🍏;Dragon fruit~ڊريگن فروٽ~🐉;Gooseberry~آملو~🍈;Kiwi~ڪيوي~🥝;Lychee~لچي~🍒;Mulberry~توت~🍇;Muskmelon~خربوزو~🍈;Olives~زيتون~🫒;Passion fruit~پيشن فروٽ~🍈;Persimmon~املوڪ~🍊;Raspberry~راس ٻيري~🍓;Sapodilla~چڪو~🥔;Star fruit~ڪمرک~⭐;Sugarcane~ڪمند~🎋;Sweet lime~مٺو ليمو~🍋;Tamarind~املي~🌰;Wood apple~ڪوٺ~🥥",
  "Things — شيون": "Sofa~صوفو~🛋️;Curtain~پردو~🪟;Carpet~قالين~🧶;Pillow~تکيو~🛏️;Blanket~ڪمبل~🛌;Towel~توليو~🧺;Soap~صابڻ~🧼;Brush~برش~🪥;Comb~ڦڻي~💇;Toothbrush~ڏندن جو برش~🪥;Bucket~بالٽي~🪣;Broom~ٻهاري~🧹;Dustbin~ڪچري جو دٻو~🗑️;Stove~چلهو~🔥;Fridge~فرج~🧊;Oven~تندور~🔥;Kettle~ڪيٽلي~🫖;Cup~پيالو~☕;Jug~جڳ~🏺;Basket~ٽوڪري~🧺;Umbrella~ڇٽي~☂️;Torch~بتي~🔦;Battery~بيٽري~🔋;Wire~تار~🔌;Switch~سوئچ~🔘;Bulb~بلب~💡;Iron~استري~🧺;Sewing machine~سلائي مشين~🪡;Scissors~قينچي~✂️;Needle~سئي~🪡",
  "Family Relationship — خاندان": "Great grandfather~پرڏاڏو~👴;Great grandmother~پرڏاڏي~👵;Maternal grandfather~نانو~👴;Maternal grandmother~ناني~👵;Maternal uncle~مامو~👨;Maternal aunt~ماسي~👩;Paternal uncle~چاچو~👨;Paternal aunt~پڦي~👩;Brother-in-law~سالو~👨;Sister-in-law~سالي~👩;Father-in-law~سهرو~👴;Mother-in-law~سس~👵;Son-in-law~ڄاٽو~🤵;Daughter-in-law~ننهن~👰;Grandson~پوٽو~👦;Granddaughter~پوٽي~👧;Step brother~سوٽيلو ڀاءُ~👦;Step sister~سوٽيلي ڀيڻ~👧;Twin~جاڙا~👯;Guardian~سرپرست~🛡️",
  "Feminine and Masculine": "Grandson — Granddaughter~پوٽو — پوٽي~👦👧;Gentleman — Lady~سڄڻ — بيبي~🎩👒;Sir — Madam~جناب — محترمه~🙋;Monk — Nun~راهب — راهبه~🧘;Wizard — Witch~جادوگر — جادوگرڻي~🧙;God — Goddess~ديوتا — ديوي~🛕;Bridegroom — Bride~گهوٽ — ڪنوار~🤵👰;Steward — Stewardess~خادم — خادمه~🛎️;Waiter — Waitress~پانيرو — پانيري~🍽️;Host — Hostess~ميزبان — ميزبان عورت~🏠;Poet — Poetess~شاعر — شاعره~✍️;Author — Authoress~ليکڪ — ليکڪه~📖;Singer — Songstress~ڳائڻو — ڳائڻي~🎤;Hunter — Huntress~شڪاري — شڪارڻي~🏹;Shepherd — Shepherdess~ڌنار — ڌنارڻي~🐑;Manager — Manageress~منتظم — منتظمه~💼;Servant — Maid~نوڪر — نوڪرياڻي~🧹;Tailor — Seamstress~درزي — درزڻ~🪡;Milkman — Milkmaid~ڌوپيرو — ڌوپيري~🥛",
  "Singular and Plural": "Dish — Dishes~پليٽ — پليٽون~🍽️;Watch — Watches~گھڙي — گھڙيون~⌚;Church — Churches~گرجا — گرجائون~⛪;Brush — Brushes~برش — برش~🪥;Wolf — Wolves~بگهڙ — بگهڙ~🐺;Half — Halves~اڌ — اڌ~➗;Shelf — Shelves~شيلف — شيلفون~📚;Thief — Thieves~چور — چور~🥷;Calf — Calves~وڇڙو — وڇڙا~🐄;Loaf — Loaves~ماني — مانيون~🍞;Wife — Wives~زال — زالون~👰;Life — Lives~زندگي — زندگيون~🌱;Chief — Chiefs~سردار — سردار~👑;Roof — Roofs~ڇت — ڇتون~🏠;Piano — Pianos~پيانو — پيانا~🎹;Photo — Photos~تصوير — تصويرون~📷;Radio — Radios~ريڊيو — ريڊيو~📻;Hero — Heroes~هيرو — هيرو~🦸;Tomato — Tomatoes~ٽماٽو — ٽماٽا~🍅;Deer — Deer~هرڻ — هرڻ~🦌",
  "School Material Names": "Crayon~رنگين پينسل~🖍️;Watercolour~پاڻيءَ وارا رنگ~🎨;Paint brush~رنگ وارو برش~🖌️;Drawing book~چٽن واري ڪاپي~📔;Geometry box~جاميٽري باڪس~📐;Compass~پرڪار~🧭;Protractor~پروٽريڪٽر~📐;Set square~سيٽ اسڪوائر~📐;Highlighter~هائيلائٽر~🖍️;Stapler~اسٽيپلر~📎;Punch~پنچ~🕳️;Clip~ڪلپ~📎;Tape~ٽيپ~📼;Calculator~حساب واري مشين~🧮;Atlas~نقشن جو ڪتاب~🗺️;Dictionary~لغت~📕;Diary~ڊائري~📔;Timetable~ٽائيم ٽيبل~📅;Roll number~رول نمبر~🔢;Uniform~يونيفارم~👕;School bag~اسڪول جو ٿيلهو~🎒;Water bottle~پاڻيءَ جي بوتل~🍶;Lunch box~کاڌي جو دٻو~🍱;ID card~سڃاڻپ ڪارڊ~🪪;Report card~نتيجي جو ڪارڊ~📄",
  "Verbs — فعل": "Walk~هلڻ~🚶;Talk~ڳالهائڻ~🗣️;Ask~پڇڻ~❓;Answer~جواب ڏيڻ~💬;Laugh~کلڻ~😂;Cry~روئڻ~😢;Smile~مرڪڻ~😊;Think~سوچڻ~🤔;Know~ڄاڻڻ~💡;Forget~وسارڻ~🧠;Remember~ياد ڪرڻ~🧠;Wash~ڌوئڻ~🧼;Clean~صاف ڪرڻ~🧹;Cook~کاڌو پچائڻ~🍳;Cut~ڪٽڻ~✂️;Catch~جهلڻ~🧤;Throw~اڇلائڻ~🏐;Kick~لت هڻڻ~🦵;Push~ڌڪڻ~👐;Pull~ڇڪڻ~🤏;Climb~چڙهڻ~🧗;Fall~ڪرڻ~🍂;Carry~کڻڻ~🎒;Draw~چٽڻ~✏️;Colour~رنگ ڀرڻ~🎨;Count~ڳڻڻ~🔢;Spell~هجي ڪرڻ~🔤;Pray~نماز پڙهڻ~🤲",
  "Nouns — اسم": "City~شهر~🏙️;Village~ڳوٺ~🏡;Country~ملڪ~🌍;Mountain~جبل~⛰️;Sea~سمنڊ~🌊;Lake~ڍنڍ~🏞️;Forest~جهنگل~🌲;Garden~باغ~🌷;Market~بازار~🏪;Hospital~اسپتال~🏥;Mosque~مسجد~🕌;Temple~مندر~🛕;Church~گرجا~⛪;Library~ڪتب خانو~📚;Playground~کيڏڻ جو ميدان~🏟️;Bridge~پل~🌉;Road~رستو~🛣️;House~گهر~🏠;Room~ڪمرو~🛏️;Kitchen~باورچي خانو~🍳;Street~گهٽي~🛣️;Truth~سچ~✅;Kindness~مهرباني~💗;Patience~صبر~🧘;Peace~امن~🕊️;Courage~همت~💪;Freedom~آزادي~🕊️;Respect~عزت~🙏",
  "Adverbs and Parts of Speech": "Everywhere~هر جڳهه~🌐;Somewhere~ڪٿي~🧭;Nowhere~ڪٿي به نه~🚫;Now~هاڻي~⏱️;Then~پوءِ~➡️;Soon~جلد~⏳;Late~دير سان~🕰️;Early~سوير~🌅;Loudly~وڏي آواز سان~🔊;Softly~نرميءَ سان~🤫;Quietly~خاموشيءَ سان~🤫;Angrily~ڪاوڙ سان~😠;Politely~ادب سان~🙏;Kindly~مهربانيءَ سان~💗;Carefully~احتياط سان~⚠️;Well~چڱيءَ طرح~👍;Badly~خراب طريقي سان~👎;Almost~تقريبن~➗;Enough~ڪافي~✅;Too~تمام گهڻو~🔺;Also~پڻ~➕;But~پر~🔄;Because~ڇاڪاڻ ته~🔗;Under~هيٺ~⬇️;Over~مٿان~⬆️;Between~وچ ۾~↔️;Behind~پٺيان~⬅️;In front of~سامهون~➡️;Inside~اندر~📥;Outside~ٻاهر~📤",
  "Second and Third Forms": "Do — Did — Done~ڪرڻ~✅;Have — Had — Had~رکڻ~🤲;Make — Made — Made~ٺاهڻ~🛠️;Get — Got — Got~حاصل ڪرڻ~📥;Know — Knew — Known~ڄاڻڻ~🧠;Think — Thought — Thought~سوچڻ~🤔;Tell — Told — Told~ٻڌائڻ~🗣️;Find — Found — Found~ڳولڻ~🔍;Leave — Left — Left~ڇڏڻ~🚪;Feel — Felt — Felt~محسوس ڪرڻ~💗;Bring — Brought — Brought~آڻڻ~📦;Sit — Sat — Sat~ويهڻ~🪑;Stand — Stood — Stood~بيهڻ~🧍;Lose — Lost — Lost~وڃائڻ~❌;Pay — Paid — Paid~ادا ڪرڻ~💵;Meet — Met — Met~ملڻ~🤝;Win — Won — Won~کٽڻ~🏆;Sleep — Slept — Slept~سمهڻ~😴;Send — Sent — Sent~موڪلڻ~📤;Fall — Fell — Fallen~ڪرڻ~🍂;Fly — Flew — Flown~اڏڻ~🕊️;Grow — Grew — Grown~وڌڻ~🌱;Draw — Drew — Drawn~چٽڻ~✏️;Swim — Swam — Swum~ترڻ~🏊;Ring — Rang — Rung~وڄڻ~🔔;Bite — Bit — Bitten~چڪ پائڻ~🦷;Hide — Hid — Hidden~لڪائڻ~🙈",
  "Regular Speaking Sentences": "Good afternoon~منجهند جو سلام~🌤️;Good evening~شام جو سلام~🌆;Good night~شب بخير~🌙;Welcome~ڀلي ڪري آيا~🤗;Excuse me~معاف ڪجو~🙇;Sorry~معاف ڪجو~😔;Please~مهرباني ڪري~🙏;You are welcome~ڪا ڳالهه ناهي~🤝;How old are you?~توهان جي عمر ڪيتري آهي؟~🎂;Where do you live?~توهان ڪٿي رهو ٿا؟~🏠;What do you like?~توهان کي ڇا پسند آهي؟~❤️;I like mangoes~مون کي انب پسند آهن~🥭;I am hungry~مون کي بک لڳي آهي~🍽️;I am thirsty~مون کي اُڃ لڳي آهي~🥛;I am tired~مان ٿڪل آهيان~😴;I am happy~مان خوش آهيان~😊;I am sad~مان اداس آهيان~😢;Can you help me?~ڇا توهان منهنجي مدد ڪري سگهو ٿا؟~🤝;Yes, of course~ها، ضرور~✅;No, thank you~نه، مهرباني~❌;Wait a moment~هڪ لمحو رکو~⏱️;Come here~هتي اچو~👋;Go there~اتي وڃو~🚶;Sit here~هتي ويهو~🪑;Speak English~انگريزي ڳالهايو~🗣️;Write this~هي لکو~✍️;Read this~هي پڙهو~📖;Well done!~شاباس!~👏",
  "This That These Those": "This is a table~هي ميز آهي~🪑;That is a chair~هو ڪرسي آهي~🪑;These are chairs~هي ڪرسيون آهن~🪑;Those are tables~هو ميزون آهن~🪑;This is a flower~هي گل آهي~🌸;That is a tree~هو وڻ آهي~🌳;These are flowers~هي گل آهن~🌸;Those are trees~هو وڻ آهن~🌳;This is my school~هي منهنجو اسڪول آهي~🏫;That is your house~هو توهان جو گهر آهي~🏠;These are my books~هي منهنجا ڪتاب آهن~📚;Those are your pens~هو توهان جا قلم آهن~🖊️;This is a big bus~هي وڏي بس آهي~🚌;That is a small car~هو ننڍي ڪار آهي~🚗;These are red apples~هي ڳاڙها صوف آهن~🍎;Those are yellow bananas~هو پيلا ڪيلا آهن~🍌;This is not my bag~هي منهنجو ٿيلهو ناهي~🎒;That is not your pen~هو توهان جو قلم ناهي~🖊️;Is this your book?~ڇا هي توهان جو ڪتاب آهي؟~❓;Are those your friends?~ڇا هو توهان جا دوست آهن؟~👬",
  "My Our Your — Possessive": "My school~منهنجو اسڪول~🏫;Your school~توهان جو اسڪول~🏫;Our classroom~اسان جو ڪلاس~🏫;My teacher~منهنجو استاد~👨‍🏫;Your teacher~توهان جو استاد~👨‍🏫;Our book~اسان جو ڪتاب~📖;My pen~منهنجو قلم~🖊️;Your bag~توهان جو ٿيلهو~🎒;Our house~اسان جو گهر~🏠;My mother~منهنجي ماءُ~👩;Your father~توهان جو پيءُ~👨;Our village~اسان جو ڳوٺ~🏡;My friend~منهنجو دوست~🤝;Your friend~توهان جو دوست~🤝;My brother~منهنجو ڀاءُ~👦;Your sister~توهان جي ڀيڻ~👧;Our garden~اسان جو باغ~🌷;My water bottle~منهنجي پاڻيءَ جي بوتل~🍶;Your lunch box~توهان جو کاڌي جو دٻو~🍱;Their classroom~انهن جو ڪلاس~🏫",
  "12 Tenses Basics": "I eat mango~مان انب کائيندو آهيان~🥭;I am eating mango~مان انب کائي رهيو آهيان~🥭;I have eaten mango~مان انب کائي چڪو آهيان~🥭;I had eaten mango~مان انب کائي چڪو هوس~🥭;I will eat mango~مان انب کائيندس~🥭;He reads a book~هو ڪتاب پڙهي ٿو~📖;He is reading a book~هو ڪتاب پڙهي رهيو آهي~📖;He has read a book~هن ڪتاب پڙهي چڪو آهي~📖;He had read a book~هن ڪتاب پڙهي چڪو هو~📖;He will read a book~هو ڪتاب پڙهندو~📖;She writes a letter~هوءَ خط لکي ٿي~✍️;She is writing a letter~هوءَ خط لکي رهي آهي~✍️;She has written a letter~هن خط لکي چڪو آهي~✍️;She will write a letter~هوءَ خط لکندي~✍️;We play cricket~اسان ڪرڪيٽ کيڏون ٿا~🏏;We are playing cricket~اسان ڪرڪيٽ کيڏي رهيا آهيون~🏏;They sing a song~اهي گيت ڳائين ٿا~🎤;They are singing~اهي ڳائي رهيا آهن~🎤;The sun shines~سج چمڪي ٿو~☀️;The birds fly~پکي اڏن ٿا~🐦",
  "Sentence Types — Simple Sentences": "What is your name?~توهان جو نالو ڇا آهي؟~❓;Where is your school?~توهان جو اسڪول ڪٿي آهي؟~🏫;How are you?~توهان ڪيئن آهيو؟~😊;Why are you late?~توهان دير ڇو ڪئي؟~⏰;Please open the door~مهرباني ڪري دروازو کوليو~🚪;Please close the window~مهرباني ڪري دري بند ڪريو~🪟;Do not run~نه ڊوڙو~🚫;Do not talk~نه ڳالهايو~🤫;Come here~هتي اچو~👋;Go to school~اسڪول وڃو~🏫;What a beautiful flower!~ڪهڙو سهڻو گل آهي!~🌸;How nice!~ڪيترو سٺو!~😲;Wonderful!~شاندار!~🤩;I am a boy~مان ڇوڪرو آهيان~👦;She is a girl~هوءَ ڇوڪري آهي~👧;We are students~اسان شاگرد آهيون~🎒;They are teachers~اهي استاد آهن~👨‍🏫;The sky is blue~آسمان نيرو آهي~☁️;The grass is green~گاھ سائو آهي~🌿;Water is life~پاڻي زندگي آهي~💧",
  "Animals — Wild and Pet": "Zebra~زيبرا~🦓;Giraffe~زرافو~🦒;Hippopotamus~درياهي گهوڙو~🦛;Rhinoceros~گينڊو~🦏;Leopard~چيتو~🐆;Cheetah~تيز چيتو~🐆;Jackal~گدڙ~🦊;Hyena~لڪڙ~🦁;Squirrel~گلھري~🐿️;Porcupine~سيهڙ~🦔;Bat~چمگادڙ~🦇;Snake~نانگ~🐍;Crocodile~مگرمڇ~🐊;Turtle~ڪڇو~🐢;Frog~ڏيڏر~🐸;Lizard~ڪرڙي~🦎;Scorpion~وڇون~🦂;Spider~مڪڙي~🕷️;Ant~ڪئي~🐜;Bee~مک~🐝;Butterfly~پوپٽ~🦋;Crow~ڪانءُ~🐦‍⬛;Parrot~طوطو~🦜;Rat~چوهو~🐀;Panda~پانڊا~🐼",
  "Birds Names — پکي": "Myna~مينا~🐦;Bulbul~بلبل~🐦;Koel~ڪوئل~🐦;Cuckoo~ڪوڪو~🐦;Crane~ڪونج~🦩;Stork~لڪلڪ~🦢;Heron~بگلو~🐦;Vulture~ڳجهه~🦅;Kite~سرڻ~🪁;Falcon~باز~🦅;Quail~ٻٽير~🐦;Partridge~تتر~🐦;Guinea fowl~گني مرغي~🐔;Goose~هنج~🦢;Pelican~پيليڪن~🐦;Albatross~سمنڊي پکي~🕊️;Hummingbird~ننڍڙو پکي~🐦;Canary~ڪناري پکي~🐤;Goldfinch~سونهري پکي~🐦;Robin~رابن~🐦;Magpie~ڪانءُ جهڙو پکي~🐦‍⬛;Sunbird~سج پکي~🐦;Weaver bird~بايا پکي~🐦;Tailorbird~درزي پکي~🐦;Swallow~ابابيل~🐦",
  "Human Body — جسم جا حصا": "Eyebrow~ڀرو~🪶;Eyelash~پلڪ~👁️;Forehead~پيشاني~🤦;Cheek~ڳل~😊;Chin~ٺوڏي~🤔;Lip~چپ~👄;Throat~نڙي~🗣️;Elbow~ڪوهڻي~💪;Wrist~ڪرائي~⌚;Palm~هٿ جي تري~✋;Nail~نهن~💅;Thumb~آڱوٺو~👍;Backbone~پٺيءَ جي هڏي~🦴;Ribs~پاسريون~🦴;Lung~ڦڦڙ~🫁;Liver~جگر~🫀;Kidney~گردو~🫘;Intestine~آنڊا~🫃;Vein~رڳ~🩸;Artery~شريان~🩸;Muscle~پٺو~💪;Joint~جوڙ~🦴;Ankle~ٽخڻو~🦶;Toe~پير جي آڱر~🦶;Heel~کڙي~🦶;Abdomen~پيٽ~🫃;Waist~چيلهه~🧍;Hip~ڪولھو~🦴;Beard~ڏاڙهي~🧔;Moustache~مڇ~🧔",
};

/* Topics 21/22/23/24/25/30/32 MERGED into existing Part 2/3 topics
   (Colours, Numbers, Time, Nature, Food, Emotions, Clothes) — no duplicate
   topics. Full lists below; entries already in that topic (incl. singular/
   plural variants like Shoe/Shoes) are skipped when merged, fresh words are
   added with a NEW badge. */
const BOOKLET_MERGED: Record<string, string> = {
  "21. Colours & Shapes — رنگ ۽ شڪلون": "Red~ڳاڙهو~🟥;Blue~نيرو~🟦;Green~سائو~🟩;Yellow~پيلو~🟨;Orange~نارنگي~🟧;Purple~واڱڻائي~🟪;Pink~گلابي~🌸;Black~ڪارو~⬛;White~اڇو~⬜;Brown~ڀورو~🟫;Grey~سرمئي~🩶;Gold~سونو~🥇;Silver~چاندي~🥈;Circle~دائرو~⭕;Square~چورس~🟦;Triangle~تڪن~🔺;Rectangle~مستطيل~▭;Oval~بيضوي~🥚;Star~تارو~⭐;Diamond~هيرو~💎;Heart~دل~❤️;Line~ليڪ~➖;Dot~نقطو~🔴;Cube~ڪعب~🧊;Cone~شنڪو~🔻;Sphere~گولو~⚪;Cylinder~سلنڈر~🛢️;Pyramid~اھرم~🔺",
  "22. Numbers & Counting — انگ ۽ ڳڻپ": "Zero~صفر~0️⃣;One~هڪ~1️⃣;Two~ٻه~2️⃣;Three~ٽي~3️⃣;Four~چار~4️⃣;Five~پنج~5️⃣;Six~ڇهه~6️⃣;Seven~ست~7️⃣;Eight~اٺ~8️⃣;Nine~نو~9️⃣;Ten~ڏهه~🔟;Eleven~يارنهن~1️⃣1️⃣;Twelve~ٻارنهن~1️⃣2️⃣;Thirteen~تيرهن~1️⃣3️⃣;Fourteen~چوڏهن~1️⃣4️⃣;Fifteen~پندرنهن~1️⃣5️⃣;Sixteen~سورهن~1️⃣6️⃣;Seventeen~سترنهن~1️⃣7️⃣;Eighteen~ارڙهن~1️⃣8️⃣;Nineteen~اوڻيهه~1️⃣9️⃣;Twenty~ويهه~2️⃣0️⃣;Thirty~ٽيهه~3️⃣0️⃣;Forty~چاليهه~4️⃣0️⃣;Fifty~پنجاهه~5️⃣0️⃣;Sixty~سٺ~6️⃣0️⃣;Seventy~ستر~7️⃣0️⃣;Eighty~اسي~8️⃣0️⃣;Ninety~نوي~9️⃣0️⃣;Hundred~سو~💯;Thousand~هزار~🔢;First~پهريون~🥇;Second~ٻيو~🥈;Third~ٽيون~🥉;Half~اڌ~➗;Quarter~پاو~🍕;Double~ٻيڻو~✖️",
  "23. Days, Months & Time — ڏينهن، مهينا ۽ وقت": "Monday~سومر~📅;Tuesday~اڱارو~📅;Wednesday~اربع~📅;Thursday~خميس~📅;Friday~جمعو~📅;Saturday~ڇنڇر~📅;Sunday~آچر~📅;January~جنوري~❄️;February~فيبروري~🌧️;March~مارچ~🌱;April~اپريل~🌸;May~مئي~☀️;June~جون~🌞;July~جولاءِ~🌤️;August~آگسٽ~🌦️;September~سيپٽمبر~🍂;October~آڪٽوبر~🍁;November~نومبر~🌫️;December~ڊسمبر~❄️;Morning~صبح~🌅;Afternoon~منجهند~🌤️;Evening~شام~🌆;Night~رات~🌙;Today~اڄ~📆;Yesterday~ڪالهه~⏪;Tomorrow~سڀاڻي~⏩;Week~هفتو~🗓️;Month~مهينو~📅;Year~سال~🎆;Hour~ڪلاڪ~🕐;Minute~منٽ~⏱️;Second~سيڪنڊ~⏲️;Clock~گھڙي~🕰️;Calendar~ڪئلينڊر~📅",
  "24. Weather & Nature — موسم ۽ فطرت": "Sun~سج~☀️;Moon~چنڊ~🌙;Star~تارو~⭐;Sky~آسمان~🌌;Cloud~بادل~☁️;Rain~مينهن~🌧️;Rainbow~انڊلٺ~🌈;Wind~هوا~🌬️;Storm~طوفان~🌪️;Thunder~گجگوڙ~⚡;Lightning~وڄ~⚡;Snow~برف~❄️;Fog~ڌنڌ~🌫️;Dew~شبنم~💧;Heat~گرمي~🔥;Cold~سردي~🥶;River~درياهه~🌊;Sea~سمنڊ~🌊;Lake~ڍنڍ~🏞️;Pond~تلاءُ~🪷;Well~کوهه~🕳️;Mountain~جبل~⛰️;Hill~دڙو~⛰️;Forest~جهنگل~🌲;Tree~وڻ~🌳;Flower~گل~🌸;Grass~گاھ~🌿;Leaf~پن~🍃;Sand~واري~🏖️;Soil~مٽي~🟫;Stone~پٿر~🪨;Fire~باهه~🔥;Water~پاڻي~💧;Air~هوا~💨;Earth~زمين~🌍",
  "25. Food & Drinks — کاڌو ۽ پيئڻ": "Rice~چانور~🍚;Bread~ماني~🍞;Roti~ڦلڪو~🫓;Curry~سالن~🍛;Dal~دال~🍲;Meat~گوشت~🥩;Chicken~مرغي~🍗;Fish~مڇي~🐟;Egg~آنا~🥚;Milk~کير~🥛;Yogurt~ڏهي~🥣;Butter~مکڻ~🧈;Cheese~پنير~🧀;Sugar~کنڊ~🍬;Salt~لوڻ~🧂;Tea~چانهه~🍵;Coffee~ڪافي~☕;Juice~رس~🧃;Water~پاڻي~💧;Soup~سوپ~🍜;Salad~سلاد~🥗;Fruit~ميوو~🍎;Vegetable~ڀاڄي~🥕;Sweets~مٺائي~🍬;Cake~ڪيڪ~🎂;Biscuit~بسڪٽ~🍪;Chocolate~چاڪليٽ~🍫;Ice cream~آئيس ڪريم~🍦;Honey~ماکي~🍯;Oil~تيل~🛢️;Flour~اٽو~🌾;Nuts~ميوا خشڪ~🥜",
  "30. Feelings & Emotions — جذبا ۽ احساس": "Happy~خوش~😊;Sad~اداس~😢;Angry~ڪاوڙيل~😠;Scared~ڊڄيل~😨;Surprised~حيران~😲;Excited~پرجوش~🤩;Bored~اُگهيل~🥱;Tired~ٿڪل~😴;Hungry~بکيو~🍽️;Thirsty~اُڃايل~🥛;Sleepy~ننڊاکڙو~😪;Sick~بيمار~🤒;Healthy~صحتمند~💪;Strong~مضبوط~🦾;Weak~ڪمزور~🩹;Proud~فخر~🏅;Shy~شرمايو~🙈;Brave~بهادر~🦁;Calm~پرسڪون~🧘;Nervous~گهٻرايل~😬;Confused~پريشان~😕;Jealous~حسد~😒;Lonely~اڪيلو~🧍;Grateful~شڪرگذار~🙏;Kind~مهربان~💗;Cruel~ظالم~💔;Honest~ايماندار~✅;Polite~شائستہ~🎩;Rude~بدتميز~🚫;Friendly~دوستانہ~🤝;Cheerful~خوش مزاج~😄;Serious~سنجيده~😐;Curious~تجسس~🧐;Careful~محتاط~⚠️;Careless~غافل~🙈",
  "32. Clothes & Accessories — ڪپڙا ۽ سامان": "Shirt~قميص~👔;T-shirt~ٽي شرٽ~👕;Pant~پتلون~👖;Trouser~شلوار~👖;Jeans~جينز~👖;Shorts~نڪر~🩳;Frock~فراك~👗;Skirt~اسڪرٽ~👗;Dress~گاؤن~👗;Kurta~ڪُڙتو~👘;Shalwar kameez~شلوار قميص~👘;Saree~ساڙي~🥻;Coat~ڪوٽ~🧥;Jacket~جئڪٽ~🧥;Sweater~سويٽر~🧶;Shawl~شال~🧣;Scarf~اسڪارف~🧣;Cap~ٽوپي~🧢;Hat~ٽوپي~👒;Turban~پڳڙي~🧕;Hijab~حجاب~🧕;Dupatta~دوپٽو~🧣;Socks~جرابون~🧦;Shoes~جوتا~👟;Sandals~سينڊل~🩴;Slippers~چپل~🩴;Boots~بوٽ~🥾;Belt~پٽي~👖;Tie~ٽائي~👔;Gloves~دستانا~🧤;Ring~انگوٽي~💍;Watch~گھڙي~⌚;Glasses~عينڪ~👓;Necklace~هار~📿;Earrings~باليون~💎;Bangles~چوڙيون~📿;Button~بٽڻ~🔘;Zip~زپ~🤐;Pocket~کيسو~👖;Cloth~ڪپڙو~🧵;Thread~ڌاڳو~🧵;Needle~سئي~🪡;Iron~استري~🧺;Uniform~يونيفارم~👕;Towel~توليو~🧺",
};

/* Topics 35–64 MERGED into existing topics (no duplicate topics):
   38→Question Words · 53→21 Colours & Shapes · 51→Health · 64→23 Time ·
   61→24 Weather · 36+59 Kitchen→Things (Part 2) · 48+57+62 School→Education.
   Entries already in that topic are skipped when merged; fresh words get NEW. */
const BOOKLET_MERGED_35_64: Record<string, string> = {
  "Question Words — سوال": "What~ڇا~❓;Who~ڪير~👤;Where~ڪٿي~📍;When~ڪڏهن~⏰;Why~ڇو~🤔;How~ڪيئن~🧭;Which~ڪهڙو~🔍;Whose~ڪنهن جو~🏷️;Whom~ڪنهن کي~👤;How many~ڪيترا~🔢;How much~ڪيترو~💰;How old~ڪيتري عمر؟~🎂;How far~ڪيترو پري؟~🗺️;How long~ڪيترو وقت؟~⏳;How often~ڪيترو ڀيرا؟~🔁;What time~ڪهڙو وقت؟~🕐;What size~ڪهڙو سائيز؟~📏;What kind~ڪهڙي قسم؟~🔤;Where from?~ڪتان؟~🧭;Where to?~ڪيڏانهن؟~➡️;Yes~ها~✅;No~نه~❌;Maybe~شايد~🤷;Of course~ضرور~👌;Certainly~يقيناً~✔️;Exactly~بلڪل~🎯;Really?~واقعي؟~😲;Are you sure?~ڇا توهان پڪ آهيو؟~🤔;Pardon?~ٻيهر چئو؟~👂;What happened?~ڇا ٿيو؟~❓;What is this?~هي ڇا آهي؟~🔍;Where is it?~اهو ڪٿي آهي؟~📍;Who is he?~هو ڪير آهي؟~👤;How are you?~توهان ڪيئن آهيو؟~😊;What is your name?~توهان جو نالو ڇا آهي؟~🏷️;How much is this?~هي ڪيترو آهي؟~💰",
  "21. Colours & Shapes — رنگ ۽ شڪلون": "Circle~دائرو~⭕;Square~چورس~🟦;Triangle~تڪن~🔺;Rectangle~مستطيل~▭;Oval~بيضوي~🥚;Star~تارو~⭐;Diamond~هيرو~💎;Heart~دل~❤️;Pentagon~پنجڪن~⬟;Hexagon~ڇهه ڪن~⬢;Octagon~اٺ ڪن~🛑;Crescent~چنڊ~🌙;Cross~صليب~✚;Arrow~تير~➡️;Line~ليڪ~➖;Curve~ويڪر~〰️;Spiral~گول گول~🌀;Zigzag~ٽيڏي ميڏي~⚡;Dot~نقطو~🔴;Cube~ڪعب~🧊;Cuboid~ڊگهو ڪعب~📦;Sphere~گولو~⚪;Cone~شنڪو~🔻;Cylinder~سلنڈر~🛢️;Pyramid~اھرم~🔺;Prism~منشور~🔷;Solid~ٺوس~🧱;Flat~چپٽ~➖;Round~گول~⚪;Big~وڏو~🔵;Small~ننڍو~🔹;Thick~ٿلهو~▬;Thin~پتلو~➖;Pattern~نمونو~🧩;Stripes~پٽيون~🦓;Checks~چيڪ~🏁;Dots~نقطا~🔴;Spots~داغ~🐆;Wavy~لهرائيندڙ~〰️;Symmetry~سيمٽري~🪞;Corner~ڪنڊ~📐;Edge~ڪنارو~📏;Side~پاسو~↔️;Centre~وچ~🎯;Angle~ڪنڊ~📐;Right angle~سڌي ڪنڊ~📐",
  "Health — صحت": "Health~صحت~💪;Healthy~صحتمند~✅;Sick~بيمار~🤒;Illness~بيماري~🤧;Fever~بخار~🌡️;Cold~زڪام~🤧;Cough~کنگھ~😷;Flu~فلو~🤒;Headache~مٿي جو سور~🤕;Stomach ache~پيٽ جو سور~😣;Toothache~ڏند جو سور~🦷;Earache~ڪن جو سور~👂;Eye pain~اک جو سور~👁️;Sore throat~نڙي جو سور~🗣️;Wound~زخم~🩹;Cut~ڪٽ~🩸;Burn~سڙڻ~🔥;Bruise~سُڄ~🟣;Swelling~سُڄ~🫧;Pain~سور~😖;Itching~خارش~🖐️;Allergy~الرجي~🤧;Asthma~دمہ~🫁;Blood pressure~بلڊ پريشر~🩸;Sugar~کنڊ~🍬;Doctor~ڊاڪٽر~👨‍⚕️;Nurse~نرس~👩‍⚕️;Hospital~اسپتال~🏥;Clinic~ڪلينڪ~🏥;Dispensary~ڊسپينسري~💊;Medicine~دوا~💊;Tablet~گوري~💊;Capsule~ڪيپسول~💊;Syrup~شربت~🧴;Injection~انجيڪشن~💉;Thermometer~گرمي پد ماپيندڙ~🌡️;Bandage~پٽي~🩹;Plaster~پلستر~🩹;Cotton~روئي~🧴;Antiseptic~جراثيم ڪش~🧴;First aid box~ابتدائي طبي امداد جو دٻو~🧰;Stretcher~اسٽريچر~🛏️;Ambulance~ايمبولينس~🚑;Wheelchair~ويل چيئر~♿;Operation~آپريشن~🏥;X-ray~ايڪس ري~🩻;Blood test~رت جو ٽيسٽ~🩸;Injection room~انجيڪشن روم~💉;Wash hands~هٿ ڌوئو~🧼;Cover mouth~وات ڍڪيو~🤧;Wear mask~ماسڪ پائيو~😷;Stay home~گهر ۾ رهو~🏠;Drink water~پاڻي پيئو~💧;Take rest~آرام ڪريو~🛌;Take medicine~دوا وٺو~💊;Call doctor~ڊاڪٽر کي سڏ ڪريو~📞;Emergency~ايمرجنسي~🚨",
  "23. Days, Months & Time — ڏينهن، مهينا ۽ وقت": "Time~وقت~⏰;Clock~گھڙي~🕰️;Watch~گھڙي~⌚;Hour~ڪلاڪ~🕐;Minute~منٽ~⏱️;Second~سيڪنڊ~⏲️;Hour hand~ڪلاڪ وارو هٿ~🕐;Minute hand~منٽ وارو هٿ~🕐;Second hand~سيڪنڊ وارو هٿ~🕐;O'clock~بجي~🕐;Half past~اڌ وڳي~🕜;Quarter past~پاو وڳي~🕒;Quarter to~پاو گهٽ~🕘;Sharp~ٺيڪ~🎯;Early~سوير~🌅;Late~دير~🕰️;On time~وقت تي~✅;Before~اڳ~⏪;After~پوءِ~⏩;Now~هاڻي~⏱️;Then~پوءِ~➡️;Soon~جلد~⏳;Later~پوءِ~⏩;Always~هميشه~♾️;Never~ڪڏهن به نه~🚫;Sometimes~ڪڏهن ڪڏهن~🔄;Often~اڪثر~🔁;Rarely~گهٽ~📉;Daily~روز~📆;Weekly~هفتي ۾~🗓️;Monthly~مهيني ۾~📅;Yearly~سال ۾~🎆;Today~اڄ~📆;Yesterday~ڪالهه~⏪;Tomorrow~سڀاڻي~⏩;Day before yesterday~پرين~⏪;Day after tomorrow~پرين~⏩;Morning~صبح~🌅;Noon~منجهند~🌞;Afternoon~منجهند~🌤️;Evening~شام~🌆;Night~رات~🌙;Midnight~اڌ رات~🕛;Dawn~فجر~🌅;Dusk~شام~🌆;Week~هفتو~🗓️;Weekend~موڪل جا ڏينهن~🎉;Weekday~ڪم جو ڏينهن~📅;Month~مهينو~📅;Year~سال~🎆;Leap year~ليپ سال~📅;Century~صدي~💯;Decade~ڏهاڪو~🔟;Date~تاريخ~📅;Calendar~ڪئلينڊر~📅;Festival~تيوهار~🎉;Birthday~جنم ڏينهن~🎂",
  "24. Weather & Nature — موسم ۽ فطرت": "Sky~آسمان~🌌;Cloud~بادل~☁️;Cloudy~ڪڪر~☁️;Clear~صاف~🌤️;Sunny~ڌوپ~☀️;Rain~مينهن~🌧️;Raining~مينهن پئي~🌧️;Drizzle~ڦڙا ڦڙا~🌦️;Shower~مينهن جو وسڪارو~🌦️;Storm~طوفان~🌪️;Thunder~گجگوڙ~⚡;Lightning~وِڄ~⚡;Thunderstorm~گجگوڙ وارو طوفان~⛈️;Hail~ڳڙيون~🌨️;Snow~برف~❄️;Snowfall~برفباري~🌨️;Fog~ڌنڌ~🌫️;Mist~ڌنڌ~🌫️;Dew~شبنم~💧;Frost~ٽُه~❄️;Heat~گرمي~🔥;Hot~گرم~🌡️;Warm~نيم گرم~🌤️;Cold~ٿڌو~🥶;Cool~ٿڌڙو~🌬️;Wind~هوا~🌬️;Breeze~هلڪي هوا~🌬️;Windy~هوادار~🌬️;Humidity~سيم~💧;Dry weather~سُڪو موسم~☀️;Monsoon~برسات~🌧️;Summer~اونهارو~☀️;Winter~سياري~❄️;Spring~بهار~🌸;Autumn~خزان~🍂;Season~موسم~🌤️;Rainbow~انڊلٺ~🌈;Sunrise~سج اڀرڻ~🌅;Sunset~سج لهڻ~🌇;Dawn~فجر~🌅;Dusk~شام~🌆;Day~ڏينهن~☀️;Night~رات~🌙;Shadow~پاڇو~🌑;Shade~ڇانوَ~🌳;Eclipse~گرھڻ~🌑;Forecast~اڳڪٿي~📺;Temperature~گرمي پد~🌡️;Degree~ڊگري~🌡️;Weather report~موسم جي رپورٽ~📺;Umbrella~ڇٽي~☂️;Raincoat~برساتي ڪوٽ~🧥;Boots~بوٽ~🥾;Sweater~سويٽر~🧶;Cap~ٽوپي~🧢",
  "Things — شيون (Part 2)": "Plate~پليٽ~🍽️;Bowl~پيالو~🥣;Cup~پيالو~☕;Glass~گلاس~🥛;Spoon~چمچو~🥄;Fork~ڪانٽو~🍴;Knife~ڇري~🔪;Pan~تاوو~🍳;Pot~برتن~🍲;Pressure cooker~پريشر ڪوڪر~🍲;Kettle~ڪيٽلي~🫖;Frying pan~ڪڙائي~🍳;Stove~چولھو~🔥;Oven~تنور~🔥;Fridge~فرج~🧊;Freezer~فريزر~🧊;Mixer~مڪسر~🌀;Grinder~گھِرڻ~⚙️;Blender~بلينڊر~🌀;Toaster~ٽوسٽر~🍞;Water filter~پاڻي فلٽر~💧;Sink~ٽپالي~🚰;Tap~نل~🚰;Bucket~بالٽي~🪣;Mug~مگ~🍵;Jug~جڳ~🏺;Bottle~بوتل~🍾;Jar~مرتبان~🫙;Tray~ٽري~🍽️;Basket~ٽوڪري~🧺;Dustbin~ڪچري دان~🗑️;Broom~ٻوھاري~🧹;Mop~پوچا~🧽;Soap~صابڻ~🧼;Detergent~ڌوٻي جو صابڻ~🧴;Sponge~اسفنج~🧽;Cloth~ڪپڙو~🧺;Table cloth~ميز پوش~🍽️;Napkin~رومال~🧻;Apron~اپرون~🥼;Grater~ڪدوڪس~🧀;Peeler~ڇلڻ وارو~🥕;Rolling pin~بيلڻو~🥖;Sieve~ڇاڻي~🫗;Mortar~ڪوٽڻو~🥣;Pestle~موسل~🥣;Matchbox~ماچس~🔥;Lighter~لائٽر~🔥;Candle~ميڻ بتي~🕯️;Cook~پچائڻ~👨‍🍳;Boil~اُبالڻ~♨️;Fry~تَلڻ~🍳;Bake~سيڪڻ~🥖;Roast~ڀُڃڻ~🔥;Grill~گرِل ڪرڻ~🍖;Steam~ٻاڦ ڏيڻ~♨️;Stir~هلائڻ~🥄;Mix~ملائڻ~🥣;Whisk~ڦينٽڻ~🥄;Beat~زور سان ملائڻ~🥣;Knead~مَلَڻ~🫓;Roll~بيلڻ~🥖;Cut~ڪٽڻ~🔪;Chop~ڪٽڻ~🔪;Slice~ڪٽڻ~🍞;Peel~ڇلڻ~🥕;Grate~ڪدوڪس ڪرڻ~🧀;Crush~ڪُٽڻ~🧄;Grind~پيھڻ~⚙️;Mash~مَٽَڻ~🥔;Strain~ڇاڻڻ~🫗;Pour~اُڇلڻ~🫗;Serve~کارائڻ~🍽️;Taste~چکڻ~👅;Season~مصالحو وجهڻ~🧂;Sprinkle~ڇٽڪو~🧂;Spread~پکيڙڻ~🧈;Grease~تيل لڳائڻ~🛢️;Heat~گرم ڪرڻ~🔥;Cool~ٿڌو ڪرڻ~🧊;Freeze~ڄمائڻ~🧊;Melt~ڳرڻ~💧;Thaw~ڳرڻ~💧;Wash~ڌوئڻ~🧼;Clean~صاف ڪرڻ~✨;Dry~سڪائڻ~🌬️;Cover~ڍڪڻ~🥘;Uncover~کولڻ~🥘;Stir fry~تيز تَلڻ~🍳;Deep fry~گهڻو تَلڻ~🍟;Simmer~آهستي اُبالڻ~♨️;Toss~اُڇلڻ~🥗;Garnish~سينگارڻ~🌿;Decorate~سينگارڻ~🎀;Wrap~ويڙهڻ~🌯;Fill~ڀرڻ~🥟;Stuff~ڀرڻ~🥟;Shape~شڪل ڏيڻ~🥟;Cook rice~چانور پچائڻ~🍚;Make tea~چانهه ٺاهڻ~🍵",
  "Education — تعليم": "School~اسڪول~🏫;Classroom~ڪلاس روم~🏫;Teacher~استاد~👨‍🏫;Student~شاگرد~🎒;Headmaster~هيڊ ماستر~👨‍💼;Principal~پرنسپال~👩‍💼;Class monitor~ڪلاس مانيٽر~🧑‍🎓;Prefect~پريفيڪٽ~🎖️;Desk~ڊيسڪ~🪑;Bench~بينچ~🪑;Blackboard~ڪارو بورڊ~⬛;Whiteboard~اڇو بورڊ~⬜;Chalk~چاڪ~🖍️;Duster~ڊسٽر~🧽;Marker~مارڪر~🖊️;Pointer~پوائنٽر~👉;Register~رجسٽر~📒;Attendance~حاضري~✅;Roll call~حاضري ڪوٺ~📢;Homework~گهر جو ڪم~📝;Classwork~ڪلاس جو ڪم~📖;Test~ٽيسٽ~📝;Exam~امتحان~📄;Result~نتيجو~📊;Marks~نمبر~💯;Grade~گريڊ~🏅;Certificate~سرٽيفڪيٽ~🏆;Prize~انعام~🎁;Bell~گھنٽي~🔔;Assembly~اسيمبلي~🧑‍🤝‍🧑;Prayer~دعا~🤲;National anthem~قومي ترانو~🇵🇰;Period~پيريڊ~⏰;Break~وقفو~☕;Lunch break~کاڌي جو وقفو~🍱;Play time~کيڏڻ جو وقت~⚽;Library~ڪتب خانو~📚;Laboratory~ليبارٽري~🧪;Playground~ميدان~🏟️;Toilet~ٽوائليٽ~🚻;Water cooler~پاڻي ڪولر~🚰;Corridor~راهداري~🚶;Stairs~ڏاڪڻيون~🪜;Gate~دروازو~🚪;Boundary wall~ڀت~🧱;Be on time~وقت تي اچو~⏰;Keep silence~خاموش رهو~🤫;Raise your hand~هٿ مٿي ڪريو~🙋;Stand up~بيهو~🧍;Sit down~ويهو~🪑;Open your book~ڪتاب کوليو~📖;Close your book~ڪتاب بند ڪريو~📕;Do your homework~گهر جو ڪم ڪريو~📝;Bring your bag~ٿيلهو آڻيو~🎒;Wear uniform~يونيفارم پائيو~👕;Keep clean~صفائي رکو~✨;Do not run~نه ڊوڙو~🚫;Do not fight~نه وڙهو~🚫;Do not litter~ڪچرو نه اڇلايو~🗑️;Respect teachers~استاد جو احترام ڪريو~🙏;Help classmates~هم ڪلاسين جي مدد ڪريو~🤝;Share books~ڪتاب ونڊيو~📚;Ask questions~سوال پڇو~❓;Listen carefully~ڌيان سان ٻڌو~👂;Follow rules~قانون مڃو~✅;English~انگريزي~🔤;Urdu~اردو~📖;Sindhi~سنڌي~📖;Arabic~عربي~📖;Mathematics~رياضي~➗;Science~سائنس~🔬;Islamiat~اسلاميات~🕌;Social Studies~سماجي علم~🌍;History~تاريخ~📜;Geography~جاگرافي~🗺️;Civics~شهريت~🏛️;Economics~معاشيات~💰;Biology~حياتيات~🧬;Chemistry~ڪيميا~🧪;Physics~طبيعيات~⚛️;Computer Science~ڪمپيوٽر سائنس~💻;Drawing~چترڪاري~🎨;Art~فن~🎭;Music~موسيقي~🎵;Physical Education~جسماني تعليم~🏃;PT~پي ٽي~🏃;Library period~ڪتب خاني جو پيريڊ~📚;Lab period~ليبارٽري پيريڊ~🧪;Recess~وقفو~☕;Break time~آرام جو وقت~🍱;Assignment~اسائنمنٽ~📄;Project~پروجيڪٽ~📁;Presentation~پريزنٽيشن~🎤;Quiz~ڪوئز~❓;Final exam~آخري امتحان~📄;Mid-term~وچ مدي وارو امتحان~📄;Practical~عملي~🧪;Viva~زباني~🗣️;Percentage~في سيڊ~📊;Pass~پاس~✅;Fail~فيل~❌;Distinction~امتياز~🥇;Position~پوزيشن~🥇;Roll number~رول نمبر~🔢;Admission~داخلا~🎓;Fee~فيس~💵;Uniform~يونيفارم~👕;Timetable~ٽائيم ٽيبل~📅;Syllabus~نصاب~📖;Textbook~درسي ڪتاب~📖;Notebook~ڪاپي~📓;Diary~ڊائري~📔;Scholarship~اسڪالرشپ~🎓;Good morning, sir~صبح بخير، سر~🌅;Good morning, ma'am~صبح بخير، ميڊم~🌅;May I come in?~ڇا مان اندر اچان؟~🚪;Yes, come in~ها، اندر اچو~✅;Please sit down~مهرباني ڪري ويهو~🪑;Thank you, sir~مهرباني سر~🙏;Page number ten~صفحو نمبر ڏهه~📖;Read this line~هي سٽ پڙهو~📖;Repeat after me~مون کان پوءِ ورجايو~🔁;Very good~تمام سٺو~👍;Well done~شاباس~👏;Excellent~شاندار~🌟;Try again~ٻيهر ڪوشش ڪريو~🔁;I don't understand~مون کي سمجهه ۾ نه آيو~❓;Please explain again~مهرباني ڪري ٻيهر سمجهائو~🗣️;Can you help me?~ڇا توهان مدد ڪري سگهو ٿا؟~🤝;Yes, of course~ها، ضرور~✅;What is this?~هي ڇا آهي؟~❓;What is the meaning?~مطلب ڇا آهي؟~🔤;How do you spell it?~اهو ڪيئن لکبو؟~🔤;Please write on board~بورڊ تي لکو~⬛;May I go to the toilet?~ڇا مان ٽوائليٽ وڃان؟~🚻;May I drink water?~ڇا مان پاڻي پيان؟~🚰;May I go out?~ڇا مان ٻاهر وڃان؟~🚪;Please give me a pen~مهرباني ڪري قلم ڏيو~🖊️;My pen is finished~منهنجو قلم ختم ٿي ويو~❌;Can I borrow a pencil?~ڇا مان پينسل اُڌارو وٺان؟~✏️;Sure, here you are~ضرور، وٺو~✅;Whose book is this?~هي ڪنهن جو ڪتاب آهي؟~📖;It is my book~هي منهنجو ڪتاب آهي~📖;Sorry, I am late~معاف ڪجو، مان دير سان آيو~😔;Please forgive me~مهرباني ڪري معاف ڪجو~🙏;Homework done?~گهر جو ڪم ٿيو؟~📝;Yes, sir~ها، سر~✅;No, sir~نه، سر~❌;Submit your copy~پنهنجي ڪاپي ڏيو~📓;Show me your copy~پنهنجي ڪاپي ڏيکاريو~📓;Goodbye, sir~خداحافظ، سر~👋;See you tomorrow~سڀاڻي ملنداسين~👋;Have a nice day~سٺو ڏينهن گذري~🌞;Take care~پاڻ سنڀاليو~🤗;Please be quiet~مهرباني ڪري خاموش رهو~🤫;Line up~قطار ۾ بيهو~🧍;Wash your hands~هٿ ڌوئو~🧼;Pack your bag~پنهنجو ٿيلهو ٺاهيو~🎒;Bell is ringing~گھنٽي وڄي رهي آهي~🔔;Class is over~ڪلاس ختم ٿيو~🏁;See you next week~اڳئين هفتي ملنداسين~📅",
};

/* Booklet audit — duplicates removed:
   • Base booklet is exactly the 20 topics below (425 words + MORE added).
   • New Part 2/3 topics below remain, each once only, labeled NEW.
   • A duplicate copy of any topic (same title) is dropped, and duplicate
     entries WITHIN the same topic (same English entry) are dropped.
   • Cross-topic repeats that belong to topic learning are kept
     (e.g. Apple in A to Z and in Fruits). */
const BOOKLET_BASE_TITLES = [
  "A to Z — Apple to Zoo", "Vegetables — ڀاڄيون", "Fruits — ميوا", "Things — شيون",
  "Family Relationship — خاندان", "Feminine and Masculine", "Singular and Plural",
  "School Material Names", "Verbs — فعل", "Nouns — اسم", "Adverbs and Parts of Speech",
  "Second and Third Forms", "Regular Speaking Sentences", "This That These Those",
  "My Our Your — Possessive", "12 Tenses Basics", "Sentence Types — Simple Sentences",
  "Animals — Wild and Pet", "Birds Names — پکي", "Human Body — جسم جا حصا",
];
const BOOKLET_NEW_TITLES = [
  // Topics 21–34 first, right after the 20 base topics, so numbering matches
  "21. Colours & Shapes — رنگ ۽ شڪلون", "22. Numbers & Counting — انگ ۽ ڳڻپ",
  "23. Days, Months & Time — ڏينهن، مهينا ۽ وقت", "24. Weather & Nature — موسم ۽ فطرت",
  "25. Food & Drinks — کاڌو ۽ پيئڻ", "26. Occupations — ڪم ۽ پيشا",
  "27. Places & Transport — جاءِ ۽ سفر", "28. Opposite Words — مخالف لفظ",
  "29. Action Words — Extra Verbs", "30. Feelings & Emotions — جذبا ۽ احساس",
  "31. Sports & Games — رانديون ۽ راند", "32. Clothes & Accessories — ڪپڙا ۽ سامان",
  "33. Prepositions — حرف جر", "34. Good Manners & Daily Routine — سٺا اخلاق ۽ روزاني ڪم",
  // Remaining Part 2/3 topics
  "Verbs — فعل (Part 2)", "Adjectives — صفت", "Animals — جانور", "Body — جسم",
  "Education — تعليم", "Health — صحت", "City — شهر", "Home — گهر",
  "Verbs — فعل (Part 3)", "Adjectives — صفت (Part 3)",
  "Animals — جانور (Part 3)", "Birds — پکي (Part 2)", "Things — شيون (Part 2)",
  "Family — خاندان (Part 2)", "Question Words — سوال",
  // Topics 35–64 new numbered topics (merged ones are in BOOKLET_MERGED_35_64)
  "35. Musical Instruments — ساز ۽ موسيقي",
  "37. Grammar — Pronouns & Conjunctions — ضمير ۽ حرف عطف",
  "39. Sight Words & Common Words — عام لفظ",
  "40. Good Habits & Safety — سٺيون عادتون ۽ حفاظت",
  "41. Flowers & Plants — گل ۽ ٻوٽا",
  "42. Insects & Small Creatures — ڪيڙا ۽ ننڍا جاندار",
  "43. Tools & Hardware — اوزار ۽ هٿيار",
  "44. Vehicles & Machines — گاڏيون ۽ مشينون",
  "45. Face & Body Actions — چهرو ۽ جسم جا عمل",
  "46. Computer & Technology — ڪمپيوٽر ۽ ٽيڪنالاجي",
  "47. Animal Sounds & Homes — جانورن جون آوازون ۽ گهر",
  "49. Market & Shopping — بازار ۽ خريداري",
  "50. Travel & Directions — سفر ۽ رستا",
  "52. Festivals & Celebrations — تيوهار ۽ خوشيون",
  "54. Farm & Village Words — فارم ۽ ڳوٺ جا لفظ",
  "55. Sea & Ocean Words — سمنڊ ۽ ساگر جا لفظ",
  "56. Space & Planets — خلا ۽ سيارا",
  "58. Story Words & Fairy Tale Characters — ڪهاڻيءَ جا لفظ ۽ پريون",
  "60. Water & Electricity — پاڻي ۽ بجلي",
  "63. Community Helpers & Safety — سماجي مددگار ۽ حفاظت",
  // Topics 65–94 new numbered topics (merged ones are in BOOKLET_MERGED_65_94)
  "67. Office & Work Words — آفيس ۽ ڪم جا لفظ",
  "68. Money & Banking Words — پئسا ۽ بينڪ جا لفظ",
  "69. Books & Reading Words — ڪتاب ۽ پڙهڻ جا لفظ",
  "83. General Knowledge — عام ڄاڻ",
  "84. Science Words — سائنس جا لفظ",
  "85. Math Words — رياضي جا لفظ",
  "87. Pakistan & Sindh — پاڪستان ۽ سنڌ",
  "89. Islamic Words — اسلامي لفظ",
  // Topics 101–112 new numbered topics (107–112 supplied twice, added once)
  "101. English Proverbs — انگريزي چوڻيون",
  "102. Synonyms — هم معنيٰ لفظ",
  "103. Antonyms — مخالف لفظ (Part 2)",
  "104. Homophones — هم آواز لفظ",
  "105. Phrasal Verbs — جملا ۽ فقرا",
  "106. Sentence Making — جملو ٺاهڻ",
  "107. Contractions — گڏيل لفظ",
  "108. Prefixes & Suffixes — اڳياڙيون ۽ پڇاڙيون",
  "109. Silent Letters — خاموش اکر",
  "110. Confusing Words — ڳولهاڻ لفظ",
  "111. Grammar — Prepositions of Time & Place — حرف جر",
  "112. Story Writing Prompts — ڪهاڻي لکڻ جا موضوع",
];
const normKey = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");
export const BOOKLET: BookletTopic[] = (() => {
  const firstByTitle = new Map<string, BookletTopic>();
  for (const t of BOOKLET_RAW) {
    const key = normKey(t.title);
    if (!firstByTitle.has(key)) firstByTitle.set(key, t); // duplicate topic copies removed
  }
  const pick = (titles: string[], isNew: boolean) =>
    titles.flatMap((title) => {
      const t = firstByTitle.get(normKey(title));
      if (!t) return [];
      const seen = new Set<string>();
      const keep = (it: BookletTopic["items"][number]) => {
        const key = normKey(it.e);
        if (!key || seen.has(key)) return false; // duplicate entry within same topic removed
        seen.add(key);
        return true;
      };
      const items = t.items.filter(keep);
      const extraRaw = [!isNew ? BOOKLET_MORE[title] : BOOKLET_MERGED[title], BOOKLET_MERGED_35_64[title], BOOKLET_MERGED_65_94[title]].filter(Boolean).join(";");
      if (extraRaw) {
        // MORE / merged 21–34 words into the SAME topic, deduplicated, marked NEW
        for (const x of extraRaw.split(";")) {
          const [e, s, p] = x.split("~");
          const it = { e: e.trim(), s: s.trim(), p: (p || "⭐").trim(), added: true };
          const singular = normKey(it.e).replace(/s$/, "");
          if ([...seen].some((k) => k.replace(/s$/, "") === singular)) continue; // Shoe/Shoes etc.
          if (keep(it)) items.push(it);
        }
      }
      return [{ ...t, isNew, items }];
    });
  return [...pick(BOOKLET_BASE_TITLES, false), ...pick(BOOKLET_NEW_TITLES, true)];
})();
export const BOOKLET_BASE_TOPIC_COUNT = BOOKLET.filter((t) => !t.isNew).length;
export const BOOKLET_BASE_WORD_COUNT = BOOKLET.filter((t) => !t.isNew).reduce((s, t) => s + t.items.length, 0);
export const BOOKLET_BASE_ADDED_COUNT = BOOKLET.filter((t) => !t.isNew).reduce((s, t) => s + t.items.filter((it) => it.added).length, 0);
export const BOOKLET_BASE_ORIGINAL_COUNT = BOOKLET_BASE_WORD_COUNT - BOOKLET_BASE_ADDED_COUNT;
export const BOOKLET_NEW_TOPIC_COUNT = BOOKLET.filter((t) => t.isNew).length;
export const BOOKLET_NEW_WORD_COUNT = BOOKLET.filter((t) => t.isNew).reduce((s, t) => s + t.items.length, 0);

const BOOKLET_SCHEDULE: [string, string][] = [
  ["Day 1", "A to Z — Apple to Zoo + Vegetables — ڀاڄيون"],
  ["Day 2", "Fruits — ميوا + Things — شيون"],
  ["Day 3", "Family Relationship — خاندان + Feminine and Masculine"],
  ["Day 4", "Singular and Plural + School Material Names"],
  ["Day 5", "Verbs — فعل + Nouns — اسم"],
  ["Day 6", "Adverbs and Parts of Speech + Second and Third Forms"],
  ["Day 7", "Regular Speaking Sentences + This That These Those"],
  ["Day 8", "My Our Your — Possessive + 12 Tenses Basics"],
  ["Day 9", "Sentence Types — Simple Sentences + Animals — Wild and Pet"],
  ["Day 10", "Birds Names — پکي + Human Body — جسم جا حصا"],
  ["Day 11", "21. Colours & Shapes + 22. Numbers & Counting"],
  ["Day 12", "23. Days, Months & Time + 24. Weather & Nature"],
  ["Day 13", "25. Food & Drinks + 26. Occupations"],
  ["Day 14", "27. Places & Transport + 28. Opposite Words"],
  ["Day 15", "29. Action Words + 30. Feelings & Emotions"],
  ["Day 16", "31. Sports & Games + 32. Clothes & Accessories"],
  ["Day 17", "33. Prepositions + 34. Good Manners & Daily Routine"],
  ["Day 18", "Verbs — فعل (Part 2) + Adjectives — صفت"],
  ["Day 19", "Animals — جانور + Body — جسم"],
  ["Day 20", "Education — تعليم + Health — صحت"],
  ["Day 21", "City — شهر + Home — گهر"],
  ["Day 22", "Verbs — فعل (Part 3) + Adjectives — صفت (Part 3)"],
  ["Day 23", "Animals — جانور (Part 3) + Birds — پکي (Part 2)"],
  ["Day 24", "Things — شيون (Part 2) + Family — خاندان (Part 2)"],
  ["Day 25", "Question Words — سوال (+ 38. Question Words merged)"],
  ["Day 26", "35. Musical Instruments + 37. Grammar — Pronouns & Conjunctions"],
  ["Day 27", "39. Sight Words & Common Words + 40. Good Habits & Safety"],
  ["Day 28", "41. Flowers & Plants + 42. Insects & Small Creatures"],
  ["Day 29", "43. Tools & Hardware + 44. Vehicles & Machines"],
  ["Day 30", "45. Face & Body Actions + 46. Computer & Technology"],
  ["Day 31", "47. Animal Sounds & Homes + 49. Market & Shopping"],
  ["Day 32", "50. Travel & Directions + 52. Festivals & Celebrations"],
  ["Day 33", "54. Farm & Village Words + 55. Sea & Ocean Words"],
  ["Day 34", "56. Space & Planets + 58. Story Words & Fairy Tale Characters"],
  ["Day 35", "60. Water & Electricity + 63. Community Helpers & Safety"],
  ["Merged", "36+59 Kitchen → Things (Part 2) · 48+57+62 School → Education · 51 Health · 53 Shapes → 21 · 61 Weather → 24 · 64 Time → 23"],
  ["Day 36", "67. Office & Work + 68. Money & Banking"],
  ["Day 37", "69. Books & Reading + 83. General Knowledge"],
  ["Day 38", "84. Science + 85. Math"],
  ["Day 39", "87. Pakistan & Sindh + 89. Islamic Words"],
  ["Merged 65–94", "65 Sea → 55 · 66 Garden → 41 · 70 Feelings → 30 · 71+72 Days/Months → 23 · 73+94 Food/Cooking → 25 · 74 Family → Family (Part 2) · 75 Body → Body · 76 Verbs → Verbs (Part 2) · 77 Adjectives → Adjectives · 78 Nouns → Nouns · 79 Adverbs → Adverbs · 80 Conversations → Speaking Sentences · 81 Grammar → 37 · 82 Numbers → 22 · 86 Computer → 46 · 88 Story → 58 · 90 Manners → 34 · 91 Travel → 50 · 92 Health → Health · 93 Jobs → 26 Occupations"],
  ["Day 40", "101. English Proverbs + 102. Synonyms"],
  ["Day 41", "103. Antonyms (Part 2) + 104. Homophones"],
  ["Day 42", "105. Phrasal Verbs + 106. Sentence Making"],
  ["Day 43", "107. Contractions + 108. Prefixes & Suffixes"],
  ["Day 44", "109. Silent Letters + 110. Confusing Words"],
  ["Day 45", "111. Prepositions of Time & Place + 112. Story Writing Prompts"],
];

const shuffleArr = <T,>(arr: T[]): T[] => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

export function BookletSection(props: {
  speak: (text: string, kind: "en" | "sd", key: string) => void;
  speakBoth: (en: string, sd: string, key: string) => void;
  speaking: string;
  candidate?: Candidate;
  isAdmin: boolean;
  notifications: NotificationItem[];
  onSaveRecord: (topic: string, score: number, total: number) => void;
  onPassTopic: (topicIdx: number) => void;
  favs: Map<string, string>;
  onToggleFav: (word: string) => void;
}) {
  const [topicIdx, setTopicIdx] = useState<number | null>(null);
  const [flipped, setFlipped] = useState<number | null>(null);
  const [quiz, setQuiz] = useState<{ items: { e: string; s: string; p: string }[]; i: number; score: number; picked: string | null; done: boolean; doneAt: string } | null>(null);
  const [query, setQuery] = useState("");
  const [lockMsg, setLockMsg] = useState<string | null>(null);
  const [showCert, setShowCert] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState("");
  const topic = topicIdx === null ? null : BOOKLET[topicIdx];
  const totalWords = BOOKLET.reduce((s, t) => s + t.items.length, 0);
  const admitted = !!props.candidate?.admitted;
  const unlockedCount = props.isAdmin ? BOOKLET.length : admitted ? Math.min(BOOKLET.length, Math.max(1, props.candidate?.unlockedDay || 1)) : 1;
  const isLocked = (i: number) => i >= unlockedCount;
  const canTest = props.isAdmin || admitted;
  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const out: { ti: number; title: string; e: string; s: string; p: string; added?: boolean }[] = [];
    BOOKLET.forEach((t, ti) => t.items.forEach((it) => {
      if (it.e.toLowerCase().includes(q) || it.s.includes(query.trim())) out.push({ ti, title: t.title, ...it });
    }));
    return out;
  }, [query]);

  const refreshVoiceStatus = () => {
    if (!("speechSynthesis" in window)) { setVoiceStatus("❌ Speech not supported. Open in Chrome."); return 0; }
    const voices = window.speechSynthesis.getVoices();
    const uk = voices.filter((v) => /^en-GB/i.test(v.lang)).length;
    const en = voices.filter((v) => /^en/i.test(v.lang)).length;
    const sd = voices.filter((v) => /^sd/i.test(v.lang)).length;
    const ur = voices.filter((v) => /^ur/i.test(v.lang)).length;
    setVoiceStatus(voices.length === 0
      ? "⚠️ Total Voices: 0 — tap a test button, Internet ON ڪريو, Open in Chrome."
      : `✅ Total Voices: ${voices.length} — UK:${uk} EN:${en} SD:${sd} UR:${ur}`);
    return voices.length;
  };
  useEffect(() => {
    refreshVoiceStatus();
    if ("speechSynthesis" in window) window.speechSynthesis.onvoiceschanged = () => refreshVoiceStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const testVoice = (mode: "en" | "sd" | "both") => {
    refreshVoiceStatus();
    if (mode === "en") props.speak("Good morning. This is English UK voice.", "en", "vt-en");
    else if (mode === "sd") props.speak("صبح جو سلام. هي سنڌي آواز آهي.", "sd", "vt-sd");
    else props.speakBoth("Good morning", "صبح جو سلام", "vt-both");
  };
  const options = useMemo(() => {
    if (!topic || !quiz || quiz.done) return [];
    const w = quiz.items[quiz.i];
    const wrong = shuffleArr(topic.items.filter((x) => x.s !== w.s)).filter((x, i, a) => a.findIndex((y) => y.s === x.s) === i).slice(0, 3).map((x) => x.s);
    return shuffleArr([w.s, ...wrong]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topicIdx, quiz?.i, quiz?.done]);

  const startQuiz = () => {
    if (!topic || topicIdx === null) return;
    if (!canTest) {
      setLockMsg(props.candidate
        ? "🔒 Admission required first (ECE/KG Rs. 1,500). Contact 0341-3113193 — Owner Admitted ڪري ته test + سڀ topics day by day کلندا."
        : "🔒 Test لاءِ Candidate Login ڪريو ۽ admission (ECE/KG Rs. 1,500) وٺو. Contact: 0341-3113193");
      return;
    }
    setLockMsg(null); setShowCert(false);
    setQuiz({ items: shuffleArr(topic.items).slice(0, Math.min(20, topic.items.length)), i: 0, score: 0, picked: null, done: false, doneAt: "" });
  };
  const answerQuiz = (opt: string) => {
    if (!topic || !quiz || quiz.picked) return;
    const correct = opt === quiz.items[quiz.i].s;
    const score = quiz.score + (correct ? 1 : 0);
    setQuiz({ ...quiz, picked: opt, score });
    window.setTimeout(() => {
      if (quiz.i + 1 >= quiz.items.length) {
        setQuiz({ ...quiz, picked: null, score, done: true, doneAt: new Date().toLocaleString("en-GB") });
        props.onSaveRecord(`Booklet: ${topic.title}`, score, quiz.items.length);
        if (topicIdx !== null && score / quiz.items.length >= 0.7) props.onPassTopic(topicIdx);
      } else setQuiz({ ...quiz, picked: null, score, i: quiz.i + 1 });
    }, 850);
  };

  return (
    <section className="mt-6">
      <div className="rounded-[1.75rem] bg-gradient-to-br from-[#16a34a] via-[#0369a1] to-[#db2777] p-5 text-center text-white shadow-lg sm:p-7">
        <h1 className="text-[clamp(1.5rem,6vw,2.4rem)] font-extrabold leading-tight">📖 Booklet — Total Topics: {BOOKLET.length} • Total Words: {totalWords.toLocaleString()}</h1>
        <div className="mx-auto mt-3 flex max-w-2xl flex-col items-center gap-1.5 font-extrabold">
          <p className="rounded-full bg-white/20 px-4 py-1.5 ring-1 ring-white/50">
            <span className="sd" dir="rtl" lang="sd">اصل</span> Base Booklet: {BOOKLET_BASE_TOPIC_COUNT} Topics • {BOOKLET_BASE_ORIGINAL_COUNT.toLocaleString()} + <span className="sd" dir="rtl" lang="sd">نوان لفظ</span> NEW {BOOKLET_BASE_ADDED_COUNT.toLocaleString()} = {BOOKLET_BASE_WORD_COUNT.toLocaleString()} Words
          </p>
          <p className="rounded-full bg-white/20 px-4 py-1.5 ring-1 ring-white/50">
            <span className="sd" dir="rtl" lang="sd">نوان</span> Part 2/3 + Topics 21–112 (merged duplicates): {BOOKLET_NEW_TOPIC_COUNT} Topics • {BOOKLET_NEW_WORD_COUNT.toLocaleString()} Words
          </p>
          <p className="rounded-full bg-[var(--marigold)] px-4 py-1.5 text-[#4a3200] shadow">
            <span className="sd" dir="rtl" lang="sd">ڪل</span> Booklet Total: {BOOKLET_BASE_TOPIC_COUNT + BOOKLET_NEW_TOPIC_COUNT} Topics • {(BOOKLET_BASE_WORD_COUNT + BOOKLET_NEW_WORD_COUNT).toLocaleString()} Words
          </p>
          <p className="rounded-full bg-[#16a34a] px-3.5 py-1 text-sm shadow ring-1 ring-white/60">
            ✓ Duplicates Removed / <span className="sd" dir="rtl" lang="sd">نقل هٽايل</span>
          </p>
        </div>
        <p className="mt-2 font-bold">Class 1 to 10 • Pictures • Voice 🔊 • Tests • Certificate</p>
        <p className="font-extrabold">JOJO TUITION CENTER • 📞 0341-3113193</p>
        <p className="mx-auto mt-3 inline-block rounded-full bg-white/20 px-4 py-1.5 font-extrabold ring-1 ring-white/50">
          📚 Booklet words only — Words tab total is separate. Tap a topic below for flip cards.
        </p>
      </div>

      {props.notifications.length > 0 && <div className="mt-4"><NotificationsList notifications={props.notifications} /></div>}
      <div className="mt-4"><AdmissionBox candidate={props.candidate} /></div>

      <div className="mt-4 rounded-[1.75rem] bg-[var(--surface)] p-5 shadow-sm ring-1 ring-[var(--line)]">
        <h3 className="text-2xl font-extrabold">🔊 Voice Test</h3>
        <div className="mt-3 grid grid-cols-3 gap-2">
          <button onClick={() => testVoice("en")} className="rounded-2xl bg-[#16a34a] px-2 py-3 font-extrabold text-white shadow transition active:scale-95">🇬🇧 English UK</button>
          <button onClick={() => testVoice("sd")} className="rounded-2xl bg-[#db2777] px-2 py-3 font-extrabold text-white shadow transition active:scale-95">🇵🇰 Sindhi / Urdu</button>
          <button onClick={() => testVoice("both")} className="rounded-2xl bg-[#0369a1] px-2 py-3 font-extrabold text-white shadow transition active:scale-95">🔊 Both</button>
        </div>
        {voiceStatus && <p className="mt-3 font-bold" role="status">{voiceStatus}</p>}
      </div>

      <label className="mt-4 flex items-center gap-2 rounded-2xl bg-white px-4 ring-1 ring-[var(--line)]">
        <Search size={20} className="shrink-0 text-[var(--green)]" />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search booklet words… e.g. Mango / انب / طوطو"
          aria-label="Search booklet words" className="w-full bg-transparent py-3 font-semibold outline-none" />
        {query && <button onClick={() => setQuery("")} aria-label="Clear booklet search" className="shrink-0 rounded-full bg-[var(--green-soft)] p-1.5"><X size={15} /></button>}
      </label>
      {query.trim() && (
        <div className="mt-3">
          <p className="font-bold text-[var(--muted)]" role="status">{searchResults.length} booklet {searchResults.length === 1 ? "word" : "words"} found for “{query.trim()}”</p>
          {searchResults.length === 0 ? (
            <p className="mt-2 rounded-3xl bg-white px-5 py-6 text-center font-bold text-[var(--muted)] ring-1 ring-[var(--line)]">Booklet ۾ هي لفظ نه مليو.</p>
          ) : (
            <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {searchResults.slice(0, 60).map((r, i) => (
                <button key={`${r.ti}-${r.e}-${i}`}
                  onClick={() => {
                    if (isLocked(r.ti)) setLockMsg(`🔒 “${r.title}” locked آهي. Admission (ECE/KG Rs. 1,500) + day by day test pass ڪري unlock ڪريو. Contact: 0341-3113193`);
                    else { setLockMsg(null); setTopicIdx(r.ti); setFlipped(null); setQuiz(null); props.speakBoth(r.e, r.s, `bk-search-${i}`); }
                  }}
                  className={`rounded-3xl p-4 text-center ring-2 transition active:scale-[.98] ${isLocked(r.ti) ? "bg-slate-100 opacity-70 ring-slate-300" : "bg-white ring-[var(--line)]"}`}>
                  <span className="block text-4xl" aria-hidden="true">{isLocked(r.ti) ? "🔒" : r.p}</span>
                  {r.added && !isLocked(r.ti) && <span className="mt-1 inline-block rounded-full bg-[#db2777] px-2 py-0.5 text-[0.65rem] font-extrabold tracking-wide text-white shadow">NEW · <span className="sd" dir="rtl" lang="sd">نئون</span></span>}
                  <span className="mt-1 block font-extrabold leading-snug text-[#6d28d9] [overflow-wrap:anywhere]">{r.e}</span>
                  {!isLocked(r.ti) && <span className="sd block text-xl font-bold text-[var(--green-dark)] [overflow-wrap:anywhere]" dir="rtl" lang="sd">{r.s}</span>}
                  <span className="mt-1 block text-xs font-bold text-[var(--muted)] [overflow-wrap:anywhere]">{r.ti + 1}. {r.title}{isLocked(r.ti) ? " · 🔒 Locked" : ""}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <h3 className="mt-6 text-2xl font-extrabold">📚 Topics — Day by Day</h3>
      <p className="mt-1 font-bold text-[var(--muted)]">
        {props.isAdmin
          ? `👑 Admin View — سڀ ${BOOKLET.length} topics khulla آهن.`
          : admitted
            ? `✅ Admitted — ${unlockedCount} of ${BOOKLET.length} topics unlocked. Complete today's test (70%+) to unlock next topic.`
            : "🔒 Admission pending. Contact 0341-3113193. Only Topic 1 preview available."}
      </p>
      {lockMsg && <p className="pop mt-3 whitespace-pre-line rounded-2xl bg-red-50 px-4 py-3 font-bold text-red-700 ring-1 ring-red-200" role="status">{lockMsg}</p>}

      <div className="mt-3 space-y-2.5">
        {BOOKLET.map((t, i) => {
          const locked = isLocked(i);
          return (
          <button key={t.title} onClick={() => {
              if (locked) {
                setLockMsg(`🔒 Topic ${i + 1} “${t.title}” locked آهي.\n• Complete admission first (Rs. 1,500 ECE/KG)\n• Then unlock day by day by passing daily tests (70%+).\nContact: 0341-3113193`);
                return;
              }
              setLockMsg(null);
              setTopicIdx(topicIdx === i ? null : i); setFlipped(null); setQuiz(null); setShowCert(false);
              if (topicIdx !== i) window.setTimeout(() => document.getElementById("booklet-topic-detail")?.scrollIntoView({ behavior: "smooth" }), 80);
            }}
            aria-expanded={topicIdx === i}
            className={`flex w-full items-center gap-3 rounded-3xl px-4 py-3.5 text-left shadow-sm ring-1 transition active:scale-[.99] ${locked ? "bg-slate-100 opacity-70 ring-slate-300" : "bg-[var(--surface)] ring-[var(--line)]"}`}
            style={{ borderLeft: `6px solid ${locked ? "#94a3b8" : t.color}` }}>
            <span className="text-3xl" aria-hidden="true">{t.emoji}</span>
            <span className="min-w-0 flex-1">
              <span className="block text-lg font-extrabold leading-tight [overflow-wrap:anywhere]">
                {i + 1}. {t.title}
                {t.isNew && <span className="ml-2 inline-block rounded-full bg-[#db2777] px-2.5 py-0.5 align-middle text-xs font-extrabold text-white shadow">NEW · <span className="sd" dir="rtl" lang="sd">نئون</span></span>}
              </span>
              <span className="block text-sm font-bold text-[var(--muted)]">{t.items.length} words{t.items.some((it) => it.added) ? ` · +${t.items.filter((it) => it.added).length} NEW` : ""} · cards + voice + 20-MCQ test</span>
            </span>
            {locked
              ? <span className="flex shrink-0 items-center gap-1 font-extrabold text-slate-500"><Lock size={17} /> Locked</span>
              : <span className="flex shrink-0 items-center gap-1 font-extrabold text-[var(--green-dark)]">{t.items.length} words <ChevronDown className={`transition ${topicIdx === i ? "rotate-180" : ""}`} /></span>}
          </button>
          );
        })}
      </div>

      {topic && (
        <div id="booklet-topic-detail" className="pop mt-5 rounded-[1.75rem] bg-[var(--surface)] p-5 shadow-sm ring-1 ring-[var(--line)]">
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="min-w-0 flex-1 text-2xl font-extrabold [overflow-wrap:anywhere]">
              {topic.emoji} {topic.title}
              {topic.isNew && <span className="ml-2 inline-block rounded-full bg-[#db2777] px-2.5 py-0.5 align-middle text-xs font-extrabold text-white shadow">NEW · <span className="sd" dir="rtl" lang="sd">نئون</span></span>}
            </h3>
            <button onClick={startQuiz} className="rounded-full px-5 py-2.5 font-extrabold text-white shadow transition active:scale-95" style={{ background: topic.color }}>
              📝 Start Test ({Math.min(20, topic.items.length)} MCQs)
            </button>
            <button onClick={() => { setTopicIdx(null); setQuiz(null); }} className="flex items-center gap-1 rounded-full bg-white px-4 py-2.5 font-extrabold ring-1 ring-[var(--line)]">
              <X size={16} /> Close
            </button>
          </div>
          <p className="mt-1 font-bold text-[var(--muted)]">Tap card → flips &amp; speaks English, then Sindhi. Tap again → flips back. · {topic.items.length} words</p>

          {quiz && !quiz.done && (
            <div className="pop mt-4 rounded-[1.5rem] p-5 text-white" style={{ background: topic.color }}>
              <p className="font-extrabold">{topic.title} — Question {quiz.i + 1}/{quiz.items.length} · Score {quiz.score}</p>
              <p className="mt-2 text-center text-6xl" aria-hidden="true">{quiz.items[quiz.i].p}</p>
              <p className="mt-1 text-center text-2xl font-extrabold [overflow-wrap:anywhere]">
                <span className="sd" dir="rtl" lang="sd">لفظ جو سنڌي مطلب؟</span> {quiz.items[quiz.i].e}
              </p>
              <button onClick={() => props.speak(quiz.items[quiz.i].e, "en", "booklet-q")}
                className="mx-auto mt-2 flex items-center gap-1.5 rounded-full bg-white/20 px-4 py-2 font-extrabold ring-1 ring-white/50">
                <Volume2 size={16} /> Listen
              </button>
              <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {options.map((opt) => {
                  const isCorrect = opt === quiz.items[quiz.i].s;
                  const state = !quiz.picked ? "bg-white text-[var(--ink)]" : isCorrect ? "bg-[#16a34a] text-white" : opt === quiz.picked ? "bg-[#e11d48] text-white" : "bg-white text-[var(--ink)] opacity-50";
                  return (
                    <button key={opt} onClick={() => answerQuiz(opt)} dir="rtl" lang="sd"
                      className={`sd flex items-center justify-between gap-2 rounded-3xl px-5 py-3.5 text-right text-2xl font-semibold transition active:scale-[.98] ${state}`}>
                      <span className="[overflow-wrap:anywhere]">{opt}</span>
                      {quiz.picked && isCorrect && <Check size={22} className="shrink-0" />}
                      {quiz.picked && opt === quiz.picked && !isCorrect && <X size={22} className="shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
          {quiz?.done && (
            <div className="pop mt-4 rounded-[1.5rem] bg-[var(--green-soft)] p-6 text-center ring-1 ring-[var(--green)]">
              <Award size={46} className="mx-auto text-[var(--marigold)]" />
              <p className="mt-1 text-3xl font-extrabold">
                {quiz.score / quiz.items.length >= 0.7 ? "🎉 مبارڪ! پاس" : "💪 محنت ڪريو"} — {quiz.score}/{quiz.items.length} ({Math.round((quiz.score / quiz.items.length) * 100)}%)
              </p>
              <p className="font-bold text-[var(--muted)]">
                <b>{props.isAdmin ? "Nadeem (Admin)" : props.candidate?.name}</b> · {topic.title}<br />📅 {quiz.doneAt}
              </p>
              <p className="font-bold text-[var(--muted)]">Record saved ٿي ويو — My Test Records / Dashboard ۾ ڏسو.</p>
              {quiz.score / quiz.items.length >= 0.7 && (
                <p className="mt-1 font-extrabold text-[var(--green-dark)]">✅ Day unlocked! Next topic is now open.</p>
              )}
              <div className="mt-3 flex flex-wrap justify-center gap-2">
                {quiz.score / quiz.items.length >= 0.7 && (
                  <button onClick={() => setShowCert(!showCert)} className="rounded-full bg-gradient-to-r from-[#6d28d9] to-[#db2777] px-6 py-3 font-extrabold text-white shadow transition active:scale-95">🏅 Certificate</button>
                )}
                <button onClick={startQuiz} className="rounded-full bg-[var(--green)] px-6 py-3 font-extrabold text-white shadow transition active:scale-95">🔁 Retry Test</button>
              </div>
              {showCert && quiz.score / quiz.items.length >= 0.7 && (
                <CertificateView
                  name={props.isAdmin ? "Nadeem" : props.candidate?.name || "Candidate"}
                  father={props.candidate?.father} caste={props.candidate?.caste}
                  topic={topic.title} score={quiz.score} total={quiz.items.length}
                  date={quiz.doneAt} onClose={() => setShowCert(false)} />
              )}
            </div>
          )}

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {topic.items.map((it, ii) => {
              const isFlipped = flipped === ii;
              return (
                <div key={ii} className={`rounded-3xl p-4 text-center ring-2 transition ${isFlipped ? "bg-[var(--green-soft)] ring-[var(--green)]" : "bg-white ring-[var(--line)]"}`}>
                  <button onClick={() => {
                      if (isFlipped) { setFlipped(null); if ("speechSynthesis" in window) window.speechSynthesis.cancel(); }
                      else { setFlipped(ii); props.speakBoth(it.e, it.s, `bk-${topicIdx}-${ii}`); }
                    }}
                    className="w-full" aria-label={`${it.e} card`}>
                    <span className="block text-5xl leading-tight" aria-hidden="true">{isFlipped ? "🔊" : it.p}</span>
                    {it.added && <span className="mt-1 inline-block rounded-full bg-[#db2777] px-2 py-0.5 text-[0.65rem] font-extrabold tracking-wide text-white shadow">NEW · <span className="sd" dir="rtl" lang="sd">نئون</span></span>}
                    <span className="mt-1 block font-extrabold leading-snug text-[#6d28d9] [overflow-wrap:anywhere]">{it.e}</span>
                    <span className="sd block text-xl font-bold text-[var(--green-dark)] [overflow-wrap:anywhere]" dir="rtl" lang="sd">{it.s}</span>
                    <span className="mt-1 block text-xs font-bold text-[var(--muted)]">{isFlipped ? "Tap to flip back" : "tap to flip"}</span>
                  </button>
                  <div className="mt-2 flex justify-center gap-1.5">
                    <button onClick={() => props.speak(it.e, "en", `bk-en-${topicIdx}-${ii}`)}
                      className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-extrabold text-white ${props.speaking === `bk-en-${topicIdx}-${ii}` ? "bg-[var(--marigold)] !text-[#4a3200]" : "bg-[var(--green)]"}`}
                      aria-label={`Listen to ${it.e} in English`}>
                      <Volume2 size={13} /> English
                    </button>
                    <button onClick={() => props.speak(it.s, "sd", `bk-sd-${topicIdx}-${ii}`)}
                      className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-extrabold ring-1 ${props.speaking === `bk-sd-${topicIdx}-${ii}` ? "bg-[var(--marigold)] text-[#4a3200] ring-transparent" : "bg-white text-[var(--green-dark)] ring-[var(--green)]"}`}
                      aria-label={`Listen to Sindhi meaning of ${it.e}`}>
                      <Volume2 size={13} /> <span className="sd" dir="rtl" lang="sd">سنڌي</span>
                    </button>
                    <button onClick={() => props.onToggleFav(it.e)}
                      className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-extrabold ring-1 transition active:scale-95 ${props.favs.has(it.e) ? "bg-[var(--marigold)] text-[#4a3200] ring-transparent" : "bg-white text-[var(--green-dark)] ring-[var(--line)]"}`}
                      aria-label={props.favs.has(it.e) ? `Remove ${it.e} from favourites` : `Save ${it.e} as favourite`}
                      aria-pressed={props.favs.has(it.e)}>
                      <Star size={13} fill={props.favs.has(it.e) ? "currentColor" : "none"} /> {props.favs.has(it.e) ? "Saved" : "Favourite"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <p className="mt-4 flex items-center gap-2 font-bold text-[var(--muted)]"><Sparkles size={17} className="text-[var(--marigold)]" /> Designed by Nadeem Muhammed Sohu · JOJO TUITION CENTER · 03413113193</p>
        </div>
      )}

      <div className="mt-6 rounded-[1.75rem] bg-[var(--surface)] p-5 shadow-sm ring-1 ring-[var(--line)]">
        <h3 className="flex items-center gap-2 text-xl font-extrabold"><CalendarDays size={20} className="text-[var(--green)]" /> Test Schedule <span className="sd" dir="rtl" lang="sd">ٽيسٽ شيڊول</span></h3>
        <p className="sd font-semibold" dir="rtl" lang="sd">روز 2 ٽاپڪ پڙهو، ٻئي ڏينهن انهن جو ٽيسٽ ڏيو. آچر موڪل.</p>
        <div className="mt-2 overflow-hidden rounded-3xl ring-1 ring-[var(--line)]">
          {BOOKLET_SCHEDULE.map(([d, t], i) => (
            <div key={d} className={`flex flex-wrap gap-x-4 gap-y-0.5 px-4 py-2.5 font-semibold ${i % 2 ? "bg-white" : "bg-[var(--green-soft)]"}`}>
              <b className="w-16 shrink-0">{d}</b><span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{t}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export { GraduationCap };
