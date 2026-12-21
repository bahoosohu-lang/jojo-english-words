# JoJo English Words — Jojo Tuition Center

Covers KG through college in one app:

| Class Level | Words |
|---|---|
| KG (Kindergarten) — First Words | 49 |
| Foundation (Class 1-5) | 387 |
| Class 6 | 718 |
| Class 7 | 149 |
| Class 8 — Master Vocabulary | 1,101 |
| Exam Vocabulary (Class 9 to College) | 3,154 |
| Medical Terms & Treatment | 74 |
| Engineering & Mechanical Terms | 65 |
| Human Body & Anatomy | 83 |
| Jobs & Computer Skills | 73 |
| **Total** | **5,853 words, 102 chapters, 10 levels** |

## About the KG level
New colors, shapes, numbers 1-20, days & months, seasons & weather,
opposites, and everyday greetings — with emoji pictures like the Foundation
level flashcards. 108 words were drafted; many (numbers, days, hot/cold,
etc.) already existed elsewhere in the app, so only the 49 genuinely new
ones were added — nothing repeats.

## What's included (every chapter)
- **Flashcards** — tap to flip English/Sindhi, "Hear it" reads the word aloud.
- **Practice Drills** — 10-question auto-next quiz per chapter.
- **Candidate accounts + Owner Dashboard**, synced live across every phone.
- Offline/PWA caching (`engwords-sw.js`) and JoJo Tuition Center branding.

## Setup (only needed once)
Firebase Console → jojo-nthp → Firestore Database → Rules:
```
match /engwords_candidates/{id} { allow read, write: if true; }
```

## How to publish
Upload `index.html` and `engwords-sw.js` together, side by side.
