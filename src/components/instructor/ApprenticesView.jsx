import React, { useState, useEffect } from 'react';
import {
  Search,
  Filter,
  Award,
  CheckCircle2,
  Clock,
  Briefcase,
  ChevronRight,
  ChevronDown,
  ExternalLink,
  MessageSquare,
  ShieldCheck,
  Star,
  X,
  FileText,
  Video
} from 'lucide-react';
import { videoProgressService, VIDEO_PROGRESS_EVENT } from '../../data/videoProgressService';

const APPRENTICE_DATA = [
  {
    id: 'app-1',
    name: 'Alex Morgan',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&h=120&q=80',
    apprenticeId: '#ST-88291',
    email: 'alex.morgan@samuraitalent.io',
    track: 'Automotive Diagnostics',
    level: 'JIS Level 2 Technician',
    progress: 88,
    completedLabs: 14,
    totalLabs: 16,
    qualityRating: '98.4%',
    passRate: '100%',
    status: 'Ready for Sponsor',
    employerInterest: 'Toyota Motor Corp (98% Match)',
    logbookSummary: 'Demonstrated superior mastery of high-voltage isolation fault diagnostics and oscilloscope signal analysis.',
    endorsed: true,
    learnerType: 'Company Employee'
  },
  {
    id: 'app-2',
    name: 'Marcus Vance',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&h=120&q=80',
    apprenticeId: '#ST-90142',
    email: 'm.vance@samuraitalent.io',
    track: 'Commercial HVAC & Heat Pumps',
    level: 'JIS Level 2 Technician',
    progress: 75,
    completedLabs: 12,
    totalLabs: 16,
    qualityRating: '94.2%',
    passRate: '92%',
    status: 'Active Training',
    employerInterest: 'Daikin Industries (96% Match)',
    logbookSummary: 'Strong brazing technique under nitrogen purge. Currently completing vacuum decay under 300 microns.',
    endorsed: false,
    learnerType: 'Company Employee'
  },
  {
    id: 'app-3',
    name: 'Kenzo Shiraishi',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&h=120&q=80',
    apprenticeId: '#ST-87114',
    email: 'kenzo.s@samuraitalent.io',
    track: 'Hydraulic & Pressure Welding',
    level: 'JIS Master Candidate',
    progress: 96,
    completedLabs: 18,
    totalLabs: 18,
    qualityRating: '99.1%',
    passRate: '100%',
    status: 'Placed / Hired',
    employerInterest: 'Komatsu Industrial Ltd (Hired)',
    logbookSummary: 'Radiographic testing 100% defect-free on 6G pipe joints. JIS Z 3801 certification authorized.',
    endorsed: true,
    learnerType: 'Company Employee'
  },
  {
    id: 'app-4',
    name: 'Elena Rostova',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&h=120&q=80',
    apprenticeId: '#ST-91204',
    email: 'e.rostova@samuraitalent.io',
    track: 'Industrial EV Battery Assembly',
    level: 'JIS Level 1 Trainee',
    progress: 62,
    completedLabs: 10,
    totalLabs: 16,
    qualityRating: '96.5%',
    passRate: '95%',
    status: 'Active Training',
    employerInterest: 'Panasonic Energy Co. (92% Match)',
    logbookSummary: 'Strict adherence to ESD and high-voltage PPE protocols. High precision in busbar torque calibration.',
    endorsed: false,
    learnerType: 'Normal Learner'
  },
  {
    id: 'app-5',
    name: 'Tariq Al-Mansoor',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=120&h=120&q=80',
    apprenticeId: '#ST-89552',
    email: 't.almansoor@samuraitalent.io',
    track: 'Automotive Diagnostics',
    level: 'JIS Level 2 Technician',
    progress: 82,
    completedLabs: 13,
    totalLabs: 16,
    qualityRating: '95.0%',
    passRate: '93%',
    status: 'Ready for Sponsor',
    employerInterest: 'Denso Corporation (95% Match)',
    logbookSummary: 'High proficiency in CAN FD packet capture and sensor decoding under live dyno runs.',
    endorsed: true,
    learnerType: 'Normal Learner'
  }
];

export default function ApprenticesView() {
  const [searchTerm, setSearchTerm] = useState('');
  const [trackFilter, setTrackFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [learnerTypeFilter, setLearnerTypeFilter] = useState('All');
  const [selectedApprentice, setSelectedApprentice] = useState(null);
  const [roster, setRoster] = useState(APPRENTICE_DATA);

  const trackOptions = [
    { value: 'All', label: 'All Tracks' },
    { value: 'Automotive', label: 'Automotive Diagnostics' },
    { value: 'HVAC', label: 'Commercial HVAC & Heat Pumps' },
    { value: 'Welding', label: 'Hydraulic & Pressure Welding' },
    { value: 'Battery', label: 'EV Battery Assembly' }
  ];

  const statusOptions = [
    { value: 'All', label: 'All Statuses' },
    { value: 'Active Training', label: 'Active Training' },
    { value: 'Ready for Sponsor', label: 'Ready for Sponsor' },
    { value: 'Placed / Hired', label: 'Placed / Hired' }
  ];

  const toggleEndorsement = (id) => {
    setRoster(prev => prev.map(app => {
      if (app.id === id) {
        return { ...app, endorsed: !app.endorsed };
      }
      return app;
    }));
    if (selectedApprentice && selectedApprentice.id === id) {
      setSelectedApprentice(prev => ({ ...prev, endorsed: !prev.endorsed }));
    }
  };

  const filteredApprentices = roster.filter(app => {
    const matchesSearch = app.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.apprenticeId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.track.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTrack = trackFilter === 'All' || app.track.toLowerCase().includes(trackFilter.toLowerCase());
    const matchesStatus = statusFilter === 'All' || app.status === statusFilter;
    const matchesLearnerType = learnerTypeFilter === 'All' || app.learnerType === learnerTypeFilter;
    return matchesSearch && matchesTrack && matchesStatus && matchesLearnerType;
  });

  return (
    <div style={{ width: '100%', maxWidth: '100%', margin: '0 auto', paddingBottom: '16px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '26px', fontWeight: '800', color: '#0B122F', letterSpacing: '-0.02em', margin: 0 }}>
            Students & Apprentice Roster
          </h1>
        </div>

        {/* Quick Stats Pill */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', backgroundColor: '#FFFFFF', padding: '10px 20px', borderRadius: '100px', border: '1px solid rgba(226, 228, 238, 0.85)', boxShadow: '0 2px 8px rgba(11, 18, 47, 0.04)' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '18px', fontWeight: '800', color: '#304FE8' }}>1,420</div>
            <div style={{ fontSize: '11px', color: '#687588', fontWeight: '600' }}>Active Trainees</div>
          </div>
          <div style={{ width: '1px', height: '24px', backgroundColor: '#E2E4EE' }} />
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '18px', fontWeight: '800', color: '#10B981' }}>98.6%</div>
            <div style={{ fontSize: '11px', color: '#687588', fontWeight: '600' }}>JIS Pass Rate</div>
          </div>
          <div style={{ width: '1px', height: '24px', backgroundColor: '#E2E4EE' }} />
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '18px', fontWeight: '800', color: '#0B122F' }}>642</div>
            <div style={{ fontSize: '11px', color: '#687588', fontWeight: '600' }}>Placed in Japan</div>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', marginBottom: '24px', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: '280px', maxWidth: '520px' }}>
          <Search size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#9CA3AF' }} />
          <input
            type="text"
            placeholder="Search apprentice name, ID, or trade..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%',
              padding: '11px 16px 11px 44px',
              borderRadius: '100px',
              border: '1px solid rgba(226, 228, 238, 0.9)',
              backgroundColor: '#FFFFFF',
              fontSize: '13.5px',
              color: '#0B122F',
              outline: 'none',
              boxShadow: '0 2px 6px rgba(11, 18, 47, 0.02)'
            }}
          />
        </div>

        {/* Filter Dropdowns */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          {/* Track Filter Dropdown */}
          <div style={{ position: 'relative', minWidth: '220px' }}>
            <div
              style={{
                position: 'absolute',
                left: '14px',
                top: '50%',
                transform: 'translateY(-50%)',
                display: 'flex',
                alignItems: 'center',
                pointerEvents: 'none',
                color: '#304FE8'
              }}
            >
              <Filter size={14} />
            </div>
            <select
              value={trackFilter}
              onChange={(e) => setTrackFilter(e.target.value)}
              aria-label="Filter by trade track"
              style={{
                width: '100%',
                height: '42px',
                paddingLeft: '38px',
                paddingRight: '36px',
                borderRadius: '100px',
                border: '1px solid rgba(226, 228, 238, 0.9)',
                backgroundColor: '#FFFFFF',
                color: '#0B122F',
                fontSize: '13px',
                fontWeight: '600',
                outline: 'none',
                cursor: 'pointer',
                appearance: 'none',
                WebkitAppearance: 'none',
                MozAppearance: 'none',
                boxShadow: '0 2px 6px rgba(11, 18, 47, 0.02)',
                transition: 'border-color 0.15s ease'
              }}
            >
              {trackOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown
              size={15}
              color="#64748B"
              style={{
                position: 'absolute',
                right: '14px',
                top: '50%',
                transform: 'translateY(-50%)',
                pointerEvents: 'none'
              }}
            />
          </div>

          {/* Learner Type Filter (Company Employee vs Normal Learner) */}
          <div style={{ position: 'relative', minWidth: '185px' }}>
            <select
              value={learnerTypeFilter}
              onChange={(e) => setLearnerTypeFilter(e.target.value)}
              aria-label="Filter by learner type"
              style={{
                width: '100%',
                height: '42px',
                paddingLeft: '16px',
                paddingRight: '36px',
                borderRadius: '100px',
                border: '1px solid rgba(226, 228, 238, 0.9)',
                backgroundColor: '#FFFFFF',
                color: '#0B122F',
                fontSize: '13px',
                fontWeight: '600',
                outline: 'none',
                cursor: 'pointer',
                appearance: 'none',
                WebkitAppearance: 'none',
                MozAppearance: 'none',
                boxShadow: '0 2px 6px rgba(11, 18, 47, 0.02)'
              }}
            >
              <option value="All">All Learners</option>
              <option value="Company Employee">Company Employees</option>
              <option value="Normal Learner">Normal Learners</option>
            </select>
            <ChevronDown
              size={15}
              color="#64748B"
              style={{
                position: 'absolute',
                right: '14px',
                top: '50%',
                transform: 'translateY(-50%)',
                pointerEvents: 'none'
              }}
            />
          </div>

          {/* Status Filter Dropdown */}
          <div style={{ position: 'relative', minWidth: '170px' }}>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by placement status"
              style={{
                width: '100%',
                height: '42px',
                paddingLeft: '16px',
                paddingRight: '36px',
                borderRadius: '100px',
                border: '1px solid rgba(226, 228, 238, 0.9)',
                backgroundColor: '#FFFFFF',
                color: '#0B122F',
                fontSize: '13px',
                fontWeight: '600',
                outline: 'none',
                cursor: 'pointer',
                appearance: 'none',
                WebkitAppearance: 'none',
                MozAppearance: 'none',
                boxShadow: '0 2px 6px rgba(11, 18, 47, 0.02)',
                transition: 'border-color 0.15s ease'
              }}
            >
              {statusOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown
              size={15}
              color="#64748B"
              style={{
                position: 'absolute',
                right: '14px',
                top: '50%',
                transform: 'translateY(-50%)',
                pointerEvents: 'none'
              }}
            />
          </div>
        </div>
      </div>

      {/* Apprentices Table / Cards */}
      <div style={{ backgroundColor: '#FFFFFF', borderRadius: '16px', border: '1px solid rgba(226, 228, 238, 0.85)', boxShadow: '0 4px 16px rgba(11, 18, 47, 0.03)', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto', width: '100%', WebkitOverflowScrolling: 'touch' }}>
          <div style={{ minWidth: '820px' }}>
            <div style={{ padding: '16px 24px', borderBottom: '1px solid rgba(226, 228, 238, 0.7)', display: 'grid', gridTemplateColumns: '2.5fr 2fr 1.5fr 1.5fr 1.5fr', fontSize: '12px', fontWeight: '700', color: '#687588', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              <div>Apprentice & Track</div>
              <div>JIS Milestone & Labs</div>
              <div>Quality & Pass Rate</div>
              <div>Employer Placement</div>
              <div style={{ textAlign: 'right' }}>Master Actions</div>
            </div>

            <div style={{ divideY: '1px solid rgba(226, 228, 238, 0.6)' }}>
              {filteredApprentices.map((app) => (
                <div
                  key={app.id}
                  style={{
                    padding: '18px 24px',
                    display: 'grid',
                    gridTemplateColumns: '2.5fr 2fr 1.5fr 1.5fr 1.5fr',
                    alignItems: 'center',
                    borderBottom: '1px solid rgba(226, 228, 238, 0.6)',
                    transition: 'background-color 0.15s ease',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'rgba(248, 250, 252, 0.75)')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                  onClick={() => setSelectedApprentice(app)}
                >
                  {/* Col 1: Apprentice info */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <img
                      src={app.avatar}
                      alt={app.name}
                      style={{ width: '44px', height: '44px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #FFFFFF', boxShadow: '0 2px 6px rgba(0,0,0,0.1)' }}
                    />
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '14.5px', fontWeight: '700', color: '#0B122F' }}>{app.name}</span>
                        <span
                          style={{
                            padding: '2px 7px',
                            borderRadius: '4px',
                            backgroundColor: app.learnerType === 'Company Employee' ? '#EEF2FF' : '#F1F5F9',
                            color: app.learnerType === 'Company Employee' ? '#304FE8' : '#475569',
                            fontSize: '10.5px',
                            fontWeight: '700'
                          }}
                        >
                          {app.learnerType}
                        </span>
                        {app.endorsed && (
                          <span title="Master Endorsed" style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', padding: '2px 6px', borderRadius: '4px', backgroundColor: '#ECFDF5', color: '#059669', fontSize: '10.5px', fontWeight: '700' }}>
                            <ShieldCheck size={12} /> Master Seal
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: '12px', color: '#687588', marginTop: '2px' }}>
                        {app.apprenticeId} • {app.track}
                      </div>
                    </div>
                  </div>

                  {/* Col 2: Milestone, Labs & Video Watch Progress */}
                  {(() => {
                    const vidSummary = videoProgressService.getApprenticeVideoSummary(app.id, app.track, app.progress);
                    return (
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px', maxWidth: '200px' }}>
                          <span style={{ fontSize: '12px', fontWeight: '600', color: '#0B122F' }}>{app.level}</span>
                          <span style={{ fontSize: '11.5px', fontWeight: '700', color: '#304FE8' }}>{app.completedLabs}/{app.totalLabs} Labs</span>
                        </div>
                        <div style={{ width: '200px', height: '6px', borderRadius: '100px', backgroundColor: '#F1F5F9', overflow: 'hidden' }}>
                          <div style={{ width: `${vidSummary.watchPercent}%`, height: '100%', backgroundColor: vidSummary.watchPercent >= 90 ? '#10B981' : '#304FE8', borderRadius: '100px' }} />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: '#64748B', fontWeight: '600', marginTop: '5px' }}>
                          <Video size={11.5} style={{ color: '#304FE8', flexShrink: 0 }} />
                          <span>{vidSummary.watchedVideos}/{vidSummary.totalVideos} videos • {vidSummary.watchPercent}% ({vidSummary.watchedMinutes}/{vidSummary.totalMinutes}m)</span>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Col 3: Quality Index */}
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: '800', color: '#0B122F' }}>{app.qualityRating}</div>
                    <div style={{ fontSize: '11px', color: '#10B981', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                      <CheckCircle2 size={12} /> {app.passRate} first-time pass
                    </div>
                  </div>

                  {/* Col 4: Employer Placement */}
                  <div>
                    <div style={{ fontSize: '12.5px', fontWeight: '600', color: '#0B122F' }}>
                      {app.employerInterest}
                    </div>
                    <div style={{ marginTop: '4px' }}>
                      <span style={{
                        fontSize: '11px',
                        fontWeight: '700',
                        padding: '3px 8px',
                        borderRadius: '100px',
                        backgroundColor: app.status === 'Placed / Hired' ? '#ECFDF5' : app.status === 'Ready for Sponsor' ? '#EFF6FF' : '#F1F5F9',
                        color: app.status === 'Placed / Hired' ? '#059669' : app.status === 'Ready for Sponsor' ? '#2563EB' : '#4B5563'
                      }}>
                        {app.status}
                      </span>
                    </div>
                  </div>

                  {/* Col 5: Actions */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '8px' }} onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => toggleEndorsement(app.id)}
                      style={{
                        padding: '7px 14px',
                        borderRadius: '8px',
                        border: '1px solid',
                        borderColor: app.endorsed ? '#10B981' : '#304FE8',
                        backgroundColor: app.endorsed ? '#ECFDF5' : '#FFFFFF',
                        color: app.endorsed ? '#059669' : '#304FE8',
                        fontSize: '12px',
                        fontWeight: '700',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}
                    >
                      <Award size={13} />
                      {app.endorsed ? 'Endorsed' : 'Endorse'}
                    </button>
                    <button
                      onClick={() => setSelectedApprentice(app)}
                      style={{
                        padding: '7px 10px',
                        borderRadius: '8px',
                        border: '1px solid rgba(226, 228, 238, 0.85)',
                        backgroundColor: '#FFFFFF',
                        color: '#687588',
                        fontSize: '12px',
                        fontWeight: '600',
                        cursor: 'pointer'
                      }}
                      title="View Logbook"
                    >
                      <FileText size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Logbook & Endorsement Detail Modal */}
      {selectedApprentice && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1000,
            backgroundColor: 'rgba(11, 18, 47, 0.5)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px'
          }}
          onClick={() => setSelectedApprentice(null)}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '20px',
              maxWidth: '1040px',
              width: '94vw',
              maxHeight: '90vh',
              overflowY: 'auto',
              padding: '28px 34px',
              boxShadow: '0 24px 54px rgba(11, 18, 47, 0.2)',
              position: 'relative'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedApprentice(null)}
              style={{ position: 'absolute', top: '22px', right: '24px', background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '8px', width: '34px', height: '34px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#687588', cursor: 'pointer' }}
            >
              <X size={18} />
            </button>

            {/* Apprentice Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px', paddingBottom: '20px', marginBottom: '22px', borderBottom: '1px solid #E2E8F0', paddingRight: '44px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <img
                  src={selectedApprentice.avatar}
                  alt={selectedApprentice.name}
                  style={{ width: '60px', height: '60px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #E2E8F0' }}
                />
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                    <h3 style={{ fontSize: '20px', fontWeight: '800', color: '#0B122F', margin: 0 }}>
                      {selectedApprentice.name}
                    </h3>
                    <span style={{
                      fontSize: '11px',
                      fontWeight: '700',
                      padding: '3px 9px',
                      borderRadius: '999px',
                      backgroundColor: selectedApprentice.status === 'Placed / Hired' ? '#ECFDF5' : '#EEF2FF',
                      color: selectedApprentice.status === 'Placed / Hired' ? '#059669' : '#304FE8'
                    }}>
                      {selectedApprentice.status}
                    </span>
                  </div>
                  <div style={{ fontSize: '13.5px', color: '#64748B', marginTop: '3px' }}>
                    {selectedApprentice.apprenticeId} • {selectedApprentice.track} • {selectedApprentice.level}
                  </div>
                </div>
              </div>
            </div>

            {/* 2-Column Spacious Logbook Body */}
            {(() => {
              const watchDetails = videoProgressService.getApprenticeDetailedWatchList(
                selectedApprentice.id,
                selectedApprentice.track,
                selectedApprentice.progress
              );
              const { summary, items } = watchDetails;
              return (
                <div className="logbook-modal-grid" style={{ display: 'grid', gridTemplateColumns: '340px 1fr', gap: '24px', alignItems: 'start', marginBottom: '24px' }}>
                  {/* Left Column: 2x2 KPIs + Master Logbook */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                      <div style={{ backgroundColor: '#FFFFFF', padding: '14px 16px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
                        <div style={{ fontSize: '11px', color: '#64748B', fontWeight: '700', textTransform: 'uppercase' }}>Labs Completed</div>
                        <div style={{ fontSize: '19px', fontWeight: '800', color: '#0B122F', marginTop: '4px' }}>
                          {selectedApprentice.completedLabs} / {selectedApprentice.totalLabs}
                        </div>
                      </div>
                      <div style={{ backgroundColor: '#FFFFFF', padding: '14px 16px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
                        <div style={{ fontSize: '11px', color: '#64748B', fontWeight: '700', textTransform: 'uppercase' }}>Videos Watched</div>
                        <div style={{ fontSize: '19px', fontWeight: '800', color: '#304FE8', marginTop: '4px' }}>
                          {summary.watchedVideos} / {summary.totalVideos} <span style={{ fontSize: '13px', fontWeight: '700' }}>({summary.watchPercent}%)</span>
                        </div>
                      </div>
                      <div style={{ backgroundColor: '#FFFFFF', padding: '14px 16px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
                        <div style={{ fontSize: '11px', color: '#64748B', fontWeight: '700', textTransform: 'uppercase' }}>JIS Quality</div>
                        <div style={{ fontSize: '19px', fontWeight: '800', color: '#0B122F', marginTop: '4px' }}>
                          {selectedApprentice.qualityRating}
                        </div>
                      </div>
                      <div style={{ backgroundColor: '#FFFFFF', padding: '14px 16px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
                        <div style={{ fontSize: '11px', color: '#64748B', fontWeight: '700', textTransform: 'uppercase' }}>Employer Match</div>
                        <div style={{ fontSize: '19px', fontWeight: '800', color: '#059669', marginTop: '4px' }}>
                          98%
                        </div>
                      </div>
                    </div>

                    <div>
                      <h4 style={{ fontSize: '12px', fontWeight: '700', color: '#0B122F', textTransform: 'uppercase', letterSpacing: '0.04em', margin: '0 0 8px 0' }}>
                        Master Craftsman Technical Logbook
                      </h4>
                      <div style={{ backgroundColor: '#FFFFFF', padding: '16px 18px', borderRadius: '12px', border: '1px solid #E2E8F0', fontSize: '13.5px', color: '#334155', lineHeight: '1.65' }}>
                        {selectedApprentice.logbookSummary}
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Spacious Per-Video & Content Watch Log */}
                  <div style={{ border: '1px solid #E2E8F0', borderRadius: '14px', overflow: 'hidden', backgroundColor: '#FFFFFF' }}>
                    <div style={{ padding: '14px 18px', borderBottom: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
                      <h4 style={{ fontSize: '13px', fontWeight: '800', color: '#0B122F', textTransform: 'uppercase', letterSpacing: '0.03em', margin: 0 }}>
                        Watched Videos & Course Content
                      </h4>
                      <span style={{ fontSize: '12px', fontWeight: '700', color: '#304FE8', padding: '3px 10px', borderRadius: '999px', border: '1px solid #CBD5E1', backgroundColor: '#FFFFFF' }}>
                        {summary.watchedMinutes} / {summary.totalMinutes} min watched
                      </span>
                    </div>

                    <div>
                      {items.map((item, idx) => (
                        <div
                          key={item.id}
                          style={{
                            padding: '14px 18px',
                            borderBottom: idx < items.length - 1 ? '1px solid #F1F5F9' : 'none',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '16px'
                          }}
                        >
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                              <span
                                style={{
                                  fontSize: '10px',
                                  fontWeight: '800',
                                  padding: '2px 7px',
                                  borderRadius: '4px',
                                  textTransform: 'uppercase',
                                  flexShrink: 0,
                                  backgroundColor: item.type === 'video' ? '#EEF2FF' : '#F1F5F9',
                                  color: item.type === 'video' ? '#304FE8' : '#475569'
                                }}
                              >
                                {item.type}
                              </span>
                              <span style={{ fontSize: '13.5px', fontWeight: '700', color: '#0B122F', lineHeight: '1.35' }}>
                                {item.title}
                              </span>
                            </div>
                            <div style={{ fontSize: '12px', color: '#64748B' }}>
                              {item.type === 'video'
                                ? `${item.watchedMinutes} of ${item.totalMinutes} min watched`
                                : item.durationLabel}
                            </div>
                          </div>

                          <div style={{ width: '145px', flexShrink: 0, textAlign: 'right' }}>
                            <div style={{ fontSize: '12px', fontWeight: '700', color: item.completed ? '#059669' : item.percent > 0 ? '#304FE8' : '#94A3B8', marginBottom: '5px' }}>
                              {item.completed
                                ? (item.type === 'video' ? '100% Watched' : 'Completed')
                                : item.percent > 0
                                ? `${item.percent}% Watched`
                                : 'Not started'}
                            </div>
                            <div style={{ width: '100%', height: '6px', borderRadius: '999px', backgroundColor: '#E2E8F0', overflow: 'hidden' }}>
                              <div
                                style={{
                                  width: `${item.percent}%`,
                                  height: '100%',
                                  borderRadius: '999px',
                                  backgroundColor: item.completed ? '#10B981' : '#304FE8'
                                }}
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Modal Bottom Actions */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '12px', paddingTop: '16px', borderTop: '1px solid #E2E8F0' }}>
              <button
                onClick={() => setSelectedApprentice(null)}
                style={{ padding: '9px 18px', borderRadius: '100px', border: '1px solid #E2E4EE', backgroundColor: '#FFFFFF', color: '#4B5563', fontSize: '13.5px', fontWeight: '600', cursor: 'pointer' }}
              >
                Close
              </button>
              <button
                onClick={() => toggleEndorsement(selectedApprentice.id)}
                style={{
                  padding: '9px 22px',
                  borderRadius: '100px',
                  border: 'none',
                  backgroundColor: selectedApprentice.endorsed ? '#10B981' : '#304FE8',
                  color: '#FFFFFF',
                  fontSize: '13.5px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <Award size={15} />
                {selectedApprentice.endorsed ? 'Official Seal Endorsed' : 'Grant Master Recommendation'}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @media (max-width: 820px) {
          .logbook-modal-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
