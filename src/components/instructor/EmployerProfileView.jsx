import React, { useState, useMemo } from 'react';
import {
  Building2,
  MapPin,
  Mail,
  ShieldCheck,
  Award,
  Briefcase,
  CheckCircle2,
  Plus,
  X,
  Save,
  RotateCcw,
  Upload,
  Check
} from 'lucide-react';

const STORAGE_KEY = 'samurai_employer_profile_v1';

const TRADE_TRACK_OPTIONS = [
  'Automotive & EV',
  'HVAC & Refrigeration',
  'Welding & Hydraulic Piping',
  'Electrical & PLC Automation',
  'CNC Machining & Robotics',
  'Construction & Carpentry'
];

const SPONSORSHIP_BENEFIT_OPTIONS = [
  'Tokutei Ginou (SSW) Visa Sponsorship',
  'Technical Intern (TITP) Support',
  'Subsidized Company Housing',
  'Relocation Travel Allowance',
  'Annual Tooling Stipend',
  'Japanese Language Training (JLPT)',
  'Twice-Yearly Bonus Structure',
  'JIS Master Exam Fee Coverage'
];

const DEFAULT_PROFILE = {
  companyName: 'Toyota & Denso Technical Academy',
  companyNameJa: 'トヨタ・デンソー技術研修センター',
  corporateNumber: '4020001054321',
  jisAccreditationId: '#JIS-M-90241-TY',
  accreditedAuthority: 'Ministry of Health, Labour & Welfare (MHLW Japan)',
  industryTracks: ['Automotive & EV', 'Electrical & PLC Automation'],
  companySize: '500–1,000+ Employees',
  website: 'https://toyota-denso-academy.jp',
  headquarters: 'Yokohama, Kanagawa Prefecture, Japan',
  address: '2-14-1 Takashima, Nishi-ku, Yokohama, Kanagawa 220-0011',
  about:
    'Accredited Japanese industrial training center and partner employer specializing in hybrid powertrain diagnostics, OBD-II telemetry, high-voltage inverter safety, and JIS-certified apprenticeship placement.',
  repName: 'Master Kenji Takahashi',
  repTitle: 'Lead Diagnostics Director & Master Instructor',
  hankoText: '高橋印',
  hankoKanjiName: 'Takahashi Kenji (高橋 健二)',
  hankoHash: '0x9f4a...e12d',
  hankoValidUntil: 'Nov 2030',
  activelyHiring: true,
  minJisLevel: 'JIS Level 2 Technician',
  minJlptLevel: 'JLPT N4',
  salaryRange: '¥4,800,000 – ¥6,800,000 / year',
  openApprenticeSlots: '18',
  sponsorshipBenefits: [
    'Tokutei Ginou (SSW) Visa Sponsorship',
    'Subsidized Company Housing',
    'Annual Tooling Stipend',
    'Japanese Language Training (JLPT)'
  ],
  facilities: [
    'Yokohama Plant — EV & Hybrid Diagnostic Bay',
    'Aichi Okazaki — Powertrain Calibration Lab',
    'Kawasaki — High-Voltage Safety Training Annex'
  ],
  hrEmail: 'recruiting@toyota-denso-academy.jp',
  hrPhone: '+81 45-555-0192',
  logoUrl: ''
};

export default function EmployerProfileView({ instructorAvatar }) {
  const [profile, setProfile] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return { ...DEFAULT_PROFILE, ...JSON.parse(saved) };
    } catch {}
    return DEFAULT_PROFILE;
  });

  const [activeSection, setActiveSection] = useState('company'); // 'company' | 'hiring' | 'seal'
  const [newFacility, setNewFacility] = useState('');
  const [toastMsg, setToastMsg] = useState('');
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3000);
  };

  const updateField = (key, value) => {
    setProfile((prev) => ({ ...prev, [key]: value }));
    setHasUnsavedChanges(true);
  };

  const toggleArrayItem = (key, item) => {
    setProfile((prev) => {
      const list = prev[key] || [];
      const next = list.includes(item) ? list.filter((i) => i !== item) : [...list, item];
      return { ...prev, [key]: next };
    });
    setHasUnsavedChanges(true);
  };

  const handleAddFacility = (e) => {
    e.preventDefault();
    const val = newFacility.trim();
    if (!val) return;
    if (!profile.facilities.includes(val)) {
      updateField('facilities', [...profile.facilities, val]);
    }
    setNewFacility('');
  };

  const handleRemoveFacility = (fac) => {
    updateField(
      'facilities',
      profile.facilities.filter((f) => f !== fac)
    );
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateField('logoUrl', reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
      setHasUnsavedChanges(false);
      showToast('Employer profile saved successfully!');
    } catch {
      showToast('Could not save profile to local storage.');
    }
  };

  const handleResetDefault = () => {
    setProfile(DEFAULT_PROFILE);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_PROFILE));
    } catch {}
    setHasUnsavedChanges(false);
    showToast('Restored default employer profile.');
  };

  const completeness = useMemo(() => {
    const checks = [
      Boolean(profile.companyName?.trim()),
      Boolean(profile.corporateNumber?.trim()),
      Boolean(profile.jisAccreditationId?.trim()),
      (profile.industryTracks?.length || 0) > 0,
      Boolean(profile.headquarters?.trim()),
      Boolean(profile.about?.trim()),
      Boolean(profile.repName?.trim()),
      Boolean(profile.salaryRange?.trim()),
      (profile.sponsorshipBenefits?.length || 0) > 0,
      (profile.facilities?.length || 0) > 0,
      Boolean(profile.hrEmail?.trim()),
      Boolean(profile.hrPhone?.trim())
    ];
    return Math.round((checks.filter(Boolean).length / checks.length) * 100);
  }, [profile]);

  const inputStyle = {
    width: '100%',
    padding: '10px 13px',
    borderRadius: '9px',
    border: '1px solid #CBD5E1',
    backgroundColor: '#FFFFFF',
    color: '#0B122F',
    fontSize: '13.5px',
    outline: 'none',
    boxSizing: 'border-box'
  };

  const labelStyle = {
    display: 'block',
    fontSize: '11.5px',
    fontWeight: '700',
    color: '#475569',
    marginBottom: '6px'
  };

  const tabs = [
    { id: 'company', label: 'Company Overview', icon: Building2 },
    { id: 'hiring', label: 'Hiring & Facilities', icon: Briefcase },
    { id: 'seal', label: 'Master Seal & Credentials', icon: Award }
  ];

  return (
    <div style={{ width: '100%', maxWidth: '100%', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '20px', paddingBottom: '24px' }}>
      {toastMsg && (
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
          <span>{toastMsg}</span>
        </div>
      )}

      {/* 1. Clean Profile Header + Tabs */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          border: '1px solid #E2E8F0',
          padding: '24px 28px 0 28px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '20px', paddingBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flex: '1 1 320px', minWidth: 0 }}>
            <div style={{ position: 'relative', flexShrink: 0 }}>
              <img
                src={profile.logoUrl || instructorAvatar}
                alt={profile.companyName}
                style={{ width: '64px', height: '64px', borderRadius: '14px', objectFit: 'cover', border: '1px solid #E2E8F0' }}
              />
              <label
                title="Upload Company Logo"
                style={{
                  position: 'absolute',
                  bottom: '-5px',
                  right: '-5px',
                  width: '24px',
                  height: '24px',
                  borderRadius: '50%',
                  backgroundColor: '#304FE8',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  border: '2px solid #FFFFFF'
                }}
              >
                <Upload size={11} />
                <input type="file" accept="image/*" onChange={handleLogoUpload} style={{ display: 'none' }} />
              </label>
            </div>

            <div style={{ minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <h1 style={{ fontSize: '20px', fontWeight: '800', color: '#0B122F', margin: 0 }}>
                  {profile.companyName}
                </h1>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '2px 9px', borderRadius: '999px', backgroundColor: '#ECFDF5', color: '#059669', fontSize: '11px', fontWeight: '700' }}>
                  <ShieldCheck size={12} /> Verified Sponsor
                </span>
              </div>
              <div style={{ fontSize: '13px', color: '#64748B', marginTop: '3px' }}>
                {profile.headquarters} • {profile.jisAccreditationId} • <strong style={{ color: completeness === 100 ? '#059669' : '#304FE8' }}>{completeness}% Complete</strong>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              type="button"
              onClick={handleResetDefault}
              style={{
                padding: '9px 14px',
                borderRadius: '9px',
                border: '1px solid #E2E8F0',
                backgroundColor: '#FFFFFF',
                color: '#475569',
                fontSize: '13px',
                fontWeight: '600',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <RotateCcw size={14} /> Reset
            </button>

            <button
              type="button"
              onClick={handleSaveProfile}
              style={{
                padding: '9px 20px',
                borderRadius: '9px',
                border: 'none',
                backgroundColor: hasUnsavedChanges ? '#304FE8' : '#0B122F',
                color: '#FFFFFF',
                fontSize: '13px',
                fontWeight: '700',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '7px'
              }}
            >
              <Save size={15} />
              <span>{hasUnsavedChanges ? 'Save Changes' : 'Save Profile'}</span>
            </button>
          </div>
        </div>

        {/* Clean Tab Bar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '24px', borderTop: '1px solid #F1F5F9', overflowX: 'auto' }}>
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = activeSection === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveSection(t.id)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '7px',
                  padding: '14px 2px',
                  background: 'none',
                  border: 'none',
                  borderBottom: active ? '2px solid #304FE8' : '2px solid transparent',
                  color: active ? '#304FE8' : '#64748B',
                  fontSize: '13.5px',
                  fontWeight: active ? '700' : '600',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap'
                }}
              >
                <Icon size={15} />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: COMPANY OVERVIEW */}
      {activeSection === 'company' && (
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '16px', padding: '28px', border: '1px solid #E2E8F0', display: 'flex', flexDirection: 'column', gap: '22px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '18px' }}>
            <div>
              <label style={labelStyle}>Company Name (English)</label>
              <input type="text" value={profile.companyName} onChange={(e) => updateField('companyName', e.target.value)} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Company Name (日本語)</label>
              <input type="text" value={profile.companyNameJa} onChange={(e) => updateField('companyNameJa', e.target.value)} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Japan Corporate No. (法人番号)</label>
              <input type="text" value={profile.corporateNumber} onChange={(e) => updateField('corporateNumber', e.target.value)} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>JIS Accreditation ID</label>
              <input type="text" value={profile.jisAccreditationId} onChange={(e) => updateField('jisAccreditationId', e.target.value)} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Company Size</label>
              <select value={profile.companySize} onChange={(e) => updateField('companySize', e.target.value)} style={inputStyle}>
                <option value="10–50 Employees">10–50 Employees</option>
                <option value="50–200 Employees">50–200 Employees</option>
                <option value="200–500 Employees">200–500 Employees</option>
                <option value="500–1,000+ Employees">500–1,000+ Employees</option>
              </select>
            </div>
            <div>
              <label style={labelStyle}>Website URL</label>
              <input type="url" value={profile.website} onChange={(e) => updateField('website', e.target.value)} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Headquarters Prefecture</label>
              <input type="text" value={profile.headquarters} onChange={(e) => updateField('headquarters', e.target.value)} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Street Address</label>
              <input type="text" value={profile.address} onChange={(e) => updateField('address', e.target.value)} style={inputStyle} />
            </div>
          </div>

          <div>
            <label style={labelStyle}>Primary Trade Tracks</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {TRADE_TRACK_OPTIONS.map((track) => {
                const selected = profile.industryTracks.includes(track);
                return (
                  <button
                    key={track}
                    type="button"
                    onClick={() => toggleArrayItem('industryTracks', track)}
                    style={{
                      padding: '6px 13px',
                      borderRadius: '999px',
                      border: selected ? '1.5px solid #304FE8' : '1px solid #E2E8F0',
                      backgroundColor: selected ? '#EEF2FF' : '#FFFFFF',
                      color: selected ? '#304FE8' : '#475569',
                      fontSize: '12.5px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px'
                    }}
                  >
                    {selected && <Check size={12} />}
                    <span>{track}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label style={labelStyle}>Company & Training Overview</label>
            <textarea
              rows={3}
              value={profile.about}
              onChange={(e) => updateField('about', e.target.value)}
              style={{ ...inputStyle, resize: 'vertical', lineHeight: '1.6' }}
            />
          </div>
        </div>
      )}

      {/* TAB 2: HIRING & FACILITIES */}
      {activeSection === 'hiring' && (
        <div className="employer-hiring-grid" style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '20px', alignItems: 'start' }}>
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '16px', padding: '26px', border: '1px solid #E2E8F0', display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', paddingBottom: '12px', borderBottom: '1px solid #F1F5F9' }}>
              <h2 style={{ fontSize: '16px', fontWeight: '800', color: '#0B122F', margin: 0 }}>
                Hiring & Visa Preferences
              </h2>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', cursor: 'pointer', fontSize: '12.5px', fontWeight: '700', color: profile.activelyHiring ? '#059669' : '#64748B' }}>
                <input
                  type="checkbox"
                  checked={profile.activelyHiring}
                  onChange={(e) => updateField('activelyHiring', e.target.checked)}
                  style={{ accentColor: '#059669', width: '15px', height: '15px' }}
                />
                <span>Actively Recruiting</span>
              </label>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
              <div>
                <label style={labelStyle}>Minimum JIS Level</label>
                <select value={profile.minJisLevel} onChange={(e) => updateField('minJisLevel', e.target.value)} style={inputStyle}>
                  <option value="JIS Level 1 Trainee">JIS Level 1 Trainee</option>
                  <option value="JIS Level 2 Technician">JIS Level 2 Technician</option>
                  <option value="JIS Master Candidate">JIS Master Candidate</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Preferred Japanese (JLPT)</label>
                <select value={profile.minJlptLevel} onChange={(e) => updateField('minJlptLevel', e.target.value)} style={inputStyle}>
                  <option value="None Required">None Required</option>
                  <option value="JLPT N5">JLPT N5 (Basic)</option>
                  <option value="JLPT N4">JLPT N4 (Conversational)</option>
                  <option value="JLPT N3">JLPT N3 (Technical)</option>
                  <option value="JLPT N2">JLPT N2 (Fluent)</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Open Apprentice Slots</label>
                <input type="number" min={0} value={profile.openApprenticeSlots} onChange={(e) => updateField('openApprenticeSlots', e.target.value)} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Typical Annual Salary</label>
                <input type="text" value={profile.salaryRange} onChange={(e) => updateField('salaryRange', e.target.value)} style={inputStyle} />
              </div>
            </div>

            <div>
              <label style={labelStyle}>Visa & Relocation Support</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {SPONSORSHIP_BENEFIT_OPTIONS.map((item) => {
                  const active = profile.sponsorshipBenefits.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleArrayItem('sponsorshipBenefits', item)}
                      style={{
                        padding: '6px 12px',
                        borderRadius: '8px',
                        border: active ? '1.5px solid #10B981' : '1px solid #E2E8F0',
                        backgroundColor: active ? '#ECFDF5' : '#FFFFFF',
                        color: active ? '#047857' : '#475569',
                        fontSize: '12px',
                        fontWeight: '600',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px'
                      }}
                    >
                      {active && <Check size={12} />}
                      <span>{item}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ backgroundColor: '#FFFFFF', borderRadius: '16px', padding: '24px', border: '1px solid #E2E8F0' }}>
              <h2 style={{ fontSize: '16px', fontWeight: '800', color: '#0B122F', margin: '0 0 14px 0', paddingBottom: '12px', borderBottom: '1px solid #F1F5F9' }}>
                Training Workshops & Plants
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '12px' }}>
                {profile.facilities.map((fac) => (
                  <div
                    key={fac}
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', padding: '9px 12px', borderRadius: '9px', border: '1px solid #E2E8F0', fontSize: '13px', fontWeight: '600', color: '#1E293B' }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px' }}>
                      <MapPin size={13} color="#304FE8" />
                      {fac}
                    </span>
                    <button type="button" onClick={() => handleRemoveFacility(fac)} style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer', display: 'flex' }}>
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
              <form onSubmit={handleAddFacility} style={{ display: 'flex', gap: '8px' }}>
                <input type="text" value={newFacility} onChange={(e) => setNewFacility(e.target.value)} placeholder="Add plant or workshop..." style={{ ...inputStyle, flex: 1 }} />
                <button type="submit" style={{ padding: '9px 14px', borderRadius: '9px', border: 'none', backgroundColor: '#0B122F', color: '#FFFFFF', fontSize: '12.5px', fontWeight: '700', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <Plus size={14} /> Add
                </button>
              </form>
            </div>

            <div style={{ backgroundColor: '#FFFFFF', borderRadius: '16px', padding: '24px', border: '1px solid #E2E8F0', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <h2 style={{ fontSize: '16px', fontWeight: '800', color: '#0B122F', margin: '0', paddingBottom: '12px', borderBottom: '1px solid #F1F5F9' }}>
                Recruiting Contact
              </h2>
              <div>
                <label style={labelStyle}>HR Recruiting Email</label>
                <input type="email" value={profile.hrEmail} onChange={(e) => updateField('hrEmail', e.target.value)} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Direct Office Phone</label>
                <input type="tel" value={profile.hrPhone} onChange={(e) => updateField('hrPhone', e.target.value)} style={inputStyle} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: MASTER SEAL & CREDENTIALS */}
      {activeSection === 'seal' && (
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: '16px', padding: '28px', border: '1px solid #E2E8F0', display: 'flex', flexDirection: 'column', gap: '22px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '18px' }}>
            <div>
              <label style={labelStyle}>Lead Instructor / Representative</label>
              <input type="text" value={profile.repName} onChange={(e) => updateField('repName', e.target.value)} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Official Title</label>
              <input type="text" value={profile.repTitle} onChange={(e) => updateField('repTitle', e.target.value)} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Accredited Authority</label>
              <input type="text" value={profile.accreditedAuthority} onChange={(e) => updateField('accreditedAuthority', e.target.value)} style={inputStyle} />
            </div>
          </div>

          <div style={{ borderTop: '1px solid #F1F5F9', paddingTop: '20px' }}>
            <h3 style={{ fontSize: '15px', fontWeight: '800', color: '#0B122F', margin: '0 0 6px 0' }}>
              Digital Master Craftsman Seal (認印 / 実印)
            </h3>
            <p style={{ fontSize: '13px', color: '#64748B', margin: '0 0 16px 0' }}>
              Automatically embedded onto JIS inspection certificates and apprentice capstone sign-offs.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '18px', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '16px 18px', borderRadius: '12px', border: '1px solid #FECACA', backgroundColor: '#FEF2F2' }}>
                <div style={{ width: '50px', height: '50px', borderRadius: '50%', border: '2px solid #DC2626', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#DC2626', fontWeight: '900', fontSize: '14px', backgroundColor: '#FFFFFF', flexShrink: 0 }}>
                  {profile.hankoText}
                </div>
                <div>
                  <div style={{ fontSize: '13.5px', fontWeight: '800', color: '#991B1B' }}>
                    Verified Seal: {profile.hankoKanjiName}
                  </div>
                  <div style={{ fontSize: '11.5px', color: '#B91C1C', marginTop: '2px' }}>
                    Hash: {profile.hankoHash} • Valid until {profile.hankoValidUntil}
                  </div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: '12px' }}>
                <div>
                  <label style={labelStyle}>Stamp Kanji</label>
                  <input type="text" maxLength={4} value={profile.hankoText} onChange={(e) => updateField('hankoText', e.target.value)} style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Seal Holder Name</label>
                  <input type="text" value={profile.hankoKanjiName} onChange={(e) => updateField('hankoKanjiName', e.target.value)} style={inputStyle} />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @media (max-width: 960px) {
          .employer-hiring-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
