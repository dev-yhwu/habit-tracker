// test.js — checks for habits.js (the pure streak logic).
// Run: node test.js — no dependencies.

const { todayStr, addDaysStr, currentStreak, bestStreak, lastNDays, doneInLast, newHabit } = require("./habits.js");

let passed = 0;
let failed = 0;

function check(name, actual, expected) {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (ok) {
    passed++;
  } else {
    failed++;
    console.log("FAIL: " + name + " — got " + JSON.stringify(actual) + ", expected " + JSON.stringify(expected));
  }
}

const T = "2026-12-06"; // a Sunday; keeps the tests date-independent

// addDaysStr crosses a month boundary
check("addDaysStr month rollover", addDaysStr("2026-11-30", 1), "2026-12-01");
check("addDaysStr backwards", addDaysStr("2026-12-06", -6), "2026-11-30");

// currentStreak: three in a row ending today
check("streak ending today", currentStreak(new Set(["2026-12-04", "2026-12-05", "2026-12-06"]), T), 3);
// today not done yet: streak still counts through yesterday
check("streak, today pending", currentStreak(new Set(["2026-12-04", "2026-12-05"]), T), 2);
// gap yesterday breaks it
check("streak broken by gap", currentStreak(new Set(["2026-12-03", "2026-12-06"]), T), 1);
// nothing recent at all
check("streak zero", currentStreak(new Set(["2026-11-01"]), T), 0);
check("streak empty", currentStreak(new Set(), T), 0);
// streak across a month boundary
check(
  "streak across months",
  currentStreak(new Set(["2026-11-29", "2026-11-30", "2026-12-01", "2026-12-02"]), "2026-12-02"),
  4
);

// bestStreak: longest run anywhere, not just the current one
check("best streak mid-record", bestStreak(new Set(["2026-12-01", "2026-12-02", "2026-12-03", "2026-12-05"])), 3);
check("best streak single day", bestStreak(new Set(["2026-12-05"])), 1);
check("best streak empty", bestStreak(new Set()), 0);
check("best streak beats current", bestStreak(new Set(["2026-11-20", "2026-11-21", "2026-11-22", "2026-11-23", "2026-12-06"])), 4);

// lastNDays: newest first, done flags line up
const last = lastNDays(new Set(["2026-12-06", "2026-12-04"]), 3, T);
check("lastNDays dates", last.map((d) => d.date), ["2026-12-06", "2026-12-05", "2026-12-04"]);
check("lastNDays done flags", last.map((d) => d.done), [true, false, true]);

// doneInLast counts the window
check("doneInLast 30", doneInLast(new Set(["2026-12-06", "2026-12-01", "2026-11-01"]), 30, T), 2);

// newHabit shape
const h = newHabit("Read", "violet");
check("newHabit name", h.name, "Read");
check("newHabit color", h.color, "violet");
check("newHabit days empty", h.days, []);
check("newHabit has id", typeof h.id, "string");
check("newHabit created is today", h.created, todayStr());

console.log(passed + " passed, " + failed + " failed");
process.exit(failed ? 1 : 0);
