
/* =====================================================
   DIGITAL DOPPELGANGER - SAMPLE DATASET
   This is the starting demo data for the application.
===================================================== */

const DEMO_DATA = {
  profile: {
    name: "Dreamer",
    occupation: "Student"
  },

  simulation: {
    dailyHours: 2,
    consistency: 60,
    practiceDays: 5,
    startingSkill: 20,
    distractionHours: 3,
    months: 12
  },

  finance: {
    savings: 5000,
    income: 10000,
    expenses: 7000,
    target: 50000,
    months: 12
  },

  goals: [
    {
      id: "goal-1",
      title: "Become an AI Engineer",
      category: "Career",
      progress: 20,
      target: 100,
      deadline: "2027-12-31",
      priority: "High"
    },
    {
      id: "goal-2",
      title: "Build a Portfolio",
      category: "Career",
      progress: 35,
      target: 100,
      deadline: "2027-06-30",
      priority: "Medium"
    },
    {
      id: "goal-3",
      title: "Publish a Research Paper",
      category: "Education",
      progress: 10,
      target: 100,
      deadline: "2027-10-31",
      priority: "High"
    },
    {
      id: "goal-4",
      title: "Save ₹50,000",
      category: "Finance",
      progress: 5000,
      target: 50000,
      deadline: "2027-12-31",
      priority: "High"
    }
  ],

  habits: [
    {
      id: "habit-1",
      name: "Study",
      description: "Focused learning session",
      completedDates: []
    },
    {
      id: "habit-2",
      name: "Exercise",
      description: "Move your body",
      completedDates: []
    },
    {
      id: "habit-3",
      name: "Read",
      description: "Read something useful",
      completedDates: []
    },
    {
      id: "habit-4",
      name: "Coding Practice",
      description: "Practice problem solving",
      completedDates: []
    },
    {
      id: "habit-5",
      name: "Sleep on Time",
      description: "Maintain a healthy sleep schedule",
      completedDates: []
    },
    {
      id: "habit-6",
      name: "Save Money",
      description: "Avoid unnecessary spending",
      completedDates: []
    }
  ]
};

/* Other example datasets */

const SKILLS_DATASET = [
  { name: "Python", level: 30, target: 80 },
  { name: "Machine Learning", level: 20, target: 80 },
  { name: "Web Development", level: 35, target: 85 },
  { name: "Quantum Computing", level: 15, target: 75 },
  { name: "Communication", level: 40, target: 85 },
  { name: "Problem Solving", level: 30, target: 90 }
];

const SCENARIOS_DATASET = [
  {
    name: "Current Routine",
    dailyHours: 2,
    consistency: 60,
    practiceDays: 5
  },
  {
    name: "Balanced Improvement",
    dailyHours: 3,
    consistency: 75,
    practiceDays: 6
  },
  {
    name: "High Discipline",
    dailyHours: 5,
    consistency: 90,
    practiceDays: 6
  }
];
