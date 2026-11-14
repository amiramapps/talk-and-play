// The dictation: 8, 10 or 12 seconds per word (chosen on the intro screen), then checking together.
// ---------- Dictation timing ----------
// Each word is said at the start, again at half its time and at 80% of it, then the next word comes.
const SPEEDS = { fast: 8, medium: 10, slow: 12 }, REPEAT_AT = [0.5, 0.8];
const wordSeconds = () => SPEEDS[load("tp-speed", "medium")] || SPEEDS.medium;
let timer = null, wakeLock = null;
function startTimer() {
  stopTimer();
  timer = { elapsed: 0, last: performance.now(), fired: 0, paused: false, secs: wordSeconds(), id: setInterval(tick, 100) };
  renderTimer();
}
function stopTimer() { if (timer) clearInterval(timer.id); timer = null; }
function tick() {
  if (!timer) return;
  const now = performance.now();
  if (timer.paused || listening) { timer.last = now; return; } // hold the clock while paused or listening
  timer.elapsed += (now - timer.last) / 1000;
  timer.last = now;
  if (timer.fired < REPEAT_AT.length && timer.elapsed >= REPEAT_AT[timer.fired] * timer.secs) { timer.fired++; sayWord(); }
  if (timer.elapsed >= timer.secs) { goWord(1); return; }
  renderTimer();
}
function renderTimer() {
  const total = timer ? timer.secs : wordSeconds();
  const left = timer ? Math.max(0, total - timer.elapsed) : total;
  const secs = Math.ceil(left);
  $("ring").style.setProperty("--left", (left / total).toFixed(3));
  $("timeLeft").textContent = timer && timer.paused ? "⏸ עצרנו. לוחצים ״ממשיכים״" : secs === 1 ? "עוד שנייה" : "עוד " + secs + " שניות";
  $("pauseBtn").textContent = timer && timer.paused ? "▶ ממשיכים" : "⏸ רגע";
  $("pauseBtn").classList.toggle("paused", !!(timer && timer.paused));
}
function setPaused(on) {
  if (!timer || timer.paused === on) return;
  timer.paused = on;
  if (on) hush();
  renderTimer();
}
async function keepScreenOn() {
  try {
    if (!wakeLock && navigator.wakeLock) {
      wakeLock = await navigator.wakeLock.request("screen");
      wakeLock.addEventListener("release", () => { wakeLock = null; });
    }
  } catch (e) {}
}
function letScreenSleep() { if (wakeLock) { wakeLock.release().catch(() => {}); wakeLock = null; } }
document.addEventListener("visibilitychange", () => { if (document.hidden) setPaused(true); });

function showWord() {
  show("dictWord");
  const n = dict.words.length;
  $("wordNum").textContent = (dict.at + 1) + " / " + n;
  $("barFill").style.width = (dict.at / n * 100) + "%";
  $("prevBtn").disabled = dict.at === 0;
  $("nextBtn").textContent = dict.at === n - 1 ? "סיימתי ←" : "הבאה ←";
  if (!voiceBlocked) setStatus("אפשר להגיד: ״שוב״, ״לאט״, ״רגע״ או ״הבאה״");
  keepScreenOn();
  startTimer();
  announceWord();
}

function sayWord(slow = false) {
  const sp = $("speakerBtn"); sp.classList.remove("talking"); void sp.offsetWidth; sp.classList.add("talking");
  return say(dict.words[dict.at].spoken, slow);
}
// The first reading: just the word (the owner asked not to say "המילה הבאה"), then the sentence if there is one
function announceWord() {
  const w = dict.words[dict.at];
  const sp = $("speakerBtn"); sp.classList.remove("talking"); void sp.offsetWidth; sp.classList.add("talking");
  return say([w.spoken, w.sentence]);
}

// Speed: the parent picks how many seconds each word gets; saved on the phone
function renderSpeed() {
  const on = SPEEDS[load("tp-speed", "medium")] ? load("tp-speed", "medium") : "medium";
  for (const b of $("speedChips").children) b.classList.toggle("on", b.dataset.speed === on);
}
for (const b of $("speedChips").children) b.onclick = () => { save("tp-speed", b.dataset.speed); renderSpeed(); };
renderSpeed();

function goWord(step) {
  const n = dict.words.length;
  const to = dict.at + step;
  if (to < 0) return;
  stopTimer();
  if (to >= n) {
    dict.stage = "check"; save("tp-dict", dict);
    say([P.dictDone, pick(PRAISE), P.checkNow]);
    return showCheck(true);
  }
  dict.at = to; save("tp-dict", dict);
  showWord();
}
$("speakerBtn").onclick = () => sayWord();
$("slowBtn").onclick = () => sayWord(true);
$("pauseBtn").onclick = () => setPaused(!(timer && timer.paused));
$("prevBtn").onclick = () => goWord(-1);
$("nextBtn").onclick = () => goWord(1);

function showCheck(silent) {
  show("dictCheck");
  $("barFill").style.width = "100%";
  if (!voiceBlocked) setStatus("מסמנים ✓ או ✗ ליד כל מילה");
  const list = $("checklist"); list.innerHTML = "";
  dict.words.forEach((w, i) => {
    const li = document.createElement("li");
    const n = document.createElement("span"); n.className = "n"; n.textContent = i + 1;
    const word = document.createElement("span"); word.className = "w"; word.textContent = w.written;
    if (w.review) { const t = document.createElement("span"); t.className = "tag"; t.textContent = "חזרה"; word.append(" ", t); }
    const hear = document.createElement("button"); hear.className = "mini"; hear.textContent = "🔊"; hear.setAttribute("aria-label", "לשמוע את " + w.written);
    hear.onclick = () => say(w.spoken);
    const marks = document.createElement("div"); marks.className = "marks";
    for (const [val, label, cls] of [[true, "✓", "yes"], [false, "✗", "no"]]) {
      const b = document.createElement("button"); b.className = "mini mark " + cls; b.textContent = label;
      b.setAttribute("aria-label", (val ? "נכון: " : "טעות: ") + w.written);
      b.onclick = () => { dict.marks[i] = val; save("tp-dict", dict); renderMarks(); };
      marks.appendChild(b);
    }
    li.append(n, word, hear, marks);
    list.appendChild(li);
  });
  setFb("checkFb", "");
  renderMarks();
  if (!silent) say(P.checkHow);
}

function renderMarks() {
  const items = [...$("checklist").children];
  let right = 0, marked = 0;
  items.forEach((li, i) => {
    const m = dict.marks[i];
    li.classList.toggle("ok", m === true); li.classList.toggle("miss", m === false);
    li.querySelector(".yes").classList.toggle("on", m === true);
    li.querySelector(".no").classList.toggle("on", m === false);
    if (m !== undefined) marked++;
    if (m === true) right++;
  });
  $("score").textContent = right + " נכונות מתוך " + dict.words.length;
  $("finishCheckBtn").disabled = marked < dict.words.length || dict.stage === "done";
  $("finishCheckBtn").textContent = marked < dict.words.length ? "מסמנים עוד " + (dict.words.length - marked) : "סיימנו לבדוק";
}

$("finishCheckBtn").onclick = () => {
  if (dict.stage === "done") return;
  const right = dict.words.filter((_, i) => dict.marks[i] === true).length;
  // Remember mistakes so they come back as review words in the next weeks
  dict.words.forEach((w, i) => recordResult(w.written, dict.marks[i] === false ? "wrong" : "right"));
  dict.stage = "done"; save("tp-dict", dict);
  addStars(right);
  $("finishCheckBtn").disabled = true;
  const total = dict.words.length;
  const num = n => NUMS[n] || String(n);
  setFb("checkFb", "קיבלתם " + right + " ⭐", "good");
  say(right === total ? [P.allRight, pick(PRAISE)] : [num(right), P.outOf, num(total), pick(PRAISE), P.practiceAgain]);
};

function setFb(id, text, kind) {
  const el = $(id); el.textContent = text; el.className = "feedback" + (kind ? " " + kind : "");
}
