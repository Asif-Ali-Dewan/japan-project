import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  MapPin,
  Users,
  CheckCircle2,
  Clock,
  Building2,
  X,
  Bookmark,
  Share2,
  Check,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import { jobsService } from '../../data/jobsService';

const ITEMS_PER_PAGE = 5;

const parseSalaryValue = (salaryStr = '') => {
  const nums = salaryStr.replace(/,/g, '').match(/\d+/g);
  if (!nums || nums.length === 0) return 0;
  const maxVal = Math.max(...nums.map((n) => parseInt(n, 10)));
  if (salaryStr.toLowerCase().includes('hour')) return maxVal * 2000;
  return maxVal;
};

const inferTradeTrack = (job) => {
  const text = `${job.title} ${job.description}`.toLowerCase();
  if (text.includes('automotive') || text.includes('powertrain') || text.includes('ev ') || text.includes('mechanic') || text.includes('hybrid')) {
    return 'Automotive & EV';
  }
  if (text.includes('hvac') || text.includes('refrigeration') || text.includes('heat pump') || text.includes('cryogenic')) {
    return 'HVAC & Refrigeration';
  }
  if (text.includes('weld') || text.includes('pipe') || text.includes('hydraulic') || text.includes('valve')) {
    return 'Welding & Piping';
  }
  return 'Electrical & Automation';
};

const extractSkillTags = (job) => {
  const tags = [];
  const text = `${job.title} ${(job.requirements || []).join(' ')}`;
  if (/jis/i.test(text)) tags.push('JIS Certified');
  if (/obd-ii|oscilloscope|ecu/i.test(text)) tags.push('OBD-II & ECU');
  if (/hvac|vrf|r-410a|r-32|brazing/i.test(text)) tags.push('HVAC / Refrigerant');
  if (/smaw|gtaw|welding|3g\/4g/i.test(text)) tags.push('SMAW / GTAW Welding');
  if (/hydraulic|pipe|350 bar|hydrostatic/i.test(text)) tags.push('Hydraulic Piping');
  if (/plc|electrical|3-phase|cleanroom|battery/i.test(text)) tags.push('PLC & Electrical');
  if (/japanese/i.test(text)) tags.push('Japanese Floor Ready');
  if (tags.length === 0) tags.push(job.jobType, inferTradeTrack(job));
  return tags.slice(0, 3);
};

export default function JobsView() {
  const [jobsList] = useState(() => jobsService.getJobs());
  const [searchQuery, setSearchQuery] = useState('');
  const [locationQuery, setLocationQuery] = useState('');
  const [activeTab, setActiveTab] = useState('All'); // 'All' | 'Full Time' | 'Contractual' | 'HourlyPart' | 'Applied' | 'Saved'
  const [selectedJobType, setSelectedJobType] = useState('All');
  const [selectedTrack, setSelectedTrack] = useState('All');
  const [selectedLevel, setSelectedLevel] = useState('All');
  const [selectedSalaryRange, setSelectedSalaryRange] = useState('All');
  const [selectedLanguage, setSelectedLanguage] = useState('All');
  const [selectedRegionScope, setSelectedRegionScope] = useState('All');
  const [selectedPrefecture, setSelectedPrefecture] = useState('All');
  const [hideApplied, setHideApplied] = useState(false);
  const [sortBy, setSortBy] = useState('match'); // 'match' | 'newest' | 'salary' | 'applicants'
  const [currentPage, setCurrentPage] = useState(1);

  const [appliedJobs, setAppliedJobs] = useState(() => {
    try {
      const saved = localStorage.getItem('samurai_applied_jobs');
      return saved ? JSON.parse(saved) : ['job-2'];
    } catch {
      return ['job-2'];
    }
  });

  const [savedJobs, setSavedJobs] = useState(() => {
    try {
      const saved = localStorage.getItem('samurai_saved_jobs');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [copiedId, setCopiedId] = useState(null);
  const [drawerJob, setDrawerJob] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem('samurai_saved_jobs', JSON.stringify(savedJobs));
    } catch {}
  }, [savedJobs]);

  useEffect(() => {
    try {
      localStorage.setItem('samurai_applied_jobs', JSON.stringify(appliedJobs));
    } catch {}
  }, [appliedJobs]);

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3200);
  };

  const handleToggleSave = (e, jobId) => {
    if (e) e.stopPropagation();
    setSavedJobs((prev) => {
      const exists = prev.includes(jobId);
      const next = exists ? prev.filter((id) => id !== jobId) : [...prev, jobId];
      triggerToast(exists ? 'Removed from saved jobs.' : 'Saved job to your shortlist!');
      return next;
    });
  };

  const handleToggleApply = (e, job) => {
    if (e) e.stopPropagation();
    if (appliedJobs.includes(job.id)) {
      setAppliedJobs((prev) => prev.filter((id) => id !== job.id));
      jobsService.withdrawApplication(job.id, 'alex.morgan@samuraitalent.io');
      triggerToast(`Application withdrawn for ${job.title}`);
    } else {
      setAppliedJobs((prev) => [...prev, job.id]);
      jobsService.applyToJob(job.id, {
        name: 'Alex Morgan',
        email: 'alex.morgan@samuraitalent.io',
        phone: '+81 90-4812-3391',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=face',
        location: 'Yokohama, Kanagawa',
        track: 'Automotive Diagnostics',
        jisLevel: 'JIS Level 2 Technician',
        jisScore: '98.4%',
        labHours: '148.5 hrs',
        certsCount: 4,
        skills: ['OBD-II Diagnostics', 'Dual-Trace Oscilloscope', 'HV Safety LOTO', 'CAN-FD Bus'],
        bio: 'Certified diagnostic specialist experienced in hybrid Atkinson powertrain waveform synchronization and high-voltage inverter isolation checks.',
        coverNote: `Applying for ${job.title} at ${job.company}. Available for immediate onboarding.`
      });
      triggerToast(`Application submitted to ${job.company}!`);
    }
  };

  const handleShareJob = (jobId) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(`${window.location.origin}/jobs#${jobId}`).catch(() => {});
    }
    setCopiedId(jobId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const tabCounts = useMemo(() => ({
    All: jobsList.length,
    'Full Time': jobsList.filter((j) => j.jobType === 'Full Time').length,
    Contractual: jobsList.filter((j) => j.jobType === 'Contractual').length,
    HourlyPart: jobsList.filter((j) => j.jobType === 'Hourly' || j.jobType === 'Part Time').length,
    Applied: appliedJobs.length,
    Saved: savedJobs.length
  }), [jobsList, appliedJobs, savedJobs]);

  const prefectures = useMemo(() => {
    const set = new Set();
    jobsList.forEach((j) => {
      if (j.location) set.add(j.location);
    });
    return ['All', ...Array.from(set)];
  }, [jobsList]);

  const filteredJobs = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    const loc = locationQuery.toLowerCase().trim();

    const list = jobsList.filter((job) => {
      const matchesSearch =
        !q ||
        job.title.toLowerCase().includes(q) ||
        job.company.toLowerCase().includes(q) ||
        job.description.toLowerCase().includes(q) ||
        (job.requirements && job.requirements.some((r) => r.toLowerCase().includes(q)));

      const matchesLocation = !loc || job.location.toLowerCase().includes(loc);
      const matchesPref = selectedPrefecture === 'All' || job.location === selectedPrefecture;
      const matchesJobType = selectedJobType === 'All' || job.jobType === selectedJobType;
      const matchesTrack = selectedTrack === 'All' || inferTradeTrack(job) === selectedTrack;
      const matchesLevel = selectedLevel === 'All' || (job.level || 'Mid-Level Specialist') === selectedLevel;
      const matchesLanguage =
        selectedLanguage === 'All' ||
        (job.languageRequirement || 'JLPT N3') === selectedLanguage;
      const matchesRegionScope =
        selectedRegionScope === 'All' ||
        (job.regionScope || 'Inside Japan') === selectedRegionScope;

      let matchesSalary = true;
      if (selectedSalaryRange !== 'All') {
        const isHourly = (job.salary || '').toLowerCase().includes('hour');
        const normalizedAnnual = parseSalaryValue(job.salary);
        if (selectedSalaryRange === 'hourly') matchesSalary = isHourly;
        else if (selectedSalaryRange === 'under-5m') matchesSalary = !isHourly && normalizedAnnual <= 5000000;
        else if (selectedSalaryRange === '5m-6.5m') matchesSalary = !isHourly && normalizedAnnual >= 5000000 && normalizedAnnual <= 6500000;
        else if (selectedSalaryRange === '6.5m-plus') matchesSalary = !isHourly && normalizedAnnual > 6500000;
      }

      const matchesHideApplied = !hideApplied || !appliedJobs.includes(job.id);

      let matchesTab = true;
      if (activeTab === 'Applied') matchesTab = appliedJobs.includes(job.id);
      else if (activeTab === 'Saved') matchesTab = savedJobs.includes(job.id);

      return (
        matchesSearch &&
        matchesLocation &&
        matchesPref &&
        matchesJobType &&
        matchesTrack &&
        matchesLevel &&
        matchesLanguage &&
        matchesRegionScope &&
        matchesSalary &&
        matchesHideApplied &&
        matchesTab
      );
    });

    const sorted = [...list];
    if (sortBy === 'match') {
      sorted.sort((a, b) => (b.matchPercentage || 0) - (a.matchPercentage || 0));
    } else if (sortBy === 'salary') {
      sorted.sort((a, b) => parseSalaryValue(b.salary) - parseSalaryValue(a.salary));
    } else if (sortBy === 'applicants') {
      sorted.sort((a, b) => (b.applicants || 0) - (a.applicants || 0));
    }
    return sorted;
  }, [
    jobsList,
    searchQuery,
    locationQuery,
    selectedPrefecture,
    selectedJobType,
    selectedTrack,
    selectedLevel,
    selectedSalaryRange,
    selectedLanguage,
    selectedRegionScope,
    hideApplied,
    appliedJobs,
    activeTab,
    savedJobs,
    sortBy
  ]);

  useEffect(() => {
    setCurrentPage(1);
  }, [
    searchQuery,
    locationQuery,
    selectedPrefecture,
    selectedJobType,
    selectedTrack,
    selectedLevel,
    selectedSalaryRange,
    selectedLanguage,
    selectedRegionScope,
    hideApplied,
    activeTab,
    sortBy
  ]);

  useEffect(() => {
    if (!drawerJob) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setDrawerJob(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerJob]);

  const totalPages = Math.max(1, Math.ceil(filteredJobs.length / ITEMS_PER_PAGE));
  const paginatedJobs = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredJobs.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredJobs, currentPage]);

  const activeFilterChips = [
    selectedJobType !== 'All' && { key: 'jobType', label: `Type: ${selectedJobType}`, clear: () => setSelectedJobType('All') },
    selectedTrack !== 'All' && { key: 'track', label: `Category: ${selectedTrack}`, clear: () => setSelectedTrack('All') },
    selectedLevel !== 'All' && { key: 'level', label: `Level: ${selectedLevel}`, clear: () => setSelectedLevel('All') },
    selectedSalaryRange !== 'All' && {
      key: 'salary',
      label: `Salary: ${
        selectedSalaryRange === 'under-5m'
          ? 'Up to ¥5.0M/yr'
          : selectedSalaryRange === '5m-6.5m'
          ? '¥5.0M – ¥6.5M/yr'
          : selectedSalaryRange === '6.5m-plus'
          ? '¥6.5M+/yr'
          : 'Hourly Rate'
      }`,
      clear: () => setSelectedSalaryRange('All')
    },
    selectedLanguage !== 'All' && { key: 'language', label: `Language: ${selectedLanguage}`, clear: () => setSelectedLanguage('All') },
    selectedRegionScope !== 'All' && { key: 'region', label: selectedRegionScope, clear: () => setSelectedRegionScope('All') },
    selectedPrefecture !== 'All' && { key: 'pref', label: selectedPrefecture, clear: () => setSelectedPrefecture('All') }
  ].filter(Boolean);

  const hasActiveFilters =
    searchQuery ||
    locationQuery ||
    activeTab !== 'All' ||
    activeFilterChips.length > 0 ||
    hideApplied;

  const resetFilters = () => {
    setSearchQuery('');
    setLocationQuery('');
    setActiveTab('All');
    setSelectedJobType('All');
    setSelectedTrack('All');
    setSelectedLevel('All');
    setSelectedSalaryRange('All');
    setSelectedLanguage('All');
    setSelectedRegionScope('All');
    setSelectedPrefecture('All');
    setHideApplied(false);
  };

  const quickTabs = [
    { id: 'All', label: 'All Jobs', count: tabCounts.All },
    { id: 'Applied', label: 'Applied', count: tabCounts.Applied },
    { id: 'Saved', label: 'Saved', count: tabCounts.Saved }
  ];

  const tradeTracks = [
    'All',
    'Automotive & EV',
    'HVAC & Refrigeration',
    'Welding & Piping',
    'Electrical & Automation'
  ];

  return (
    <div style={{ width: '100%', maxWidth: '100%', margin: '0 auto', paddingBottom: '60px' }}>
      {/* Toast Notification */}
      {toastMessage && (
        <div
          style={{
            position: 'fixed',
            bottom: '28px',
            right: '28px',
            zIndex: 1300,
            backgroundColor: '#0B122F',
            color: '#FFFFFF',
            padding: '12px 20px',
            borderRadius: '10px',
            boxShadow: '0 10px 25px rgba(11, 18, 47, 0.25)',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontSize: '13.5px',
            fontWeight: '600'
          }}
        >
          <CheckCircle2 size={17} color="#10B981" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. Clean Commercial White Search Header */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          border: '1px solid #E2E8F0',
          padding: '26px 28px',
          marginBottom: '22px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: '14px', marginBottom: '20px' }}>
          <div>
            <h1 style={{ fontSize: '26px', fontWeight: '800', letterSpacing: '-0.025em', color: '#0B122F', margin: 0, lineHeight: '1.2' }}>
              Skilled Trade Roles Across Japan
            </h1>
          </div>
        </div>

        {/* Unified Search Bar */}
        <div
          className="learner-jobs-search"
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '12px',
            padding: '6px',
            border: '1.5px solid #E2E8F0',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '16px'
          }}
        >
          <div style={{ position: 'relative', flex: '1.4 1 220px' }}>
            <Search size={16} color="#64748B" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search role, JIS skill, or company..."
              style={{
                width: '100%',
                padding: '10px 30px 10px 38px',
                border: 'none',
                borderRadius: '9px',
                fontSize: '13.5px',
                color: '#0B122F',
                backgroundColor: '#FFFFFF',
                outline: 'none',
                boxSizing: 'border-box'
              }}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8', display: 'flex' }}
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className="learner-search-loc-wrap" style={{ position: 'relative', flex: '1 1 180px', borderLeft: '1px solid #E2E8F0', paddingLeft: '6px' }}>
            <MapPin size={16} color="#64748B" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              value={locationQuery}
              onChange={(e) => setLocationQuery(e.target.value)}
              placeholder="City or prefecture..."
              style={{
                width: '100%',
                padding: '10px 30px 10px 38px',
                border: 'none',
                borderRadius: '9px',
                fontSize: '13.5px',
                color: '#0B122F',
                backgroundColor: '#FFFFFF',
                outline: 'none',
                boxSizing: 'border-box'
              }}
            />
            {locationQuery && (
              <button
                type="button"
                onClick={() => setLocationQuery('')}
                aria-label="Clear location"
                style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8', display: 'flex' }}
              >
                <X size={14} />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setCurrentPage(1)}
            style={{
              padding: '10px 22px',
              borderRadius: '9px',
              border: 'none',
              backgroundColor: '#304FE8',
              color: '#FFFFFF',
              fontSize: '13.5px',
              fontWeight: '700',
              cursor: 'pointer',
              whiteSpace: 'nowrap'
            }}
          >
            Find Roles
          </button>
        </div>

        {/* Clean Bordered White Pill Tabs */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '4px',
            borderRadius: '10px',
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            overflowX: 'auto',
            maxWidth: '100%'
          }}
        >
          {quickTabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '7px',
                  padding: '7px 14px',
                  borderRadius: '7px',
                  border: 'none',
                  backgroundColor: isActive ? '#0B122F' : '#FFFFFF',
                  color: isActive ? '#FFFFFF' : '#475569',
                  fontSize: '13px',
                  fontWeight: isActive ? '700' : '600',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  transition: 'all 0.15s ease'
                }}
              >
                <span>{tab.label}</span>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: '700',
                    padding: '1px 7px',
                    borderRadius: '999px',
                    backgroundColor: isActive ? 'rgba(255, 255, 255, 0.18)' : '#FFFFFF',
                    border: isActive ? 'none' : '1px solid #E2E8F0',
                    color: isActive ? '#FFFFFF' : '#475569'
                  }}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Two-Column Marketplace Workspace */}
      <div
        className="learner-jobs-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: '270px 1fr',
          gap: '22px',
          alignItems: 'start'
        }}
      >
        {/* LEFT SIDEBAR: Filters */}
        <aside
          className="learner-jobs-sidebar"
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '14px',
            border: '1px solid #E2E8F0',
            padding: '20px',
            position: 'sticky',
            top: '20px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', paddingBottom: '12px', borderBottom: '1px solid #F1F5F9' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', fontSize: '14px', fontWeight: '800', color: '#0B122F' }}>
              <SlidersHorizontal size={15} style={{ color: '#304FE8' }} />
              Filters{activeFilterChips.length > 0 ? ` (${activeFilterChips.length})` : ''}
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                style={{ background: 'none', border: 'none', color: '#304FE8', fontSize: '12px', fontWeight: '700', cursor: 'pointer' }}
              >
                Clear all
              </button>
            )}
          </div>

          {[
            {
              label: 'Job Type',
              value: selectedJobType,
              onChange: setSelectedJobType,
              options: [
                { value: 'All', label: 'All Job Types' },
                { value: 'Full Time', label: 'Full Time' },
                { value: 'Contractual', label: 'Contractual' },
                { value: 'Hourly', label: 'Hourly' },
                { value: 'Part Time', label: 'Part Time' }
              ]
            },
            {
              label: 'Job Category',
              value: selectedTrack,
              onChange: setSelectedTrack,
              options: tradeTracks.map((t) => ({ value: t, label: t === 'All' ? 'All Categories' : t }))
            },
            {
              label: 'Level / Position',
              value: selectedLevel,
              onChange: setSelectedLevel,
              options: [
                { value: 'All', label: 'All Levels' },
                { value: 'Apprentice / Trainee', label: 'Apprentice / Trainee' },
                { value: 'Junior Technician', label: 'Junior Technician' },
                { value: 'Mid-Level Specialist', label: 'Mid-Level Specialist' },
                { value: 'Senior / Lead', label: 'Senior / Lead' }
              ]
            },
            {
              label: 'Salary Range',
              value: selectedSalaryRange,
              onChange: setSelectedSalaryRange,
              options: [
                { value: 'All', label: 'All Salaries' },
                { value: 'under-5m', label: 'Up to ¥5,000,000 / year' },
                { value: '5m-6.5m', label: '¥5,000,000 – ¥6,500,000 / year' },
                { value: '6.5m-plus', label: '¥6,500,000+ / year' },
                { value: 'hourly', label: 'Hourly Rate (¥2,000+ / hr)' }
              ]
            },
            {
              label: 'Language',
              value: selectedLanguage,
              onChange: setSelectedLanguage,
              options: [
                { value: 'All', label: 'All Languages' },
                { value: 'JLPT N1', label: 'JLPT N1' },
                { value: 'JLPT N2', label: 'JLPT N2' },
                { value: 'JLPT N3', label: 'JLPT N3' },
                { value: 'JLPT N4', label: 'JLPT N4' },
                { value: 'JLPT N5', label: 'JLPT N5' },
                { value: 'English', label: 'English' },
                { value: 'No Language Requirement', label: 'No Language Requirement' }
              ]
            },
            {
              label: 'Work Region',
              value: selectedRegionScope,
              onChange: setSelectedRegionScope,
              options: [
                { value: 'All', label: 'Inside & Outside Japan' },
                { value: 'Inside Japan', label: 'Inside Japan' },
                { value: 'Outside Japan', label: 'Outside Japan' }
              ]
            },
            {
              label: 'City / Prefecture',
              value: selectedPrefecture,
              onChange: setSelectedPrefecture,
              options: prefectures.map((p) => ({ value: p, label: p === 'All' ? 'All Locations' : p }))
            }
          ].map((filter) => (
            <div key={filter.label} style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '6px' }}>
                {filter.label}
              </label>
              <select
                value={filter.value}
                onChange={(e) => filter.onChange(e.target.value)}
                style={{ width: '100%', padding: '9px 11px', borderRadius: '9px', border: '1px solid #CBD5E1', backgroundColor: '#FFFFFF', fontSize: '13px', fontWeight: '600', color: '#0B122F', outline: 'none', cursor: 'pointer' }}
              >
                {filter.options.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
          ))}

          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '9px',
              padding: '10px 12px',
              borderRadius: '10px',
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              fontSize: '12.5px',
              fontWeight: '600',
              color: '#334155',
              cursor: 'pointer'
            }}
          >
            <input
              type="checkbox"
              checked={hideApplied}
              onChange={(e) => setHideApplied(e.target.checked)}
              style={{ accentColor: '#304FE8', width: '15px', height: '15px', cursor: 'pointer' }}
            />
            <span>Hide already applied</span>
          </label>
        </aside>

        {/* RIGHT COLUMN: Commercial White Job Feed */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '14px' }}>
            <div style={{ fontSize: '14px', fontWeight: '700', color: '#334155' }}>
              Showing <span style={{ color: '#0B122F', fontWeight: '800' }}>{filteredJobs.length}</span> opportunities
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '12.5px', color: '#64748B', fontWeight: '600' }}>Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                style={{ padding: '7px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', backgroundColor: '#FFFFFF', fontSize: '12.5px', fontWeight: '700', color: '#0B122F', outline: 'none', cursor: 'pointer' }}
              >
                <option value="match">Best JIS Match</option>
                <option value="newest">Newest First</option>
                <option value="salary">Highest Salary</option>
                <option value="applicants">Most Popular</option>
              </select>
            </div>
          </div>

          {activeFilterChips.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '14px' }}>
              {activeFilterChips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={chip.clear}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '5px 10px',
                    borderRadius: '999px',
                    border: '1px solid #C7D2FE',
                    backgroundColor: '#EEF2FF',
                    color: '#304FE8',
                    fontSize: '12px',
                    fontWeight: '700',
                    cursor: 'pointer'
                  }}
                >
                  <span>{chip.label}</span>
                  <X size={12} />
                </button>
              ))}
            </div>
          )}

          {paginatedJobs.length === 0 ? (
            <div style={{ backgroundColor: '#FFFFFF', borderRadius: '14px', border: '1px solid #E2E8F0', padding: '56px 24px', textAlign: 'center' }}>
              <div style={{ fontSize: '16px', fontWeight: '800', color: '#0B122F', marginBottom: '6px' }}>No matching roles found</div>
              <p style={{ fontSize: '13.5px', color: '#64748B', margin: '0 0 18px 0' }}>Try clearing your search or switching trade track filters.</p>
              <button
                type="button"
                onClick={resetFilters}
                style={{ padding: '9px 18px', borderRadius: '9px', backgroundColor: '#304FE8', color: '#FFFFFF', border: 'none', fontSize: '13px', fontWeight: '700', cursor: 'pointer' }}
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {paginatedJobs.map((job) => {
                const isSaved = savedJobs.includes(job.id);
                const isApplied = appliedJobs.includes(job.id);
                const isNew = job.postedTime === 'Just now' || job.postedTime === '1 day ago';
                const skillTags = extractSkillTags(job);

                return (
                  <div
                    key={job.id}
                    onClick={() => setDrawerJob(job)}
                    className="learner-job-card"
                    style={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: '14px',
                      border: '1px solid #E2E8F0',
                      padding: '20px 22px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '20px',
                      transition: 'transform 0.16s ease, box-shadow 0.16s ease, border-color 0.16s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = '#304FE8';
                      e.currentTarget.style.boxShadow = '0 8px 24px rgba(15, 23, 42, 0.06)';
                      e.currentTarget.style.transform = 'translateY(-1px)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = '#E2E8F0';
                      e.currentTarget.style.boxShadow = 'none';
                      e.currentTarget.style.transform = 'translateY(0)';
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px', flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          width: '44px',
                          height: '44px',
                          borderRadius: '11px',
                          backgroundColor: job.brandColor || '#304FE8',
                          color: '#FFFFFF',
                          fontSize: '14px',
                          fontWeight: '800',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                          marginTop: '2px'
                        }}
                      >
                        {job.initials}
                      </div>

                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '5px' }}>
                          <h3 style={{ fontSize: '16.5px', fontWeight: '800', color: '#0B122F', margin: 0, lineHeight: '1.3' }}>
                            {job.title}
                          </h3>
                          {isNew && (
                            <span style={{ fontSize: '10.5px', fontWeight: '800', padding: '2px 8px', borderRadius: '999px', backgroundColor: '#ECFDF5', color: '#059669' }}>
                              New
                            </span>
                          )}
                          {isApplied && (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '10.5px', fontWeight: '800', padding: '2px 8px', borderRadius: '999px', backgroundColor: '#DCFCE7', color: '#15803D' }}>
                              <CheckCircle2 size={11} /> Applied
                            </span>
                          )}
                          {job.matchPercentage >= 85 && (
                            <span style={{ fontSize: '10.5px', fontWeight: '700', padding: '2px 8px', borderRadius: '999px', backgroundColor: '#FFFFFF', border: '1px solid #CBD5E1', color: '#304FE8' }}>
                              {job.matchPercentage}% JIS Match
                            </span>
                          )}
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '12px', fontSize: '12.5px', color: '#475569', marginBottom: '10px' }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontWeight: '700', color: '#1E293B' }}>
                            <Building2 size={13} style={{ color: '#64748B' }} />
                            {job.company}
                          </span>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            <MapPin size={13} style={{ color: '#64748B' }} />
                            {job.location}
                          </span>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            <Clock size={13} style={{ color: '#64748B' }} />
                            {job.postedTime}
                          </span>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            <Users size={13} style={{ color: '#64748B' }} />
                            {job.applicants} applicants
                          </span>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '6px' }}>
                          {job.level && (
                            <span style={{ fontSize: '11.5px', fontWeight: '700', color: '#0B122F', backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', padding: '3px 9px', borderRadius: '6px' }}>
                              {job.level}
                            </span>
                          )}
                          {job.languageRequirement && (
                            <span style={{ fontSize: '11.5px', fontWeight: '700', color: '#304FE8', backgroundColor: '#EEF2FF', padding: '3px 9px', borderRadius: '6px' }}>
                              {job.languageRequirement}
                            </span>
                          )}
                          {job.regionScope && (
                            <span style={{ fontSize: '11.5px', fontWeight: '700', color: job.regionScope === 'Outside Japan' ? '#B45309' : '#059669', backgroundColor: job.regionScope === 'Outside Japan' ? '#FEFCE8' : '#ECFDF5', padding: '3px 9px', borderRadius: '6px' }}>
                              {job.regionScope}
                            </span>
                          )}
                          {skillTags.map((tag) => (
                            <span key={tag} style={{ fontSize: '11.5px', fontWeight: '600', color: '#475569', backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', padding: '3px 9px', borderRadius: '6px' }}>
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div
                      className="learner-job-card-right"
                      style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'space-between', gap: '10px', flexShrink: 0, minWidth: '185px' }}
                    >
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '15px', fontWeight: '800', color: '#059669' }}>{job.salary}</div>
                        <div style={{ fontSize: '11.5px', fontWeight: '600', color: '#64748B', marginTop: '2px' }}>{job.jobType}</div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <button
                          type="button"
                          onClick={(e) => handleToggleSave(e, job.id)}
                          aria-label={isSaved ? 'Unsave role' : 'Save role'}
                          style={{
                            width: '36px',
                            height: '36px',
                            borderRadius: '9px',
                            border: '1px solid #E2E8F0',
                            backgroundColor: isSaved ? '#FFFFFF' : '#FFFFFF',
                            color: isSaved ? '#304FE8' : '#64748B',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer'
                          }}
                        >
                          <Bookmark size={15} fill={isSaved ? '#304FE8' : 'none'} />
                        </button>

                        <button
                          type="button"
                          onClick={(e) => handleToggleApply(e, job)}
                          style={{
                            padding: '9px 16px',
                            borderRadius: '9px',
                            border: 'none',
                            backgroundColor: isApplied ? '#ECFDF5' : '#304FE8',
                            color: isApplied ? '#059669' : '#FFFFFF',
                            fontSize: '13px',
                            fontWeight: '700',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          <span>{isApplied ? 'Applied ✓' : 'Apply Now'}</span>
                          {!isApplied && <ArrowRight size={14} />}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', marginTop: '24px' }}>
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => {
                  setCurrentPage((p) => Math.max(1, p - 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                style={{ width: '36px', height: '36px', borderRadius: '9px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', color: currentPage === 1 ? '#CBD5E1' : '#334155', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: currentPage === 1 ? 'default' : 'pointer' }}
              >
                <ChevronLeft size={16} />
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  type="button"
                  onClick={() => {
                    setCurrentPage(page);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  style={{ width: '36px', height: '36px', borderRadius: '9px', border: currentPage === page ? 'none' : '1px solid #E2E8F0', backgroundColor: currentPage === page ? '#0B122F' : '#FFFFFF', color: currentPage === page ? '#FFFFFF' : '#334155', fontSize: '13px', fontWeight: '700', cursor: 'pointer' }}
                >
                  {page}
                </button>
              ))}

              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() => {
                  setCurrentPage((p) => Math.min(totalPages, p + 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                style={{ width: '36px', height: '36px', borderRadius: '9px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', color: currentPage === totalPages ? '#CBD5E1' : '#334155', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: currentPage === totalPages ? 'default' : 'pointer' }}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 3. Slide-Over Job Detail Drawer */}
      {drawerJob && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1100,
            backgroundColor: 'rgba(11, 18, 47, 0.55)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            justifyContent: 'flex-end'
          }}
          onClick={() => setDrawerJob(null)}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '580px',
              height: '100%',
              backgroundColor: '#FFFFFF',
              boxShadow: '-12px 0 40px rgba(11, 18, 47, 0.2)',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ padding: '22px 26px', borderBottom: '1px solid #E2E8F0', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div
                  style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '12px',
                    backgroundColor: drawerJob.brandColor || '#304FE8',
                    color: '#FFFFFF',
                    fontSize: '15px',
                    fontWeight: '800',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}
                >
                  {drawerJob.initials}
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '3px' }}>
                    <span style={{ fontSize: '13px', fontWeight: '700', color: '#304FE8' }}>{drawerJob.company}</span>
                    {drawerJob.matchPercentage >= 85 && (
                      <span style={{ fontSize: '11px', fontWeight: '700', padding: '2px 8px', borderRadius: '999px', backgroundColor: '#FFFFFF', border: '1px solid #CBD5E1', color: '#304FE8' }}>
                        {drawerJob.matchPercentage}% JIS Match
                      </span>
                    )}
                  </div>
                  <h2 style={{ fontSize: '19px', fontWeight: '800', color: '#0B122F', margin: 0, lineHeight: '1.3' }}>
                    {drawerJob.title}
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setDrawerJob(null)}
                style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '8px', width: '34px', height: '34px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#475569', flexShrink: 0 }}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', padding: '24px 26px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
                <div style={{ padding: '12px 14px', borderRadius: '10px', backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0' }}>
                  <div style={{ fontSize: '11px', fontWeight: '700', color: '#64748B', textTransform: 'uppercase' }}>Compensation</div>
                  <div style={{ fontSize: '14px', fontWeight: '800', color: '#059669', marginTop: '3px' }}>{drawerJob.salary}</div>
                </div>
                <div style={{ padding: '12px 14px', borderRadius: '10px', backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0' }}>
                  <div style={{ fontSize: '11px', fontWeight: '700', color: '#64748B', textTransform: 'uppercase' }}>Location & Type</div>
                  <div style={{ fontSize: '13.5px', fontWeight: '700', color: '#0B122F', marginTop: '3px' }}>{drawerJob.location} • {drawerJob.jobType}</div>
                </div>
              </div>

              <div>
                <h4 style={{ fontSize: '14px', fontWeight: '800', color: '#0B122F', margin: '0 0 8px 0' }}>Role Overview</h4>
                <p style={{ fontSize: '14px', color: '#475569', lineHeight: '1.65', margin: 0 }}>{drawerJob.description}</p>
              </div>

              {drawerJob.requirements && drawerJob.requirements.length > 0 && (
                <div>
                  <h4 style={{ fontSize: '14px', fontWeight: '800', color: '#0B122F', margin: '0 0 10px 0' }}>JIS Requirements & Qualifications</h4>
                  <ul style={{ margin: 0, paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13.5px', color: '#334155', lineHeight: '1.5' }}>
                    {drawerJob.requirements.map((req, idx) => <li key={idx}>{req}</li>)}
                  </ul>
                </div>
              )}

              {drawerJob.benefits && drawerJob.benefits.length > 0 && (
                <div style={{ padding: '16px', borderRadius: '12px', backgroundColor: '#F0FDF4', border: '1px solid #BBF7D0' }}>
                  <h4 style={{ fontSize: '13.5px', fontWeight: '800', color: '#166534', margin: '0 0 10px 0', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <ShieldCheck size={16} />
                    Benefits & Relocation Support
                  </h4>
                  <ul style={{ margin: 0, paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '13px', color: '#14532D', lineHeight: '1.5' }}>
                    {drawerJob.benefits.map((b, idx) => <li key={idx}>{b}</li>)}
                  </ul>
                </div>
              )}
            </div>

            <div style={{ padding: '16px 26px', borderTop: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  type="button"
                  onClick={(e) => handleToggleSave(e, drawerJob.id)}
                  style={{ padding: '9px 14px', borderRadius: '9px', border: '1px solid #CBD5E1', backgroundColor: '#FFFFFF', color: savedJobs.includes(drawerJob.id) ? '#304FE8' : '#334155', fontSize: '13px', fontWeight: '700', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                >
                  <Bookmark size={14} fill={savedJobs.includes(drawerJob.id) ? '#304FE8' : 'none'} />
                  <span>{savedJobs.includes(drawerJob.id) ? 'Saved' : 'Save'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleShareJob(drawerJob.id)}
                  style={{ padding: '9px 14px', borderRadius: '9px', border: '1px solid #CBD5E1', backgroundColor: '#FFFFFF', color: '#334155', fontSize: '13px', fontWeight: '700', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                >
                  {copiedId === drawerJob.id ? <Check size={14} color="#059669" /> : <Share2 size={14} />}
                  <span>{copiedId === drawerJob.id ? 'Copied!' : 'Share'}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={(e) => handleToggleApply(e, drawerJob)}
                style={{
                  padding: '10px 22px',
                  borderRadius: '9px',
                  border: 'none',
                  backgroundColor: appliedJobs.includes(drawerJob.id) ? '#059669' : '#304FE8',
                  color: '#FFFFFF',
                  fontSize: '13.5px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '7px'
                }}
              >
                {appliedJobs.includes(drawerJob.id) ? (
                  <>
                    <CheckCircle2 size={15} />
                    <span>Applied (Click to Withdraw)</span>
                  </>
                ) : (
                  <>
                    <span>Apply Now</span>
                    <ArrowRight size={15} />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @media (max-width: 960px) {
          .learner-jobs-grid {
            grid-template-columns: 1fr !important;
          }
          .learner-jobs-sidebar {
            position: static !important;
          }
          .learner-jobs-search {
            flex-direction: column !important;
            align-items: stretch !important;
          }
          .learner-search-loc-wrap {
            border-left: none !important;
            border-top: 1px solid #E2E8F0 !important;
            padding-left: 0 !important;
            padding-top: 6px !important;
          }
          .learner-job-card {
            flex-direction: column !important;
            align-items: stretch !important;
          }
          .learner-job-card-right {
            flex-direction: row !important;
            align-items: center !important;
            min-width: 0 !important;
            padding-top: 12px;
            border-top: 1px solid #F1F5F9;
          }
          .learner-job-card-right > div:first-child {
            text-align: left !important;
          }
        }
      `}</style>
    </div>
  );
}
