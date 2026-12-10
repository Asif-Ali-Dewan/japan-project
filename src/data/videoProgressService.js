// Unified Video Watch & Course Progress Service
// Shared across Learner Portal, Employer/Course Provider Portal, and Admin Portal

import { courseContentService } from './courseContentService';

const STORAGE_KEY = 'samurai_video_progress_v1';
export const VIDEO_PROGRESS_EVENT = 'samurai_video_progress_updated';

export const parseDurationSeconds = (durationStr) => {
  if (typeof durationStr === 'number' && durationStr > 0) return durationStr;
  if (!durationStr || typeof durationStr !== 'string') return 1800;
  const minMatch = durationStr.match(/(\d+)\s*min/i);
  const hrMatch = durationStr.match(/(\d+)\s*h/i);
  let total = 0;
  if (hrMatch) total += parseInt(hrMatch[1], 10) * 3600;
  if (minMatch) total += parseInt(minMatch[1], 10) * 60;
  return total > 0 ? total : 1800;
};

export const formatMinutes = (seconds) => {
  const mins = Math.round((seconds || 0) / 60);
  return `${mins} min`;
};

const INITIAL_PROGRESS = {
  'Automotive Diagnostic Specialist & OBD-II Mastery': {
    'mat-1': { watchedSeconds: 2280, durationSeconds: 2280, percent: 100, completed: true, lastWatchedAt: 'Today, 10:15 AM' },
    'mat-auto-v2': { watchedSeconds: 1560, durationSeconds: 1560, percent: 100, completed: true, lastWatchedAt: 'Yesterday' },
    'mat-auto-v3': { watchedSeconds: 840, durationSeconds: 1860, percent: 45, completed: false, lastWatchedAt: '2 days ago' }
  },
  'Commercial HVAC & Inverter Heat Pump Systems': {
    'mat-hvac-1': { watchedSeconds: 2520, durationSeconds: 2520, percent: 100, completed: true, lastWatchedAt: 'Today, 09:40 AM' },
    'mat-hvac-v2': { watchedSeconds: 1080, durationSeconds: 1740, percent: 62, completed: false, lastWatchedAt: 'Yesterday' },
    'mat-hvac-v3': { watchedSeconds: 0, durationSeconds: 2040, percent: 0, completed: false, lastWatchedAt: null }
  },
  'Hydraulic Pipework & JIS Low-Hydrogen Welding': {
    'mat-weld-1': { watchedSeconds: 2100, durationSeconds: 2100, percent: 100, completed: true, lastWatchedAt: 'Nov 24, 2026' },
    'mat-weld-v2': { watchedSeconds: 1680, durationSeconds: 1680, percent: 100, completed: true, lastWatchedAt: 'Nov 25, 2026' },
    'mat-weld-v3': { watchedSeconds: 1920, durationSeconds: 1920, percent: 100, completed: true, lastWatchedAt: 'Nov 26, 2026' }
  }
};

const resolveProgressKey = (courseTitle = '') => {
  if (!courseTitle) return '';
  if (INITIAL_PROGRESS[courseTitle]) return courseTitle;
  const lower = courseTitle.toLowerCase();
  if (lower.includes('automotive mechanic') || lower.includes('obd-ii mastery')) {
    return 'Automotive Diagnostic Specialist & OBD-II Mastery';
  }
  if (lower.includes('ac & refrigeration') || lower.includes('commercial hvac')) {
    return 'Commercial HVAC & Inverter Heat Pump Systems';
  }
  if (lower.includes('hydraulic pipework') || lower.includes('plumbing systems')) {
    return 'Hydraulic Pipework & JIS Low-Hydrogen Welding';
  }
  return courseTitle;
};

const readStore = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    console.error(e);
  }
  return JSON.parse(JSON.stringify(INITIAL_PROGRESS));
};

const writeStore = (data) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(VIDEO_PROGRESS_EVENT));
    }
  } catch (e) {
    console.error(e);
  }
};

export const videoProgressService = {
  getVideoProgress: (courseTitle, videoId, durationLabel = '30 min') => {
    const key = resolveProgressKey(courseTitle);
    const store = readStore();
    const courseMap = store[key] || {};
    const entry = courseMap[videoId];
    const fallbackDuration = parseDurationSeconds(durationLabel);

    if (!entry) {
      return {
        watchedSeconds: 0,
        durationSeconds: fallbackDuration,
        percent: 0,
        completed: false,
        lastWatchedAt: null
      };
    }

    const durationSeconds = entry.durationSeconds || fallbackDuration;
    const percent = Math.min(100, Math.max(0, Math.round((entry.watchedSeconds / durationSeconds) * 100)));
    return {
      ...entry,
      durationSeconds,
      percent: entry.completed ? 100 : percent
    };
  },

  updateVideoWatchTime: (courseTitle, videoId, watchedSeconds, durationLabelOrSeconds) => {
    const key = resolveProgressKey(courseTitle);
    const store = readStore();
    if (!store[key]) store[key] = {};

    const durationSeconds = parseDurationSeconds(durationLabelOrSeconds);
    const clampedWatched = Math.min(durationSeconds, Math.max(0, Math.round(watchedSeconds)));
    const percent = Math.min(100, Math.round((clampedWatched / durationSeconds) * 100));
    const completed = percent >= 90;

    store[key][videoId] = {
      watchedSeconds: completed ? durationSeconds : clampedWatched,
      durationSeconds,
      percent: completed ? 100 : percent,
      completed,
      lastWatchedAt: 'Just now'
    };

    writeStore(store);
    return store[key][videoId];
  },

  toggleVideoCompleted: (courseTitle, videoId, durationLabelOrSeconds) => {
    const current = videoProgressService.getVideoProgress(courseTitle, videoId, durationLabelOrSeconds);
    const key = resolveProgressKey(courseTitle);
    const store = readStore();
    if (!store[key]) store[key] = {};

    const durationSeconds = parseDurationSeconds(durationLabelOrSeconds);
    const nextCompleted = !current.completed;

    store[key][videoId] = {
      watchedSeconds: nextCompleted ? durationSeconds : 0,
      durationSeconds,
      percent: nextCompleted ? 100 : 0,
      completed: nextCompleted,
      lastWatchedAt: nextCompleted ? 'Just now' : null
    };

    writeStore(store);
    return store[key][videoId];
  },

  getCourseVideoSummary: (courseTitle, materialsOverride = null) => {
    const materials = materialsOverride || courseContentService.getMaterialsByCourse(courseTitle);
    const videos = materials.filter((m) => m.type === 'video');

    if (videos.length === 0) {
      return {
        totalVideos: 0,
        completedVideos: 0,
        inProgressVideos: 0,
        totalSeconds: 0,
        watchedSeconds: 0,
        totalMinutes: 0,
        watchedMinutes: 0,
        percent: 0,
        perVideo: {}
      };
    }

    let completedVideos = 0;
    let inProgressVideos = 0;
    let totalSeconds = 0;
    let watchedSeconds = 0;
    const perVideo = {};

    videos.forEach((v) => {
      const prog = videoProgressService.getVideoProgress(courseTitle, v.id, v.duration);
      perVideo[v.id] = prog;
      totalSeconds += prog.durationSeconds;
      watchedSeconds += prog.completed ? prog.durationSeconds : prog.watchedSeconds;
      if (prog.completed) completedVideos += 1;
      else if (prog.percent > 0) inProgressVideos += 1;
    });

    const percent = totalSeconds > 0 ? Math.min(100, Math.round((watchedSeconds / totalSeconds) * 100)) : 0;

    return {
      totalVideos: videos.length,
      completedVideos,
      inProgressVideos,
      totalSeconds,
      watchedSeconds,
      totalMinutes: Math.round(totalSeconds / 60),
      watchedMinutes: Math.round(watchedSeconds / 60),
      percent,
      perVideo
    };
  },

  // Course Provider / Admin cohort-level analytics combining cohort baseline + live learner state
  getProviderCourseAnalytics: (courseTitle, apprenticesCount = 0, materialsOverride = null) => {
    const summary = videoProgressService.getCourseVideoSummary(courseTitle, materialsOverride);
    const materials = materialsOverride || courseContentService.getMaterialsByCourse(courseTitle);
    const videos = materials.filter((m) => m.type === 'video');

    const perVideoStats = {};
    let aggregateRate = 0;

    videos.forEach((v, idx) => {
      const learnerProg = summary.perVideo[v.id]?.percent || 0;
      // Blend realistic cohort completion (earlier modules watched more) with active learner progress
      const cohortBase = Math.max(48, 92 - idx * 14);
      const avgWatchPercent = apprenticesCount > 0
        ? Math.min(100, Math.round(cohortBase * 0.75 + learnerProg * 0.25))
        : learnerProg;
      const viewersCount = apprenticesCount > 0
        ? Math.max(1, Math.round((apprenticesCount * avgWatchPercent) / 100))
        : (learnerProg > 0 ? 1 : 0);

      perVideoStats[v.id] = {
        avgWatchPercent,
        viewersCount,
        learnerPercent: learnerProg
      };
      aggregateRate += avgWatchPercent;
    });

    const avgCompletionPercent = videos.length > 0 ? Math.round(aggregateRate / videos.length) : 0;

    return {
      totalVideos: videos.length,
      totalMinutes: summary.totalMinutes,
      avgCompletionPercent,
      activeWatchersCount: apprenticesCount > 0
        ? Math.round((apprenticesCount * avgCompletionPercent) / 100)
        : (summary.watchedMinutes > 0 ? 1 : 0),
      learnerCompletedVideos: summary.completedVideos,
      learnerPercent: summary.percent,
      perVideoStats
    };
  },

  // Per-apprentice video watch summary for Employer Enrolled Apprentices view
  getApprenticeVideoSummary: (apprenticeId, courseTitle, fallbackProgress = 75) => {
    const videos = courseContentService.getVideosByCourse(courseTitle);
    const totalVideos = videos.length || 3;
    const totalMinutes = videos.reduce((acc, v) => acc + Math.round(parseDurationSeconds(v.duration) / 60), 0) || 90;

    // For the primary featured apprentice (app-1 / Haruki), sync with live learner progress
    if (apprenticeId === 'app-1') {
      const live = videoProgressService.getCourseVideoSummary(courseTitle);
      return {
        watchedVideos: live.completedVideos,
        totalVideos: live.totalVideos || totalVideos,
        watchPercent: live.percent,
        watchedMinutes: live.watchedMinutes,
        totalMinutes: live.totalMinutes || totalMinutes
      };
    }

    const watchPercent = Math.min(100, Math.max(0, fallbackProgress));
    const watchedVideos = Math.min(totalVideos, Math.round((watchPercent / 100) * totalVideos));
    const watchedMinutes = Math.round((watchPercent / 100) * totalMinutes);

    return {
      watchedVideos,
      totalVideos,
      watchPercent,
      watchedMinutes,
      totalMinutes
    };
  },

  // Detailed per-video & content breakdown for Employer "View Logbook" modal
  getApprenticeDetailedWatchList: (apprenticeId, courseTitle, fallbackProgress = 75) => {
    const materials = courseContentService.getMaterialsByCourse(courseTitle);
    const videos = materials.filter((m) => m.type === 'video');
    const summary = videoProgressService.getApprenticeVideoSummary(apprenticeId, courseTitle, fallbackProgress);

    const items = materials.map((mat, idx) => {
      const totalMinutes = mat.type === 'video' ? Math.round(parseDurationSeconds(mat.duration) / 60) : 0;

      if (apprenticeId === 'app-1' && mat.type === 'video') {
        const prog = videoProgressService.getVideoProgress(courseTitle, mat.id, mat.duration);
        return {
          id: mat.id,
          title: mat.title,
          type: mat.type,
          durationLabel: mat.duration || '30 min',
          percent: prog.percent,
          watchedMinutes: Math.round((prog.completed ? prog.durationSeconds : prog.watchedSeconds) / 60),
          totalMinutes: Math.round(prog.durationSeconds / 60),
          completed: prog.completed,
          lastWatchedAt: prog.lastWatchedAt
        };
      }

      if (mat.type === 'video') {
        const vidIndex = videos.findIndex((v) => v.id === mat.id);
        const stepSize = videos.length > 0 ? 100 / videos.length : 100;
        const threshold = vidIndex * stepSize;
        let percent = 0;
        if (fallbackProgress >= threshold + stepSize) {
          percent = 100;
        } else if (fallbackProgress > threshold) {
          percent = Math.min(95, Math.max(15, Math.round(((fallbackProgress - threshold) / stepSize) * 100)));
        }
        const completed = percent >= 90;
        const finalPct = completed ? 100 : percent;
        return {
          id: mat.id,
          title: mat.title,
          type: mat.type,
          durationLabel: mat.duration || '30 min',
          percent: finalPct,
          watchedMinutes: Math.round((finalPct / 100) * totalMinutes),
          totalMinutes,
          completed,
          lastWatchedAt: finalPct > 0 ? (completed ? 'Completed' : 'In progress') : null
        };
      }

      // Non-video content (PDF, Text, Assignment)
      const contentCompleted = fallbackProgress >= 50 + idx * 10;
      return {
        id: mat.id,
        title: mat.title,
        type: mat.type,
        durationLabel: mat.readTime || mat.fileSize || mat.dueDate || 'Module',
        percent: contentCompleted ? 100 : 0,
        watchedMinutes: 0,
        totalMinutes: 0,
        completed: contentCompleted,
        lastWatchedAt: contentCompleted ? 'Reviewed' : null
      };
    });

    return { summary, items };
  }
};
