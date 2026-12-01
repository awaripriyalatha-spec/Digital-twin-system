
/* =====================================================
   DIGITAL DOPPELGANGER - SIMULATION ENGINE
===================================================== */

const Simulator = {

  // Calculate total learning hours over a timeline
  learningHours({
    dailyHours,
    consistency,
    practiceDays,
    months
  }) {
    const daysPerMonth = 30.4375;

    return (
      dailyHours *
      daysPerMonth *
      months *
      (consistency / 100) *
      (practiceDays / 7)
    );
  },

  // Simulated skill progression with diminishing returns.
  // This is a tracking index, not a real skill assessment.
  skillProgress(startingSkill, totalHours) {
    const start = Math.max(0, Math.min(100, startingSkill));

    // Adjustable learning coefficient
    const coefficient = 5;

    // Logarithmic growth prevents unrealistic linear progress.
    const improvement = coefficient * Math.log1p(totalHours);

    return Math.min(100, start + improvement);
  },

  // Calculate time reclaimed from reduced distractions.
  reclaimedTime(distractionHours, months) {
    const daysPerMonth = 30.4375;

    // Hypothetical scenario: reduce distraction by 1 hour/day
    const reducedDistraction = Math.max(0, distractionHours - 1);

    const reclaimedPerDay = distractionHours - reducedDistraction;

    return reclaimedPerDay * daysPerMonth * months;
  },

  // Generate monthly skill values for charting.
  monthlyProgress({
    dailyHours,
    consistency,
    practiceDays,
    startingSkill,
    months
  }) {
    const results = [];

    for (let month = 0; month <= months; month++) {
      const hours = this.learningHours({
        dailyHours,
        consistency,
        practiceDays,
        months: month
      });

      results.push({
        month,
        hours,
        skill: this.skillProgress(startingSkill, hours)
      });
    }

    return results;
  },

  // Calculate scenario outputs.
  scenario({
    dailyHours,
    consistency,
    practiceDays,
    startingSkill,
    months
  }) {
    const hours = this.learningHours({
      dailyHours,
      consistency,
      practiceDays,
      months
    });

    const skill = this.skillProgress(startingSkill, hours);

    return {
      hours: Math.round(hours),
      skill: Math.round(skill * 10) / 10,
      consistency,
      monthlyHours: Math.round(
        this.learningHours({
          dailyHours,
          consistency,
          practiceDays,
          months: 1
        })
      )
    };
  },

  // Current habit completion percentage.
  habitRate(habits, dateKey) {
    if (!habits.length) return 0;

    const completed = habits.filter(habit =>
      habit.completedDates.includes(dateKey)
    ).length;

    return Math.round((completed / habits.length) * 100);
  },

  // Calculate goal completion.
  goalProgress(goal) {
    if (!goal.target || goal.target <= 0) return 0;

    return Math.max(
      0,
      Math.min(100, (goal.progress / goal.target) * 100)
    );
  },

  // Calculate overall life progress index.
  lifeScore({ goals, habits, weeklyHours }) {
    const goalScores = goals.length
      ? goals.map(g => this.goalProgress(g))
      : [0];

    const averageGoal = goalScores.reduce((a, b) => a + b, 0) /
      goalScores.length;

    // Today's habit completion
    const today = localDateKey();
    const habitScore = this.habitRate(habits, today);

    // Learning score saturates at 20 hours/week
    const learningScore = Math.min(100, (weeklyHours / 20) * 100);

    return Math.round(
      (averageGoal * 0.4) +
      (habitScore * 0.3) +
      (learningScore * 0.3)
    );
  },

  // Estimate milestone hours.
  nextMilestone(totalHours) {
    const milestones = [100, 250, 500, 1000, 2000];

    return milestones.find(m => totalHours < m) || 2000;
  },

  // Savings projection without investment returns.
  finance({
    savings,
    income,
    expenses,
    target,
    months
  }) {
    const monthlySaving = income - expenses;

    const projectedSavings = Math.max(
      0,
      savings + monthlySaving * months
    );

    const rate = income > 0
      ? Math.max(0, (monthlySaving / income) * 100)
      : 0;

    let monthsToGoal = null;

    if (savings >= target) {
      monthsToGoal = 0;
    } else if (monthlySaving > 0) {
      monthsToGoal = Math.ceil(
        (target - savings) / monthlySaving
      );
    }

    const chartValues = [];

    for (let month = 0; month <= months; month++) {
      chartValues.push(
        Math.max(0, savings + monthlySaving * month)
      );
    }

    return {
      monthlySaving,
      projectedSavings,
      rate: Math.round(rate),
      monthsToGoal,
      chartValues
    };
  }
};
