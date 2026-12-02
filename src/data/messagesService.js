const STORAGE_KEY = 'samurai_employer_messages_v1';

const INITIAL_THREADS = [
  {
    id: 'msg-lrn-1',
    learnerId: 'lrn-1',
    learnerName: 'Alex Morgan',
    learnerAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    learnerTrack: 'Automotive Diagnostics',
    learnerType: 'Company Employee',
    unread: true,
    messages: [
      {
        id: 'm-1',
        sender: 'learner',
        text: 'Hello Master Takahashi, I have uploaded my dual-trace oscilloscope capture for Capstone 03.',
        time: '10:24 AM'
      },
      {
        id: 'm-2',
        sender: 'employer',
        text: 'Great work Alex. I will review your waveform synchronization shortly.',
        time: '10:30 AM'
      }
    ]
  },
  {
    id: 'msg-lrn-2',
    learnerId: 'lrn-2',
    learnerName: 'Marcus Vance',
    learnerAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    learnerTrack: 'Commercial HVAC & Heat Pumps',
    learnerType: 'Company Employee',
    unread: false,
    messages: [
      {
        id: 'm-3',
        sender: 'learner',
        text: 'When is the next live VRF nitrogen brazing workshop scheduled?',
        time: 'Yesterday'
      }
    ]
  },
  {
    id: 'msg-lrn-6',
    learnerId: 'lrn-6',
    learnerName: 'Yuna Kobayashi',
    learnerAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80',
    learnerTrack: 'Electrical & Automation',
    learnerType: 'Normal Learner',
    unread: false,
    messages: [
      {
        id: 'm-4',
        sender: 'learner',
        text: 'Thank you for endorsing my 3-phase PLC safety relay portfolio!',
        time: 'Nov 28'
      }
    ]
  }
];

export const messagesService = {
  getThreads: () => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error(e);
    }
    return INITIAL_THREADS;
  },

  sendMessage: (learner, text) => {
    if (!text || !text.trim()) return messagesService.getThreads();
    const threads = messagesService.getThreads();
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const newMsg = {
      id: `m-${Date.now()}`,
      sender: 'employer',
      text: text.trim(),
      time: nowTime
    };

    const existingIdx = threads.findIndex(
      (t) => t.learnerId === learner.id || t.learnerName === learner.name
    );

    let updated;
    if (existingIdx !== -1) {
      const target = {
        ...threads[existingIdx],
        unread: false,
        learnerUnread: true,
        messages: [...threads[existingIdx].messages, newMsg]
      };
      updated = [target, ...threads.filter((_, idx) => idx !== existingIdx)];
    } else {
      const newThread = {
        id: `msg-${learner.id || Date.now()}`,
        learnerId: learner.id,
        learnerName: learner.name,
        learnerAvatar: learner.avatar,
        learnerTrack: learner.track || 'Technical Trade',
        learnerType: learner.learnerType || 'Learner',
        unread: false,
        learnerUnread: true,
        messages: [newMsg]
      };
      updated = [newThread, ...threads];
    }

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
    return updated;
  },

  sendLearnerReply: (threadId, text) => {
    if (!text || !text.trim()) return messagesService.getThreads();
    const threads = messagesService.getThreads();
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const newMsg = {
      id: `m-${Date.now()}`,
      sender: 'learner',
      text: text.trim(),
      time: nowTime
    };

    const existingIdx = threads.findIndex((t) => t.id === threadId);
    let updated;
    if (existingIdx !== -1) {
      const target = {
        ...threads[existingIdx],
        unread: true,
        learnerUnread: false,
        messages: [...threads[existingIdx].messages, newMsg]
      };
      updated = [target, ...threads.filter((_, idx) => idx !== existingIdx)];
    } else {
      updated = threads;
    }

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
    return updated;
  },

  markLearnerRead: (threadId) => {
    const threads = messagesService.getThreads();
    const updated = threads.map((t) =>
      t.id === threadId ? { ...t, learnerUnread: false } : t
    );
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
    return updated;
  },

  markRead: (threadId) => {
    const threads = messagesService.getThreads();
    const updated = threads.map((t) =>
      t.id === threadId ? { ...t, unread: false } : t
    );
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
    return updated;
  }
};
