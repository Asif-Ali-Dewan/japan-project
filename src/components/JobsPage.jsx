import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  MapPin,
  Bookmark,
  CheckCircle2,
  X,
  ArrowLeft,
  Share2,
  Check,
  Building2,
  ArrowUpRight
} from 'lucide-react';
import { jobsService } from '../data/jobsService';
import { useLanguage } from '../context/LanguageContext';

export default function JobsPage() {
  const { language } = useLanguage();
  const isJa = language === 'ja';

  const [jobs] = useState(() => jobsService.getJobs());
  const [searchQuery, setSearchQuery] = useState('');
  const [locationQuery, setLocationQuery] = useState('');
  const [selectedJobType, setSelectedJobType] = useState('All');
  const [savedOnly, setSavedOnly] = useState(false);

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

  const [selectedJobId, setSelectedJobId] = useState(null);
  const [mobileShowDetail, setMobileShowDetail] = useState(false);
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

  const jobTypes = ['All', 'Full Time', 'Contractual', 'Hourly', 'Part Time'];

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      const q = searchQuery.trim().toLowerCase();
      const loc = locationQuery.trim().toLowerCase();

      const matchesSearch =
        !q ||
        job.title.toLowerCase().includes(q) ||
        job.company.toLowerCase().includes(q) ||
        job.description.toLowerCase().includes(q) ||
        (job.requirements && job.requirements.some((r) => r.toLowerCase().includes(q)));

      const matchesLocation = !loc || job.location.toLowerCase().includes(loc);
      const matchesType = selectedJobType === 'All' || job.jobType === selectedJobType;
      const matchesSaved = !savedOnly || savedJobIds.includes(job.id);

      return matchesSearch && matchesLocation && matchesType && matchesSaved;
    });
  }, [jobs, searchQuery, locationQuery, selectedJobType, savedOnly, savedJobIds]);

  const selectedJob = useMemo(() => {
    if (filteredJobs.length === 0) return null;
    return filteredJobs.find((j) => j.id === selectedJobId) || filteredJobs[0];
  }, [filteredJobs, selectedJobId]);

  const toggleSaveJob = (e, jobId) => {
    if (e) e.stopPropagation();
    setSavedJobIds((prev) =>
      prev.includes(jobId) ? prev.filter((id) => id !== jobId) : [...prev, jobId]
    );
  };

  const handleOpenApplyModal = (job) => {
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
    setCopiedId(jobId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const hasActiveFilters = searchQuery || locationQuery || selectedJobType !== 'All' || savedOnly;

  const resetFilters = () => {
    setSearchQuery('');
    setLocationQuery('');
    setSelectedJobType('All');
    setSavedOnly(false);
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#F8FAFC',
        paddingTop: '64px',
        fontFamily: 'var(--font)',
        color: '#0B122F',
      }}
    >
      {/* Editorial Top Bar: Clean Search & Type Tabs */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderBottom: '1px solid #E5E7EB',
        }}
      >
        <div
          style={{
            maxWidth: '1240px',
            margin: '0 auto',
            padding: '28px 24px 0 24px',
          }}
        >
          {/* Page Heading + Live Count */}
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '16px',
              marginBottom: '20px',
            }}
          >
            <div>
              <h1
                style={{
                  fontSize: '28px',
                  fontWeight: '700',
                  letterSpacing: '-0.025em',
                  color: '#0B122F',
                  margin: 0,
                  lineHeight: '1.2',
                }}
              >
                {isJa ? '求人一覧' : 'Open Roles'}
              </h1>
              <p
                style={{
                  fontSize: '14.5px',
                  color: '#5A6180',
                  margin: '6px 0 0 0',
                }}
              >
                {isJa
                  ? `日本国内の提携企業による${filteredJobs.length}件の募集ポジション`
                  : `${filteredJobs.length} positions from partner employers across Japan`}
              </p>
            </div>

            {/* Clean Search Inputs */}
            <div
              className="jobs-search-pair"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                flexWrap: 'wrap',
              }}
            >
              <div style={{ position: 'relative', width: '260px' }}>
                <Search
                  size={15}
                  color="#64748B"
                  style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={isJa ? '職種・企業名で検索' : 'Role, skill, or company'}
                  style={{
                    width: '100%',
                    padding: '9px 12px 9px 36px',
                    borderRadius: '8px',
                    border: '1px solid #D1D5DB',
                    backgroundColor: '#FFFFFF',
                    fontSize: '13.5px',
                    color: '#0B122F',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                  onFocus={(e) => (e.target.style.borderColor = '#304FE8')}
                  onBlur={(e) => (e.target.style.borderColor = '#D1D5DB')}
                />
              </div>

              <div style={{ position: 'relative', width: '210px' }}>
                <MapPin
                  size={15}
                  color="#64748B"
                  style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
                />
                <input
                  type="text"
                  value={locationQuery}
                  onChange={(e) => setLocationQuery(e.target.value)}
                  placeholder={isJa ? '勤務地 (東京・大阪など)' : 'City or prefecture'}
                  style={{
                    width: '100%',
                    padding: '9px 12px 9px 36px',
                    borderRadius: '8px',
                    border: '1px solid #D1D5DB',
                    backgroundColor: '#FFFFFF',
                    fontSize: '13.5px',
                    color: '#0B122F',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                  onFocus={(e) => (e.target.style.borderColor = '#304FE8')}
                  onBlur={(e) => (e.target.style.borderColor = '#D1D5DB')}
                />
              </div>
            </div>
          </div>

          {/* Minimal Underline Tabs for Employment Type & Saved */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '16px',
              overflowX: 'auto',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
              {jobTypes.map((type) => {
                const active = selectedJobType === type && !savedOnly;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => {
                      setSelectedJobType(type);
                      setSavedOnly(false);
                    }}
                    style={{
                      background: 'none',
                      border: 'none',
                      borderBottom: active ? '2px solid #304FE8' : '2px solid transparent',
                      padding: '10px 2px 12px 2px',
                      fontSize: '13.5px',
                      fontWeight: active ? '700' : '500',
                      color: active ? '#304FE8' : '#5A6180',
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                      transition: 'color 0.15s ease',
                    }}
                  >
                    {type}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setSavedOnly(!savedOnly)}
                style={{
                  background: 'none',
                  border: 'none',
                  borderBottom: savedOnly ? '2px solid #304FE8' : '2px solid transparent',
                  padding: '10px 2px 12px 2px',
                  fontSize: '13.5px',
                  fontWeight: savedOnly ? '700' : '500',
                  color: savedOnly ? '#304FE8' : '#5A6180',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <Bookmark size={14} fill={savedOnly ? '#304FE8' : 'none'} />
                <span>{isJa ? '保存済み' : 'Saved'} ({savedJobIds.length})</span>
              </button>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#64748B',
                  fontSize: '12.5px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  paddingBottom: '10px',
                  whiteSpace: 'nowrap',
                }}
              >
                {isJa ? 'フィルターをクリア' : 'Clear filters'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Master-Detail Split Workspace */}
      <div
        style={{
          maxWidth: '1240px',
          margin: '0 auto',
          padding: '24px 24px 64px 24px',
        }}
      >
        <div
          className="jobs-master-detail"
          style={{
            display: 'grid',
            gridTemplateColumns: '410px 1fr',
            gap: '24px',
            alignItems: 'start',
          }}
        >
          {/* LEFT COLUMN: Clean Scannable Role Cards */}
          <div
            className={`jobs-list-column ${mobileShowDetail ? 'mobile-hidden' : ''}`}
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
            }}
          >
            {filteredJobs.length === 0 ? (
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: '12px',
                  border: '1px solid #E5E7EB',
                  padding: '48px 24px',
                  textAlign: 'center',
                  color: '#5A6180',
                }}
              >
                <div style={{ fontSize: '15px', fontWeight: '700', color: '#0B122F', marginBottom: '6px' }}>
                  {isJa ? '該当する求人が見つかりません' : 'No matching roles'}
                </div>
                <div style={{ fontSize: '13.5px', marginBottom: '16px' }}>
                  {isJa ? '検索条件を変更してお試しください。' : 'Try clearing your search or switching role type.'}
                </div>
                <button
                  type="button"
                  onClick={resetFilters}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '6px',
                    backgroundColor: '#0B122F',
                    color: '#FFFFFF',
                    border: 'none',
                    fontSize: '13px',
                    fontWeight: '600',
                    cursor: 'pointer',
                  }}
                >
                  {isJa ? 'すべて表示' : 'Reset filters'}
                </button>
              </div>
            ) : (
              filteredJobs.map((job) => {
                const isSelected = selectedJob && selectedJob.id === job.id;
                const isSaved = savedJobIds.includes(job.id);
                const isApplied = appliedJobIds.includes(job.id);

                return (
                  <div
                    key={job.id}
                    onClick={() => {
                      setSelectedJobId(job.id);
                      setMobileShowDetail(true);
                    }}
                    style={{
                      backgroundColor: isSelected ? '#F8FAFF' : '#FFFFFF',
                      borderRadius: '12px',
                      border: isSelected ? '1.5px solid #304FE8' : '1px solid #E5E7EB',
                      padding: '18px 20px',
                      cursor: 'pointer',
                      transition: 'border-color 0.15s ease, background-color 0.15s ease',
                    }}
                    onMouseEnter={(e) => {
                      if (!isSelected) e.currentTarget.style.borderColor = '#CBD5E1';
                    }}
                    onMouseLeave={(e) => {
                      if (!isSelected) e.currentTarget.style.borderColor = '#E5E7EB';
                    }}
                  >
                    {/* Top Row: Company + Time + Bookmark */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                        <div
                          style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: '7px',
                            backgroundColor: job.brandColor || '#304FE8',
                            color: '#FFFFFF',
                            fontSize: '11.5px',
                            fontWeight: '700',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          {job.initials}
                        </div>
                        <span
                          style={{
                            fontSize: '13px',
                            fontWeight: '600',
                            color: '#334155',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {job.company}
                        </span>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                        <span style={{ fontSize: '12px', color: '#64748B' }}>{job.postedTime}</span>
                        <button
                          type="button"
                          onClick={(e) => toggleSaveJob(e, job.id)}
                          aria-label={isSaved ? 'Unsave role' : 'Save role'}
                          style={{
                            background: 'none',
                            border: 'none',
                            padding: '2px',
                            cursor: 'pointer',
                            color: isSaved ? '#304FE8' : '#94A3B8',
                            display: 'flex',
                            alignItems: 'center',
                          }}
                        >
                          <Bookmark size={16} fill={isSaved ? '#304FE8' : 'none'} />
                        </button>
                      </div>
                    </div>

                    {/* Title */}
                    <h3
                      style={{
                        fontSize: '15.5px',
                        fontWeight: '700',
                        color: '#0B122F',
                        lineHeight: '1.35',
                        margin: '0 0 8px 0',
                      }}
                    >
                      {job.title}
                    </h3>

                    {/* Single Clean Meta Line */}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '8px',
                        flexWrap: 'wrap',
                        fontSize: '12.5px',
                        color: '#5A6180',
                      }}
                    >
                      <span>{job.location} · {job.jobType}</span>
                      <span style={{ fontWeight: '600', color: '#0B122F' }}>{job.salary}</span>
                    </div>

                    {isApplied && (
                      <div
                        style={{
                          marginTop: '10px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                          fontSize: '12px',
                          fontWeight: '600',
                          color: '#059669',
                        }}
                      >
                        <CheckCircle2 size={13} />
                        <span>{isJa ? '応募済み' : 'Applied'}</span>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* RIGHT COLUMN: Editorial Role Specification Sheet */}
          <div
            className={`jobs-detail-column ${!mobileShowDetail ? 'mobile-hidden' : ''}`}
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '12px',
              border: '1px solid #E5E7EB',
              position: 'sticky',
              top: '84px',
              maxHeight: 'calc(100vh - 108px)',
              overflowY: 'auto',
            }}
          >
            {selectedJob ? (
              <div style={{ padding: '32px 36px' }}>
                {/* Mobile Back Button */}
                <button
                  type="button"
                  className="mobile-back-btn"
                  onClick={() => setMobileShowDetail(false)}
                  style={{
                    display: 'none',
                    alignItems: 'center',
                    gap: '6px',
                    background: 'none',
                    border: 'none',
                    color: '#304FE8',
                    fontSize: '13.5px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    padding: '0 0 18px 0',
                  }}
                >
                  <ArrowLeft size={16} />
                  <span>{isJa ? '一覧に戻る' : 'All open roles'}</span>
                </button>

                {/* Header: Company + Actions */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    gap: '16px',
                    flexWrap: 'wrap',
                    marginBottom: '20px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <div
                      style={{
                        width: '48px',
                        height: '48px',
                        borderRadius: '10px',
                        backgroundColor: selectedJob.brandColor || '#304FE8',
                        color: '#FFFFFF',
                        fontSize: '15px',
                        fontWeight: '700',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {selectedJob.initials}
                    </div>
                    <div>
                      <div style={{ fontSize: '15px', fontWeight: '700', color: '#0B122F' }}>
                        {selectedJob.company}
                      </div>
                      <div style={{ fontSize: '13px', color: '#64748B', marginTop: '2px' }}>
                        {selectedJob.postedTime} · {selectedJob.applicants} {isJa ? '名が応募' : 'applicants'}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <button
                      type="button"
                      onClick={() => handleCopyShare(selectedJob.id)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '8px 12px',
                        borderRadius: '6px',
                        border: '1px solid #E5E7EB',
                        backgroundColor: '#FFFFFF',
                        color: '#334155',
                        fontSize: '13px',
                        fontWeight: '600',
                        cursor: 'pointer',
                      }}
                    >
                      {copiedId === selectedJob.id ? <Check size={14} color="#059669" /> : <Share2 size={14} />}
                      <span>{copiedId === selectedJob.id ? 'Copied' : 'Share'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleSaveJob(null, selectedJob.id)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '8px 14px',
                        borderRadius: '6px',
                        border: '1px solid #E5E7EB',
                        backgroundColor: savedJobIds.includes(selectedJob.id) ? '#EEF2FF' : '#FFFFFF',
                        color: savedJobIds.includes(selectedJob.id) ? '#304FE8' : '#334155',
                        fontSize: '13px',
                        fontWeight: '600',
                        cursor: 'pointer',
                      }}
                    >
                      <Bookmark size={14} fill={savedJobIds.includes(selectedJob.id) ? '#304FE8' : 'none'} />
                      <span>{savedJobIds.includes(selectedJob.id) ? (isJa ? '保存済み' : 'Saved') : (isJa ? '保存' : 'Save')}</span>
                    </button>

                    {appliedJobIds.includes(selectedJob.id) ? (
                      <button
                        type="button"
                        disabled
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          padding: '9px 18px',
                          borderRadius: '6px',
                          backgroundColor: '#059669',
                          color: '#FFFFFF',
                          border: 'none',
                          fontSize: '13.5px',
                          fontWeight: '600',
                          cursor: 'default',
                        }}
                      >
                        <CheckCircle2 size={15} />
                        <span>{isJa ? '応募完了' : 'Applied'}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleOpenApplyModal(selectedJob)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          padding: '9px 20px',
                          borderRadius: '6px',
                          backgroundColor: '#304FE8',
                          color: '#FFFFFF',
                          border: 'none',
                          fontSize: '13.5px',
                          fontWeight: '600',
                          cursor: 'pointer',
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#203ECC')}
                        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#304FE8')}
                      >
                        <span>{isJa ? 'この求人に応募する' : 'Apply now'}</span>
                        <ArrowUpRight size={15} />
                      </button>
                    )}
                  </div>
                </div>

                {/* Role Title */}
                <h2
                  style={{
                    fontSize: '24px',
                    fontWeight: '700',
                    letterSpacing: '-0.02em',
                    color: '#0B122F',
                    lineHeight: '1.25',
                    margin: '0 0 22px 0',
                  }}
                >
                  {selectedJob.title}
                </h2>

                {/* Clean 3-Column Spec Grid */}
                <div
                  className="role-spec-grid"
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, 1fr)',
                    gap: '16px',
                    padding: '16px 20px',
                    backgroundColor: '#F8FAFC',
                    borderRadius: '10px',
                    border: '1px solid #E5E7EB',
                    marginBottom: '28px',
                  }}
                >
                  <div>
                    <div style={{ fontSize: '11.5px', fontWeight: '600', color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      {isJa ? '給与・報酬' : 'Compensation'}
                    </div>
                    <div style={{ fontSize: '14px', fontWeight: '700', color: '#0B122F', marginTop: '4px' }}>
                      {selectedJob.salary}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '11.5px', fontWeight: '600', color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      {isJa ? '雇用形態' : 'Employment'}
                    </div>
                    <div style={{ fontSize: '14px', fontWeight: '700', color: '#0B122F', marginTop: '4px' }}>
                      {selectedJob.jobType}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '11.5px', fontWeight: '600', color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      {isJa ? '勤務地' : 'Location'}
                    </div>
                    <div style={{ fontSize: '14px', fontWeight: '700', color: '#0B122F', marginTop: '4px' }}>
                      {selectedJob.location}
                    </div>
                  </div>
                </div>

                {/* Role Overview */}
                <div style={{ marginBottom: '26px' }}>
                  <h3 style={{ fontSize: '15px', fontWeight: '700', color: '#0B122F', margin: '0 0 10px 0' }}>
                    {isJa ? '職務内容' : 'Role Overview'}
                  </h3>
                  <p style={{ fontSize: '14.5px', color: '#334155', lineHeight: '1.7', margin: 0 }}>
                    {selectedJob.description}
                  </p>
                </div>

                {/* Requirements */}
                {selectedJob.requirements && selectedJob.requirements.length > 0 && (
                  <div style={{ marginBottom: '26px' }}>
                    <h3 style={{ fontSize: '15px', fontWeight: '700', color: '#0B122F', margin: '0 0 12px 0' }}>
                      {isJa ? '応募要件' : 'What you bring'}
                    </h3>
                    <ul style={{ margin: 0, paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {selectedJob.requirements.map((req, idx) => (
                        <li key={idx} style={{ fontSize: '14px', color: '#334155', lineHeight: '1.6' }}>
                          {req}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Benefits */}
                {selectedJob.benefits && selectedJob.benefits.length > 0 && (
                  <div style={{ marginBottom: '28px' }}>
                    <h3 style={{ fontSize: '15px', fontWeight: '700', color: '#0B122F', margin: '0 0 12px 0' }}>
                      {isJa ? '福利厚生・待遇' : 'Benefits & Support'}
                    </h3>
                    <ul style={{ margin: 0, paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {selectedJob.benefits.map((ben, idx) => (
                        <li key={idx} style={{ fontSize: '14px', color: '#334155', lineHeight: '1.6' }}>
                          {ben}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Company Footer */}
                <div
                  style={{
                    paddingTop: '20px',
                    borderTop: '1px solid #E5E7EB',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    flexWrap: 'wrap',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#5A6180', fontSize: '13px' }}>
                    <Building2 size={15} />
                    <span>{selectedJob.company} · {selectedJob.location}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSearchQuery(selectedJob.company)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#304FE8',
                      fontSize: '13px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      padding: 0,
                    }}
                  >
                    {isJa ? 'この企業の求人をすべて表示' : `See all roles at ${selectedJob.company}`}
                  </button>
                </div>
              </div>
            ) : (
              <div style={{ padding: '64px 32px', textAlign: 'center', color: '#64748B' }}>
                {isJa ? '求人を選択してください' : 'Select a role from the list to view details'}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Direct Application Modal */}
      {applyModalJob && (
        <div
          onClick={() => setApplyModalJob(null)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(11, 18, 47, 0.5)',
            zIndex: 1200,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '12px',
              width: '100%',
              maxWidth: '500px',
              boxShadow: '0 20px 50px rgba(11, 18, 47, 0.22)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                padding: '18px 24px',
                borderBottom: '1px solid #E5E7EB',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div style={{ fontSize: '16px', fontWeight: '700', color: '#0B122F' }}>
                  {applyModalJob.title}
                </div>
                <div style={{ fontSize: '13px', color: '#64748B', marginTop: '2px' }}>
                  {applyModalJob.company} · {applyModalJob.location}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setApplyModalJob(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#64748B',
                  cursor: 'pointer',
                  padding: '4px',
                }}
              >
                <X size={20} />
              </button>
            </div>

            {applySubmitted ? (
              <div style={{ padding: '36px 28px', textAlign: 'center' }}>
                <CheckCircle2 size={42} color="#059669" style={{ margin: '0 auto 14px' }} />
                <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#0B122F', margin: '0 0 8px 0' }}>
                  Application submitted
                </h3>
                <p style={{ fontSize: '14px', color: '#5A6180', lineHeight: '1.6', margin: '0 0 22px 0' }}>
                  Your application for <strong>{applyModalJob.title}</strong> at <strong>{applyModalJob.company}</strong> has been received.
                </p>
                <button
                  type="button"
                  onClick={() => setApplyModalJob(null)}
                  style={{
                    padding: '9px 22px',
                    borderRadius: '6px',
                    backgroundColor: '#0B122F',
                    color: '#FFFFFF',
                    border: 'none',
                    fontSize: '13.5px',
                    fontWeight: '600',
                    cursor: 'pointer',
                  }}
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitApplication} style={{ padding: '22px 24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '600', color: '#334155', marginBottom: '5px' }}>
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={applicantForm.fullName}
                    onChange={(e) => setApplicantForm({ ...applicantForm, fullName: e.target.value })}
                    placeholder="Alex Morgan"
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: '6px',
                      border: '1px solid #D1D5DB',
                      fontSize: '14px',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '600', color: '#334155', marginBottom: '5px' }}>
                      Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={applicantForm.email}
                      onChange={(e) => setApplicantForm({ ...applicantForm, email: e.target.value })}
                      placeholder="you@example.com"
                      style={{
                        width: '100%',
                        padding: '9px 12px',
                        borderRadius: '6px',
                        border: '1px solid #D1D5DB',
                        fontSize: '14px',
                        boxSizing: 'border-box',
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '600', color: '#334155', marginBottom: '5px' }}>
                      Phone *
                    </label>
                    <input
                      type="tel"
                      required
                      value={applicantForm.phone}
                      onChange={(e) => setApplicantForm({ ...applicantForm, phone: e.target.value })}
                      placeholder="+81 90-0000-0000"
                      style={{
                        width: '100%',
                        padding: '9px 12px',
                        borderRadius: '6px',
                        border: '1px solid #D1D5DB',
                        fontSize: '14px',
                        boxSizing: 'border-box',
                      }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '600', color: '#334155', marginBottom: '5px' }}>
                    Qualification
                  </label>
                  <select
                    value={applicantForm.certification}
                    onChange={(e) => setApplicantForm({ ...applicantForm, certification: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: '6px',
                      border: '1px solid #D1D5DB',
                      fontSize: '14px',
                      backgroundColor: '#FFFFFF',
                      boxSizing: 'border-box',
                    }}
                  >
                    <option value="JIS Apprentice / Certified">JIS Apprentice / Certified</option>
                    <option value="Master Technician">Master Technician</option>
                    <option value="Currently Enrolled Learner">Currently Enrolled Learner</option>
                    <option value="External Experienced Candidate">External Experienced Candidate</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '600', color: '#334155', marginBottom: '5px' }}>
                    Note (optional)
                  </label>
                  <textarea
                    rows={3}
                    value={applicantForm.coverNote}
                    onChange={(e) => setApplicantForm({ ...applicantForm, coverNote: e.target.value })}
                    placeholder="Relevant workshop experience or certifications..."
                    style={{
                      width: '100%',
                      padding: '9px 12px',
                      borderRadius: '6px',
                      border: '1px solid #D1D5DB',
                      fontSize: '14px',
                      resize: 'vertical',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '4px' }}>
                  <button
                    type="button"
                    onClick={() => setApplyModalJob(null)}
                    style={{
                      padding: '9px 16px',
                      borderRadius: '6px',
                      border: '1px solid #D1D5DB',
                      backgroundColor: '#FFFFFF',
                      color: '#334155',
                      fontSize: '13.5px',
                      fontWeight: '600',
                      cursor: 'pointer',
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    style={{
                      padding: '9px 20px',
                      borderRadius: '6px',
                      border: 'none',
                      backgroundColor: '#304FE8',
                      color: '#FFFFFF',
                      fontSize: '13.5px',
                      fontWeight: '600',
                      cursor: 'pointer',
                    }}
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
          .jobs-master-detail {
            grid-template-columns: 1fr !important;
          }
          .jobs-search-pair {
            width: 100%;
          }
          .jobs-search-pair > div {
            flex: 1 1 200px !important;
            width: auto !important;
          }
          .mobile-hidden {
            display: none !important;
          }
          .mobile-back-btn {
            display: inline-flex !important;
          }
          .jobs-detail-column {
            position: static !important;
            max-height: none !important;
          }
          .role-spec-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
