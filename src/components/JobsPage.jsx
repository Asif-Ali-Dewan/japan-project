import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  MapPin,
  Bookmark,
  CheckCircle2,
  X,
  Share2,
  Check,
  Building2,
  Briefcase,
  Clock,
  Users,
  Sparkles,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import { jobsService } from '../data/jobsService';
import { useLanguage } from '../context/LanguageContext';

const ITEMS_PER_PAGE = 5;

const parseSalaryValue = (salaryStr = '') => {
  const nums = salaryStr.replace(/,/g, '').match(/\d+/g);
  if (!nums || nums.length === 0) return 0;
  const maxVal = Math.max(...nums.map((n) => parseInt(n, 10)));
  // Normalize hourly rates to approximate annual equivalent for sorting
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

export default function JobsPage() {
  const { language } = useLanguage();
  const isJa = language === 'ja';

  const [jobs] = useState(() => jobsService.getJobs());
  const [searchQuery, setSearchQuery] = useState('');
  const [locationQuery, setLocationQuery] = useState('');
  const [activeTab, setActiveTab] = useState('All'); // 'All' | 'Full Time' | 'Contractual' | 'HourlyPart' | 'Saved'
  const [selectedTrack, setSelectedTrack] = useState('All');
  const [selectedPrefecture, setSelectedPrefecture] = useState('All');
  const [hideApplied, setHideApplied] = useState(false);
  const [sortBy, setSortBy] = useState('newest'); // 'newest' | 'match' | 'salary' | 'applicants'
  const [currentPage, setCurrentPage] = useState(1);

  const [savedJobIds, setSavedJobIds] = useState(() => {
    try {
      const saved = localStorage.getItem('samurai_saved_jobs');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [appliedJobIds, setAppliedJobIds] = useState(() => {
    try {
      const applied = localStorage.getItem('samurai_applied_jobs');
      return applied ? JSON.parse(applied) : [];
    } catch {
      return [];
    }
  });

  const [drawerJob, setDrawerJob] = useState(null);
  const [applyModalJob, setApplyModalJob] = useState(null);
  const [applySubmitted, setApplySubmitted] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  const [applicantForm, setApplicantForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    certification: 'JIS Apprentice / Certified',
    coverNote: ''
  });

  useEffect(() => {
    try {
      localStorage.setItem('samurai_saved_jobs', JSON.stringify(savedJobIds));
    } catch {}
  }, [savedJobIds]);

  useEffect(() => {
    try {
      localStorage.setItem('samurai_applied_jobs', JSON.stringify(appliedJobIds));
    } catch {}
  }, [appliedJobIds]);

  const tabCounts = useMemo(() => ({
    All: jobs.length,
    'Full Time': jobs.filter((j) => j.jobType === 'Full Time').length,
    Contractual: jobs.filter((j) => j.jobType === 'Contractual').length,
    HourlyPart: jobs.filter((j) => j.jobType === 'Hourly' || j.jobType === 'Part Time').length,
    Saved: savedJobIds.length
  }), [jobs, savedJobIds]);

  const prefectures = useMemo(() => {
    const set = new Set();
    jobs.forEach((j) => {
      if (j.location) set.add(j.location);
    });
    return ['All', ...Array.from(set)];
  }, [jobs]);

  const filteredJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const loc = locationQuery.trim().toLowerCase();

    const list = jobs.filter((job) => {
      const matchesSearch =
        !q ||
        job.title.toLowerCase().includes(q) ||
        job.company.toLowerCase().includes(q) ||
        job.description.toLowerCase().includes(q) ||
        (job.requirements && job.requirements.some((r) => r.toLowerCase().includes(q)));

      const matchesLocation = !loc || job.location.toLowerCase().includes(loc);
      const matchesPref = selectedPrefecture === 'All' || job.location === selectedPrefecture;
      const matchesTrack = selectedTrack === 'All' || inferTradeTrack(job) === selectedTrack;
      const matchesApplied = !hideApplied || !appliedJobIds.includes(job.id);

      let matchesTab = true;
      if (activeTab === 'Full Time') matchesTab = job.jobType === 'Full Time';
      else if (activeTab === 'Contractual') matchesTab = job.jobType === 'Contractual';
      else if (activeTab === 'HourlyPart') matchesTab = job.jobType === 'Hourly' || job.jobType === 'Part Time';
      else if (activeTab === 'Saved') matchesTab = savedJobIds.includes(job.id);

      return matchesSearch && matchesLocation && matchesPref && matchesTrack && matchesApplied && matchesTab;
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
  }, [jobs, searchQuery, locationQuery, selectedPrefecture, selectedTrack, hideApplied, appliedJobIds, activeTab, savedJobIds, sortBy]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, locationQuery, selectedPrefecture, selectedTrack, hideApplied, activeTab, sortBy]);

  useEffect(() => {
    if (!drawerJob && !applyModalJob) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (applyModalJob) setApplyModalJob(null);
        else if (drawerJob) setDrawerJob(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerJob, applyModalJob]);

  const totalPages = Math.max(1, Math.ceil(filteredJobs.length / ITEMS_PER_PAGE));
  const paginatedJobs = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredJobs.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredJobs, currentPage]);

  const toggleSaveJob = (e, jobId) => {
    if (e) e.stopPropagation();
    setSavedJobIds((prev) =>
      prev.includes(jobId) ? prev.filter((id) => id !== jobId) : [...prev, jobId]
    );
  };

  const handleOpenApplyModal = (job, e) => {
    if (e) e.stopPropagation();
    setApplyModalJob(job);
    setApplySubmitted(false);
  };

  const handleSubmitApplication = (e) => {
    e.preventDefault();
    if (!applyModalJob) return;
    setAppliedJobIds((prev) =>
      prev.includes(applyModalJob.id) ? prev : [...prev, applyModalJob.id]
    );
    setApplySubmitted(true);
  };

  const handleCopyShare = (jobId) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(`${window.location.origin}/jobs#${jobId}`).catch(() => {});
    }
    setCopiedId(jobId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const hasActiveFilters =
    searchQuery ||
    locationQuery ||
    activeTab !== 'All' ||
    selectedTrack !== 'All' ||
    selectedPrefecture !== 'All' ||
    hideApplied;

  const resetFilters = () => {
    setSearchQuery('');
    setLocationQuery('');
    setActiveTab('All');
    setSelectedTrack('All');
    setSelectedPrefecture('All');
    setHideApplied(false);
  };

  const quickTabs = [
    { id: 'All', label: isJa ? 'すべて' : 'All Jobs', count: tabCounts.All },
    { id: 'Full Time', label: isJa ? '正社員' : 'Full Time', count: tabCounts['Full Time'] },
    { id: 'Contractual', label: isJa ? '契約社員' : 'Contractual', count: tabCounts.Contractual },
    { id: 'HourlyPart', label: isJa ? '時給・パート' : 'Hourly & Part Time', count: tabCounts.HourlyPart },
    { id: 'Saved', label: isJa ? '保存済み' : 'Saved', count: tabCounts.Saved }
  ];

  const tradeTracks = [
    'All',
    'Automotive & EV',
    'HVAC & Refrigeration',
    'Welding & Piping',
    'Electrical & Automation'
  ];

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#FFFFFF',
        paddingTop: '64px',
        fontFamily: 'var(--font)',
        color: '#0B122F'
      }}
    >
      {/* 1. Clean Commercial White Search Header */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderBottom: '1px solid #E2E8F0'
        }}
      >
        <div style={{ width: '100%', maxWidth: '100%', margin: '0 auto', padding: '32px 32px 24px 32px', boxSizing: 'border-box' }}>
          {/* Top Row: Headline + User Activity Snapshot */}
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px', marginBottom: '22px' }}>
            <div>
              <h1
                style={{
                  fontSize: '30px',
                  fontWeight: '800',
                  letterSpacing: '-0.025em',
                  color: '#0B122F',
                  margin: 0,
                  lineHeight: '1.2'
                }}
              >
                {isJa ? '日本の専門技能・技術職を探す' : 'Discover Skilled Trade Roles Across Japan'}
              </h1>
              <p style={{ fontSize: '14.5px', color: '#475569', margin: '6px 0 0 0' }}>
                {isJa
                  ? 'あなたのJIS資格・スキルに合うポジションを見つけてすぐに応募できます'
                  : 'Filter by your trade track, prefecture, or salary — and apply in one click.'}
              </p>
            </div>

            {/* User-Centric Quick Activity Pills */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => setActiveTab(activeTab === 'Saved' ? 'All' : 'Saved')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '7px',
                  padding: '8px 13px',
                  borderRadius: '10px',
                  border: activeTab === 'Saved' ? '1.5px solid #304FE8' : '1px solid #E2E8F0',
                  backgroundColor: '#FFFFFF',
                  color: '#0B122F',
                  fontSize: '12.5px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  boxShadow: '0 1px 2px rgba(15, 23, 42, 0.04)'
                }}
              >
                <Bookmark size={14} color="#304FE8" fill={savedJobIds.length > 0 ? '#304FE8' : 'none'} />
                <span>{isJa ? '保存' : 'Saved'}: {savedJobIds.length}</span>
              </button>

              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '7px',
                  padding: '8px 13px',
                  borderRadius: '10px',
                  border: '1px solid #E2E8F0',
                  backgroundColor: '#FFFFFF',
                  color: '#0B122F',
                  fontSize: '12.5px',
                  fontWeight: '700',
                  boxShadow: '0 1px 2px rgba(15, 23, 42, 0.04)'
                }}
              >
                <CheckCircle2 size={14} color="#059669" />
                <span>{isJa ? '応募済み' : 'Applied'}: {appliedJobIds.length}</span>
              </div>
            </div>
          </div>

          {/* Elevated Unified Search Bar */}
          <div
            className="jobs-hero-search"
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '14px',
              padding: '7px',
              border: '1.5px solid #E2E8F0',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              boxShadow: '0 8px 24px rgba(15, 23, 42, 0.06)',
              marginBottom: '14px'
            }}
          >
            <div style={{ position: 'relative', flex: '1.4 1 240px' }}>
              <Search size={16} color="#64748B" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isJa ? '職種・JISスキル・企業名で検索...' : 'Search role, JIS skill, or company...'}
                style={{
                  width: '100%',
                  padding: '11px 32px 11px 40px',
                  border: 'none',
                  borderRadius: '10px',
                  fontSize: '14px',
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

            <div className="jobs-search-loc-wrap" style={{ position: 'relative', flex: '1 1 180px', borderLeft: '1px solid #E2E8F0', paddingLeft: '6px' }}>
              <MapPin size={16} color="#64748B" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="text"
                value={locationQuery}
                onChange={(e) => setLocationQuery(e.target.value)}
                placeholder={isJa ? '勤務地 (東京・横浜・大阪)' : 'City or prefecture...'}
                style={{
                  width: '100%',
                  padding: '11px 32px 11px 40px',
                  border: 'none',
                  borderRadius: '10px',
                  fontSize: '14px',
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
                padding: '11px 24px',
                borderRadius: '10px',
                border: 'none',
                backgroundColor: '#304FE8',
                color: '#FFFFFF',
                fontSize: '14px',
                fontWeight: '700',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                transition: 'background-color 0.15s ease'
              }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#233FD1')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#304FE8')}
            >
              {isJa ? '検索する' : 'Find Roles'}
            </button>
          </div>

          {/* Clean Underline / Pill Tabs */}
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
      </div>

      {/* 2. Two-Column Marketplace Workspace */}
      <div style={{ width: '100%', maxWidth: '100%', margin: '0 auto', padding: '26px 32px 40px 32px', boxSizing: 'border-box' }}>
        <div
          className="jobs-marketplace-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: '280px 1fr',
            gap: '28px',
            alignItems: 'start'
          }}
        >
          {/* LEFT SIDEBAR: Filters */}
          <aside
            className="jobs-filters-sidebar"
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '14px',
              border: '1px solid #E2E8F0',
              padding: '20px',
              position: 'sticky',
              top: '84px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px', paddingBottom: '12px', borderBottom: '1px solid #F1F5F9' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', fontSize: '14px', fontWeight: '800', color: '#0B122F' }}>
                <SlidersHorizontal size={15} style={{ color: '#304FE8' }} />
                {isJa ? '絞り込み' : 'Filters'}
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#304FE8',
                    fontSize: '12px',
                    fontWeight: '700',
                    cursor: 'pointer'
                  }}
                >
                  {isJa ? 'すべてクリア' : 'Clear all'}
                </button>
              )}
            </div>

            {/* Trade Track Filter */}
            <div style={{ marginBottom: '18px' }}>
              <label style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '8px' }}>
                {isJa ? '専門分野' : 'Trade Track'}
              </label>
              <select
                value={selectedTrack}
                onChange={(e) => setSelectedTrack(e.target.value)}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: '9px',
                  border: '1px solid #CBD5E1',
                  backgroundColor: '#FFFFFF',
                  fontSize: '13px',
                  fontWeight: '600',
                  color: '#0B122F',
                  outline: 'none'
                }}
              >
                {tradeTracks.map((t) => (
                  <option key={t} value={t}>
                    {t === 'All' ? (isJa ? 'すべての分野' : 'All Trade Tracks') : t}
                  </option>
                ))}
              </select>
            </div>

            {/* Prefecture / Location Filter */}
            <div style={{ marginBottom: '18px' }}>
              <label style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '8px' }}>
                {isJa ? '勤務地' : 'Prefecture / City'}
              </label>
              <select
                value={selectedPrefecture}
                onChange={(e) => setSelectedPrefecture(e.target.value)}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: '9px',
                  border: '1px solid #CBD5E1',
                  backgroundColor: '#FFFFFF',
                  fontSize: '13px',
                  fontWeight: '600',
                  color: '#0B122F',
                  outline: 'none'
                }}
              >
                {prefectures.map((p) => (
                  <option key={p} value={p}>
                    {p === 'All' ? (isJa ? 'すべての地域' : 'All Locations') : p}
                  </option>
                ))}
              </select>
            </div>

            {/* Hide Applied Toggle */}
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
              <span>{isJa ? '応募済みを非表示' : 'Hide already applied'}</span>
            </label>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                style={{
                  width: '100%',
                  marginTop: '14px',
                  padding: '9px 14px',
                  borderRadius: '9px',
                  border: 'none',
                  backgroundColor: '#0B122F',
                  color: '#FFFFFF',
                  fontSize: '12.5px',
                  fontWeight: '700',
                  cursor: 'pointer'
                }}
              >
                {isJa ? 'フィルターをリセット' : 'Reset All Filters'}
              </button>
            )}
          </aside>

          {/* RIGHT COLUMN: Lively Job Feed */}
          <div>
            {/* Feed Header: Result Count + Sort */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '14px' }}>
              <div style={{ fontSize: '14px', fontWeight: '700', color: '#334155' }}>
                {isJa
                  ? `${filteredJobs.length}件の求人を表示中`
                  : <>Showing <span style={{ color: '#0B122F', fontWeight: '800' }}>{filteredJobs.length}</span> opportunities</>}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '12.5px', color: '#64748B', fontWeight: '600' }}>
                  {isJa ? '並び替え:' : 'Sort:'}
                </span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  style={{
                    padding: '7px 12px',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    backgroundColor: '#FFFFFF',
                    fontSize: '12.5px',
                    fontWeight: '700',
                    color: '#0B122F',
                    outline: 'none',
                    cursor: 'pointer'
                  }}
                >
                  <option value="newest">{isJa ? '新着順' : 'Newest First'}</option>
                  <option value="salary">{isJa ? '給与が高い順' : 'Highest Salary'}</option>
                  <option value="applicants">{isJa ? '人気順' : 'Most Popular'}</option>
                </select>
              </div>
            </div>

            {/* Cards Stack */}
            {paginatedJobs.length === 0 ? (
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: '14px',
                  border: '1px solid #E2E8F0',
                  padding: '56px 24px',
                  textAlign: 'center'
                }}
              >
                <div style={{ fontSize: '16px', fontWeight: '800', color: '#0B122F', marginBottom: '6px' }}>
                  {isJa ? '該当する求人が見つかりません' : 'No matching roles found'}
                </div>
                <p style={{ fontSize: '13.5px', color: '#64748B', margin: '0 0 18px 0' }}>
                  {isJa ? '検索条件を変更してお試しください。' : 'Try clearing your search or switching trade track filters.'}
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  style={{
                    padding: '9px 18px',
                    borderRadius: '9px',
                    backgroundColor: '#304FE8',
                    color: '#FFFFFF',
                    border: 'none',
                    fontSize: '13px',
                    fontWeight: '700',
                    cursor: 'pointer'
                  }}
                >
                  {isJa ? 'すべて表示' : 'Reset Filters'}
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {paginatedJobs.map((job) => {
                  const isSaved = savedJobIds.includes(job.id);
                  const isApplied = appliedJobIds.includes(job.id);
                  const isNew = job.postedTime === 'Just now' || job.postedTime === '1 day ago';
                  const skillTags = extractSkillTags(job);

                  return (
                    <div
                      key={job.id}
                      onClick={() => setDrawerJob(job)}
                      className="lively-job-card"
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
                      {/* Card Left: Brand + Title + Metadata + Skill Chips */}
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
                          {/* Title + Status Pills */}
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
                          </div>

                          {/* Company + Location + Meta */}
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

                          {/* Skill Chips */}
                          <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '6px' }}>
                            {skillTags.map((tag) => (
                              <span
                                key={tag}
                                style={{
                                  fontSize: '11.5px',
                                  fontWeight: '600',
                                  color: '#475569',
                                  backgroundColor: '#FFFFFF',
                                  border: '1px solid #E2E8F0',
                                  padding: '3px 9px',
                                  borderRadius: '6px'
                                }}
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Card Right: Salary + Bookmark + CTA */}
                      <div
                        className="lively-job-card-right"
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'flex-end',
                          justifyContent: 'space-between',
                          gap: '10px',
                          flexShrink: 0,
                          minWidth: '185px'
                        }}
                      >
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontSize: '15px', fontWeight: '800', color: '#059669' }}>
                            {job.salary}
                          </div>
                          <div style={{ fontSize: '11.5px', fontWeight: '600', color: '#64748B', marginTop: '2px' }}>
                            {job.jobType}
                          </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <button
                            type="button"
                            onClick={(e) => toggleSaveJob(e, job.id)}
                            aria-label={isSaved ? 'Unsave role' : 'Save role'}
                            style={{
                              width: '36px',
                              height: '36px',
                              borderRadius: '9px',
                              border: '1px solid #E2E8F0',
                              backgroundColor: '#FFFFFF',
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
                            onClick={(e) => {
                              e.stopPropagation();
                              if (isApplied) {
                                setDrawerJob(job);
                              } else {
                                handleOpenApplyModal(job, e);
                              }
                            }}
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
                            <span>{isApplied ? (isJa ? '応募済み' : 'Applied ✓') : (isJa ? '今すぐ応募' : 'Apply Now')}</span>
                            {!isApplied && <ArrowRight size={14} />}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Pagination Bar */}
            {totalPages > 1 && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', marginTop: '24px' }}>
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => {
                    setCurrentPage((p) => Math.max(1, p - 1));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '9px',
                    border: '1px solid #E2E8F0',
                    backgroundColor: '#FFFFFF',
                    color: currentPage === 1 ? '#CBD5E1' : '#334155',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: currentPage === 1 ? 'default' : 'pointer'
                  }}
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
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '9px',
                      border: currentPage === page ? 'none' : '1px solid #E2E8F0',
                      backgroundColor: currentPage === page ? '#0B122F' : '#FFFFFF',
                      color: currentPage === page ? '#FFFFFF' : '#334155',
                      fontSize: '13px',
                      fontWeight: '700',
                      cursor: 'pointer'
                    }}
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
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '9px',
                    border: '1px solid #E2E8F0',
                    backgroundColor: '#FFFFFF',
                    color: currentPage === totalPages ? '#CBD5E1' : '#334155',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: currentPage === totalPages ? 'default' : 'pointer'
                  }}
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            )}
          </div>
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
            {/* Drawer Header */}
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
                  <div style={{ fontSize: '13px', fontWeight: '700', color: '#304FE8', marginBottom: '2px' }}>
                    {drawerJob.company}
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

            {/* Drawer Body */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '24px 26px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Key Specs */}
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

              {/* Description */}
              <div>
                <h4 style={{ fontSize: '14px', fontWeight: '800', color: '#0B122F', margin: '0 0 8px 0' }}>
                  {isJa ? '職務内容' : 'Role Overview'}
                </h4>
                <p style={{ fontSize: '14px', color: '#475569', lineHeight: '1.65', margin: 0 }}>
                  {drawerJob.description}
                </p>
              </div>

              {/* Requirements */}
              {drawerJob.requirements && drawerJob.requirements.length > 0 && (
                <div>
                  <h4 style={{ fontSize: '14px', fontWeight: '800', color: '#0B122F', margin: '0 0 10px 0' }}>
                    {isJa ? '応募要件・JIS基準' : 'JIS Requirements & Qualifications'}
                  </h4>
                  <ul style={{ margin: 0, paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13.5px', color: '#334155', lineHeight: '1.5' }}>
                    {drawerJob.requirements.map((req, idx) => (
                      <li key={idx}>{req}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Benefits */}
              {drawerJob.benefits && drawerJob.benefits.length > 0 && (
                <div style={{ padding: '16px', borderRadius: '12px', backgroundColor: '#F0FDF4', border: '1px solid #BBF7D0' }}>
                  <h4 style={{ fontSize: '13.5px', fontWeight: '800', color: '#166534', margin: '0 0 10px 0', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <ShieldCheck size={16} />
                    {isJa ? '福利厚生・サポート' : 'Benefits & Relocation Support'}
                  </h4>
                  <ul style={{ margin: 0, paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '13px', color: '#14532D', lineHeight: '1.5' }}>
                    {drawerJob.benefits.map((b, idx) => (
                      <li key={idx}>{b}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Drawer Footer */}
            <div style={{ padding: '16px 26px', borderTop: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  type="button"
                  onClick={(e) => toggleSaveJob(e, drawerJob.id)}
                  style={{
                    padding: '9px 14px',
                    borderRadius: '9px',
                    border: '1px solid #CBD5E1',
                    backgroundColor: '#FFFFFF',
                    color: savedJobIds.includes(drawerJob.id) ? '#304FE8' : '#334155',
                    fontSize: '13px',
                    fontWeight: '700',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <Bookmark size={14} fill={savedJobIds.includes(drawerJob.id) ? '#304FE8' : 'none'} />
                  <span>{savedJobIds.includes(drawerJob.id) ? 'Saved' : 'Save'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleCopyShare(drawerJob.id)}
                  style={{
                    padding: '9px 14px',
                    borderRadius: '9px',
                    border: '1px solid #CBD5E1',
                    backgroundColor: '#FFFFFF',
                    color: '#334155',
                    fontSize: '13px',
                    fontWeight: '700',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  {copiedId === drawerJob.id ? <Check size={14} color="#059669" /> : <Share2 size={14} />}
                  <span>{copiedId === drawerJob.id ? 'Copied!' : 'Share'}</span>
                </button>
              </div>

              <button
                type="button"
                disabled={appliedJobIds.includes(drawerJob.id)}
                onClick={(e) => handleOpenApplyModal(drawerJob, e)}
                style={{
                  padding: '10px 22px',
                  borderRadius: '9px',
                  border: 'none',
                  backgroundColor: appliedJobIds.includes(drawerJob.id) ? '#059669' : '#304FE8',
                  color: '#FFFFFF',
                  fontSize: '13.5px',
                  fontWeight: '700',
                  cursor: appliedJobIds.includes(drawerJob.id) ? 'default' : 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '7px'
                }}
              >
                {appliedJobIds.includes(drawerJob.id) ? (
                  <>
                    <CheckCircle2 size={15} />
                    <span>Application Submitted</span>
                  </>
                ) : (
                  <>
                    <span>Apply for This Role</span>
                    <ArrowRight size={15} />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. Apply Modal */}
      {applyModalJob && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1200,
            backgroundColor: 'rgba(11, 18, 47, 0.55)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px'
          }}
          onClick={() => setApplyModalJob(null)}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '14px',
              maxWidth: '500px',
              width: '100%',
              padding: '26px',
              boxShadow: '0 20px 50px rgba(0, 0, 0, 0.25)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '18px' }}>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#0B122F', margin: 0 }}>
                  Apply to {applyModalJob.company}
                </h3>
                <p style={{ fontSize: '13px', color: '#64748B', margin: '4px 0 0 0' }}>
                  {applyModalJob.title} • {applyModalJob.location}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setApplyModalJob(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}
              >
                <X size={20} />
              </button>
            </div>

            {applySubmitted ? (
              <div style={{ textAlign: 'center', padding: '20px 8px' }}>
                <CheckCircle2 size={44} color="#059669" style={{ margin: '0 auto 12px' }} />
                <h4 style={{ fontSize: '17px', fontWeight: '800', color: '#0B122F', margin: '0 0 6px' }}>
                  Application Submitted!
                </h4>
                <p style={{ fontSize: '13.5px', color: '#475569', margin: '0 0 20px' }}>
                  {applyModalJob.company} has received your profile and JIS qualification details.
                </p>
                <button
                  type="button"
                  onClick={() => setApplyModalJob(null)}
                  style={{
                    padding: '10px 22px',
                    borderRadius: '8px',
                    border: 'none',
                    backgroundColor: '#0B122F',
                    color: '#FFFFFF',
                    fontSize: '13.5px',
                    fontWeight: '700',
                    cursor: 'pointer'
                  }}
                >
                  Back to Open Roles
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitApplication} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#334155', marginBottom: '5px' }}>
                    Full Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={applicantForm.fullName}
                    onChange={(e) => setApplicantForm({ ...applicantForm, fullName: e.target.value })}
                    placeholder="e.g. Kenji Sato"
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '14px', boxSizing: 'border-box' }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#334155', marginBottom: '5px' }}>
                      Email *
                    </label>
                    <input
                      required
                      type="email"
                      value={applicantForm.email}
                      onChange={(e) => setApplicantForm({ ...applicantForm, email: e.target.value })}
                      placeholder="you@example.com"
                      style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '14px', boxSizing: 'border-box' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#334155', marginBottom: '5px' }}>
                      Phone *
                    </label>
                    <input
                      required
                      type="tel"
                      value={applicantForm.phone}
                      onChange={(e) => setApplicantForm({ ...applicantForm, phone: e.target.value })}
                      placeholder="+81 90-0000-0000"
                      style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '14px', boxSizing: 'border-box' }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#334155', marginBottom: '5px' }}>
                    Qualification
                  </label>
                  <select
                    value={applicantForm.certification}
                    onChange={(e) => setApplicantForm({ ...applicantForm, certification: e.target.value })}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '14px', backgroundColor: '#FFFFFF', boxSizing: 'border-box' }}
                  >
                    <option value="JIS Apprentice / Certified">JIS Apprentice / Certified</option>
                    <option value="Master Technician">Master Technician</option>
                    <option value="Currently Enrolled Learner">Currently Enrolled Learner</option>
                    <option value="External Experienced Candidate">External Experienced Candidate</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#334155', marginBottom: '5px' }}>
                    Note (optional)
                  </label>
                  <textarea
                    rows={3}
                    value={applicantForm.coverNote}
                    onChange={(e) => setApplicantForm({ ...applicantForm, coverNote: e.target.value })}
                    placeholder="Relevant workshop experience or certifications..."
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '14px', resize: 'vertical', boxSizing: 'border-box' }}
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '4px' }}>
                  <button
                    type="button"
                    onClick={() => setApplyModalJob(null)}
                    style={{ padding: '9px 16px', borderRadius: '8px', border: '1px solid #CBD5E1', backgroundColor: '#FFFFFF', color: '#334155', fontSize: '13.5px', fontWeight: '600', cursor: 'pointer' }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    style={{ padding: '9px 20px', borderRadius: '8px', border: 'none', backgroundColor: '#304FE8', color: '#FFFFFF', fontSize: '13.5px', fontWeight: '700', cursor: 'pointer' }}
                  >
                    Submit Application
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Responsive Rules */}
      <style>{`
        @media (max-width: 960px) {
          .jobs-marketplace-grid {
            grid-template-columns: 1fr !important;
          }
          .jobs-filters-sidebar {
            position: static !important;
          }
          .jobs-hero-search {
            flex-direction: column !important;
            align-items: stretch !important;
          }
          .jobs-search-loc-wrap {
            border-left: none !important;
            border-top: 1px solid #E2E8F0 !important;
            padding-left: 0 !important;
            padding-top: 6px !important;
          }
          .lively-job-card {
            flex-direction: column !important;
            align-items: stretch !important;
          }
          .lively-job-card-right {
            flex-direction: row !important;
            align-items: center !important;
            min-width: 0 !important;
            padding-top: 12px;
            border-top: 1px solid #F1F5F9;
          }
          .lively-job-card-right > div:first-child {
            text-align: left !important;
          }
        }
      `}</style>
    </div>
  );
}
