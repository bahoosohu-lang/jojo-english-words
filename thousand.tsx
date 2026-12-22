import { useMemo, useRef, useState } from "react";
import { Check, ChevronLeft, ChevronRight, ListChecks, RotateCcw, Search, Shuffle, Trophy, Volume2, X } from "lucide-react";
import rawWords from "./assets/375cb421883f8352-words_1_1000.json";

/* 1000 Words — هزار لفظ (1–1000)
   User's own list (words 1–500 + 501–1000): n = number, e = English, s = Sindhi.
   Original number order kept; separate from the Special Words list. */

type Word1000 = { n: number; e: string; s: string };

const parsed: unknown = typeof rawWords === "string"
  ? (() => { try { return JSON.parse(rawWords as string); } catch { return []; } })()
  : rawWords;

export const WORDS_1000: Word1000[] = (Array.isArray(parsed) ? (parsed as Word1000[]) : [])
  .filter((w) => w && typeof w.n === "number" && w.e && w.s)
  .sort((a, b) => a.n - b.n);

export const THOUSAND_COUNT = WORDS_1000.length;
const SET_SIZE = 50;
const SET_COUNT_1000 = Math.ceil(THOUSAND_COUNT / SET_SIZE); // 20 sets
const setOf = (n: number) => Math.floor((n - 1) / SET_SIZE) + 1;
const setRange = (s: number) => `${(s - 1) * SET_SIZE + 1}–${Math.min(s * SET_SIZE, THOUSAND_COUNT)}`;
const spoken = (e: string) => e.replace(/^'/, "").trim() || e;

const shuffle = <T,>(arr: T[]): T[] => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

type Mode = "list" | "cards" | "test";
type Q = { word: Word1000; options: string[] };
type Ans = { word: Word1000; picked: string; correct: boolean };

export function ThousandWordsSection({
  speak, speaking, onSaveRecord,
}: {
  speak: (text: string, kind: "en" | "sd", key: string) => void;
  speaking: string;
  onSaveRecord: (topic: string, score: number, total: number) => void;
}) {
  const [mode, setMode] = useState<Mode>("list");
  const [setNo, setSetNo] = useState(1);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  // flip cards
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [cardOrder, setCardOrder] = useState<number[] | null>(null);

  // test
  const [testScope, setTestScope] = useState<"all" | "set">("all");
  const [testCount, setTestCount] = useState(10);
  const [questions, setQuestions] = useState<Q[] | null>(null);
  const [qIndex, setQIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Ans[]>([]);
  const savedRef = useRef("");
  const timer = useRef<number | null>(null);

  const setWords = useMemo(
    () => WORDS_1000.slice((setNo - 1) * SET_SIZE, setNo * SET_SIZE),
    [setNo],
  );

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return null;
    return WORDS_1000.filter((w) =>
      w.e.toLowerCase().includes(q) || w.s.includes(query.trim()) || String(w.n) === q,
    );
  }, [query]);

  const listPool = matches ?? setWords;
  const pageCount = Math.max(1, Math.ceil(listPool.length / SET_SIZE));
  const safePage = Math.min(page, pageCount);
  const pageWords = listPool.slice((safePage - 1) * SET_SIZE, safePage * SET_SIZE);

  const chip = (active: boolean) =>
    `rounded-full px-3.5 py-2 text-sm font-extrabold transition active:scale-95 ${active ? "bg-[var(--ink)] text-white shadow" : "bg-white text-[var(--green-dark)] ring-1 ring-[var(--line)]"}`;

  const openSetCards = (s: number) => {
    setSetNo(s);
    setCardIdx(0);
    setFlipped(false);
    setCardOrder(null);
    setMode("cards");
  };

  const cards = cardOrder ? cardOrder.map((i) => setWords[i]).filter(Boolean) : setWords;
  const card = cards[Math.min(cardIdx, Math.max(0, cards.length - 1))];
  const moveCard = (d: number) => {
    setFlipped(false);
    setCardIdx((i) => Math.min(cards.length - 1, Math.max(0, i + d)));
  };

  const startTest = () => {
    const scope = testScope === "set" ? setWords : WORDS_1000;
    const chosen = shuffle(scope).slice(0, Math.min(testCount, scope.length));
    const qs: Q[] = chosen.map((word) => {
      const wrong = shuffle(WORDS_1000.filter((w) => w.s !== word.s))
        .filter((w, i, a) => a.findIndex((x) => x.s === w.s) === i)
        .slice(0, 3)
        .map((w) => w.s);
      return { word, options: shuffle([word.s, ...wrong]) };
    });
    savedRef.current = "";
    setQuestions(qs); setQIndex(0); setPicked(null); setAnswers([]);
  };
  const answer = (opt: string) => {
    if (!questions || picked) return;
    const q = questions[qIndex];
    const next = [...answers, { word: q.word, picked: opt, correct: opt === q.word.s }];
    setPicked(opt);
    setAnswers(next);
    timer.current = window.setTimeout(() => {
      setPicked(null);
      if (qIndex + 1 >= questions.length) {
        setQIndex(questions.length);
        const key = `${Date.now()}`;
        if (savedRef.current !== key) {
          savedRef.current = key;
          onSaveRecord(
            `1000 Words · ${testScope === "set" ? `Set ${setNo} (${setRange(setNo)})` : "All 1–1000"}`,
            next.filter((a) => a.correct).length, questions.length,
          );
        }
      } else setQIndex(qIndex + 1);
    }, 850);
  };
  const score = answers.filter((a) => a.correct).length;

  const voiceButtons = (w: Word1000) => (
    <>
      <button
        onClick={() => speak(`${spoken(w.e)}. ${spoken(w.e)}.`, "en", `t1000-en-${w.n}`)}
        className={`flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-extrabold transition active:scale-95 ${speaking === `t1000-en-${w.n}` ? "bg-[var(--marigold)] text-[#4a3200]" : "bg-[var(--green)] text-white"}`}
        aria-label={`Listen to ${w.e} in English, slow, twice`}
      >
        <Volume2 size={15} /> English ×2
      </button>
      <button
        onClick={() => speak(w.s, "sd", `t1000-sd-${w.n}`)}
        className={`flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-extrabold ring-1 transition active:scale-95 ${speaking === `t1000-sd-${w.n}` ? "bg-[var(--marigold)] text-[#4a3200] ring-transparent" : "bg-white text-[var(--green-dark)] ring-[var(--green)]"}`}
        aria-label={`Listen to Sindhi meaning of ${w.e}`}
      >
        <Volume2 size={15} /> <span className="sd" dir="rtl" lang="sd">سنڌي</span>
      </button>
    </>
  );

  return (
    <section className="mt-6">
      <div className="pop rounded-[1.75rem] bg-[var(--surface)] p-5 shadow-sm ring-1 ring-[var(--line)] sm:p-7">
        <h2 className="flex flex-wrap items-baseline gap-x-2 text-2xl font-extrabold">
          🔢 1000 Words
          <span className="sd text-3xl text-[var(--green-dark)]" dir="rtl" lang="sd">هزار لفظ</span>
          <span className="text-[var(--muted)]">(1–1000)</span>
        </h2>
        <p className="mt-2 flex flex-wrap gap-1.5 font-extrabold">
          <span className="rounded-full bg-[var(--ink)] px-4 py-1.5 text-white">Total: {THOUSAND_COUNT.toLocaleString()} words</span>
          <span className="rounded-full bg-[var(--green-soft)] px-4 py-1.5 text-[var(--green-dark)]">{SET_COUNT_1000} sets × 50 words</span>
          <span className="rounded-full bg-amber-50 px-4 py-1.5 text-amber-800">Set {setNo}: {setRange(setNo)}</span>
        </p>

        {/* Mode tabs */}
        <div className="mt-4 grid grid-cols-3 gap-2" aria-label="1000 Words mode">
          {([["list", "📋 List"], ["cards", "🃏 Flip Cards"], ["test", "📝 Test"]] as const).map(([m, label]) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`rounded-2xl px-2 py-3 font-extrabold shadow-sm transition active:scale-95 ${mode === m ? "bg-[var(--green)] text-white" : "bg-white text-[var(--green-dark)] ring-1 ring-[var(--line)]"}`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Sets — tap a set to study its flip cards */}
        <h3 className="mt-5 font-extrabold text-[var(--muted)]">
          Study Sets — tap a set for flip cards 🃏
          <span className="sd block text-lg font-semibold text-[var(--green-dark)]" dir="rtl" lang="sd">سيٽ تي ٽيپ ڪريو، فلپ ڪارڊ پڙهو</span>
        </h3>
        <div className="mt-2 grid grid-cols-4 gap-1.5 sm:grid-cols-5" aria-label="1000 Words sets">
          {Array.from({ length: SET_COUNT_1000 }, (_, i) => i + 1).map((s) => (
            <button
              key={s}
              onClick={() => openSetCards(s)}
              className={`rounded-2xl px-1 py-2 text-center shadow-sm transition active:scale-95 ${setNo === s ? "bg-[#0369a1] text-white" : "bg-white text-[var(--ink)] ring-1 ring-[var(--line)]"}`}
              style={{ borderTop: `4px solid ${setNo === s ? "#ffb703" : "#0369a1"}` }}
              aria-label={`Study Set ${s}, words ${setRange(s)}, flip cards`}
            >
              <span className="block text-sm font-extrabold leading-tight">Set {s}</span>
              <span className={`block text-[0.7rem] font-bold ${setNo === s ? "text-white/85" : "text-[var(--muted)]"}`}>{setRange(s)}</span>
            </button>
          ))}
        </div>

        {mode === "list" && (
          <label className="mt-4 flex items-center gap-2 rounded-2xl bg-white px-4 py-1 shadow-inner ring-1 ring-[var(--line)]">
            <Search size={20} className="shrink-0 text-[var(--green)]" />
            <input
              value={query}
              onChange={(e) => { setQuery(e.target.value); setPage(1); }}
              placeholder="Search English / سنڌي / number… e.g. queen / راڻي / 1000"
              className="w-full bg-transparent py-2.5 text-base font-semibold text-[var(--ink)] outline-none placeholder:text-[var(--muted)]"
              aria-label="Search 1000 Words by English, Sindhi, or number"
            />
            {query && (
              <button onClick={() => { setQuery(""); setPage(1); }} aria-label="Clear search" className="shrink-0 rounded-full bg-[var(--green-soft)] p-1.5 text-[var(--green-dark)]">
                <X size={16} />
              </button>
            )}
          </label>
        )}
      </div>

      {/* ---------- LIST ---------- */}
      {mode === "list" && (
        <>
          <p className="mt-5 flex flex-wrap items-center gap-2 font-bold text-[var(--muted)]" role="status">
            <span>
              {matches
                ? `${matches.length.toLocaleString()} ${matches.length === 1 ? "word" : "words"} matching “${query.trim()}”`
                : `Set ${setNo} · words ${setRange(setNo)} · ${setWords.length} words`}
              {listPool.length > 0 && pageCount > 1 ? ` · Page ${safePage} of ${pageCount}` : ""}
            </span>
            {!matches && (
              <button onClick={() => openSetCards(setNo)} className="ml-auto rounded-full bg-[#0369a1] px-4 py-2 text-sm font-extrabold text-white shadow transition active:scale-95">
                🃏 Flip Cards — Set {setNo}
              </button>
            )}
          </p>

          {listPool.length === 0 ? (
            <p className="mt-4 rounded-3xl bg-white px-5 py-10 text-center text-lg font-bold text-[var(--muted)] ring-1 ring-[var(--line)]">
              No word found. Try another spelling or number 1–1000.
            </p>
          ) : (
            <ol className="mt-3 space-y-2.5">
              {pageWords.map((w) => (
                <li key={w.n} className="word-row flex items-center gap-3 rounded-3xl bg-[var(--surface)] px-4 py-3 shadow-sm ring-1 ring-[var(--line)]" style={{ borderLeft: "6px solid #0369a1" }}>
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#0369a1] text-sm font-extrabold text-white">{w.n}</span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[clamp(1.15rem,4.5vw,1.45rem)] font-extrabold leading-snug [overflow-wrap:anywhere]">{w.e}</p>
                    <p className="text-xs font-bold uppercase tracking-wide text-[var(--muted)]">1000 Words · Set {setOf(w.n)} · {setRange(setOf(w.n))}</p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">{voiceButtons(w)}</div>
                  </div>
                  <p className="sd min-w-[5.5rem] max-w-[45%] shrink-0 text-right text-[clamp(1.3rem,5.5vw,1.8rem)] font-semibold text-[var(--green-dark)] [overflow-wrap:anywhere]" dir="rtl" lang="sd">
                    {w.s}
                  </p>
                </li>
              ))}
            </ol>
          )}

          {pageCount > 1 && (
            <nav className="mt-6 flex flex-wrap items-center justify-center gap-1.5" aria-label="1000 Words search pages">
              <button onClick={() => setPage(Math.max(1, safePage - 1))} disabled={safePage === 1} className="flex items-center gap-1 rounded-full bg-[var(--green)] px-4 py-2.5 font-extrabold text-white shadow transition active:scale-95 disabled:opacity-40">
                <ChevronLeft size={16} /> Previous
              </button>
              {Array.from(new Set([1, safePage - 1, safePage, safePage + 1, pageCount].filter((p) => p >= 1 && p <= pageCount))).map((p) => (
                <button key={p} onClick={() => setPage(p)} className={chip(p === safePage)} aria-current={p === safePage ? "page" : undefined}>{p}</button>
              ))}
              <button onClick={() => setPage(Math.min(pageCount, safePage + 1))} disabled={safePage === pageCount} className="flex items-center gap-1 rounded-full bg-[var(--green)] px-4 py-2.5 font-extrabold text-white shadow transition active:scale-95 disabled:opacity-40">
                Next <ChevronRight size={16} />
              </button>
            </nav>
          )}
        </>
      )}

      {/* ---------- FLIP CARDS ---------- */}
      {mode === "cards" && card && (
        <div className="mt-5">
          <div className="flex flex-wrap items-center justify-between gap-2 font-extrabold text-[var(--muted)]">
            <span>🃏 Set {setNo} · words {setRange(setNo)}</span>
            <span>Card {Math.min(cardIdx + 1, cards.length)} of {cards.length}</span>
          </div>
          <div className="mt-2 h-3 overflow-hidden rounded-full bg-[var(--green-soft)]">
            <div className="h-full rounded-full bg-[#0369a1] transition-all" style={{ width: `${((Math.min(cardIdx + 1, cards.length)) / cards.length) * 100}%` }} />
          </div>

          <button
            key={`${card.n}-${flipped ? "back" : "front"}`}
            onClick={() => setFlipped(!flipped)}
            className={`pop mt-4 flex min-h-[17rem] w-full flex-col items-center justify-center rounded-[1.75rem] px-5 py-8 text-center shadow-lg ring-1 transition active:scale-[.99] ${flipped ? "bg-[var(--green-soft)] ring-[var(--green)]" : "hero-pattern text-white ring-transparent"}`}
            aria-label={flipped ? `Sindhi meaning of ${card.e}: ${card.s}. Tap to flip back` : `Word ${card.n}: ${card.e}. Tap to see Sindhi meaning`}
          >
            <span className={`rounded-full px-3 py-1 text-sm font-extrabold ${flipped ? "bg-white text-[var(--green-dark)]" : "bg-white/15 text-white ring-1 ring-white/30"}`}>
              #{card.n} · Set {setNo}
            </span>
            {!flipped ? (
              <>
                <span className="mt-4 text-[clamp(2.4rem,10vw,4rem)] font-extrabold leading-tight [overflow-wrap:anywhere]">{card.e}</span>
                <span className="mt-3 font-bold text-white/85">👆 Tap card — <span className="sd text-xl" dir="rtl" lang="sd">سنڌي معنيٰ ڏسو</span></span>
              </>
            ) : (
              <>
                <span className="sd mt-3 text-[clamp(2.2rem,9vw,3.6rem)] font-bold leading-relaxed text-[var(--green-dark)] [overflow-wrap:anywhere]" dir="rtl" lang="sd">{card.s}</span>
                <span className="mt-2 text-2xl font-extrabold [overflow-wrap:anywhere]">{card.e}</span>
                <span className="mt-3 font-bold text-[var(--muted)]">👆 Tap card to flip back</span>
              </>
            )}
          </button>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            {voiceButtons(card)}
            <button
              onClick={() => { setCardOrder(shuffle(setWords.map((_, i) => i))); setCardIdx(0); setFlipped(false); }}
              className="flex items-center gap-1 rounded-full bg-white px-4 py-2 text-sm font-extrabold text-[var(--green-dark)] ring-1 ring-[var(--line)] transition active:scale-95"
            >
              <Shuffle size={15} /> Shuffle
            </button>
            {cardOrder && (
              <button
                onClick={() => { setCardOrder(null); setCardIdx(0); setFlipped(false); }}
                className="rounded-full bg-white px-4 py-2 text-sm font-extrabold text-[var(--green-dark)] ring-1 ring-[var(--line)] transition active:scale-95"
              >
                Number order
              </button>
            )}
          </div>

          <div className="mt-4 flex items-center justify-between gap-2">
            <button onClick={() => moveCard(-1)} disabled={cardIdx === 0} className="flex items-center gap-1 rounded-full bg-white px-5 py-3 font-extrabold text-[var(--green-dark)] shadow-sm ring-1 ring-[var(--line)] transition active:scale-95 disabled:opacity-40">
              <ChevronLeft size={17} /> Previous
            </button>
            <button onClick={() => setMode("list")} className="rounded-full bg-white px-5 py-3 font-extrabold text-[var(--green-dark)] shadow-sm ring-1 ring-[var(--line)] transition active:scale-95">
              📋 List Set {setNo}
            </button>
            <button onClick={() => moveCard(1)} disabled={cardIdx >= cards.length - 1} className="flex items-center gap-1 rounded-full bg-[var(--green)] px-5 py-3 font-extrabold text-white shadow transition active:scale-95 disabled:opacity-40">
              Next <ChevronRight size={17} />
            </button>
          </div>
          {cardIdx >= cards.length - 1 && setNo < SET_COUNT_1000 && (
            <button onClick={() => openSetCards(setNo + 1)} className="mt-3 w-full rounded-full bg-[var(--marigold)] py-3.5 text-lg font-extrabold text-[#4a3200] shadow transition active:scale-[.98]">
              🎉 Set {setNo} finished — Start Set {setNo + 1} ({setRange(setNo + 1)})
            </button>
          )}
        </div>
      )}

      {/* ---------- TEST ---------- */}
      {mode === "test" && (
        <div className="mt-5 rounded-[1.75rem] bg-[var(--surface)] p-5 shadow-sm ring-1 ring-[var(--line)] sm:p-7">
          <h2 className="flex items-center gap-2 text-2xl font-extrabold"><ListChecks className="text-[var(--green)]" /> 1000 Words Test</h2>
          {!questions && (
            <>
              <p className="mt-1 font-bold text-[var(--muted)]">
                English word ڏسي صحيح <span className="sd" dir="rtl" lang="sd">سنڌي معنيٰ</span> چونڊيو — auto-next, score at the end.
              </p>
              <h3 className="mt-5 text-lg font-extrabold">Test from</h3>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <button onClick={() => setTestScope("all")} className={chip(testScope === "all")}>All 1000 Words (1–1000)</button>
                <button onClick={() => setTestScope("set")} className={chip(testScope === "set")}>Set {setNo} only ({setRange(setNo)})</button>
              </div>
              <h3 className="mt-5 text-lg font-extrabold">How many questions?</h3>
              <div className="mt-2 flex flex-wrap gap-2">
                {[10, 25, 50].map((n) => (
                  <button key={n} onClick={() => setTestCount(n)} className={`rounded-full px-6 py-3 text-lg font-extrabold transition active:scale-95 ${testCount === n ? "bg-[var(--green)] text-white shadow" : "bg-white text-[var(--green-dark)] ring-1 ring-[var(--line)]"}`}>
                    {n} MCQs
                  </button>
                ))}
              </div>
              <button onClick={startTest} className="mt-6 w-full rounded-full bg-[var(--marigold)] py-4 text-xl font-extrabold text-[#4a3200] shadow transition active:scale-[.98] sm:w-auto sm:px-12">
                Start Test{testScope === "set" ? ` · Set ${setNo}` : " · All 1000"}
              </button>
            </>
          )}

          {questions && qIndex < questions.length && (
            <div key={qIndex} className="pop mt-2">
              <div className="flex flex-wrap items-center justify-between gap-2 font-extrabold text-[var(--muted)]">
                <span>Question {qIndex + 1} of {questions.length}</span>
                <span>#{questions[qIndex].word.n} · Set {setOf(questions[qIndex].word.n)}</span>
              </div>
              <div className="mt-2 h-3 overflow-hidden rounded-full bg-[var(--green-soft)]">
                <div className="h-full rounded-full bg-[var(--green)] transition-all" style={{ width: `${((qIndex + (picked ? 1 : 0)) / questions.length) * 100}%` }} />
              </div>
              <p className="mt-6 text-center text-sm font-bold uppercase tracking-widest text-[var(--muted)]">Choose the Sindhi meaning</p>
              <p className="mt-1 text-center text-[clamp(2rem,8vw,3.4rem)] font-extrabold leading-tight [overflow-wrap:anywhere]">{questions[qIndex].word.e}</p>
              <button
                onClick={() => speak(`${spoken(questions[qIndex].word.e)}. ${spoken(questions[qIndex].word.e)}.`, "en", "t1000-q")}
                className="mx-auto mt-2 flex items-center gap-1.5 rounded-full bg-[var(--green)] px-4 py-2 font-extrabold text-white transition active:scale-95"
              >
                <Volume2 size={16} /> Listen ×2
              </button>
              <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
                {questions[qIndex].options.map((opt) => {
                  const isCorrect = opt === questions[qIndex].word.s;
                  const state = !picked ? "" : isCorrect ? "bg-[var(--green)] text-white ring-transparent" : opt === picked ? "bg-[#dc2626] text-white ring-transparent" : "bg-white opacity-50";
                  return (
                    <button
                      key={opt}
                      onClick={() => answer(opt)}
                      className={`sd flex items-center justify-between gap-2 rounded-3xl px-5 py-4 text-right text-2xl font-semibold ring-1 ring-[var(--line)] transition active:scale-[.98] ${state || "bg-white hover:ring-[var(--green)]"}`}
                      dir="rtl" lang="sd"
                    >
                      <span className="[overflow-wrap:anywhere]">{opt}</span>
                      {picked && isCorrect && <Check size={22} className="shrink-0" />}
                      {picked && opt === picked && !isCorrect && <X size={22} className="shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {questions && qIndex >= questions.length && (
            <div className="pop mt-2 text-center">
              <Trophy size={52} className="mx-auto text-[var(--marigold)]" />
              <h3 className="mt-2 text-3xl font-extrabold">Test Finished!</h3>
              <p className="mt-1 font-bold text-[var(--muted)]">
                1000 Words · {testScope === "set" ? `Set ${setNo} (${setRange(setNo)})` : "All 1–1000"}
              </p>
              <p className="mt-4 leading-none">
                <span className="text-[clamp(3rem,12vw,4.5rem)] font-extrabold text-[var(--green)]">{score}</span>
                <span className="text-2xl font-extrabold text-[var(--muted)]"> / {questions.length}</span>
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2 font-extrabold">
                <span className="rounded-full bg-[var(--green-soft)] px-4 py-2 text-[var(--green-dark)]">✓ Correct: {score}</span>
                <span className="rounded-full bg-red-50 px-4 py-2 text-red-700">✗ Wrong: {questions.length - score}</span>
                <span className="rounded-full bg-amber-50 px-4 py-2 text-amber-800">{Math.round((score / questions.length) * 100)}%</span>
              </div>
              {answers.some((a) => !a.correct) ? (
                <>
                  <h4 className="mt-6 text-left text-xl font-extrabold">Wrong words ({answers.filter((a) => !a.correct).length})</h4>
                  <ol className="mt-3 space-y-2.5 text-left">
                    {answers.filter((a) => !a.correct).map((a, i) => (
                      <li key={i} className="flex items-center gap-3 rounded-3xl bg-white px-4 py-3 ring-1 ring-red-200">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#dc2626] text-white"><X size={18} /></span>
                        <div className="min-w-0 flex-1">
                          <p className="text-lg font-extrabold leading-snug [overflow-wrap:anywhere]">#{a.word.n} {a.word.e}</p>
                          <p className="font-semibold text-red-700">You chose: <span className="sd" dir="rtl" lang="sd">{a.picked}</span></p>
                        </div>
                        <p className="sd shrink-0 text-right text-2xl font-semibold text-[var(--green-dark)] [overflow-wrap:anywhere]" dir="rtl" lang="sd">{a.word.s}</p>
                      </li>
                    ))}
                  </ol>
                </>
              ) : (
                <p className="mt-5 rounded-3xl bg-[var(--green-soft)] px-5 py-6 text-lg font-extrabold text-[var(--green-dark)]">All correct — excellent!</p>
              )}
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                <button onClick={startTest} className="flex items-center gap-2 rounded-full bg-[var(--green)] px-6 py-3 font-extrabold text-white shadow transition active:scale-95">
                  <RotateCcw size={17} /> Test Again
                </button>
                <button onClick={() => setQuestions(null)} className="rounded-full bg-white px-6 py-3 font-extrabold text-[var(--green-dark)] ring-1 ring-[var(--line)] transition active:scale-95">
                  New Test
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
