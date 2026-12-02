const STORAGE_KEY = 'samurai_learner_badges_v1';

const INITIAL_BADGES = [
  {
    id: 'bdg-auto',
    title: 'Automotive & OBD-II Specialist',
    courseType: 'Automotive & Mechanical',
    awardedAt: 'Nov 14, 2026',
    color: '#304FE8',
    bg: '#EEF2FF',
    border: 'rgba(48, 79, 232, 0.25)'
  },
  {
    id: 'bdg-hvac',
    title: 'Commercial HVAC & Heat Pump Pro',
    courseType: 'HVAC & Refrigeration',
    awardedAt: 'Oct 28, 2026',
    color: '#0284C7',
    bg: '#E0F2FE',
    border: 'rgba(2, 132, 199, 0.25)'
  },
  {
    id: 'bdg-weld',
    title: 'JIS Low-Hydrogen Welding Certified',
    courseType: 'Welding & Metallurgy',
    awardedAt: 'Sep 19, 2026',
    color: '#D97706',
    bg: '#FEF3C7',
    border: 'rgba(217, 119, 6, 0.28)'
  },
  {
    id: 'bdg-elec',
    title: '3-Phase Electrical & Automation',
    courseType: 'Electrical & Automation',
    awardedAt: 'Aug 05, 2026',
    color: '#059669',
    bg: '#ECFDF5',
    border: 'rgba(5, 150, 105, 0.25)'
  }
];

export const badgesService = {
  getEarnedBadges: () => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error(e);
    }
    return INITIAL_BADGES;
  },

  awardBadgeForCourse: (courseTitle) => {
    const current = badgesService.getEarnedBadges();
    const lower = (courseTitle || '').toLowerCase();

    let badgeData = {
      id: `bdg-${Date.now()}`,
      title: `${courseTitle} Completer`,
      courseType: 'Technical Trade',
      awardedAt: 'Just now',
      color: '#304FE8',
      bg: '#EEF2FF',
      border: 'rgba(48, 79, 232, 0.25)'
    };

    if (lower.includes('automotive') || lower.includes('obd') || lower.includes('ev')) {
      badgeData = {
        id: 'bdg-auto',
        title: 'Automotive & OBD-II Specialist',
        courseType: 'Automotive & Mechanical',
        awardedAt: 'Nov 2026',
        color: '#304FE8',
        bg: '#EEF2FF',
        border: 'rgba(48, 79, 232, 0.25)'
      };
    } else if (lower.includes('hvac') || lower.includes('heat pump') || lower.includes('refrigeration')) {
      badgeData = {
        id: 'bdg-hvac',
        title: 'Commercial HVAC & Heat Pump Pro',
        courseType: 'HVAC & Refrigeration',
        awardedAt: 'Nov 2026',
        color: '#0284C7',
        bg: '#E0F2FE',
        border: 'rgba(2, 132, 199, 0.25)'
      };
    } else if (lower.includes('weld') || lower.includes('pipe') || lower.includes('hydraulic')) {
      badgeData = {
        id: 'bdg-weld',
        title: 'JIS Low-Hydrogen Welding Certified',
        courseType: 'Welding & Metallurgy',
        awardedAt: 'Nov 2026',
        color: '#D97706',
        bg: '#FEF3C7',
        border: 'rgba(217, 119, 6, 0.28)'
      };
    } else if (lower.includes('electrical') || lower.includes('plc') || lower.includes('automation')) {
      badgeData = {
        id: 'bdg-elec',
        title: '3-Phase Electrical & Automation',
        courseType: 'Electrical & Automation',
        awardedAt: 'Nov 2026',
        color: '#059669',
        bg: '#ECFDF5',
        border: 'rgba(5, 150, 105, 0.25)'
      };
    }

    const exists = current.some((b) => b.id === badgeData.id || b.title === badgeData.title);
    if (exists) return { badges: current, newlyAwarded: null };

    const updated = [badgeData, ...current];
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
    return { badges: updated, newlyAwarded: badgeData };
  }
};
