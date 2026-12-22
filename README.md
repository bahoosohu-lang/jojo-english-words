# JoJo English Words — Jojo Tuition Center
## Now a full course-management system (v2)

### Admin login (owner dashboard)
- Name: `Nadeem`
- Password: `Jojo@123`

(This is a simple fixed password, not a secure login system — anyone who
knows it can open the dashboard. Say the word if you'd like this changed
or strengthened later.)

### 5 Courses
| Course | Words | Weeks |
|---|---|---|
| GK (KG to Class 2) | 219 | 3 |
| Class 3 to 5 | 217 | 3 |
| Class 6 to 8 | 1,968 | 20 |
| Class 9 to 10 | 3,154 | 32 |
| General (All Classes) | 295 | 3 |

Built from everything already in the app — no content was lost, it's just
organized into these 5 courses now, each split into weeks of 20 new words
per day.

### Weekly rhythm (per your spec)
- **Day 1–5**: 20 new words/day, each with a test of 30% of that day's
  words (auto-next MCQs).
- **Day 6**: cumulative test over the whole week (up to 100 words), using
  40% of that week's words as test questions.
- **Day 7**: "One-Liner" revision — flashcards only, no test.
- Each day unlocks only after the previous one is completed. Week 2 opens
  the same way once Week 1's Day 6 or 7 is done, and so on until the
  course's full word list is covered.

### Candidate accounts
- Signup now also asks which course to join.
- New accounts start **Inactive** — a free demo of Week 1 / Day 1 only.
- You activate a candidate from the dashboard once they've enrolled, which
  unlocks their full course.
- Dashboard shows each candidate's password (as they chose it) and lets you
  change it directly.
- **Remove** button deletes a candidate (and their cloud record) entirely.

### Chat
Simple one-on-one messages between you and each candidate, synced live
through Firebase — open a candidate's "Chat" button from the dashboard;
candidates see the same thread from their side.

### Fee tracking
Each candidate has an amount, a due date, and a Paid checkbox. When unpaid,
a reminder line appears on their card — tap "send reminder" to drop a
reminder message straight into their chat thread.

### Reports & certificates
"Report PDF" (on both the candidate's own screen and the dashboard)
generates a landscape report card: Jojo Tuition Center seal, a colourful
border, every week/day score, and Principal Nadeem Muhammad Sohu's
signature block.

### Branding
Colourful gradient border on cards, faint seal watermark behind the whole
page, Principal's photo + signature-style name throughout.

## One extra Firestore rule needed (new: chat messages)
Firebase Console → jojo-nthp → Firestore Database → Rules — add this
alongside your existing lines:
```
match /engwords_messages/{id} { allow read, write: if true; }
```
(`engwords_candidates` should already be there from before.)

## How to publish
Upload `index.html` and `engwords-sw.js` together, side by side — same
filenames as before, so this replaces your existing version directly.

## Worth knowing
- This is a meaningful jump in complexity from the vocabulary app, so test
  it with one real demo candidate before rolling it out to students.
- Candidate passwords are stored in plain text in the dashboard (by
  design, since you asked to see and edit them) — that's a normal trade-off
  for a small institute tool, just worth knowing it isn't bank-grade
  security.
