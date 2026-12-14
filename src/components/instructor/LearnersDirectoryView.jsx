import React, { useState, useMemo } from 'react';
import {
  Search,
  MapPin,
  Award,
  ShieldCheck,
  Clock,
  CheckCircle2,
  X,
  Send,
  GraduationCap,
  Briefcase,
  Eye,
  SlidersHorizontal,
  MessageSquare
} from 'lucide-react';
import { messagesService } from '../../data/messagesService';
import { badgesService } from '../../data/badgesService';
import HexBadge from '../shared/HexBadge';

const LEARNERS_PROFILES = [
  {
    id: 'lrn-1',
    learnerId: 'ST-LRN-2026-9041',
    name: 'Alex Morgan',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    location: 'Yokohama, Kanagawa',
    regionScope: 'Inside Japan',
    languageLevel: 'JLPT N2',
    track: 'Automotive Diagnostics',
    jisLevel: 'JIS Level 2 Technician',
    learnerType: 'Company Employee',
    status: 'Ready for Sponsor',
    score: '98.4%',
    labHours: '148.5 hrs',
    certificatesCount: 4,
    endorsed: true,
    skills: ['OBD-II Diagnostics', 'Dual-Trace Oscilloscope', 'HV Safety LOTO', 'CAN-FD Bus'],
    bio: 'Certified diagnostic specialist experienced in hybrid Atkinson powertrain waveform synchronization and high-voltage inverter isolation checks.',
    email: 'alex.morgan@samuraitalent.io',
    earnedBadges: badgesService.getEarnedBadges()
  },
  {
    id: 'lrn-2',
    learnerId: 'ST-LRN-2026-9014',
    name: 'Marcus Vance',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    location: 'Osaka, Japan',
    regionScope: 'Inside Japan',
    languageLevel: 'JLPT N3',
    track: 'Commercial HVAC & Heat Pumps',
    jisLevel: 'JIS Level 2 Technician',
    learnerType: 'Company Employee',
    status: 'Active Training',
    score: '94.2%',
    labHours: '112.0 hrs',
    certificatesCount: 2,
    endorsed: false,
    skills: ['R-32 / R-410A Brazing', 'Vacuum < 300 Microns', 'VRF Heat Pumps', 'IPM Diagnostics'],
    bio: 'Field HVAC technician specializing in nitrogen purge brazing, deep vacuum evacuation, and commercial multi-split inverter diagnostics.',
    email: 'm.vance@samuraitalent.io',
    earnedBadges: [
      { id: 'b-m1', title: 'Commercial HVAC & Heat Pump Pro', courseType: 'HVAC & Refrigeration', color: '#0284C7', bg: '#E0F2FE' },
      { id: 'b-m2', title: 'R-32 Brazing & Vacuum Safety', courseType: 'HVAC Safety', color: '#059669', bg: '#ECFDF5' }
    ]
  },
  {
    id: 'lrn-3',
    learnerId: 'ST-LRN-2026-8711',
    name: 'Kenzo Shiraishi',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
    location: 'Oyama, Tochigi',
    regionScope: 'Inside Japan',
    languageLevel: 'JLPT N1',
    track: 'Hydraulic & Pressure Welding',
    jisLevel: 'JIS Master Candidate',
    learnerType: 'Company Employee',
    status: 'Placed / Hired',
    score: '99.1%',
    labHours: '186.0 hrs',
    certificatesCount: 5,
    endorsed: true,
    skills: ['JIS Z 3801 3G/6G', 'GTAW Argon Backing', 'Radiographic NDE', 'Hydraulic Manifolds'],
    bio: 'Master welding candidate with 100% defect-free radiographic weld inspections across 6G high-pressure hydraulic pipe joints.',
    email: 'kenzo.s@samuraitalent.io',
    earnedBadges: [
      { id: 'b-k1', title: 'JIS Low-Hydrogen Welding Certified', courseType: 'Welding & Metallurgy', color: '#D97706', bg: '#FEF3C7' },
      { id: 'b-k2', title: 'Radiographic NDE Inspector', courseType: 'Quality & Inspection', color: '#304FE8', bg: '#EEF2FF' }
    ]
  },
  {
    id: 'lrn-4',
    learnerId: 'ST-LRN-2026-9120',
    name: 'Elena Rostova',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
    location: 'Tokyo, Japan',
    regionScope: 'Inside Japan',
    languageLevel: 'JLPT N4',
    track: 'EV Battery Assembly',
    jisLevel: 'JIS Level 1 Trainee',
    learnerType: 'Normal Learner',
    status: 'Available for Hire',
    score: '96.5%',
    labHours: '94.0 hrs',
    certificatesCount: 2,
    endorsed: false,
    skills: ['ESD Cleanroom', 'Busbar Torque Calibration', 'Cell Winding', 'PLC I/O'],
    bio: 'Precision assembly trainee trained in ESD-protected cleanroom battery module assembly and automated 3-phase conveyor troubleshooting.',
    email: 'e.rostova@samuraitalent.io',
    earnedBadges: [
      { id: 'b-e1', title: 'EV High-Voltage Safety Level 1', courseType: 'EV Battery Assembly', color: '#059669', bg: '#ECFDF5' }
    ]
  },
  {
    id: 'lrn-5',
    learnerId: 'ST-LRN-2026-8955',
    name: 'Tariq Al-Mansoor',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80',
    location: 'Bangkok, Thailand',
    regionScope: 'Outside Japan',
    languageLevel: 'English',
    track: 'Automotive Diagnostics',
    jisLevel: 'JIS Level 2 Technician',
    learnerType: 'Normal Learner',
    status: 'Available for Hire',
    score: '95.0%',
    labHours: '128.0 hrs',
    certificatesCount: 3,
    endorsed: true,
    skills: ['CAN FD Decoding', 'ECU Calibration', 'Dyno Testing', '4-Stroke Overhaul'],
    bio: 'Automotive technician proficient in live dyno OBD-II telemetry logging, ECU sensor calibration, and timing chain alignment.',
    email: 't.almansoor@samuraitalent.io',
    earnedBadges: [
      { id: 'b-t1', title: 'Automotive & OBD-II Specialist', courseType: 'Automotive & Mechanical', color: '#304FE8', bg: '#EEF2FF' },
      { id: 'b-t2', title: 'ECU & Dyno Calibration', courseType: 'Powertrain Diagnostics', color: '#D97706', bg: '#FEF3C7' }
    ]
  },
  {
    id: 'lrn-6',
    learnerId: 'ST-LRN-2026-9208',
    name: 'Yuna Kobayashi',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80',
    location: 'Jakarta, Indonesia',
    regionScope: 'Outside Japan',
    languageLevel: 'JLPT N5',
    track: 'Electrical & Automation',
    jisLevel: 'JIS Master Candidate',
    learnerType: 'Normal Learner',
    status: 'Ready for Sponsor',
    score: '97.8%',
    labHours: '164.0 hrs',
    certificatesCount: 4,
    endorsed: true,
    skills: ['3-Phase PLC Logic', 'Safety Relay SIL 3', 'Panel Wiring', 'Servo Drives'],
    bio: 'Industrial automation specialist experienced in dual emergency stop safety circuits, ladder logic design, and 3-phase power distribution.',
    email: 'yuna.k@samuraitalent.io',
    earnedBadges: [
      { id: 'b-y1', title: '3-Phase Electrical & Automation', courseType: 'Electrical & Automation', color: '#059669', bg: '#ECFDF5' },
      { id: 'b-y2', title: 'SIL 3 Safety PLC Certified', courseType: 'Industrial Safety', color: '#304FE8', bg: '#EEF2FF' }
    ]
  }
];

export default function LearnersDirectoryView() {
  const [searchQuery, setSearchQuery] = useState('');
  const [trackFilter, setTrackFilter] = useState('All');
  const [learnerTypeFilter, setLearnerTypeFilter] = useState('All');
  const [languageFilter, setLanguageFilter] = useState('All');
  const [regionFilter, setRegionFilter] = useState('All');
  const [selectedLearner, setSelectedLearner] = useState(null);
  const [profileMessage, setProfileMessage] = useState('');
  const [toastMessage, setToastMessage] = useState('');

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const filteredLearners = useMemo(() => {
    return LEARNERS_PROFILES.filter((lrn) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        lrn.name.toLowerCase().includes(q) ||
        lrn.learnerId.toLowerCase().includes(q) ||
        lrn.track.toLowerCase().includes(q) ||
        lrn.location.toLowerCase().includes(q) ||
        lrn.skills.some((s) => s.toLowerCase().includes(q));

      const matchesTrack = trackFilter === 'All' || lrn.track === trackFilter;
      const matchesType = learnerTypeFilter === 'All' || lrn.learnerType === learnerTypeFilter;
      const matchesLanguage =
        languageFilter === 'All' ||
        (lrn.languageLevel || 'No Language Requirement') === languageFilter;
      const matchesRegion =
        regionFilter === 'All' ||
        (lrn.regionScope || 'Inside Japan') === regionFilter;

      return matchesSearch && matchesTrack && matchesType && matchesLanguage && matchesRegion;
    });
  }, [searchQuery, trackFilter, learnerTypeFilter, languageFilter, regionFilter]);

  const resetFilters = () => {
    setSearchQuery('');
    setTrackFilter('All');
    setLearnerTypeFilter('All');
    setLanguageFilter('All');
    setRegionFilter('All');
  };

  const getStatusColors = (status) => {
    if (status === 'Available for Hire' || status === 'Ready for Sponsor') {
      return { bg: '#ECFDF5', color: '#059669' };
    }
    if (status === 'Placed / Hired') {
      return { bg: '#EEF2FF', color: '#304FE8' };
    }
    return { bg: '#FFF7ED', color: '#EA580C' };
  };

  return (
    <div style={{ width: '100%', maxWidth: '100%', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '22px' }}>
      {toastMessage && (
        <div
          style={{
            position: 'fixed',
            bottom: '28px',
            right: '28px',
            backgroundColor: '#0B122F',
            color: '#FFFFFF',
            padding: '14px 22px',
            borderRadius: '12px',
            fontSize: '13.5px',
            fontWeight: '600',
            boxShadow: '0 8px 30px rgba(0, 0, 0, 0.25)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}
        >
          <CheckCircle2 size={18} color="#10B981" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Search & Multi-Filter Bar */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          padding: '18px 20px',
          border: '1px solid #E2E8F0',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px'
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
          {/* Search Input */}
          <div style={{ position: 'relative', flex: '1 1 280px' }}>
            <Search size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
            <input
              type="text"
              placeholder="Search by learner name, skill (e.g. OBD-II, PLC), city, or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 14px 10px 40px',
                fontSize: '13.5px',
                borderRadius: '10px',
                border: '1px solid #E2E8F0',
                backgroundColor: '#F8FAFC',
                color: '#0B122F',
                outline: 'none',
                boxSizing: 'border-box'
              }}
            />
          </div>

          {/* Filter Dropdowns */}
          <select
            value={trackFilter}
            onChange={(e) => setTrackFilter(e.target.value)}
            style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', fontSize: '13px', fontWeight: '600', cursor: 'pointer' }}
          >
            <option value="All">All Trade Tracks</option>
            <option value="Automotive Diagnostics">Automotive Diagnostics</option>
            <option value="Commercial HVAC & Heat Pumps">Commercial HVAC & Heat Pumps</option>
            <option value="Hydraulic & Pressure Welding">Hydraulic & Pressure Welding</option>
            <option value="Electrical & Automation">Electrical & Automation</option>
            <option value="EV Battery Assembly">EV Battery Assembly</option>
          </select>

          <select
            value={learnerTypeFilter}
            onChange={(e) => setLearnerTypeFilter(e.target.value)}
            style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', fontSize: '13px', fontWeight: '600', cursor: 'pointer' }}
          >
            <option value="All">All Learner Types</option>
            <option value="Company Employee">Company Employees</option>
            <option value="Normal Learner">Normal Learners</option>
          </select>

          <select
            value={languageFilter}
            onChange={(e) => setLanguageFilter(e.target.value)}
            style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', fontSize: '13px', fontWeight: '600', cursor: 'pointer' }}
          >
            <option value="All">All Languages</option>
            <option value="JLPT N1">JLPT N1</option>
            <option value="JLPT N2">JLPT N2</option>
            <option value="JLPT N3">JLPT N3</option>
            <option value="JLPT N4">JLPT N4</option>
            <option value="JLPT N5">JLPT N5</option>
            <option value="English">English</option>
            <option value="No Language Requirement">No Language Requirement</option>
          </select>

          <select
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value)}
            style={{ padding: '10px 12px', borderRadius: '10px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', fontSize: '13px', fontWeight: '600', cursor: 'pointer' }}
          >
            <option value="All">Inside & Outside Japan</option>
            <option value="Inside Japan">Inside Japan</option>
            <option value="Outside Japan">Outside Japan</option>
          </select>
        </div>
      </div>

      {/* Card-wise Learner Profiles Grid */}
      {filteredLearners.length === 0 ? (
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '16px',
            padding: '56px 24px',
            textAlign: 'center',
            border: '1px solid #E2E8F0'
          }}
        >
          <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#0B122F', margin: '0 0 8px' }}>
            No Matching Learner Profiles
          </h3>
          <p style={{ fontSize: '13.5px', color: '#64748B', margin: '0 0 16px' }}>
            Try adjusting your search keywords or clearing your active filters.
          </p>
          <button
            onClick={resetFilters}
            style={{
              padding: '9px 18px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: '#304FE8',
              color: '#FFFFFF',
              fontSize: '13px',
              fontWeight: '700',
              cursor: 'pointer'
            }}
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 340px), 1fr))',
            gap: '20px'
          }}
        >
          {filteredLearners.map((lrn) => {
            const st = getStatusColors(lrn.status);
            return (
              <div
                key={lrn.id}
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: '16px',
                  border: '1px solid #E2E8F0',
                  padding: '22px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '16px',
                  boxShadow: '0 2px 8px rgba(11, 18, 47, 0.03)',
                  transition: 'all 0.18s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = '#CBD5E1';
                  e.currentTarget.style.boxShadow = '0 8px 24px rgba(11, 18, 47, 0.07)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = '#E2E8F0';
                  e.currentTarget.style.boxShadow = '0 2px 8px rgba(11, 18, 47, 0.03)';
                }}
              >
                <div>
                  {/* Top Row: Avatar + Name + Badges */}
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '10px', marginBottom: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0, flex: 1 }}>
                      <img
                        src={lrn.avatar}
                        alt={lrn.name}
                        style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #E2E8F0', flexShrink: 0 }}
                      />
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <h3 style={{ fontSize: '15.5px', fontWeight: '800', color: '#0B122F', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{lrn.name}</h3>
                          {lrn.endorsed && (
                            <ShieldCheck size={15} color="#059669" title="Endorsed Profile" style={{ flexShrink: 0 }} />
                          )}
                        </div>
                        <div style={{ fontSize: '12px', color: '#64748B', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          <MapPin size={12} style={{ flexShrink: 0 }} />
                          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{lrn.location}</span>
                        </div>
                      </div>
                    </div>

                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: '700',
                        padding: '3px 9px',
                        borderRadius: '100px',
                        backgroundColor: st.bg,
                        color: st.color,
                        whiteSpace: 'nowrap',
                        flexShrink: 0
                      }}
                    >
                      {lrn.status}
                    </span>
                  </div>

                  {/* Earned Course Badges (Directly under Profile Picture section) */}
                  <div style={{ marginBottom: '14px', minHeight: '50px' }}>
                    <div style={{ fontSize: '10.5px', fontWeight: '800', color: '#64748B', textTransform: 'uppercase', marginBottom: '7px' }}>
                      Earned Course Badges
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '6px' }}>
                      {lrn.earnedBadges && lrn.earnedBadges.length > 0 ? (
                        lrn.earnedBadges.map((b) => (
                          <HexBadge key={b.id} badge={b} size={28} />
                        ))
                      ) : (
                        <span style={{ fontSize: '11.5px', color: '#94A3B8' }}>No badges yet</span>
                      )}
                    </div>
                  </div>

                  {/* Track & Type (Always 1 Clean Line) */}
                  <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'nowrap', gap: '6px', marginBottom: '4px' }}>
                    <span style={{ fontSize: '11.5px', fontWeight: '700', padding: '3px 9px', borderRadius: '6px', backgroundColor: '#EEF2FF', color: '#304FE8', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {lrn.track}
                    </span>
                    <span
                      style={{
                        fontSize: '11.5px',
                        fontWeight: '700',
                        padding: '3px 9px',
                        borderRadius: '6px',
                        whiteSpace: 'nowrap',
                        flexShrink: 0,
                        backgroundColor: lrn.learnerType === 'Company Employee' ? '#FEFCE8' : '#F1F5F9',
                        color: lrn.learnerType === 'Company Employee' ? '#B45309' : '#475569'
                      }}
                    >
                      {lrn.learnerType}
                    </span>
                  </div>

                  {/* Language & Region Scope */}
                  <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '6px', marginTop: '6px', marginBottom: '4px' }}>
                    {lrn.languageLevel && (
                      <span style={{ fontSize: '11px', fontWeight: '700', padding: '2px 8px', borderRadius: '6px', backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', color: '#0B122F' }}>
                        {lrn.languageLevel}
                      </span>
                    )}
                    {lrn.regionScope && (
                      <span style={{ fontSize: '11px', fontWeight: '700', padding: '2px 8px', borderRadius: '6px', backgroundColor: lrn.regionScope === 'Outside Japan' ? '#FFF7ED' : '#ECFDF5', color: lrn.regionScope === 'Outside Japan' ? '#B45309' : '#059669' }}>
                        {lrn.regionScope}
                      </span>
                    )}
                  </div>

                  {/* Stats Strip */}
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(3, 1fr)',
                      gap: '8px',
                      padding: '10px 12px',
                      borderRadius: '10px',
                      backgroundColor: '#F8FAFC',
                      border: '1px solid #F1F5F9',
                      textAlign: 'center'
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '10.5px', fontWeight: '700', color: '#64748B' }}>JIS SCORE</div>
                      <div style={{ fontSize: '14px', fontWeight: '800', color: '#059669' }}>{lrn.score}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '10.5px', fontWeight: '700', color: '#64748B' }}>LAB HOURS</div>
                      <div style={{ fontSize: '14px', fontWeight: '800', color: '#0B122F' }}>{lrn.labHours}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '10.5px', fontWeight: '700', color: '#64748B' }}>CERTS</div>
                      <div style={{ fontSize: '14px', fontWeight: '800', color: '#304FE8' }}>{lrn.certificatesCount}</div>
                    </div>
                  </div>
                </div>

                {/* Card Actions */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', paddingTop: '4px' }}>
                  <button
                    onClick={() => setSelectedLearner(lrn)}
                    style={{
                      padding: '9px 12px',
                      borderRadius: '9px',
                      border: '1px solid #CBD5E1',
                      backgroundColor: '#FFFFFF',
                      color: '#0B122F',
                      fontSize: '12.5px',
                      fontWeight: '700',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px'
                    }}
                  >
                    <Eye size={14} /> View Profile
                  </button>
                  <button
                    onClick={() => triggerToast(`Invitation sent to ${lrn.name} (${lrn.email})!`)}
                    style={{
                      padding: '9px 12px',
                      borderRadius: '9px',
                      border: 'none',
                      backgroundColor: '#304FE8',
                      color: '#FFFFFF',
                      fontSize: '12.5px',
                      fontWeight: '700',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px'
                    }}
                  >
                    <Send size={14} /> Invite
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Full Learner Profile Modal */}
      {selectedLearner && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1000,
            backgroundColor: 'rgba(11, 18, 47, 0.6)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px'
          }}
          onClick={() => setSelectedLearner(null)}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '20px',
              maxWidth: '960px',
              width: '92vw',
              maxHeight: '90vh',
              overflowY: 'auto',
              padding: '32px 36px',
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.28)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <img
                  src={selectedLearner.avatar}
                  alt={selectedLearner.name}
                  style={{ width: '64px', height: '64px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #EEF2FF' }}
                />
                <div>
                  <h2 style={{ fontSize: '20px', fontWeight: '800', color: '#0B122F', margin: '0 0 3px' }}>
                    {selectedLearner.name}
                  </h2>
                  <div style={{ fontSize: '12.5px', color: '#64748B' }}>
                    {selectedLearner.learnerId} · {selectedLearner.email}
                  </div>
                  <div style={{ fontSize: '12px', fontWeight: '700', color: '#304FE8', marginTop: '3px' }}>
                    {selectedLearner.jisLevel} · {selectedLearner.learnerType}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setSelectedLearner(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Earned Course Completion Badges directly under Profile Picture */}
            {selectedLearner.earnedBadges && selectedLearner.earnedBadges.length > 0 && (
              <div style={{ marginBottom: '20px', paddingBottom: '16px', borderBottom: '1px solid #F1F5F9' }}>
                <div style={{ fontSize: '12px', fontWeight: '800', color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.03em', marginBottom: '10px' }}>
                  Earned Course Badges ({selectedLearner.earnedBadges.length})
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
                  {selectedLearner.earnedBadges.map((b) => (
                    <HexBadge key={b.id} badge={b} size={36} />
                  ))}
                </div>
              </div>
            )}

            <div className="learner-profile-modal-grid" style={{ display: 'grid', gridTemplateColumns: '1.25fr 1fr', gap: '24px', alignItems: 'start', marginBottom: '24px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', padding: '16px', borderRadius: '12px', textAlign: 'center' }}>
                  <div>
                    <div style={{ fontSize: '11px', fontWeight: '700', color: '#64748B' }}>JIS SCORE</div>
                    <div style={{ fontSize: '20px', fontWeight: '800', color: '#059669', marginTop: '3px' }}>{selectedLearner.score}</div>
                  </div>
                  <div style={{ borderLeft: '1px solid #E2E8F0' }}>
                    <div style={{ fontSize: '11px', fontWeight: '700', color: '#64748B' }}>LAB HOURS</div>
                    <div style={{ fontSize: '20px', fontWeight: '800', color: '#0B122F', marginTop: '3px' }}>{selectedLearner.labHours}</div>
                  </div>
                  <div style={{ borderLeft: '1px solid #E2E8F0' }}>
                    <div style={{ fontSize: '11px', fontWeight: '700', color: '#64748B' }}>CERTIFICATES</div>
                    <div style={{ fontSize: '20px', fontWeight: '800', color: '#304FE8', marginTop: '3px' }}>{selectedLearner.certificatesCount}</div>
                  </div>
                </div>

                <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px' }}>
                  <div style={{ fontSize: '12.5px', fontWeight: '800', color: '#0B122F', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.03em' }}>Technical Summary</div>
                  <p style={{ fontSize: '14px', color: '#475569', lineHeight: '1.65', margin: 0 }}>{selectedLearner.bio}</p>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px' }}>
                  <div style={{ fontSize: '12.5px', fontWeight: '800', color: '#0B122F', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.03em' }}>Verified Trade Skills</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {selectedLearner.skills.map((skill) => (
                      <span key={skill} style={{ fontSize: '12px', fontWeight: '700', padding: '5px 11px', borderRadius: '8px', backgroundColor: '#EEF2FF', color: '#304FE8' }}>
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '18px' }}>
                  <div style={{ fontSize: '12.5px', fontWeight: '800', color: '#0B122F', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.03em' }}>Profile Details</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px', color: '#334155' }}>
                    <div><strong>Track:</strong> {selectedLearner.track}</div>
                    <div><strong>Location:</strong> {selectedLearner.location}</div>
                    <div><strong>Status:</strong> {selectedLearner.status}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Send Message to Learner */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!profileMessage.trim()) return;
                messagesService.sendMessage(selectedLearner, profileMessage);
                triggerToast(`Message sent to ${selectedLearner.name}!`);
                setProfileMessage('');
                setSelectedLearner(null);
              }}
              style={{ display: 'flex', flexDirection: 'column', gap: '10px', paddingTop: '14px', borderTop: '1px solid #E2E8F0' }}
            >
              <label style={{ fontSize: '12.5px', fontWeight: '800', color: '#0B122F' }}>
                Send Direct Message
              </label>
              <div style={{ display: 'flex', gap: '10px' }}>
                <input
                  type="text"
                  required
                  value={profileMessage}
                  onChange={(e) => setProfileMessage(e.target.value)}
                  placeholder={`Write a message to ${selectedLearner.name}...`}
                  style={{
                    flex: 1,
                    padding: '10px 14px',
                    borderRadius: '10px',
                    border: '1px solid #CBD5E1',
                    fontSize: '13.5px',
                    outline: 'none'
                  }}
                />
                <button
                  type="submit"
                  style={{
                    padding: '10px 18px',
                    borderRadius: '10px',
                    border: 'none',
                    backgroundColor: '#304FE8',
                    color: '#FFFFFF',
                    fontSize: '13px',
                    fontWeight: '700',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <Send size={14} /> Send Message
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        @media (max-width: 780px) {
          .learner-profile-modal-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
