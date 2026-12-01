
/* =====================================================
   DIGITAL DOPPELGANGER - MAIN APPLICATION
===================================================== */

const STORAGE_KEY = "digitalDoppelganger_v1";

let appData;
let goalFilter = "all";
let dashboardChart = null;
let scenarioChart = null;
let financeChart = null;

const $ = selector => document.querySelector(selector);
const $$ = selector => document.querySelectorAll(selector);

function localDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function money(value) {
  return "₹" + Math.round(value).toLocaleString("en-IN");
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  }[char]));
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(appData));
}

function loadData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved) {
      return JSON.parse(saved);
    }
  } catch (error) {
    console.error("Could not load saved data:", error);
  }

  return JSON.parse(JSON.stringify(DEMO_DATA));
}

function showToast(message) {
  const toast = $("#toast");

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(showToast.timer);

  showToast.timer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}

function refreshIcons() {
  if (window.lucide) {
    lucide.createIcons();
  }
}

/* NAVIGATION */

function navigate(page) {
  $$(".page").forEach(section => {
    section.classList.remove("active");
  });

  const target = $(`#page-${page}`);

  if (!target) return;

  target.classList.add("active");

  $$(".nav-item[data-page]").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.page === page
    );
  });

  const titles = {
    dashboard: "Dashboard",
    simulator: "Life Simulator",
    goals: "My Goals",
    habits: "Habit Tracker",
    finance: "Finance Simulator"
  };

  $("#page-title").textContent = titles[page] || page;

  $("#sidebar").classList.remove("open");

  if (page === "simulator") renderSimulator();
  if (page === "finance") renderFinance();
  if (page === "dashboard") renderDashboard();
  if (page === "goals") renderGoals();
  if (page === "habits") renderHabits();
}

$$(".nav-item[data-page]").forEach(button => {
  button.addEventListener("click", () => {
    navigate(button.dataset.page);
  });
});

$$("[data-open-page]").forEach(button => {
  button.addEventListener("click", () => {
    navigate(button.dataset.openPage);
  });
});

$("#menu-toggle").addEventListener("click", () => {
  $("#sidebar").classList.toggle("open");
});

/* SIMULATOR INPUTS */

const simInputs = {
  hours: $("#sim-hours"),
  consistency: $("#sim-consistency"),
  days: $("#sim-days"),
  skill: $("#sim-skill"),
  distraction: $("#sim-distraction"),
  months: $("#sim-months")
};

function readSimulationInputs() {
  return {
    dailyHours: Number(simInputs.hours.value),
    consistency: Number(simInputs.consistency.value),
    practiceDays: Number(simInputs.days.value),
    startingSkill: Number(simInputs.skill.value),
    distractionHours: Number(simInputs.distraction.value),
    months: Number(simInputs.months.value)
  };
}

function setSimulationInputs(values) {
  simInputs.hours.value = values.dailyHours;
  simInputs.consistency.value = values.consistency;
  simInputs.days.value = values.practiceDays;
  simInputs.skill.value = values.startingSkill;
  simInputs.distraction.value = values.distractionHours;
  simInputs.months.value = values.months;
}

function updateSimulationLabels() {
  const values = readSimulationInputs();

  $("#hours-output").textContent = `${values.dailyHours} hrs`;
  $("#consistency-output").textContent = `${values.consistency}%`;
  $("#days-output").textContent = `${values.practiceDays} days`;
  $("#skill-output").textContent = `${values.startingSkill}/100`;
  $("#distraction-output").textContent = `${values.distractionHours} hrs`;
  $("#months-output").textContent = `${values.months} months`;
}

Object.values(simInputs).forEach(input => {
  input.addEventListener("input", () => {
    updateSimulationLabels();
    renderSimulator();
  });
});

/* SIMULATOR */

function renderSimulator() {
  const user = readSimulationInputs();

  const result = Simulator.scenario(user);

  $("#projected-hours").textContent =
    result.hours.toLocaleString("en-IN");

  $("#projected-skill").textContent =
    result.skill.toFixed(1);

  $("#reclaimed-hours").textContent =
    Math.round(
      Simulator.reclaimedTime(
        user.distractionHours,
        user.months
      )
    ).toLocaleString("en-IN");

  $("#milestone-result").textContent =
    `${Simulator.nextMilestone(result.hours)} hours`;

  renderScenarioChart(user);
  renderScenarioTable(user);
}

function getScenarios(user) {
  return [
    {
      name: "Current Routine",
      dailyHours: user.dailyHours,
      consistency: user.consistency,
      practiceDays: user.practiceDays
    },
    {
      name: "Balanced Improvement",
      dailyHours: Math.min(16, user.dailyHours + 1),
      consistency: Math.min(100, user.consistency + 15),
      practiceDays: Math.min(7, user.practiceDays + 1)
    },
    {
      name: "High Discipline",
      dailyHours: Math.min(16, user.dailyHours + 3),
      consistency: Math.min(100, user.consistency + 30),
      practiceDays: 7
    }
  ];
}

function renderScenarioTable(user) {
  const scenarios = getScenarios(user);

  $("#scenario-table").innerHTML = scenarios.map(scenario => {
    const result = Simulator.scenario({
      ...scenario,
      startingSkill: user.startingSkill,
      months: user.months
    });

    return `
      <tr>
        <td class="scenario-name">${escapeHTML(scenario.name)}</td>
        <td>${result.hours.toLocaleString("en-IN")}</td>
        <td>${result.skill.toFixed(1)}</td>
        <td>${result.consistency}%</td>
      </tr>
    `;
  }).join("");
}

function renderScenarioChart(user) {
  if (!window.Chart) return;

  const scenarios = getScenarios(user);

  const datasets = scenarios.map((scenario, index) => {
    const progression = Simulator.monthlyProgress({
      ...scenario,
      startingSkill: user.startingSkill,
      months: user.months
    });

    const colors = ["#ff4fa3", "#ae88ff", "#49d7a0"];

    return {
      label: scenario.name,
      data: progression.map(point => point.skill),
      borderColor: colors[index],
      backgroundColor: colors[index] + "22",
      tension: 0.35,
      fill: false
    };
  });

  if (scenarioChart) scenarioChart.destroy();

  scenarioChart = new Chart($("#scenario-chart"), {
    type: "line",
    data: {
      labels: Array.from(
        { length: user.months + 1 },
        (_, i) => `Month ${i}`
      ),
      datasets
    },
    options: chartOptions("Skill Index", 100)
  });
}

function chartOptions(axisLabel, maxValue = undefined) {
  return {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      intersect: false,
      mode: "index"
    },
    plugins: {
      legend: {
        labels: {
          color: "#aaa2b2",
          usePointStyle: true,
          boxWidth: 8,
          font: { size: 10 }
        }
      }
    },
    scales: {
      x: {
        grid: { color: "#25222d" },
        ticks: { color: "#8c8494", maxTicksLimit: 8 }
      },
      y: {
        beginAtZero: true,
        ...(maxValue ? { max: maxValue } : {}),
        grid: { color: "#25222d" },
        ticks: { color: "#8c8494" },
        title: {
          display: true,
          text: axisLabel,
          color: "#8c8494"
        }
      }
    }
  };
}

/* DASHBOARD */

function renderDashboard() {
  const user = appData.simulation;

  const weeklyHours =
    user.dailyHours *
    user.consistency / 100 *
    user.practiceDays;

  const habitRate =
    Simulator.habitRate(appData.habits, localDateKey());

  const lifeScore = Simulator.lifeScore({
    goals: appData.goals,
    habits: appData.habits,
    weeklyHours
  });

  $("#life-score").textContent = lifeScore;
  $("#life-score-bar").style.width = `${lifeScore}%`;

  $("#weekly-hours").textContent = weeklyHours.toFixed(1);
  $("#habit-consistency").textContent = habitRate;
  $("#habit-bar").style.width = `${habitRate}%`;

  $("#active-goals").textContent = appData.goals.filter(
    goal => goal.progress < goal.target
  ).length;

  $("#profile-name").textContent = appData.profile.name;
  $("#welcome-name").textContent = appData.profile.name;

  renderDashboardChart(user);
  renderDashboardGoals();
  renderDashboardHabits();
  renderInsights();
}

function renderDashboardChart(user) {
  if (!window.Chart) return;

  const points = Simulator.monthlyProgress({
    ...user,
    months: 12
  });

  if (dashboardChart) dashboardChart.destroy();

  dashboardChart = new Chart($("#dashboard-chart"), {
    type: "line",
    data: {
      labels: points.map(point => `Month ${point.month}`),
      datasets: [{
        label: "Skill Projection",
        data: points.map(point => point.skill),
        borderColor: "#ff4fa3",
        backgroundColor: "#ff4fa320",
        fill: true,
        tension: 0.35
      }]
    },
    options: chartOptions("Skill Index", 100)
  });
}

function renderDashboardGoals() {
  const goals = appData.goals.slice(0, 4);

  $("#dashboard-goals").innerHTML = goals.length
    ? goals.map(goal => goalHTML(goal)).join("")
    : emptyHTML("No goals yet. Add your first goal.");

  attachGoalButtons($("#dashboard-goals"));
}

function renderDashboardHabits() {
  const today = localDateKey();

  $("#dashboard-habits").innerHTML =
    appData.habits.slice(0, 5).map(habit => habitHTML(habit, today)).join("");

  attachHabitButtons($("#dashboard-habits"));
}

function renderInsights() {
  const user = appData.simulation;
  const weekly = user.dailyHours * user.consistency / 100 * user.practiceDays;

  const insights = [];

  if (user.consistency < 70) {
    insights.push(
      `Your consistency is ${user.consistency}%. Improving consistency may be more valuable than adding more study hours immediately.`
    );
  } else {
    insights.push(
      `Your consistency is ${user.consistency}%. Keep protecting your routine and avoid burnout.`
    );
  }

  insights.push(
    `Your routine averages ${weekly.toFixed(1)} learning hours per week.`
  );

  if (user.distractionHours >= 2) {
    insights.push(
      `Reducing distractions by one hour per day could reclaim approximately 30 hours per month.`
    );
  }

  const incomplete = appData.goals.filter(
    goal => goal.progress < goal.target
  );

  if (incomplete.length) {
    insights.push(
      `You have ${incomplete.length} active goals. Consider prioritizing your highest-impact goal.`
    );
  }

  $("#insights-list").innerHTML = insights.map(text => `
    <div class="insight-item">
      <div class="insight-bullet">✦</div>
      <p>${escapeHTML(text)}</p>
    </div>
  `).join("");
}

/* GOALS */

function goalHTML(goal) {
  const progress = Simulator.goalProgress(goal);

  return `
    <div class="goal-item" data-goal-id="${escapeHTML(goal.id)}">
      <div class="goal-item-header">
        <strong>${escapeHTML(goal.title)}</strong>
        <span class="goal-percentage">${progress.toFixed(0)}%</span>
      </div>
      <div class="progress-track">
        <div class="progress-fill pink-fill" style="width:${progress}%"></div>
      </div>
      <div class="goal-meta">
        <span>${escapeHTML(goal.category)}</span>
        <span>${escapeHTML(goal.priority || "Medium")} priority</span>
      </div>
    </div>
  `;
}

function goalCardHTML(goal) {
  const progress = Simulator.goalProgress(goal);

  return `
    <article class="goal-card">
      <div class="goal-card-header">
        <div>
          <span class="goal-category">${escapeHTML(goal.category)}</span>
          <h3 class="goal-title">${escapeHTML(goal.title)}</h3>
        </div>
        <div class="goal-card-actions">
          <button class="small-button edit-goal" data-id="${escapeHTML(goal.id)}">Edit</button>
          <button class="small-button delete-goal" data-id="${escapeHTML(goal.id)}">Delete</button>
        </div>
      </div>

      <div class="goal-item-header">
        <span class="goal-percentage">${progress.toFixed(0)}%</span>
        <span class="goal-meta">${goal.progress} / ${goal.target}</span>
      </div>

      <div class="progress-track">
        <div class="progress-fill pink-fill" style="width:${progress}%"></div>
      </div>

      <p>Deadline: ${escapeHTML(goal.deadline || "Not set")}</p>
      <p>Priority: ${escapeHTML(goal.priority || "Medium")}</p>
    </article>
  `;
}

function renderGoals() {
  let goals = [...appData.goals];

  if (goalFilter === "active") {
    goals = goals.filter(g => g.progress < g.target);
  }

  if (goalFilter === "completed") {
    goals = goals.filter(g => g.progress >= g.target);
  }

  $("#goals-container").innerHTML = goals.length
    ? goals.map(goalCardHTML).join("")
    : `<div class="panel">${emptyHTML("No goals in this filter.")}</div>`;

  attachGoalButtons($("#goals-container"));
}

$$(".filter-button").forEach(button => {
  button.addEventListener("click", () => {
    goalFilter = button.dataset.filter;

    $$(".filter-button").forEach(btn => {
      btn.classList.toggle("active", btn === button);
    });

    renderGoals();
  });
});

function attachGoalButtons(container) {
  container.querySelectorAll(".edit-goal").forEach(button => {
    button.addEventListener("click", () => {
      const goal = appData.goals.find(g => g.id === button.dataset.id);
      if (goal) openGoalModal(goal);
    });
  });

  container.querySelectorAll(".delete-goal").forEach(button => {
    button.addEventListener("click", () => {
      if (!confirm("Delete this goal?")) return;

      appData.goals = appData.goals.filter(
        goal => goal.id !== button.dataset.id
      );

      saveData();
      refreshAll();
      showToast("Goal deleted");
    });
  });
}

$("#add-goal").addEventListener("click", () => openGoalModal());

/* HABITS */

function habitHTML(habit, today) {
  const completed = habit.completedDates.includes(today);

  return `
    <div class="habit-item" data-habit-id="${escapeHTML(habit.id)}">
      <div class="habit-left">
        <button class="habit-check ${completed ? "done" : ""}"
          data-habit-toggle="${escapeHTML(habit.id)}"
          aria-label="Toggle ${escapeHTML(habit.name)}">
          ${completed ? '<i data-lucide="check"></i>' : ""}
        </button>
        <div>
          <strong>${escapeHTML(habit.name)}</strong>
          <small>${escapeHTML(habit.description || "Daily habit")}</small>
        </div>
      </div>
      <button class="small-button delete-habit"
        data-id="${escapeHTML(habit.id)}">Delete</button>
    </div>
  `;
}

function renderHabits() {
  const today = localDateKey();

  $("#habits-container").innerHTML = appData.habits.length
    ? appData.habits.map(habit => habitHTML(habit, today)).join("")
    : emptyHTML("No habits yet. Add a habit to begin.");

  attachHabitButtons($("#habits-container"));

  const rate = Simulator.habitRate(appData.habits, today);
  const completed = appData.habits.filter(
    habit => habit.completedDates.includes(today)
  ).length;

  $("#today-habit-rate").textContent = rate;
  $("#today-habit-count").textContent =
    `${completed}/${appData.habits.length}`;
}

function attachHabitButtons(container) {
  container.querySelectorAll("[data-habit-toggle]").forEach(button => {
    button.addEventListener("click", () => {
      const habit = appData.habits.find(
        h => h.id === button.dataset.habitToggle
      );

      if (!habit) return;

      const today = localDateKey();
      const index = habit.completedDates.indexOf(today);

      if (index >= 0) {
        habit.completedDates.splice(index, 1);
      } else {
        habit.completedDates.push(today);
      }

      saveData();
      refreshAll();
    });
  });

  container.querySelectorAll(".delete-habit").forEach(button => {
    button.addEventListener("click", () => {
      if (!confirm("Delete this habit?")) return;

      appData.habits = appData.habits.filter(
        habit => habit.id !== button.dataset.id
      );

      saveData();
      refreshAll();
      showToast("Habit deleted");
    });
  });

  refreshIcons();
}

$("#add-habit").addEventListener("click", () => openHabitModal());

/* MODALS */

function openModal(title, html, submitHandler) {
  $("#modal-title").textContent = title;
  $("#modal-form").innerHTML = html;
  $("#modal-overlay").classList.remove("hidden");

  $("#modal-form").onsubmit = event => {
    event.preventDefault();
    submitHandler(new FormData(event.target));
  };

  refreshIcons();
}

function closeModal() {
  $("#modal-overlay").classList.add("hidden");
}

$("#modal-close").addEventListener("click", closeModal);

$("#modal-overlay").addEventListener("click", event => {
  if (event.target === $("#modal-overlay")) closeModal();
});

function openGoalModal(goal = null) {
  const isEdit = !!goal;

  const html = `
    <label>Goal title
      <input name="title" required maxlength="100"
        value="${escapeHTML(goal?.title || "")}">
    </label>

    <label>Category
      <select name="category">
        ${["Education","Career","Health","Finance","Personal","Business"]
          .map(category => `
            <option ${goal?.category === category ? "selected" : ""}>
              ${category}
            </option>
          `).join("")}
      </select>
    </label>

    <label>Current progress
      <input name="progress" type="number" min="0"
        value="${goal?.progress ?? 0}" required>
    </label>

    <label>Target
      <input name="target" type="number" min="1"
        value="${goal?.target ?? 100}" required>
    </label>

    <label>Deadline
      <input name="deadline" type="date"
        value="${escapeHTML(goal?.deadline || "")}">
    </label>

    <label>Priority
      <select name="priority">
        ${["Low","Medium","High"].map(priority => `
          <option ${goal?.priority === priority ? "selected" : ""}>
            ${priority}
          </option>
        `).join("")}
      </select>
    </label>

    <button class="primary-button full-width" type="submit">
      ${isEdit ? "Save changes" : "Create goal"}
    </button>
  `;

  openModal(isEdit ? "Edit Goal" : "Create Goal", html, formData => {
    const target = Number(formData.get("target"));
    const progress = Number(formData.get("progress"));

    if (!Number.isFinite(target) || target <= 0 || progress < 0) {
      showToast("Enter valid progress and target values");
      return;
    }

    const newGoal = {
      id: goal?.id || `goal-${Date.now()}`,
      title: formData.get("title").trim(),
      category: formData.get("category"),
      progress,
      target,
      deadline: formData.get("deadline"),
      priority: formData.get("priority")
    };

    if (isEdit) {
      appData.goals = appData.goals.map(g =>
        g.id === goal.id ? newGoal : g
      );
    } else {
      appData.goals.push(newGoal);
    }

    saveData();
    closeModal();
    refreshAll();
    showToast(isEdit ? "Goal updated" : "Goal created");
  });
}

function openHabitModal() {
  const html = `
    <label>Habit name
      <input name="name" required maxlength="60" placeholder="Example: Practice coding">
    </label>

    <label>Description
      <input name="description" maxlength="100" placeholder="Short description">
    </label>

    <button class="primary-button full-width" type="submit">
      Create habit
    </button>
  `;

  openModal("Create Habit", html, formData => {
    const name = formData.get("name").trim();

    if (!name) return;

    appData.habits.push({
      id: `habit-${Date.now()}`,
      name,
      description: formData.get("description").trim(),
      completedDates: []
    });

    saveData();
    closeModal();
    refreshAll();
    showToast("Habit created");
  });
}

/* FINANCE */

function readFinanceInputs() {
  return {
    savings: Math.max(0, Number($("#finance-savings").value) || 0),
    income: Math.max(0, Number($("#finance-income").value) || 0),
    expenses: Math.max(0, Number($("#finance-expenses").value) || 0),
    target: Math.max(0, Number($("#finance-target").value) || 0),
    months: Math.max(1, Math.min(120, Number($("#finance-months").value) || 1))
  };
}

function renderFinance() {
  const result = Simulator.finance(readFinanceInputs());

  $("#monthly-saving").textContent = money(result.monthlySaving);
  $("#future-saving").textContent = money(result.projectedSavings);
  $("#saving-rate").textContent = result.rate;

  if (result.monthsToGoal === null) {
    $("#finance-status").textContent = "Not reached";
  } else if (result.monthsToGoal === 0) {
    $("#finance-status").textContent = "Reached!";
  } else {
    $("#finance-status").textContent =
      `${result.monthsToGoal} months`;
  }

  renderFinanceChart(result.chartValues);
}

function renderFinanceChart(values) {
  if (!window.Chart) return;

  if (financeChart) financeChart.destroy();

  financeChart = new Chart($("#finance-chart"), {
    type: "line",
    data: {
      labels: values.map((_, i) => `Month ${i}`),
      datasets: [{
        label: "Projected Savings",
        data: values,
        borderColor: "#49d7a0",
        backgroundColor: "#49d7a020",
        fill: true,
        tension: 0.25
      }]
    },
    options: chartOptions("Savings (₹)")
  });
}

["finance-savings", "finance-income", "finance-expenses",
 "finance-target", "finance-months"].forEach(id => {
  $(`#${id}`).addEventListener("input", () => {
    const finance = readFinanceInputs();
    appData.finance = finance;
    saveData();
    renderFinance();
  });
});

/* EXPORT / RESET */

$("#export-data").addEventListener("click", exportData);

function exportData() {
  const blob = new Blob(
    [JSON.stringify(appData, null, 2)],
    { type: "application/json" }
  );

  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "digital-doppelganger-data.json";
  link.click();

  URL.revokeObjectURL(link.href);

  showToast("Data exported");
}

$("#reset-data").addEventListener("click", () => {
  if (!confirm("Restore demo data? Your current saved data will be replaced.")) {
    return;
  }

  appData = JSON.parse(JSON.stringify(DEMO_DATA));
  saveData();
  refreshAll();
  showToast("Demo data restored");
});

$("#reset-simulation").addEventListener("click", () => {
  appData.simulation = JSON.parse(JSON.stringify(DEMO_DATA.simulation));
  setSimulationInputs(appData.simulation);
  saveData();
  updateSimulationLabels();
  renderSimulator();
  showToast("Simulation reset");
});

/* HELPERS */

function emptyHTML(message) {
  return `
    <div class="empty-state">
      <p>${escapeHTML(message)}</p>
    </div>
  `;
}

function refreshAll() {
  renderDashboard();
  renderSimulator();
  renderGoals();
  renderHabits();
  renderFinance();
  refreshIcons();
}

function init() {
  appData = loadData();

  // Load saved simulation settings
  setSimulationInputs(appData.simulation);

  // Load saved finance settings
  $("#finance-savings").value = appData.finance.savings;
  $("#finance-income").value = appData.finance.income;
  $("#finance-expenses").value = appData.finance.expenses;
  $("#finance-target").value = appData.finance.target;
  $("#finance-months").value = appData.finance.months;

  updateSimulationLabels();
  refreshAll();

  // Save simulation controls when changed
  Object.values(simInputs).forEach(input => {
    input.addEventListener("change", () => {
      appData.simulation = readSimulationInputs();
      saveData();
    });
  });
}

init();

/* IMPORT JSON BACKUP */

const importDataButton = $("#import-data");
const importFileInput = $("#import-file");

if (importDataButton && importFileInput) {
  importDataButton.addEventListener("click", () => {
    importFileInput.click();
  });

  importFileInput.addEventListener("change", async event => {
  const file = event.target.files[0];

  if (!file) return;

  try {
    const text = await file.text();
    const imported = JSON.parse(text);

    // Basic structure validation
    if (
      !imported.profile ||
      !imported.simulation ||
      !imported.finance ||
      !Array.isArray(imported.goals) ||
      !Array.isArray(imported.habits)
    ) {
      throw new Error("Invalid backup structure");
    }

    if (!confirm("Import this backup? Current data will be replaced.")) {
      event.target.value = "";
      return;
    }

    appData = imported;

    saveData();
    setSimulationInputs(appData.simulation);

    $("#finance-savings").value = appData.finance.savings;
    $("#finance-income").value = appData.finance.income;
    $("#finance-expenses").value = appData.finance.expenses;
    $("#finance-target").value = appData.finance.target;
    $("#finance-months").value = appData.finance.months;

    updateSimulationLabels();
    refreshAll();

    showToast("Backup imported successfully");

  } catch (error) {
    console.error(error);
    showToast("Invalid JSON backup file");
  }

  event.target.value = "";
  });
}
