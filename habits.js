// habits.js — pure habit/streak logic for the Streaks tracker.
// No DOM, no storage here: app.js owns the page, this owns the maths.
// Dates are local YYYY-MM-DD strings. A habit's `days` is a Set of
// dates the habit was done.

function todayStr(d) {
  d = d || new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return y + "-" + m + "-" + day;
}

function parseDay(s) {
  const parts = s.split("-").map(Number);
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

function addDaysStr(s, n) {
  const d = parseDay(s);
  d.setDate(d.getDate() + n);
  return todayStr(d);
}

// Current streak: consecutive done days ending today, or ending
// yesterday when today isn't done yet (a streak isn't broken by a
// day that hasn't happened yet). 0 when neither today nor yesterday
// is done.
function currentStreak(days, today) {
  today = today || todayStr();
  let cursor = days.has(today) ? today : addDaysStr(today, -1);
  if (!days.has(cursor)) return 0;
  let n = 0;
  while (days.has(cursor)) {
    n++;
    cursor = addDaysStr(cursor, -1);
  }
  return n;
}

// Longest run of consecutive done days anywhere in the record.
function bestStreak(days) {
  let best = 0;
  for (const d of days) {
    // Only start counting at the first day of a run.
    if (days.has(addDaysStr(d, -1))) continue;
    let n = 0;
    let cursor = d;
    while (days.has(cursor)) {
      n++;
      cursor = addDaysStr(cursor, 1);
    }
    if (n > best) best = n;
  }
  return best;
}

// Done-days in the last `n` days (including today), as a count and
// the list of dates, newest first — what the grid renders.
function lastNDays(days, n, today) {
  today = today || todayStr();
  const out = [];
  for (let i = 0; i < n; i++) {
    const d = addDaysStr(today, -i);
    out.push({ date: d, done: days.has(d) });
  }
  return out;
}

// Completions in the last `n` days, for the "x / n this month"-style line.
function doneInLast(days, n, today) {
  return lastNDays(days, n, today).filter((d) => d.done).length;
}

function newHabit(name, color) {
  return {
    id: "h" + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36),
    name: name,
    color: color || "cyan",
    created: todayStr(),
    days: [],
  };
}

if (typeof module !== "undefined") {
  module.exports = { todayStr, parseDay, addDaysStr, currentStreak, bestStreak, lastNDays, doneInLast, newHabit };
}
