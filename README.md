# Streaks — a small habit tracker

Add a habit, tap the days you did it, watch the streak grow. That is the
whole app.

Everything runs in your browser and your data stays in `localStorage` —
no account, no server, nothing uploaded anywhere.

## How to run

No build step, no dependencies. Open `index.html` in a browser, or serve
the folder:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## How to use

1. Type a habit (e.g. "Read 20 pages"), pick a colour, add it.
2. Tap **Mark today done** when you do it. Tap any day in the 14-day
   grid to mark or undo that day — so a day you forgot to tap can still
   be filled in honestly.
3. Each habit shows its current streak, best streak, total done days,
   and how many of the last 30 days you did it. Delete removes the habit
   and its whole history (it asks first).

A streak counts through yesterday when today isn't done yet — a day
that hasn't happened doesn't break anything. One missed day breaks the
streak, like it should.

## Backup

**Export backup** downloads a plain JSON file with your habit names and
done-dates. **Import backup** reads one back. The format is deliberately
simple and readable — the same shape Tunvio's backup uses for its
history.

## Files

- `index.html` — the page
- `styles.css` — dark, quiet styling; no framework
- `app.js` — page wiring and `localStorage`
- `habits.js` — the pure streak maths (no DOM, so it can be tested)
- `test.js` — checks for the streak maths

## Verify

```bash
node --check habits.js
node --check app.js
node test.js   # 20 checks on streaks, month boundaries, gaps, best streak
```

## License

MIT — see `LICENSE`.
