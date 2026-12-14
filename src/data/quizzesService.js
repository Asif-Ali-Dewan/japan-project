const QUIZZES_STORAGE_KEY = 'samurai_quizzes_v1';
const ATTEMPTS_STORAGE_KEY = 'samurai_quiz_attempts_v1';

// Normalize course names so Employer & Learner titles match reliably
const normalizeCourseName = (name = '') => {
  const lower = name.toLowerCase();
  if (lower.includes('automotive') || lower.includes('obd-ii')) return 'automotive';
  if (lower.includes('electrical') && !lower.includes('hvac')) return 'electrical';
  if (lower.includes('hvac') || lower.includes('refrigeration') || lower.includes('heat pump')) return 'hvac';
  if (lower.includes('welding') || lower.includes('pipework') || lower.includes('hydraulic')) return 'welding';
  if (lower.includes('plumbing')) return 'plumbing';
  if (lower.includes('carpentry')) return 'carpentry';
  if (lower.includes('pipe fitting')) return 'pipe-fitting';
  if (lower.includes('motorcycle')) return 'motorcycle';
  return lower.trim();
};

export const INITIAL_QUIZZES = [
  {
    id: 'quiz-1',
    courseTitle: 'Automotive Mechanic & Engine Diagnostics',
    type: 'Quiz',
    title: 'OBD-II Mode $06 & Dual-Trace Oscilloscope Check',
    durationMinutes: 15,
    dueDate: 'Due in 3 days',
    passingScore: 70,
    createdBy: 'Kenji Takahashi',
    createdAt: '2 days ago',
    questions: [
      {
        id: 'q1',
        prompt: 'Which OBD-II mode provides access to onboard diagnostic monitoring test results for non-continuous monitors such as misfire and catalyst efficiency?',
        options: ['Mode $01', 'Mode $03', 'Mode $06', 'Mode $09'],
        correctIndex: 2
      },
      {
        id: 'q2',
        prompt: 'What is the standard differential termination resistance across CAN-H and CAN-L on a healthy ISO 11898 / CAN-FD bus (powered off)?',
        options: ['30 Ω', '60 Ω', '120 Ω', '240 Ω'],
        correctIndex: 1
      },
      {
        id: 'q3',
        prompt: 'Before disconnecting a hybrid high-voltage inverter assembly, what is the mandatory minimum capacitor discharge wait time after pulling the Manual Service Disconnect?',
        options: ['30 seconds', '1 minute', '5 minutes (or OEM spec) + zero-potential check', 'No wait required'],
        correctIndex: 2
      }
    ]
  },
  {
    id: 'quiz-2',
    courseTitle: 'Electrical Installation & Repair',
    type: 'Assessment',
    title: 'JIS 3-Phase Panel Wiring & LOTO Safety Assessment',
    durationMinutes: 20,
    dueDate: 'Due in 5 days',
    passingScore: 75,
    createdBy: 'Hiroshi Sato',
    createdAt: '1 day ago',
    questions: [
      {
        id: 'q1',
        prompt: 'In a 200V 3-phase industrial distribution panel, what must be verified immediately after applying Lockout-Tagout (LOTO) and before touching busbars?',
        options: [
          'Check panel paint finish',
          'Perform Live-Dead-Live zero-voltage test with a CAT III/IV meter',
          'Reset all thermal overload relays',
          'Tighten conduit locknuts'
        ],
        correctIndex: 1
      },
      {
        id: 'q2',
        prompt: 'What happens if any two phase conductors (L1 and L2) are swapped on a 3-phase induction motor starter?',
        options: [
          'The motor runs at half speed',
          'The motor reverses rotation direction',
          'The circuit breaker trips immediately',
          'Power factor drops to zero'
        ],
        correctIndex: 1
      },
      {
        id: 'q3',
        prompt: 'Which protective device primarily guards personnel against earth leakage / ground fault shock hazards?',
        options: ['MCCB / GFCI (ELCB)', 'Contactor coil', 'Phase sequence relay', 'Current transformer'],
        correctIndex: 0
      }
    ]
  },
  {
    id: 'quiz-3',
    courseTitle: 'AC & Refrigeration Technician (HVAC)',
    type: 'Assessment',
    title: 'R-32 Brazing & Standing Vacuum Decay Competency Assessment',
    durationMinutes: 15,
    dueDate: 'Due this week',
    passingScore: 70,
    createdBy: 'Daiki Watanabe',
    createdAt: '3 days ago',
    questions: [
      {
        id: 'q1',
        prompt: 'Why is dry nitrogen purged continuously at low pressure (0.1–0.2 bar) inside copper tubing during silver brazing?',
        options: [
          'To cool the torch tip',
          'To prevent internal copper oxide scale formation',
          'To pressurize the compressor crankcase',
          'To detect refrigerant leaks'
        ],
        correctIndex: 1
      },
      {
        id: 'q2',
        prompt: 'Under JIS B 8607 commercial HVAC commissioning, what is the target deep vacuum level before performing a standing decay test?',
        options: ['Below 5,000 microns', 'Below 1,500 microns', 'Below 300 microns', '0 PSI gauge'],
        correctIndex: 2
      }
    ]
  },
  {
    id: 'quiz-4',
    courseTitle: 'Welding & Metal Fabrication',
    type: 'Quiz',
    title: 'JIS Z 3801 SMAW & GTAW Root Pass Quality Check',
    durationMinutes: 12,
    dueDate: 'Due in 6 days',
    passingScore: 70,
    createdBy: 'Takeshi Mori',
    createdAt: '4 days ago',
    questions: [
      {
        id: 'q1',
        prompt: 'Which shielding gas is standard for GTAW (TIG) root passes on stainless steel hydraulic pipework?',
        options: ['100% CO2', '100% Argon (with backing purge)', 'Oxygen-Acetylene', 'Compressed Air'],
        correctIndex: 1
      },
      {
        id: 'q2',
        prompt: 'Why must low-hydrogen SMAW electrodes (e.g., E7018 / JIS D5016) be stored in a heated drying oven before use?',
        options: [
          'To increase arc voltage',
          'To prevent moisture pickup that causes hydrogen-induced cold cracking',
          'To melt the flux coating faster',
          'To reduce spatter color'
        ],
        correctIndex: 1
      }
    ]
  }
];

export const quizzesService = {
  getAllQuizzes: () => {
    try {
      const stored = localStorage.getItem(QUIZZES_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.error(e);
    }
    return INITIAL_QUIZZES;
  },

  getQuizzesByCourse: (courseTitle) => {
    const targetNorm = normalizeCourseName(courseTitle);
    return quizzesService.getAllQuizzes().filter(
      (q) => q.courseTitle === courseTitle || normalizeCourseName(q.courseTitle) === targetNorm
    );
  },

  getQuizzesForCourses: (enrolledCourseTitles = []) => {
    const normalizedSet = new Set(enrolledCourseTitles.map(normalizeCourseName));
    return quizzesService.getAllQuizzes().filter(
      (q) =>
        enrolledCourseTitles.includes(q.courseTitle) ||
        normalizedSet.has(normalizeCourseName(q.courseTitle))
    );
  },

  addQuiz: (quizData) => {
    const current = quizzesService.getAllQuizzes();
    const newQuiz = {
      id: `quiz-${Date.now()}`,
      createdAt: 'Just now',
      createdBy: 'Kenji Takahashi',
      passingScore: 70,
      durationMinutes: 15,
      dueDate: 'Due in 7 days',
      type: 'Quiz',
      ...quizData
    };
    const updated = [newQuiz, ...current];
    try {
      localStorage.setItem(QUIZZES_STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
    return { updated, newQuiz };
  },

  deleteQuiz: (quizId) => {
    const current = quizzesService.getAllQuizzes();
    const updated = current.filter((q) => q.id !== quizId);
    try {
      localStorage.setItem(QUIZZES_STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
    return updated;
  },

  getAllAttempts: () => {
    try {
      const stored = localStorage.getItem(ATTEMPTS_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch (e) {
      console.error(e);
    }
    return {
      'alex.morgan@samuraitalent.io': {
        'quiz-4': {
          quizId: 'quiz-4',
          scorePercent: 100,
          correctCount: 2,
          totalQuestions: 2,
          passed: true,
          answers: { 0: 1, 1: 1 },
          submittedAt: 'Nov 28, 2026 · 04:30 PM'
        }
      }
    };
  },

  getAttemptsByLearner: (learnerEmail = 'alex.morgan@samuraitalent.io') => {
    const all = quizzesService.getAllAttempts();
    return all[learnerEmail.toLowerCase()] || {};
  },

  submitAttempt: (quizId, answers = {}, learnerEmail = 'alex.morgan@samuraitalent.io') => {
    const quiz = quizzesService.getAllQuizzes().find((q) => q.id === quizId);
    if (!quiz) return null;

    const totalQuestions = quiz.questions.length || 1;
    let correctCount = 0;
    quiz.questions.forEach((q, idx) => {
      if (answers[idx] === q.correctIndex) {
        correctCount += 1;
      }
    });
    const scorePercent = Math.round((correctCount / totalQuestions) * 100);
    const passed = scorePercent >= (quiz.passingScore || 70);

    const attempt = {
      quizId,
      scorePercent,
      correctCount,
      totalQuestions,
      passed,
      answers,
      submittedAt: new Date().toLocaleString()
    };

    const all = quizzesService.getAllAttempts();
    const key = learnerEmail.toLowerCase();
    const updatedAll = {
      ...all,
      [key]: {
        ...(all[key] || {}),
        [quizId]: attempt
      }
    };
    try {
      localStorage.setItem(ATTEMPTS_STORAGE_KEY, JSON.stringify(updatedAll));
    } catch (e) {
      console.error(e);
    }
    return attempt;
  }
};
