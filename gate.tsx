import { useEffect, useState, ReactNode, FormEvent } from "react";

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
  await db.enablePersistence().catch(() => {});
}
const col = (n: string) => db.collection("words_" + n);
const list = async (n: string) => (await col(n).get()).docs.map((d: any) => ({ id: d.id, ...d.data() })).sort((a: any, b: any) => a.at - b.at);
// offline writes are queued, so do not wait for ever
const save = (p: Promise<unknown>) => Promise.race([p, new Promise(r => setTimeout(r, 3000))]);
const add = async (n: string, value: any) => { const ref = col(n).doc(); await save(ref.set({ value, at: Date.now() })); return ref.id; };
const digits = (t: unknown) => String(t).replace(/\D/g, "");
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
      if (n === "testRecords") await add("chatMessages", { name: value.candidate, avatar: "🏆", color: "#0369a1", role: "candidate", text: `ٽيسٽ رزلٽ: ${value.topic} — ${value.score}/${value.total} (${Math.round(value.score / Math.max(1, value.total) * 100)}%)`, ...stamp() });
    }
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

function Owner() {
  const [open, setOpen] = useState(true);
  const [rows, setRows] = useState<any[]>([]);
  const load = async () => setRows((await list("candidates")).map(flat));
  useEffect(() => { load(); }, []);
  const patch = async (c: any, p: any) => { const { id, at, ...v } = c; await save(col("candidates").doc(id).set({ value: { ...v, ...p } }, { merge: true })); load(); };
  const enrol = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const form = e.currentTarget; const { password, ...v } = Object.fromEntries(new FormData(form)) as any;
    v.mobile = digits(v.mobile);
    if (v.mobile.length < 10 || password.length < 6) return alert("صحيح موبائل نمبر ۽ 6 اکرن جو پاسورڊ لکو");
    if (rows.some(r => r.id === v.mobile)) return alert("هي موبائل نمبر اڳ ۾ داخل آهي");
    try {
      // a second Firebase app, so the owner stays signed in
      const side = (w.firebase.apps.find((a: any) => a.name === "side") || w.firebase.initializeApp(CFG, "side")).auth();
      await side.setPersistence("none");
      await side.createUserWithEmailAndPassword(v.mobile + DOMAIN, password).catch((x: any) => { if (x.code !== "auth/email-already-in-use") throw x; alert("هي لاگ اِن اڳ ۾ آهي، پراڻو پاسورڊ هلندو"); });
      await save(col("candidates").doc(v.mobile).set({ value: { ...v, dob: "", caste: "", cnic4: "", avatar: "🎓", color: "#0a7a4b", status: "Active", admitted: true, joinDate: stamp().date }, at: Date.now() }));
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
  const [s, setS] = useState<any>(null);
  useEffect(() => { connect().then(() => {
    w.firebase.auth().onAuthStateChanged(async (u: any) => {
      let next: any = null;
      try {
        if (u?.email === OWNER) next = { kind: "admin" };
        else if (u?.email?.endsWith(DOMAIN)) {
          const id = u.email.split("@")[0];
          if ((await col("candidates").doc(id).get()).data()?.value.status === "Active") next = { kind: "candidate", candidateId: id };
          else setMsg("توهان جو اڪائونٽ Active ناهي. آنر سان رابطو ڪريو");
        }
      } catch { setMsg("Database تائين رسائي نه ٿي"); }
      if (next) sessionStorage.setItem("jw-session", JSON.stringify(next)); else sessionStorage.removeItem("jw-session");
      setS(next); setReady(true);
    });
  }).catch(() => setMsg("ڳنڍجي نه سگهيو. انٽرنيٽ چيڪ ڪري ٻيهر کوليو.")); }, []);
  const login = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setMsg("");
    const f = new FormData(e.currentTarget); const user = digits(f.get("user"));
    const auth = w.firebase.auth();
    try {
      // leave any other account first, so that signing in is noticed
      if (auth.currentUser) await auth.signOut();
      await auth.signInWithEmailAndPassword(user ? user + DOMAIN : OWNER, String(f.get("pass")));
    } catch { setMsg("نمبر يا پاسورڊ غلط آهي"); }
  };
  if (s) return <>{children}{s.kind === "admin" && <Owner />}</>;
  return (
    <form onSubmit={login} className="mx-auto mt-16 max-w-sm space-y-3 p-5 text-center" dir="rtl">
      <h1 className="text-2xl font-bold">سائن اِن</h1>
      <input name="user" placeholder="موبائل نمبر (آنر خالي ڇڏي)" className={box} />
      <input name="pass" type="password" placeholder="پاسورڊ" required className={box} />
      <button disabled={!ready} className={btn + " w-full"}>{ready ? "اندر اچو" : "انتظار ڪريو..."}</button>
      <p className="font-bold text-red-600">{msg}</p>
    </form>
  );
}
