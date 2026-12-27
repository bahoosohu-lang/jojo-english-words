import { useEffect, useRef, useState, ReactNode, FormEvent } from "react";

const CFG = { apiKey: "AIzaSyBUW6gDpE1TlKtobhgVf7VlVGrQTSSwTHc", authDomain: "jojo-nthp.firebaseapp.com", projectId: "jojo-nthp", appId: "1:94938294367:web:28f9f18cd5ac6f95f953ea" };
const OWNER = "owner@jojo-asf.com";
const DOMAIN = "@jojo-words.com";
const w = window as any;
let db: any;

const script = (src: string) => new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
async function connect() {
  const base = "https://www.gstatic.com/firebasejs/10.12.2/firebase-";
  await script(base + "app-compat.js"); await script(base + "firestore-compat.js"); await script(base + "auth-compat.js");
  w.firebase.initializeApp(CFG); db = w.firebase.firestore();
  await Promise.race([db.enablePersistence().catch(() => {}), new Promise(r => setTimeout(r, 4000))]);
}
const col = (n: string) => db.collection("words_" + n);
const list = async (n: string) => (await col(n).get()).docs.map((d: any) => ({ id: d.id, ...d.data() })).sort((a: any, b: any) => a.at - b.at);
// offline writes are queued, so do not wait for ever
const save = (p: Promise<unknown>) => Promise.race([p, new Promise(r => setTimeout(r, 3000))]);
const add = async (n: string, value: any) => { const ref = col(n).doc(); await save(ref.set({ value, at: Date.now() })); return ref.id; };
const idOf = async (name: unknown) => "n" + Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(name).trim().toLowerCase().replace(/\s+/g, " "))))).slice(0, 12).map(b => b.toString(16).padStart(2, "0")).join("");
const profile = (v: any) => ({ ...v, father: v.father || "", cls: v.cls || "", mobile: v.mobile || "", dob: "", caste: "", cnic4: "", avatar: "🎓", color: "#0a7a4b", joinDate: stamp().date });
const session = () => JSON.parse(sessionStorage.getItem("jw-session") || "null");
export const signOut = async () => { await w.firebase.auth().signOut(); sessionStorage.removeItem("jw-session"); location.reload(); };
const stamp = () => ({ date: new Date().toLocaleDateString("en-GB"), time: new Date().toLocaleTimeString("en-US") });

// The app calls fetch("actions"); answer those calls from the database
const realFetch = window.fetch.bind(window);
window.fetch = async (input: any, init?: any) => {
  if (input !== "actions") return realFetch(input, init);
  const reply = (body: unknown) => new Response(JSON.stringify(body), { headers: { "content-type": "application/json" } });
  try {
    const { action, args } = JSON.parse(init.body);
    let { collection: n, id, value } = args;
    const s = session();
    if (n === "favourites" && s?.candidateId) n = "fav_" + s.candidateId;
    if (action === "records.list") {
      if (s?.kind !== "admin" && n === "candidates") { const d = await col(n).doc(s.candidateId).get(); return reply({ data: { records: d.exists ? [{ id: d.id, ...d.data() }] : [] } }); }
      if (s?.kind !== "admin" && n === "testRecords") return reply({ data: { records: (await col(n).where("value.candidateId", "==", s.candidateId).get()).docs.map((d: any) => ({ id: d.id, ...d.data() })).sort((a: any, b: any) => a.at - b.at) } });
      return reply({ data: { records: await list(n) } });
    }
    if (action === "records.create") {
      id = await add(n, value);
      const m = String(value.topic).match(/^10000 Words · Level (\d)/);
      if (n === "testRecords" && s?.kind === "candidate" && m && value.total >= 10 && value.score / value.total >= 0.7) {
        const ref = col("candidates").doc(s.candidateId); const c = (await ref.get()).data()?.value;
        const nx = "L" + (Number(m[1]) + 1); const open: string[] = c?.open || [];
        if (c && Number(m[1]) < 4 && open.includes("L" + m[1]) && !open.includes(nx)) { await save(ref.set({ value: { open: [...open, nx] } }, { merge: true })); sessionStorage.setItem("jw-levels", JSON.stringify([...open, nx])); alert("🎉 Level " + (Number(m[1]) + 1) + " کلي ويو. page refresh ڪريو."); }
      }
      if (n === "testRecords") await add("chatMessages", { name: value.candidate, avatar: "🏆", color: "#0369a1", role: "candidate", text: `ٽيسٽ رزلٽ: ${value.topic} — ${value.score}/${value.total} (${Math.round(value.score / Math.max(1, value.total) * 100)}%)`, ...stamp() });
    }
    if (action === "records.replace" && n === "candidates" && s?.kind !== "admin") { delete value.open; }
    if (action === "records.replace") await save(col(n).doc(id).set({ value }, { merge: true }));
    if (action === "records.delete") {
      if (n === "chatMessages" && s?.kind !== "admin") return reply({ error: "صرف ايڊمن چيٽ ڊاهي سگهي ٿو" });
      await save(col(n).doc(id).delete());
    }
    return reply({ data: { id, record: { id, value } } });
  } catch (e: any) { return reply({ error: e?.message || "Database error" }); }
};

const box = "w-full rounded-xl border border-gray-300 p-3 text-black";
const btn = "rounded-xl bg-emerald-700 px-4 py-2 font-bold text-white";
const flat = (r: any) => ({ ...r.value, id: r.id, at: r.at });

async function report(c: any) {
  const win = window.open("", "_blank"); if (!win) return alert("Pop-up جي اجازت ڏيو");
  const rec = (await list("testRecords")).map(flat).filter((r: any) => r.candidateId === c.id);
  const esc = (t: unknown) => String(t ?? "").replace(/[<>&]/g, x => `&#${x.charCodeAt(0)};`);
  const avg = rec.length ? Math.round(rec.reduce((s: number, r: any) => s + r.score / Math.max(1, r.total) * 100, 0) / rec.length) : 0;
  win.document.write(`<meta charset="utf-8"><title>${esc(c.name)} - Report</title><style>body{font-family:sans-serif;padding:24px}table{width:100%;border-collapse:collapse}td,th{border:1px solid #999;padding:6px}</style><h2>Performance Report — ڪارڪردگي رپورٽ</h2><p><b>${esc(c.name)}</b> s/o ${esc(c.father)} · ${esc(c.cls)} · ${esc(c.mobile)} · ${esc(c.status)}</p><p>Tests: ${rec.length} · Average: ${avg}%</p><table><tr><th>Topic</th><th>Score</th><th>Date</th></tr>${rec.map((r: any) => `<tr><td>${esc(r.topic)}</td><td>${r.score}/${r.total}</td><td>${esc(r.date)}</td></tr>`).join("")}</table>`);
  win.document.close(); setTimeout(() => win.print(), 500);
}

const ITEMS = [["L1", "Level 1"], ["L2", "Level 2"], ["L3", "Level 3"], ["L4", "Level 4"], ["thousand", "1000 Words"], ["verbs", "Verbs"], ["booklet", "Booklet"], ["sindhi", "سنڌي"]];
function Owner() {
  const [open, setOpen] = useState(true);
  const [rows, setRows] = useState<any[]>([]);
  const load = async () => setRows((await list("candidates")).map(flat));
  useEffect(() => { load(); }, []);
  const patch = async (c: any, p: any) => { const { id, at, ...v } = c; await save(col("candidates").doc(id).set({ value: { ...v, ...p } }, { merge: true })); load(); };
  const enrol = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const form = e.currentTarget; const { password, ...v } = Object.fromEntries(new FormData(form)) as any;
    if (password.length < 6) return alert("6 اکرن جو پاسورڊ لکو");
    const id = await idOf(v.name);
    if (rows.some(r => r.id === id)) return alert("هي نالو اڳ ۾ داخل آهي");
    try {
      const side = (w.firebase.apps.find((a: any) => a.name === "side") || w.firebase.initializeApp(CFG, "side")).auth();
      await side.setPersistence("none");
      await side.createUserWithEmailAndPassword(id + DOMAIN, password);
      await save(col("candidates").doc(id).set({ value: profile({ ...v, status: "Active", admitted: true, open: [] }), at: Date.now() }));
      form.reset(); load();
    } catch (x: any) { alert("Error: " + (x.code || x.message)); }
  };
  const clearChat = async () => { if (!confirm("سڄي چيٽ ڊاهيون؟")) return; await Promise.all((await list("chatMessages")).map((m: any) => save(col("chatMessages").doc(m.id).delete()))); location.reload(); };
  if (!open) return <button className={btn + " fixed bottom-4 left-4 z-50"} onClick={() => setOpen(true)}>👑 Owner</button>;
  return (
    <div className="fixed inset-0 z-50 overflow-auto bg-white p-4 text-black">
      <div className="mx-auto max-w-2xl space-y-3">
        <div className="flex flex-wrap gap-2">
          <button className={btn} onClick={() => setOpen(false)}>ايپ ۽ چيٽ</button>
          <button className={btn} onClick={clearChat}>Clear Chat</button>
          <button className={btn} onClick={async () => { const p = prompt("نئون آنر پاسورڊ (گهٽ ۾ گهٽ 8 اکر)"); if (p && p.length >= 8) { await w.firebase.auth().currentUser.updatePassword(p).then(() => alert("بدلجي ويو"), () => alert("Sign out ڪري ٻيهر اندر اچي ڪوشش ڪريو")); } }}>منهنجو پاسورڊ</button>
          <button className={btn} onClick={signOut}>Sign out</button>
        </div>
        <form onSubmit={enrol} className="space-y-2 rounded-2xl border p-3">
          <h2 className="font-bold">نئين انرولمينٽ</h2>
          {[["name", "نالو"], ["father", "پيءُ جو نالو"], ["cls", "ڪلاس"], ["mobile", "موبائل"], ["password", "پاسورڊ"]].map(([k, l]) => <input key={k} name={k} placeholder={l} required className={box} />)}
          <button className={btn}>داخل ڪريو</button>
        </form>
        {["Active", "Inactive"].map(st => (
          <section key={st}>
            <h2 className="font-bold">{st} ({rows.filter(r => r.status === st).length})</h2>
            {rows.filter(r => r.status === st).map(c => (
              <div key={c.id} className="my-2 rounded-2xl border p-3">
                <p className="font-bold">{c.name} · {c.cls} · {c.mobile}</p>
                <div className="mt-2 grid grid-cols-2 gap-1">{ITEMS.map(([k, label]) => { const on = (c.open || []).includes(k); return <button key={k} className={"rounded-lg border p-2 font-bold " + (on ? "bg-emerald-700 text-white" : "bg-gray-100 text-black")} onClick={() => patch(c, { open: on ? c.open.filter((x: string) => x !== k) : [...(c.open || []), k], admitted: true, status: "Active" })}>{label}: {on ? "Active ✅" : "🔒 Active ڪريو"}</button>; })}</div>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button className={btn} onClick={() => patch(c, st === "Active" ? { status: "Inactive" } : { status: "Active", admitted: true })}>{st === "Active" ? "Inactive ڪريو" : "Active ڪريو"}</button>
                  <button className={btn} onClick={() => alert("Firebase → Authentication → Users ۾ " + c.id + DOMAIN + " ڊليٽ ڪريو، پوءِ Add user سان ساڳي email ۽ نئون پاسورڊ وجهو")}>پاسورڊ</button>
                  <button className={btn} onClick={() => report(c)}>PDF رپورٽ</button>
                </div>
              </div>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}

export default function Gate({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [msg, setMsg] = useState("");
  const [tab, setTab] = useState(0);
  const busy = useRef(false);
  const [s, setS] = useState<any>(null);
  useEffect(() => { const slow = setTimeout(() => setMsg("ڳنڍجڻ ۾ دير ٿي رهي آهي. انٽرنيٽ چيڪ ڪريو، ٻيا ٽيب بند ڪري page ٻيهر کوليو."), 20000); connect().then(() => {
    w.firebase.auth().onAuthStateChanged(async (u: any) => {
      let next: any = null;
      try {
        if (u?.email === OWNER) next = { kind: "admin" };
        else if (u?.email?.endsWith(DOMAIN)) {
          const id = u.email.split("@")[0];
          const c = (await col("candidates").doc(id).get()).data()?.value;
          if (c?.status === "Active") { next = { kind: "candidate", candidateId: id }; sessionStorage.setItem("jw-levels", JSON.stringify(c.open || [])); }
          else setMsg("داخلا اڃا نه ملي آهي. آنر سان رابطو ڪريو");
        }
      } catch { setMsg("Database تائين رسائي نه ٿي"); }
      if (next) sessionStorage.setItem("jw-session", JSON.stringify(next)); else sessionStorage.removeItem("jw-session");
      if (next?.kind !== "candidate") sessionStorage.removeItem("jw-levels");
      if (busy.current) return;
      clearTimeout(slow); setS(next); setReady(true);
    });
  }).catch(() => { clearTimeout(slow); setMsg("ڳنڍجي نه سگهيو. انٽرنيٽ چيڪ ڪري ٻيهر کوليو."); }); }, []);
  const login = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setMsg("");
    const f = Object.fromEntries(new FormData(e.currentTarget)) as any; const auth = w.firebase.auth();
    try {
      if (auth.currentUser) await auth.signOut();
      if (tab === 2) return void await auth.signInWithEmailAndPassword(OWNER, f.pass);
      const id = await idOf(f.name);
      if (tab === 0) return void await auth.signInWithEmailAndPassword(id + DOMAIN, f.pass);
      busy.current = true;
      await auth.createUserWithEmailAndPassword(id + DOMAIN, f.pass);
      await col("candidates").doc(id).set({ value: profile({ name: f.name.trim(), mobile: f.mobile, status: "Inactive", admitted: false, open: [] }), at: Date.now() });
      await auth.signOut(); setTab(0); setMsg("اڪائونٽ ٺهي ويو. آنر جي داخلا کان پوءِ Sign In ڪريو.");
    } catch (x: any) { setMsg(x.code === "auth/email-already-in-use" ? "هي نالو اڳ ۾ موجود آهي" : x.code === "auth/weak-password" ? "پاسورڊ 6 اکرن جو رکو" : "نالو يا پاسورڊ غلط آهي، يا انٽرنيٽ چيڪ ڪريو"); }
    finally { busy.current = false; }
  };
  if (s) return <>{children}{s.kind === "admin" && <Owner />}</>;
  const field = "w-full rounded-2xl border border-white/20 bg-black/30 p-3 text-white";
  return (
    <div className="min-h-screen bg-[#0b5a3c] p-4 text-white">
      <div className="mx-auto max-w-sm space-y-3">
        <h1 className="text-center text-2xl font-extrabold text-yellow-400">10000 ENGLISH WORDS — JOJO TUITION CENTER</h1>
        <div className="grid grid-cols-3 gap-1 rounded-2xl bg-black/30 p-1">
          {["Candidate Sign In", "Create Account", "Owner Login"].map((t, i) => <button key={t} type="button" onClick={() => { setTab(i); setMsg(""); }} className={"rounded-xl p-2 font-bold " + (tab === i ? "bg-yellow-500 text-black" : "")}>{t}</button>)}
        </div>
        <form key={tab} onSubmit={login} className="space-y-3">
          {tab < 2 && <input name="name" placeholder="Full Name" required className={field} />}
          {tab === 1 && <input name="mobile" placeholder="Mobile" required className={field} />}
          <input name="pass" type="password" placeholder="Password" required className={field} />
          <button disabled={!ready} className="w-full rounded-2xl bg-yellow-500 p-3 font-extrabold text-black">{!ready ? "انتظار ڪريو..." : ["Sign In", "Create Account", "Open Dashboard"][tab]}</button>
          <p className="text-center font-bold text-yellow-200">{msg}</p>
        </form>
      </div>
    </div>
  );
}
