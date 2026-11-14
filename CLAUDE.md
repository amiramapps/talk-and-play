# מדברים ומשחקים (Talk & Play): instructions

These are the owner's instructions for this project. Follow them in every change.
When the owner gives a new instruction, add it here in the same change.

## Rules

1. **No file may be longer than 300 lines.** This applies to every file in the
   repository: code, styles, markup, scripts, workflows and text files, this one
   included. Before finishing any change, check with
   `git ls-files | xargs wc -l | sort -n`. If a file would go over 300 lines,
   split it by responsibility (for example a new file under `js/`) instead of
   cramming it. The publish run also reports the longest file in a step named
   "Longest file: N lines". That step never blocks publishing, so the parents'
   word updates always go out.
2. **Everything the child sees or hears is in Hebrew**: on-screen text, the voice
   and voice recognition (`he-IL`), with a right-to-left layout.
3. **Speak to the child in a gender-neutral way**, using the impersonal present
   plural ("לוחצים", "אומרים", "מנסים שוב") or "בואו נ...". Avoid forms that are
   only masculine or only feminine.
4. **The kids' phones must update automatically.** The app is published from the
   `main` branch to GitHub Pages (https://amiramapps.github.io/talk-and-play/) by
   `.github/workflows/deploy.yml`. Never require anything to be done on the phones.
5. **Parents add words in `words.txt` on GitHub**, not inside the app, so every
   phone gets the same lists.
6. **Test before publishing.** Run the app in headless Chromium and exercise the
   changed flow. Use a fake clock for timing and a simulated mic for voice. After
   pushing, confirm that the publish run succeeded and that the
   "Voice clips: N of N" step shows every phrase recorded.

## The app

A phone web app for young children, opened from the home-screen icon. The home
screen has exactly three options, in this order:

1. **הכתבה** (dictation)
2. **איות** (spelling out loud)
3. **מנחשים חיות** (guess the animal)

Kids can tap, or tap the red mic and speak. When the mic is unavailable,
everything must still work by tapping.

### Weekly word lists (`words.txt`)

- Each week starts with a line `שבוע N`, where N is the week number of the year
  (1-52, and 53 in years that have one). The week's words follow on **one
  comma-separated line**, so a whole school year stays well under 300 lines.
  The app also accepts one word per line, but keep the file in the one-line form.
- Weeks run **Sunday to Saturday**. The current week number is shown to parents at
  the bottom of the home screen.
- The parent adds **10 new words** every week.
- A word may be followed by a sentence after `|`: `ספר | קראתי ספר מעניין`.
- Words are stored **with niqqud** so the voice pronounces them correctly. The
  niqqud is never shown when checking: the child's spelling is the word without
  niqqud. When adding niqqud, put it on the exact letters the child writes (ktiv
  male, e.g. `חִילָּזוֹן` for חילזון).
- If this week's list is missing, the app uses the latest earlier list and says so.
  Future weeks can be added ahead of time and are used only when their week arrives.
- The school year is counted from the end of August (week 35). At the start of a
  new school year, last year's weeks are deleted.

### Choosing the 15 words

Every dictation and spelling round has **15 words**: the **10 words of the current
week** plus **5 review words from previous weeks**. The 15 are shuffled.

**The owner wants mistakes practiced more and well-known words less.** `js/practice.js`
keeps each word in a box from 0 to 5 on the phone: a mistake (✗ in the dictation
check, or a missed spelling) sends it to box 0, a right answer moves it up one box,
and right-on-the-second-try in spelling keeps its box. Review words are drawn at
random weighted by box (16, 8, 4, 2, 1, 0.5 from box 0 to 5; words not practiced yet
start in box 2). In practice a weak word is in about 90% of dictations and a
well-known one in about 7%. The parents' line on the home screen lists the words
that need practice ("מילים לחיזוק").

### הכתבה (dictation)

- The child writes **on paper**. The app only reads the words.
- Each word gets **8, 10 or 12 seconds**, picked on the intro screen (מהיר, בינוני,
  איטי; **default בינוני, 10 s**) and saved on the phone:
  - at 0 s it says **just the word**, followed by the sentence if there is one. The
    owner asked not to say "המילה הבאה" before each word;
  - it repeats the word at **half** the time and again at **80%** of it;
  - when the time is up it moves on to the next word by itself.
- The child can pause ("רגע"), resume ("ממשיכים"), repeat ("שוב"), hear it slowly
  ("לאט"), skip ahead ("הבאה") or go back ("הקודמת"). The clock stops while paused,
  while the mic is listening, and while the app is in the background. The screen
  stays on during the dictation.
- At the end, parent and child check together. The app lists the 15 words (review
  words tagged "חזרה") and they mark each one ✓ or ✗. Each correct word earns a ⭐.
  Words marked ✗ are remembered for review.
- A dictation in progress can be resumed.

### איות (spelling out loud)

- The same 15 words. The app says "איך מאייתים: …" and listens by itself.
- The child says the letter **names** ("דלת, גימל"). Each recognized letter fills
  a box, and spelling may come in several breaths.
- Only letters are spelled: spaces and the gershayim of an abbreviation
  (סכו"ם) get no box.
- Right: a ⭐ and the next word. Wrong: the wrong letters are marked and the child
  tries once more. After the second miss, the app spells the word letter by
  letter and moves on.
- Final letters count as their regular form when checking, since the mic can't
  tell "מם" from "מם סופית". The correct form is always shown.
- An on-screen letter pad (including final letters) covers misheard letters, and
  opens by itself when the mic is unavailable.
- When the mic gets letter names wrong on real phones, add the spellings it
  produces to `NAME_TO_LETTER` in `js/spelling.js`.

### מנחשים חיות (animal games, like Akinator)

The tile opens a choice between two yes/no games, up to **20 questions** each, with
36 animals. Each animal has traits (`ANIMALS[].has` in `js/content.js`, "?" means
"sometimes"), and each trait has a spoken question and the words a child might use
(`TRAITS`).

- **שואלים את האפליקציה** (`js/animal-ask.js`): the app picks an animal and answers
  only "כן", "לא" or "לפעמים". The child's question is matched to a trait by its words
  (the longest matching word wins); naming an animal is a guess and counts as a
  question. A question it can't match is not counted, and the list of questions
  opens for tapping. Guesses can also be tapped from the animal pictures.
- **האפליקציה מנחשת** (`js/animal-guess.js`): the child picks an animal from the
  pictures, and the app asks the question that best splits the animals still
  possible, then guesses. A wrong answer doesn't end the game, since animals are
  ranked by how many answers they don't fit. The child answers by voice or with
  כן / לא / לא יודעים buttons. If the app fails, it asks which animal it was.
- In tests the app finds all 36 animals, in 6.5 questions on average, and in at
  most 14 when the child gives one wrong answer. After changing the traits, re-run
  that check: every animal must still be found within 20 questions.

## The voice

- Phone voices read Hebrew badly, so **every phrase the app says is pre-recorded**
  in the publish workflow (`tools/make_audio.py`), with recordings cached between
  runs. Dictation words are also recorded at a slow speed.
- **The owner asked for Google's best voice, Gemini if possible.** With the
  repository secret `GOOGLE_TTS_KEY`, `tools/tts_engines.py` tries the voices best
  first and records with the first one the key unlocks: Gemini (`gemini-2.5-pro-tts`,
  then `gemini-2.5-flash-tts`) in Google Cloud Text-to-Speech, a Gemini TTS model
  through the Gemini API (the newest models the key may use, found by listing them),
  Chirp 3 HD, then WaveNet. Gemini audio is encoded to mp3 with the `lameenc` package.
  **Send the Gemini API voice only the Hebrew text**: it reads any instructions out
  loud along with the text (this happened with an English reading instruction). The Gemini API uses the secret
  `GEMINI_API_KEY` (a key from Google AI Studio, which needs no service account)
  when it is set. Gemini has a daily quota: when a voice answers "429 ... quota" the
  recorder stops asking it, and every phrase falls through the other working voices
  down to Chirp 3 HD and WaveNet, so no phrase is ever left without a recording. The
  next runs try the best voice again. Without a key, or if Google
  refuses them all, it uses Microsoft's `he-IL-HilaNeural` through edge-tts. Each
  refused voice is reported as a warning in the publish run, and the "Voice clips"
  step name shows the voice used. The repository variable `GOOGLE_TTS_VOICE` forces
  one Google Cloud voice by name.
- **The owner's biggest problem is words read with the wrong pronunciation**, more
  than the sound of the voice. With a Gemini key, `tools/check_audio.py` has Gemini
  listen to every recorded phrase after recording. A phrase that sounds wrong is tried
  with each of the other working voices in turn, and the first one that sounds right
  is kept. (The first real check found Chirp 3 HD misreading 10 of 20 words.) The rest are reported as
  "Pronunciation of …" warnings in the publish run, with what was heard and what was
  expected, and the step "Pronunciation check: N of M words sound right" sums it up.
  Fix a reported word in `words.txt` (different niqqud, or a sentence after `|`).
  Verdicts are cached in `audio/checks.json`, so each clip is judged once.
- **No clicks:** `playClip` in `js/core.js` eases each clip's volume in and out over
  15 ms, also when a clip is cut off, because the owner heard a scratch on every word.
- **Sound on iPhones:** browsers allow sound only after a tap, and iPhones count
  the finger lifting (`touchend`, `click`), not touching down. `js/core.js` switches
  the sound on for all of these and plays a silent sound inside the tap. The home
  screen shows parents which voice actually played ("קול: הקלטה (...)" or "קול: הקול
  של הטלפון").
- The phone's own Hebrew voice is only a fallback for a phrase without a recording.
- **Every phrase the app speaks must live in `js/content.js`** (`P`, `NUMS`,
  `PRAISE`, `LETTER_NAMES`, `ANIMALS`, `TRAITS`) so it gets recorded. Build sentences from
  those parts, e.g. `say([P.nextWord, word.spoken])`. Never put spoken text directly
  in other files.
- Keys live only in GitHub secrets, never in the repository or in the app.

## Code map

| File | What it does |
|---|---|
| `app.html` | The screens (markup only). `build.sh` wraps it into `index.html` |
| `styles.css` | Colors (light and dark), layout, fonts |
| `js/content.js` | Everything the app says |
| `js/core.js` | Helpers, saved progress, stars, voice playback, mic |
| `js/commands.js` | Voice commands and switching screens |
| `js/weeks.js` | Reading `words.txt`, week numbers, opening a dictation |
| `js/dictation.js` | Dictation timing and checking |
| `js/spelling.js` | Spelling by letter names, letter pad |
| `js/practice.js` | Which words the child knows, and picking review words |
| `js/animals.js` | Animal games: choosing a game, shared helpers |
| `js/animal-ask.js` | The child asks, the app answers yes or no |
| `js/animal-guess.js` | The app asks, the child answers yes or no |
| `tools/make_audio.py` | Records the voice clips (runs in the publish workflow) |
| `tools/tts_engines.py` | The voices it can record with, best first |
| `tools/check_audio.py` | Gemini listens to each word and checks its pronunciation |

The scripts are plain files that share one global scope and load in the order
listed at the bottom of `app.html`. Code that runs while the page loads may only
call things defined in files loaded before it.

## Progress kept on each phone

Stars, the dictation or spelling round in progress, and how well the child knows
each word are saved in the phone's browser storage. They are per phone and
are never sent anywhere.
