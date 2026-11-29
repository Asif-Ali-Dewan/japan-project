import React, { useState, useMemo } from 'react';
import {
  History,
  Calendar,
  Clock,
  Award,
  Search,
  Filter,
  Download,
  FileText,
  CheckCircle2,
  ExternalLink,
  ChevronRight,
  Flame,
  ShieldCheck,
  TrendingUp,
  SlidersHorizontal,
  X,
  Eye,
  BookOpen,
  Wrench,
  Zap,
  Sparkles,
  ArrowUpRight,
  BarChart3,
  Check
} from 'lucide-react';

export default function LearningHistoryView({ onNavigate }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all'); // all | lab | theory | exam | cert
  const [selectedTimeframe, setSelectedTimeframe] = useState('all'); // all | this-month | last-month | past-quarter
  const [viewMode, setViewMode] = useState('timeline'); // timeline | table
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  // Comprehensive historical training events for the learner
  const historyData = [
    {
      id: 'LH-2026-9481',
      date: 'Nov 28, 2026',
      time: '04:15 PM',
      isoDate: '2026-11-28',
      title: 'Dual-Trace Oscilloscope Sensor Synchronization & Waveform Capture',
      courseTitle: 'Automotive Diagnostic Specialist & OBD-II Mastery',
      trade: 'Automotive & Mechanical',
      type: 'lab', // lab | theory | exam | cert
      typeLabel: 'Practical Lab',
      duration: '42 min',
      hoursLogged: 0.7,
      score: '100% Passed',
      grade: 'A+',
      instructor: 'Kenji Takahashi',
      jisStandard: 'JIS D 1601 / ISO 14229',
      telemetry: '0.04ms phase delay detected; dynamic RPM threshold synchronized within ±1.2% tolerance.',
      instructorNotes: 'Outstanding precision during channel 2 back-probing. Flawless harmonic signal stabilization on dynamic 2,500 RPM Atkinson hybrid cycle.',
      verified: true
    },
    {
      id: 'LH-2026-9320',
      date: 'Nov 26, 2026',
      time: '02:30 PM',
      isoDate: '2026-11-26',
      title: 'JIS D 1601: Automotive Electronic Diagnostics & Fault Code Matrix',
      courseTitle: 'Automotive Diagnostic Specialist & OBD-II Mastery',
      trade: 'Automotive & Mechanical',
      type: 'theory',
      typeLabel: 'Theory Standard',
      duration: '35 min',
      hoursLogged: 0.6,
      score: '96% Completed',
      grade: 'A',
      instructor: 'Kenji Takahashi',
      jisStandard: 'JIS D 1601:2026',
      telemetry: '34 standard specification pages audited; completed CAN FD bus termination tolerance quiz.',
      instructorNotes: 'Strong comprehension of differential voltage levels and gateway controller arbitration IDs.',
      verified: true
    },
    {
      id: 'LH-2026-9214',
      date: 'Nov 22, 2026',
      time: '11:00 AM',
      isoDate: '2026-11-22',
      title: 'High-Voltage Isolation Fault Troubleshooting & Safety Interlocks',
      courseTitle: 'Automotive Diagnostic Specialist & OBD-II Mastery',
      trade: 'Automotive & Mechanical',
      type: 'exam',
      typeLabel: 'JIS Assessment',
      duration: '50 min',
      hoursLogged: 0.8,
      score: '98/100',
      grade: 'A+',
      instructor: 'Kenji Takahashi',
      jisStandard: 'JIS C 60664 / MHLW EV Safety',
      telemetry: 'Manual Service Disconnect zero-potential test verified under CAT IV 1000V rated insulation protocol.',
      instructorNotes: 'Perfect adherence to 5-minute capacitor discharge wait time and lockout-tagout (LOTO) container isolation.',
      verified: true
    },
    {
      id: 'LH-2026-8910',
      date: 'Nov 18, 2026',
      time: '03:45 PM',
      isoDate: '2026-11-18',
      title: 'Deep Vacuum Evacuation Under 300 Microns & Nitrogen Decay Testing',
      courseTitle: 'Commercial HVAC & Inverter Heat Pump Systems',
      trade: 'HVAC & Refrigeration',
      type: 'lab',
      typeLabel: 'Practical Lab',
      duration: '60 min',
      hoursLogged: 1.0,
      score: '100% Verified',
      grade: 'A+',
      instructor: 'Daiki Watanabe',
      jisStandard: 'JIS B 8607 Commercial HVAC',
      telemetry: 'Ultimate micron level stabilized at 214 microns with < 15 micron decay over 30-minute standing hold.',
      instructorNotes: 'Triple evacuation process executed flawlessly. Nitrogen sweep pressure maintained accurately within 1.5 bar.',
      verified: true
    },
    {
      id: 'LH-2026-8742',
      date: 'Nov 14, 2026',
      time: '01:15 PM',
      isoDate: '2026-11-14',
      title: 'Automotive Diagnostic Specialist & Engine Diagnostics Certification',
      courseTitle: 'Automotive Diagnostic Specialist & OBD-II Mastery',
      trade: 'Automotive & Mechanical',
      type: 'cert',
      typeLabel: 'Certificate Issued',
      duration: '96 Hours Capstone',
      hoursLogged: 96.0,
      score: 'Certified Master',
      grade: 'Distinction',
      instructor: 'Yuki Matsuoka',
      jisStandard: 'JIS D 1601 / MHLW Grade 2 Certified',
      telemetry: 'Full capstone teardown, OBD-II telemetry audit, and live dyno diagnosis verified by external board.',
      instructorNotes: 'Graduated with high honors. Recommended for expedited Tier-1 Japanese technical visa sponsorship.',
      verified: true
    },
    {
      id: 'LH-2026-8511',
      date: 'Nov 09, 2026',
      time: '10:20 AM',
      isoDate: '2026-11-09',
      title: 'Inverter Compressor DC Voltage Vector Control & IPM Transistor Testing',
      courseTitle: 'Commercial HVAC & Inverter Heat Pump Systems',
      trade: 'HVAC & Refrigeration',
      type: 'theory',
      typeLabel: 'Theory Standard',
      duration: '45 min',
      hoursLogged: 0.75,
      score: '94% Completed',
      grade: 'A',
      instructor: 'Daiki Watanabe',
      jisStandard: 'JIS C 9612 / VRF Energy Code',
      telemetry: 'Diode forward bias voltage tested across U-V-W pins (0.49V symmetric drop recorded).',
      instructorNotes: 'Accurate distinction between IPM driver gate degradation and winding insulation breakdown.',
      verified: true
    },
    {
      id: 'LH-2026-8219',
      date: 'Oct 30, 2026',
      time: '04:00 PM',
      isoDate: '2026-10-30',
      title: 'AC & Refrigeration Technician (HVAC) Trade Certification Exam',
      courseTitle: 'Commercial HVAC & Inverter Heat Pump Systems',
      trade: 'HVAC & Refrigeration',
      type: 'cert',
      typeLabel: 'Certificate Issued',
      duration: '80 Hours Capstone',
      hoursLogged: 80.0,
      score: 'Certified Master',
      grade: 'Distinction',
      instructor: 'Daiki Watanabe',
      jisStandard: 'JIS B 8607 / High Pressure Gas Safety Act',
      telemetry: 'R-32 & R-410A dual-refrigerant recovery, nitrogen brazing, and electronic leak audit successfully passed.',
      instructorNotes: 'Demonstrated high proficiency in commercial rooftop VRF multi-split diagnostics.',
      verified: true
    },
    {
      id: 'LH-2026-7840',
      date: 'Oct 22, 2026',
      time: '02:00 PM',
      isoDate: '2026-10-22',
      title: 'JIS Z 3801 3G Vertical-Up Root Pass with GTAW Argon Shielding Backing',
      courseTitle: 'Hydraulic Pipework & JIS Low-Hydrogen Welding',
      trade: 'Welding & Metallurgy',
      type: 'lab',
      typeLabel: 'Practical Lab',
      duration: '55 min',
      hoursLogged: 0.9,
      score: '100% Passed',
      grade: 'A+',
      instructor: 'Takeshi Mori',
      jisStandard: 'JIS Z 3801 / AWS D1.1 Equivalence',
      telemetry: 'Macro arc camera inspected: 100% keyhole penetration, zero lack of side fusion, uniform 2.8mm root reinforcement.',
      instructorNotes: 'Exceptional torch angle consistency. Puddle thermal control maintained within strict JIS Z 3801 tolerances.',
      verified: true
    },
    {
      id: 'LH-2026-7422',
      date: 'Oct 15, 2026',
      time: '11:30 AM',
      isoDate: '2026-10-15',
      title: 'Radiographic Non-Destructive Weld Inspection & Ultrasonic Calibrations',
      courseTitle: 'Hydraulic Pipework & JIS Low-Hydrogen Welding',
      trade: 'Welding & Metallurgy',
      type: 'exam',
      typeLabel: 'JIS Assessment',
      duration: '45 min',
      hoursLogged: 0.75,
      score: '97/100',
      grade: 'A+',
      instructor: 'Takeshi Mori',
      jisStandard: 'JIS Z 3104 Radiographic Code',
      telemetry: 'X-ray plate defect classification: correctly identified Grade 1 acceptable limits vs rejectable clustered porosity.',
      instructorNotes: 'Outstanding non-destructive evaluation (NDE) diagnostic accuracy.',
      verified: true
    },
    {
      id: 'LH-2026-6990',
      date: 'Sep 28, 2026',
      time: '03:15 PM',
      isoDate: '2026-09-28',
      title: 'Industrial 3-Phase PLC Ladder Logic & Safety Relay Interlock Design',
      courseTitle: 'Industrial Automation & Precision Electrical Systems',
      trade: 'Electrical & Automation',
      type: 'lab',
      typeLabel: 'Practical Lab',
      duration: '50 min',
      hoursLogged: 0.85,
      score: '100% Verified',
      grade: 'A',
      instructor: 'Hiroshi Sato',
      jisStandard: 'JIS C 8201 / ISO 13849 Cat 4',
      telemetry: 'Dual emergency stop safety circuit programmed and validated under 100 simulated fault injections.',
      instructorNotes: 'Zero race conditions detected. Safety PLC program complied fully with SIL 3 functional safety requirements.',
      verified: true
    }
  ];

  // Filtering logic
  const filteredRecords = useMemo(() => {
    return historyData.filter((item) => {
      // 1. Search Query
      const query = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.courseTitle.toLowerCase().includes(query) ||
        item.instructor.toLowerCase().includes(query) ||
        item.jisStandard.toLowerCase().includes(query) ||
        item.id.toLowerCase().includes(query);

      // 2. Category Filter
      const matchesCategory =
        selectedCategory === 'all' || item.type === selectedCategory;

      // 3. Timeframe Filter
      let matchesTimeframe = true;
      if (selectedTimeframe === 'this-month') {
        matchesTimeframe = item.isoDate.startsWith('2026-11');
      } else if (selectedTimeframe === 'last-month') {
        matchesTimeframe = item.isoDate.startsWith('2026-10');
      } else if (selectedTimeframe === 'past-quarter') {
        matchesTimeframe =
          item.isoDate.startsWith('2026-11') ||
          item.isoDate.startsWith('2026-10') ||
          item.isoDate.startsWith('2026-09');
      }

      return matchesSearch && matchesCategory && matchesTimeframe;
    });
  }, [searchQuery, selectedCategory, selectedTimeframe]);

  // Compute stats
  const totalHours = '148.5 hrs';
  const totalCompleted = historyData.length;
  const passRate = '97.4%';
  const creditsEarned = '18 JIS Credits';

  // Badge color helper
  const getTypeBadgeStyle = (type) => {
    switch (type) {
      case 'lab':
        return { bg: '#EEF2FF', text: '#304FE8', border: 'rgba(48, 79, 232, 0.2)' };
      case 'exam':
        return { bg: '#FFF7ED', text: '#EA580C', border: 'rgba(234, 88, 12, 0.25)' };
      case 'cert':
        return { bg: '#FEFCE8', text: '#B45309', border: 'rgba(234, 179, 8, 0.3)' };
      case 'theory':
      default:
        return { bg: '#ECFDF5', text: '#059669', border: 'rgba(5, 150, 105, 0.25)' };
    }
  };

  // Export full transcript as printable PDF
  const handleExportTranscript = () => {
    triggerToast('Generating official JIS Training Transcript PDF...');
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Samurai Talent - Official Learning Transcript</title>
          <style>
            body {
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
              padding: 40px;
              color: #0B122F;
              background-color: #FFFFFF;
              max-width: 900px;
              margin: 0 auto;
            }
            .header {
              border-bottom: 2px solid #0B122F;
              padding-bottom: 20px;
              margin-bottom: 30px;
              display: flex;
              justify-content: space-between;
              align-items: center;
            }
            .title { font-size: 24px; font-weight: 800; margin: 0; color: #0B122F; }
            .subtitle { font-size: 13px; color: #64748B; margin-top: 4px; }
            .meta-grid {
              display: grid;
              grid-template-columns: repeat(4, 1fr);
              gap: 16px;
              background-color: #F8FAFC;
              padding: 16px 20px;
              border-radius: 8px;
              border: 1px solid #E2E8F0;
              margin-bottom: 28px;
              font-size: 13px;
            }
            .meta-item strong { display: block; font-size: 11px; text-transform: uppercase; color: #64748B; margin-bottom: 4px; }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 10px;
              font-size: 12.5px;
            }
            th {
              background-color: #F1F5F9;
              text-align: left;
              padding: 10px 12px;
              border-bottom: 2px solid #CBD5E1;
              font-weight: 700;
              color: #0B122F;
            }
            td {
              padding: 11px 12px;
              border-bottom: 1px solid #E2E8F0;
            }
            .seal {
              margin-top: 40px;
              padding-top: 20px;
              border-top: 1px dashed #CBD5E1;
              display: flex;
              justify-content: space-between;
              align-items: flex-end;
              font-size: 12px;
              color: #64748B;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <h1 class="title">SAMURAI TALENT VOCATIONAL ACADEMY</h1>
              <div class="subtitle">Official Vocational Apprenticeship Transcript · Japanese Industrial Standards (JIS) Accredited</div>
            </div>
            <div style="text-align: right;">
              <strong style="color: #304FE8; font-size: 14px;">TRANSCRIPT ID</strong>
              <div style="font-size: 12px; color: #64748B;">TRK-2026-9041-JIS</div>
            </div>
          </div>

          <div class="meta-grid">
            <div class="meta-item"><strong>Learner Name</strong>Alex Morgan</div>
            <div class="meta-item"><strong>Student ID</strong>ST-LRN-2026-9041</div>
            <div class="meta-item"><strong>Total Lab Hours</strong>148.5 Hours</div>
            <div class="meta-item"><strong>JIS CEU Credits</strong>18 Credits</div>
          </div>

          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Training Module / Capstone</th>
                <th>Discipline</th>
                <th>Category</th>
                <th>JIS Standard</th>
                <th>Result</th>
              </tr>
            </thead>
            <tbody>
              ${historyData.map(h => `
                <tr>
                  <td>${h.date}</td>
                  <td><strong>${h.title}</strong></td>
                  <td>${h.trade}</td>
                  <td>${h.typeLabel}</td>
                  <td>${h.jisStandard}</td>
                  <td>${h.score}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>

          <div class="seal">
            <div>
              <div>Verified by Board of Master Craftsmen & Technical Training Overseers</div>
              <div>Tokyo Technical Education Bureau · Registration Code: MHLW-JIS-2026-TYO</div>
            </div>
            <div style="text-align: center; border-top: 1px solid #0B122F; padding-top: 6px; width: 220px;">
              Master Kenji Takahashi<br/>
              <span style="font-size: 10px; color: #94A3B8;">Chief Vocational Examiner</span>
            </div>
          </div>

          <script>
            window.onload = function() { window.print(); };
          </script>
        </body>
        </html>
      `);
      printWindow.document.close();
    }
  };

  // Export CSV
  const handleExportCSV = () => {
    triggerToast('Downloading learning history CSV log...');
    const headers = ['Record ID', 'Date', 'Time', 'Title', 'Course', 'Trade', 'Type', 'Duration', 'Score', 'Standard', 'Instructor'];
    const rows = historyData.map(d => [
      `"${d.id}"`,
      `"${d.date}"`,
      `"${d.time}"`,
      `"${d.title.replace(/"/g, '""')}"`,
      `"${d.courseTitle.replace(/"/g, '""')}"`,
      `"${d.trade}"`,
      `"${d.typeLabel}"`,
      `"${d.duration}"`,
      `"${d.score}"`,
      `"${d.jisStandard}"`,
      `"${d.instructor}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `SamuraiTalent_Learning_History_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div style={{ maxWidth: '1280px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '28px' }}>
      {/* Toast Alert */}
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
            gap: '10px',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            animation: 'fadeIn 0.2s ease-out'
          }}
        >
          <CheckCircle2 size={18} color="#10B981" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Bar */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '18px',
          backgroundColor: '#FFFFFF',
          borderRadius: '18px',
          padding: '24px 28px',
          border: '1px solid #E2E8F0',
          boxShadow: '0 2px 8px rgba(11, 18, 47, 0.03)'
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <span
              style={{
                fontSize: '11px',
                fontWeight: '800',
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                padding: '3px 9px',
                borderRadius: '6px',
                backgroundColor: '#EEF2FF',
                color: '#304FE8'
              }}
            >
              Audited Telemetry Log
            </span>
            <span style={{ fontSize: '12px', color: '#64748B', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <ShieldCheck size={14} color="#10B981" /> JIS Verified
            </span>
          </div>
          <h1 style={{ fontSize: '26px', fontWeight: '800', color: '#0B122F', margin: '0 0 4px', letterSpacing: '-0.02em' }}>
            Learning History & Transcript
          </h1>
          <p style={{ fontSize: '13.5px', color: '#64748B', margin: 0 }}>
            Chronological audit log of laboratory hours, simulation sessions, and Japanese Industrial Standards competency examinations.
          </p>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            onClick={handleExportCSV}
            style={{
              padding: '10px 16px',
              borderRadius: '10px',
              backgroundColor: '#F8FAFC',
              border: '1px solid #CBD5E1',
              color: '#334155',
              fontSize: '13px',
              fontWeight: '700',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'all 0.15s ease'
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F1F5F9')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#F8FAFC')}
          >
            <Download size={15} /> Export CSV
          </button>

          <button
            onClick={handleExportTranscript}
            style={{
              padding: '10px 18px',
              borderRadius: '10px',
              backgroundColor: '#304FE8',
              border: 'none',
              color: '#FFFFFF',
              fontSize: '13px',
              fontWeight: '700',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '7px',
              boxShadow: '0 2px 10px rgba(48, 79, 232, 0.25)',
              transition: 'all 0.15s ease'
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#233EC8')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#304FE8')}
          >
            <FileText size={15} /> Official Transcript (PDF)
          </button>
        </div>
      </div>

      {/* Top 4 KPI Metrics Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
          gap: '18px'
        }}
      >
        {/* Card 1: Total Practical Hours */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '16px',
            padding: '22px 24px',
            border: '1px solid #E2E8F0',
            boxShadow: '0 2px 8px rgba(11, 18, 47, 0.03)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
            <span style={{ fontSize: '13px', fontWeight: '700', color: '#64748B' }}>Practical Lab Hours</span>
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                backgroundColor: '#EEF2FF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#304FE8'
              }}
            >
              <Clock size={19} />
            </div>
          </div>
          <div>
            <div style={{ fontSize: '28px', fontWeight: '800', color: '#0B122F', lineHeight: '1.1' }}>
              {totalHours}
            </div>
            <div style={{ fontSize: '12px', color: '#10B981', fontWeight: '600', marginTop: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <TrendingUp size={13} /> +14.2 hrs logged in November
            </div>
          </div>
        </div>

        {/* Card 2: Modules Completed */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '16px',
            padding: '22px 24px',
            border: '1px solid #E2E8F0',
            boxShadow: '0 2px 8px rgba(11, 18, 47, 0.03)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
            <span style={{ fontSize: '13px', fontWeight: '700', color: '#64748B' }}>Completed Modules</span>
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                backgroundColor: '#ECFDF5',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#059669'
              }}
            >
              <CheckCircle2 size={19} />
            </div>
          </div>
          <div>
            <div style={{ fontSize: '28px', fontWeight: '800', color: '#0B122F', lineHeight: '1.1' }}>
              46 Sessions
            </div>
            <div style={{ fontSize: '12px', color: '#64748B', marginTop: '6px' }}>
              Across 4 core technical trades
            </div>
          </div>
        </div>

        {/* Card 3: Competency Exam Average */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '16px',
            padding: '22px 24px',
            border: '1px solid #E2E8F0',
            boxShadow: '0 2px 8px rgba(11, 18, 47, 0.03)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
            <span style={{ fontSize: '13px', fontWeight: '700', color: '#64748B' }}>JIS Competency Score</span>
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                backgroundColor: '#FFF7ED',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#EA580C'
              }}
            >
              <Award size={19} />
            </div>
          </div>
          <div>
            <div style={{ fontSize: '28px', fontWeight: '800', color: '#0B122F', lineHeight: '1.1' }}>
              {passRate}
            </div>
            <div style={{ fontSize: '12px', color: '#10B981', fontWeight: '600', marginTop: '6px' }}>
              Grade A Master Standard
            </div>
          </div>
        </div>

        {/* Card 4: Trade Credits */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '16px',
            padding: '22px 24px',
            border: '1px solid #E2E8F0',
            boxShadow: '0 2px 8px rgba(11, 18, 47, 0.03)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
            <span style={{ fontSize: '13px', fontWeight: '700', color: '#64748B' }}>Accredited Credits</span>
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                backgroundColor: '#FEFCE8',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#B45309'
              }}
            >
              <Zap size={19} />
            </div>
          </div>
          <div>
            <div style={{ fontSize: '28px', fontWeight: '800', color: '#0B122F', lineHeight: '1.1' }}>
              {creditsEarned}
            </div>
            <div style={{ fontSize: '12px', color: '#64748B', marginTop: '6px' }}>
              Recognized by MHLW Japan
            </div>
          </div>
        </div>
      </div>

      {/* Learning Pace & Weekly Activity Bar */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '18px',
          padding: '22px 28px',
          border: '1px solid #E2E8F0',
          boxShadow: '0 2px 8px rgba(11, 18, 47, 0.03)',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '20px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '12px',
              backgroundColor: '#FEF2F2',
              color: '#EF4444',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Flame size={24} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '16px', fontWeight: '800', color: '#0B122F' }}>
                18-Day Training Streak
              </span>
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: '700',
                  color: '#EF4444',
                  backgroundColor: '#FEE2E2',
                  padding: '2px 8px',
                  borderRadius: '20px'
                }}
              >
                Top 5% Learner
              </span>
            </div>
            <div style={{ fontSize: '12.5px', color: '#64748B', marginTop: '2px' }}>
              Consistent daily laboratory attendance keeps your technical retention at peak efficiency.
            </div>
          </div>
        </div>

        {/* 7-Day Mini Heatmap / Day Bars */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {[
            { day: 'Mon', hrs: '2.1h', active: true },
            { day: 'Tue', hrs: '1.5h', active: true },
            { day: 'Wed', hrs: '2.8h', active: true },
            { day: 'Thu', hrs: '1.0h', active: true },
            { day: 'Fri', hrs: '3.2h', active: true },
            { day: 'Sat', hrs: '2.4h', active: true },
            { day: 'Sun', hrs: '1.5h', active: true }
          ].map((item, idx) => (
            <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px' }}>
              <div
                title={`${item.day}: ${item.hrs} logged`}
                style={{
                  width: '32px',
                  height: '44px',
                  borderRadius: '8px',
                  backgroundColor: '#304FE8',
                  display: 'flex',
                  alignItems: 'flex-end',
                  justifyContent: 'center',
                  paddingBottom: '6px',
                  color: '#FFFFFF',
                  fontSize: '10.5px',
                  fontWeight: '700',
                  boxShadow: '0 2px 6px rgba(48, 79, 232, 0.2)'
                }}
              >
                <Check size={13} strokeWidth={3} />
              </div>
              <span style={{ fontSize: '11px', fontWeight: '600', color: '#64748B' }}>{item.day}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Filter and View Controls Toolbar */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
          backgroundColor: '#FFFFFF',
          borderRadius: '18px',
          padding: '20px 24px',
          border: '1px solid #E2E8F0',
          boxShadow: '0 2px 8px rgba(11, 18, 47, 0.03)'
        }}
      >
        {/* Row 1: Search & Timeframe & View Toggle */}
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '14px' }}>
          {/* Search Box */}
          <div
            style={{
              position: 'relative',
              flex: '1 1 300px',
              maxWidth: '460px'
            }}
          >
            <Search
              size={17}
              style={{
                position: 'absolute',
                left: '14px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: '#94A3B8'
              }}
            />
            <input
              type="text"
              placeholder="Search by topic, course, JIS standard, or instructor..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                padding: '11px 16px 11px 40px',
                fontSize: '13.5px',
                borderRadius: '10px',
                border: '1px solid #E2E8F0',
                backgroundColor: '#F8FAFC',
                color: '#0B122F',
                outline: 'none',
                boxSizing: 'border-box'
              }}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: '#94A3B8',
                  cursor: 'pointer',
                  padding: '4px'
                }}
              >
                <X size={15} />
              </button>
            )}
          </div>

          {/* Right Tools: Timeframe selector and View switch */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Calendar size={15} color="#64748B" />
              <select
                value={selectedTimeframe}
                onChange={(e) => setSelectedTimeframe(e.target.value)}
                style={{
                  padding: '9px 12px',
                  borderRadius: '10px',
                  border: '1px solid #E2E8F0',
                  backgroundColor: '#FFFFFF',
                  color: '#0B122F',
                  fontSize: '13px',
                  fontWeight: '600',
                  outline: 'none',
                  cursor: 'pointer'
                }}
              >
                <option value="all">All Time</option>
                <option value="this-month">This Month (Nov 2026)</option>
                <option value="last-month">Last Month (Oct 2026)</option>
                <option value="past-quarter">Past Quarter (Q3-Q4)</option>
              </select>
            </div>

            {/* View Mode Toggle */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                backgroundColor: '#F1F5F9',
                padding: '3px',
                borderRadius: '10px'
              }}
            >
              <button
                onClick={() => setViewMode('timeline')}
                style={{
                  padding: '6px 12px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: viewMode === 'timeline' ? '#FFFFFF' : 'transparent',
                  color: viewMode === 'timeline' ? '#0B122F' : '#64748B',
                  fontSize: '12.5px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  boxShadow: viewMode === 'timeline' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none'
                }}
              >
                Timeline
              </button>
              <button
                onClick={() => setViewMode('table')}
                style={{
                  padding: '6px 12px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: viewMode === 'table' ? '#FFFFFF' : 'transparent',
                  color: viewMode === 'table' ? '#0B122F' : '#64748B',
                  fontSize: '12.5px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  boxShadow: viewMode === 'table' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none'
                }}
              >
                Table View
              </button>
            </div>
          </div>
        </div>

        {/* Row 2: Category Filter Pills */}
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px', paddingTop: '4px' }}>
          {[
            { id: 'all', label: 'All Records', count: historyData.length },
            { id: 'lab', label: 'Practical Labs', count: historyData.filter(d => d.type === 'lab').length },
            { id: 'exam', label: 'JIS Assessments', count: historyData.filter(d => d.type === 'exam').length },
            { id: 'cert', label: 'Certificates Earned', count: historyData.filter(d => d.type === 'cert').length },
            { id: 'theory', label: 'Theory Standards', count: historyData.filter(d => d.type === 'theory').length }
          ].map((cat) => {
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                style={{
                  padding: '7px 14px',
                  borderRadius: '8px',
                  border: isActive ? '1px solid #304FE8' : '1px solid #E2E8F0',
                  backgroundColor: isActive ? '#EEF2FF' : '#FFFFFF',
                  color: isActive ? '#304FE8' : '#64748B',
                  fontSize: '12.5px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  transition: 'all 0.15s ease'
                }}
              >
                <span>{cat.label}</span>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: '800',
                    padding: '1px 6px',
                    borderRadius: '10px',
                    backgroundColor: isActive ? '#304FE8' : '#F1F5F9',
                    color: isActive ? '#FFFFFF' : '#64748B'
                  }}
                >
                  {cat.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Records Display: Timeline or Table View */}
      {filteredRecords.length === 0 ? (
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '18px',
            padding: '60px 24px',
            textAlign: 'center',
            border: '1px solid #E2E8F0',
            boxShadow: '0 2px 8px rgba(11, 18, 47, 0.03)'
          }}
        >
          <div
            style={{
              width: '54px',
              height: '54px',
              borderRadius: '50%',
              backgroundColor: '#F1F5F9',
              color: '#94A3B8',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px'
            }}
          >
            <History size={26} />
          </div>
          <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#0B122F', margin: '0 0 6px' }}>
            No Matching Records Found
          </h3>
          <p style={{ fontSize: '13.5px', color: '#64748B', maxWidth: '400px', margin: '0 auto 18px' }}>
            No training activity matches your filter criteria. Try resetting your search query or timeframe.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('all');
              setSelectedTimeframe('all');
            }}
            style={{
              padding: '9px 18px',
              borderRadius: '8px',
              backgroundColor: '#304FE8',
              color: '#FFFFFF',
              border: 'none',
              fontSize: '13px',
              fontWeight: '700',
              cursor: 'pointer'
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : viewMode === 'timeline' ? (
        /* TIMELINE VIEW */
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {filteredRecords.map((item, index) => {
            const badgeStyle = getTypeBadgeStyle(item.type);
            return (
              <div
                key={item.id}
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: '16px',
                  padding: '22px 26px',
                  border: '1px solid #E2E8F0',
                  boxShadow: '0 2px 8px rgba(11, 18, 47, 0.02)',
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '18px',
                  transition: 'all 0.18s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = '#CBD5E1';
                  e.currentTarget.style.boxShadow = '0 4px 16px rgba(11, 18, 47, 0.06)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = '#E2E8F0';
                  e.currentTarget.style.boxShadow = '0 2px 8px rgba(11, 18, 47, 0.02)';
                }}
              >
                {/* Left: Info */}
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '18px', flex: '1 1 500px' }}>
                  {/* Icon Indicator */}
                  <div
                    style={{
                      width: '46px',
                      height: '46px',
                      borderRadius: '12px',
                      backgroundColor: badgeStyle.bg,
                      color: badgeStyle.text,
                      border: `1px solid ${badgeStyle.border}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      marginTop: '2px'
                    }}
                  >
                    {item.type === 'lab' && <Wrench size={20} />}
                    {item.type === 'exam' && <CheckCircle2 size={20} />}
                    {item.type === 'cert' && <Award size={20} />}
                    {item.type === 'theory' && <BookOpen size={20} />}
                  </div>

                  <div>
                    {/* Top tags */}
                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: '800',
                          padding: '3px 8px',
                          borderRadius: '6px',
                          backgroundColor: badgeStyle.bg,
                          color: badgeStyle.text,
                          border: `1px solid ${badgeStyle.border}`
                        }}
                      >
                        {item.typeLabel}
                      </span>
                      <span style={{ fontSize: '11.5px', fontWeight: '600', color: '#64748B' }}>
                        {item.date} · {item.time}
                      </span>
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: '700',
                          padding: '2px 7px',
                          borderRadius: '4px',
                          backgroundColor: '#F1F5F9',
                          color: '#475569'
                        }}
                      >
                        {item.jisStandard}
                      </span>
                    </div>

                    {/* Title */}
                    <h3 style={{ fontSize: '16.5px', fontWeight: '800', color: '#0B122F', margin: '0 0 5px', lineHeight: '1.3' }}>
                      {item.title}
                    </h3>

                    {/* Sub content: Course & Instructor */}
                    <div style={{ fontSize: '12.5px', color: '#64748B', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '12px' }}>
                      <span><strong>Course:</strong> {item.courseTitle}</span>
                      <span>•</span>
                      <span><strong>Instructor:</strong> {item.instructor}</span>
                      <span>•</span>
                      <span><strong>Duration:</strong> {item.duration}</span>
                    </div>
                  </div>
                </div>

                {/* Right: Score & Details Action */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexShrink: 0 }}>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '14.5px', fontWeight: '800', color: '#059669', display: 'flex', alignItems: 'center', gap: '4px', justifyContent: 'flex-end' }}>
                      <CheckCircle2 size={16} /> {item.score}
                    </div>
                    <div style={{ fontSize: '11.5px', fontWeight: '700', color: '#64748B', marginTop: '2px' }}>
                      Grade: {item.grade} · Verified
                    </div>
                  </div>

                  <button
                    onClick={() => setSelectedRecord(item)}
                    style={{
                      padding: '8px 14px',
                      borderRadius: '8px',
                      backgroundColor: '#F8FAFC',
                      border: '1px solid #CBD5E1',
                      color: '#0B122F',
                      fontSize: '12.5px',
                      fontWeight: '700',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px',
                      transition: 'all 0.15s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#EEF2FF';
                      e.currentTarget.style.borderColor = '#304FE8';
                      e.currentTarget.style.color = '#304FE8';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = '#F8FAFC';
                      e.currentTarget.style.borderColor = '#CBD5E1';
                      e.currentTarget.style.color = '#0B122F';
                    }}
                  >
                    <Eye size={14} /> Audit Log
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* STRUCTURED TABLE VIEW */
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '18px',
            border: '1px solid #E2E8F0',
            boxShadow: '0 2px 8px rgba(11, 18, 47, 0.03)',
            overflow: 'hidden'
          }}
        >
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '850px' }}>
              <thead>
                <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
                  <th style={{ padding: '14px 20px', fontSize: '12px', fontWeight: '800', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    Record / Date
                  </th>
                  <th style={{ padding: '14px 20px', fontSize: '12px', fontWeight: '800', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    Module / Training Unit
                  </th>
                  <th style={{ padding: '14px 20px', fontSize: '12px', fontWeight: '800', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    Category
                  </th>
                  <th style={{ padding: '14px 20px', fontSize: '12px', fontWeight: '800', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    JIS Reference
                  </th>
                  <th style={{ padding: '14px 20px', fontSize: '12px', fontWeight: '800', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    Duration
                  </th>
                  <th style={{ padding: '14px 20px', fontSize: '12px', fontWeight: '800', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    Outcome
                  </th>
                  <th style={{ padding: '14px 20px', fontSize: '12px', fontWeight: '800', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.04em', textAlign: 'right' }}>
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredRecords.map((item, idx) => {
                  const badgeStyle = getTypeBadgeStyle(item.type);
                  return (
                    <tr
                      key={item.id}
                      style={{
                        borderBottom: idx === filteredRecords.length - 1 ? 'none' : '1px solid #F1F5F9',
                        transition: 'background-color 0.15s ease'
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F8FAFC')}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#FFFFFF')}
                    >
                      <td style={{ padding: '16px 20px', verticalAlign: 'middle' }}>
                        <div style={{ fontSize: '13px', fontWeight: '800', color: '#0B122F' }}>{item.date}</div>
                        <div style={{ fontSize: '11px', color: '#94A3B8' }}>{item.id}</div>
                      </td>

                      <td style={{ padding: '16px 20px', verticalAlign: 'middle' }}>
                        <div style={{ fontSize: '14px', fontWeight: '800', color: '#0B122F', maxWidth: '320px', lineHeight: '1.3' }}>
                          {item.title}
                        </div>
                        <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>
                          {item.courseTitle}
                        </div>
                      </td>

                      <td style={{ padding: '16px 20px', verticalAlign: 'middle' }}>
                        <span
                          style={{
                            fontSize: '11px',
                            fontWeight: '800',
                            padding: '3px 8px',
                            borderRadius: '6px',
                            backgroundColor: badgeStyle.bg,
                            color: badgeStyle.text,
                            border: `1px solid ${badgeStyle.border}`
                          }}
                        >
                          {item.typeLabel}
                        </span>
                      </td>

                      <td style={{ padding: '16px 20px', verticalAlign: 'middle' }}>
                        <span style={{ fontSize: '12px', fontWeight: '600', color: '#475569' }}>
                          {item.jisStandard}
                        </span>
                      </td>

                      <td style={{ padding: '16px 20px', verticalAlign: 'middle' }}>
                        <span style={{ fontSize: '13px', color: '#334155' }}>
                          {item.duration}
                        </span>
                      </td>

                      <td style={{ padding: '16px 20px', verticalAlign: 'middle' }}>
                        <div style={{ fontSize: '13px', fontWeight: '700', color: '#059669', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <CheckCircle2 size={14} /> {item.score}
                        </div>
                        <div style={{ fontSize: '11px', color: '#64748B' }}>Grade: {item.grade}</div>
                      </td>

                      <td style={{ padding: '16px 20px', verticalAlign: 'middle', textAlign: 'right' }}>
                        <button
                          onClick={() => setSelectedRecord(item)}
                          style={{
                            padding: '6px 12px',
                            borderRadius: '8px',
                            backgroundColor: '#F1F5F9',
                            border: '1px solid #E2E8F0',
                            color: '#0B122F',
                            fontSize: '12px',
                            fontWeight: '700',
                            cursor: 'pointer'
                          }}
                        >
                          Audit
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Session Audit Modal / Telemetry Record */}
      {selectedRecord && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1000,
            backgroundColor: 'rgba(11, 18, 47, 0.6)',
            backdropFilter: 'blur(5px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px'
          }}
          onClick={() => setSelectedRecord(null)}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '20px',
              maxWidth: '680px',
              width: '100%',
              maxHeight: '90vh',
              overflowY: 'auto',
              boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
              border: '1px solid #E2E8F0'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div
              style={{
                padding: '24px 28px',
                borderBottom: '1px solid #E2E8F0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                backgroundColor: '#F8FAFC'
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                  <span
                    style={{
                      fontSize: '11px',
                      fontWeight: '800',
                      padding: '3px 8px',
                      borderRadius: '6px',
                      backgroundColor: '#EEF2FF',
                      color: '#304FE8'
                    }}
                  >
                    RECORD: {selectedRecord.id}
                  </span>
                  <span style={{ fontSize: '12px', color: '#10B981', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <ShieldCheck size={14} /> JIS Certified Audit
                  </span>
                </div>
                <h3 style={{ fontSize: '19px', fontWeight: '800', color: '#0B122F', margin: 0 }}>
                  Training Session Audit Telemetry
                </h3>
              </div>
              <button
                onClick={() => setSelectedRecord(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#64748B',
                  cursor: 'pointer',
                  padding: '6px'
                }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <div style={{ padding: '28px' }}>
              <div style={{ marginBottom: '22px' }}>
                <div style={{ fontSize: '11.5px', fontWeight: '800', textTransform: 'uppercase', color: '#64748B', letterSpacing: '0.05em' }}>
                  Lesson / Milestone Title
                </div>
                <div style={{ fontSize: '17px', fontWeight: '800', color: '#0B122F', marginTop: '4px' }}>
                  {selectedRecord.title}
                </div>
                <div style={{ fontSize: '13px', color: '#64748B', marginTop: '2px' }}>
                  {selectedRecord.courseTitle}
                </div>
              </div>

              {/* Data Grid */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, 1fr)',
                  gap: '14px',
                  backgroundColor: '#F8FAFC',
                  padding: '18px 20px',
                  borderRadius: '12px',
                  border: '1px solid #E2E8F0',
                  marginBottom: '22px'
                }}
              >
                <div>
                  <div style={{ fontSize: '11.5px', color: '#64748B', fontWeight: '700' }}>COMPLETED ON</div>
                  <div style={{ fontSize: '13.5px', fontWeight: '700', color: '#0B122F', marginTop: '2px' }}>
                    {selectedRecord.date} at {selectedRecord.time}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '11.5px', color: '#64748B', fontWeight: '700' }}>DURATION LOGGED</div>
                  <div style={{ fontSize: '13.5px', fontWeight: '700', color: '#0B122F', marginTop: '2px' }}>
                    {selectedRecord.duration} ({selectedRecord.hoursLogged} Lab Hours)
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '11.5px', color: '#64748B', fontWeight: '700' }}>JIS STANDARD ACCREDITATION</div>
                  <div style={{ fontSize: '13.5px', fontWeight: '700', color: '#304FE8', marginTop: '2px' }}>
                    {selectedRecord.jisStandard}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '11.5px', color: '#64748B', fontWeight: '700' }}>ASSESSMENT GRADE</div>
                  <div style={{ fontSize: '13.5px', fontWeight: '700', color: '#059669', marginTop: '2px' }}>
                    {selectedRecord.score} (Grade {selectedRecord.grade})
                  </div>
                </div>
              </div>

              {/* Telemetry Log */}
              <div style={{ marginBottom: '20px' }}>
                <div style={{ fontSize: '13px', fontWeight: '800', color: '#0B122F', marginBottom: '8px' }}>
                  Workshop Sensor & Execution Telemetry
                </div>
                <div
                  style={{
                    backgroundColor: '#0B122F',
                    color: '#E2E8F0',
                    padding: '16px 20px',
                    borderRadius: '10px',
                    fontFamily: 'monospace',
                    fontSize: '13px',
                    lineHeight: '1.6'
                  }}
                >
                  <span style={{ color: '#10B981' }}>[JIS-AUDIT-VERIFIED]</span> {selectedRecord.telemetry}
                </div>
              </div>

              {/* Master Instructor Evaluation */}
              <div style={{ marginBottom: '24px' }}>
                <div style={{ fontSize: '13px', fontWeight: '800', color: '#0B122F', marginBottom: '8px' }}>
                  Master Craftsman Evaluation ({selectedRecord.instructor})
                </div>
                <div
                  style={{
                    padding: '16px 18px',
                    borderRadius: '10px',
                    backgroundColor: '#F1F5F9',
                    border: '1px solid #E2E8F0',
                    fontSize: '13.5px',
                    color: '#334155',
                    lineHeight: '1.6'
                  }}
                >
                  "{selectedRecord.instructorNotes}"
                </div>
              </div>

              {/* Modal Footer Actions */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button
                  onClick={() => setSelectedRecord(null)}
                  style={{
                    padding: '10px 18px',
                    borderRadius: '8px',
                    backgroundColor: '#F1F5F9',
                    border: 'none',
                    color: '#334155',
                    fontSize: '13px',
                    fontWeight: '700',
                    cursor: 'pointer'
                  }}
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    triggerToast(`Audit token for ${selectedRecord.id} copied to clipboard!`);
                    setSelectedRecord(null);
                  }}
                  style={{
                    padding: '10px 20px',
                    borderRadius: '8px',
                    backgroundColor: '#304FE8',
                    color: '#FFFFFF',
                    border: 'none',
                    fontSize: '13px',
                    fontWeight: '700',
                    cursor: 'pointer'
                  }}
                >
                  Copy Verification Hash
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
