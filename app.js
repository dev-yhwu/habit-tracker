// app.js — page wiring for the Streaks tracker.
// Storage: one localStorage key, this browser only, nothing leaves it.
// Export downloads the same JSON; import reads a file you pick.

const KEY = "streaks.habits.v1";
const GRID_DAYS = 14;

const COLORS = ["cyan", "violet", "green", "amber", "rose"];

let habits = load();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((h) => h && typeof h.name === "string" && Array.isArray(h.days));
  } catch (e) {
    return [];
  }
}

function save() {
  localStorage.setItem(KEY, JSON.stringify(habits));
}

function esc(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function dayLabel(dateStr) {
  const d = parseDay(dateStr);
  return d.toLocaleDateString(undefined, { weekday: "short" }).slice(0, 2);
}

function render() {
  const list = document.getElementById("habits");
  const empty = document.getElementById("empty");
  const today = todayStr();

  list.innerHTML = "";
  empty.hidden = habits.length !== 0;

  for (const habit of habits) {
    const days = new Set(habit.days);
    const streak = currentStreak(days, today);
    const best = bestStreak(days);
    const doneToday = days.has(today);
    const monthDone = doneInLast(days, 30, today);

    const card = document.createElement("article");
    card.className = "habit color-" + (COLORS.includes(habit.color) ? habit.color : "cyan");

    const grid = lastNDays(days, GRID_DAYS, today)
      .map((d) => {
        const label = d.date === today ? "today" : d.date;
        return (
          '<button type="button" class="day' + (d.done ? " done" : "") + '"' +
          ' data-habit="' + habit.id + '" data-date="' + d.date + '"' +
          ' title="' + label + (d.done ? " — done" : " — not done") + '"' +
          ' aria-pressed="' + d.done + '">' +
          '<span class="day-letter">' + dayLabel(d.date) + "</span>" +
          '<span class="day-num">' + Number(d.date.slice(8)) + "</span>" +
          "</button>"
        );
      })
      .join("");

    card.innerHTML =
      '<div class="habit-head">' +
      '<h2>' + esc(habit.name) + "</h2>" +
      '<button type="button" class="delete" data-delete="' + habit.id + '" title="Delete this habit">×</button>' +
      "</div>" +
      '<div class="stats">' +
      '<div class="stat"><strong>' + streak + '</strong><span>day streak</span></div>' +
      '<div class="stat"><strong>' + best + '</strong><span>best</span></div>' +
      '<div class="stat"><strong>' + habit.days.length + '</strong><span>total days</span></div>' +
      '<div class="stat"><strong>' + monthDone + ' / 30</strong><span>last 30 days</span></div>' +
      "</div>" +
      '<div class="grid">' + grid + "</div>" +
      '<button type="button" class="check' + (doneToday ? " done" : "") + '" data-toggle="' + habit.id + '">' +
      (doneToday ? "Done today — tap to undo" : "Mark today done") +
      "</button>";

    list.appendChild(card);
  }

  document.getElementById("summary").textContent = summaryLine(today);
}

function summaryLine(today) {
  if (habits.length === 0) return "";
  const done = habits.filter((h) => new Set(h.days).has(today)).length;
  return done + " of " + habits.length + " done today";
}

function findHabit(id) {
  return habits.find((h) => h.id === id);
}

function toggleDay(id, date) {
  const habit = findHabit(id);
  if (!habit) return;
  const i = habit.days.indexOf(date);
  if (i >= 0) habit.days.splice(i, 1);
  else habit.days.push(date);
  habit.days.sort();
  save();
  render();
}

document.getElementById("add-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = document.getElementById("habit-name");
  const name = input.value.trim();
  if (!name) return;
  const color = document.querySelector('input[name="color"]:checked').value;
  habits.push(newHabit(name, color));
  save();
  input.value = "";
  input.focus();
  render();
});

document.getElementById("habits").addEventListener("click", (e) => {
  const toggle = e.target.closest("[data-toggle]");
  if (toggle) {
    toggleDay(toggle.dataset.toggle, todayStr());
    return;
  }
  const day = e.target.closest("[data-date]");
  if (day) {
    toggleDay(day.dataset.habit, day.dataset.date);
    return;
  }
  const del = e.target.closest("[data-delete]");
  if (del) {
    const habit = findHabit(del.dataset.delete);
    if (habit && confirm('Delete "' + habit.name + '" and its whole history?')) {
      habits = habits.filter((h) => h.id !== habit.id);
      save();
      render();
    }
  }
});

document.getElementById("export").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify({ habits: habits }, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "streaks-backup-" + todayStr() + ".json";
  a.click();
  URL.revokeObjectURL(a.href);
});

document.getElementById("import-file").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      const incoming = Array.isArray(parsed) ? parsed : parsed.habits;
      if (!Array.isArray(incoming)) throw new Error("not a habits file");
      const clean = incoming.filter((h) => h && typeof h.name === "string" && Array.isArray(h.days));
      if (clean.length === 0) throw new Error("no habits in file");
      habits = clean;
      save();
      render();
    } catch (err) {
      alert("That file doesn't look like a Streaks backup.");
    }
    e.target.value = "";
  };
  reader.readAsText(file);
});

render();
