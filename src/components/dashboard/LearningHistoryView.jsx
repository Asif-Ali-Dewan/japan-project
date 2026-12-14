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
  const [toastMessage, setToastMessage] = useState('');

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  // Historical learning events: enrolled course, finished course, certificate issued, assessment, assignment, lab, workshop
  const historyData = [
    {
      id: 'LH-2026-9510',
      date: 'Nov 29, 2026',
      time: '10:00 AM',
      isoDate: '2026-11-29',
      title: 'Enrolled in Automotive Diagnostic Specialist & OBD-II Mastery',
      courseTitle: 'Automotive Diagnostic Specialist & OBD-II Mastery',
      trade: 'Automotive & Mechanical',
      type: 'enrolled',
      typeLabel: 'Enrolled Course',
      duration: '12 Weeks',
      score: 'Enrolled',
      grade: 'Active',
      instructor: 'Kenji Takahashi',
      jisStandard: 'JIS D 1601'
    },
    {
      id: 'LH-2026-9481',
      date: 'Nov 28, 2026',
      time: '04:15 PM',
      isoDate: '2026-11-28',
      title: 'Dual-Trace Oscilloscope Sensor Synchronization & Waveform Capture',
      courseTitle: 'Automotive Diagnostic Specialist & OBD-II Mastery',
      trade: 'Automotive & Mechanical',
      type: 'lab',
      typeLabel: 'Lab',
      duration: '42 min',
      score: '100% Passed',
      grade: 'A+',
      instructor: 'Kenji Takahashi',
      jisStandard: 'JIS D 1601 / ISO 14229'
    },
    {
      id: 'LH-2026-9395',
      date: 'Nov 26, 2026',
      time: '06:00 PM',
      isoDate: '2026-11-26',
      title: 'Live Master Craftsman Workshop: Hybrid Inverter Isolation Diagnostics',
      courseTitle: 'Automotive Diagnostic Specialist & OBD-II Mastery',
      trade: 'Automotive & Mechanical',
      type: 'workshop',
      typeLabel: 'Workshop',
      duration: '90 min',
      score: 'Attended',
      grade: 'Verified',
      instructor: 'Kenji Takahashi',
      jisStandard: 'MHLW EV Safety'
    },
    {
      id: 'LH-2026-9320',
      date: 'Nov 24, 2026',
      time: '02:30 PM',
      isoDate: '2026-11-24',
      title: 'Assignment 04: CAN-FD Bus Termination & Fault Code Diagnostic Report',
      courseTitle: 'Automotive Diagnostic Specialist & OBD-II Mastery',
      trade: 'Automotive & Mechanical',
      type: 'assignment',
      typeLabel: 'Assignment',
      duration: 'Submitted',
      score: '96/100',
      grade: 'A',
      instructor: 'Kenji Takahashi',
      jisStandard: 'JIS D 1601:2026'
    },
    {
      id: 'LH-2026-9214',
      date: 'Nov 22, 2026',
      time: '11:00 AM',
      isoDate: '2026-11-22',
      title: 'High-Voltage Isolation Fault Troubleshooting & Safety Assessment',
      courseTitle: 'Automotive Diagnostic Specialist & OBD-II Mastery',
      trade: 'Automotive & Mechanical',
      type: 'assessment',
      typeLabel: 'Assessment',
      duration: '50 min',
      score: '98/100',
      grade: 'A+',
      instructor: 'Kenji Takahashi',
      jisStandard: 'JIS C 60664'
    },
    {
      id: 'LH-2026-8910',
      date: 'Nov 18, 2026',
      time: '03:45 PM',
      isoDate: '2026-11-18',
      title: 'Deep Vacuum Evacuation Under 300 Microns & Nitrogen Decay Lab',
      courseTitle: 'Commercial HVAC & Inverter Heat Pump Systems',
      trade: 'HVAC & Refrigeration',
      type: 'lab',
      typeLabel: 'Lab',
      duration: '60 min',
      score: '100% Verified',
      grade: 'A+',
      instructor: 'Daiki Watanabe',
      jisStandard: 'JIS B 8607'
    },
    {
      id: 'LH-2026-8802',
      date: 'Nov 16, 2026',
      time: '05:00 PM',
      isoDate: '2026-11-16',
      title: 'Completed Commercial HVAC & Inverter Heat Pump Systems',
      courseTitle: 'Commercial HVAC & Inverter Heat Pump Systems',
      trade: 'HVAC & Refrigeration',
      type: 'finished',
      typeLabel: 'Finished Course',
      duration: '80 Hours',
      score: '100% Completed',
      grade: 'Distinction',
      instructor: 'Daiki Watanabe',
      jisStandard: 'JIS B 8607'
    },
    {
      id: 'LH-2026-8742',
      date: 'Nov 14, 2026',
      time: '01:15 PM',
      isoDate: '2026-11-14',
      title: 'Automotive Diagnostic Specialist & Engine Diagnostics Certificate',
      courseTitle: 'Automotive Diagnostic Specialist & OBD-II Mastery',
      trade: 'Automotive & Mechanical',
      type: 'cert',
      typeLabel: 'Certificate Issued',
      duration: '96 Hours',
      score: 'Issued',
      grade: 'Distinction',
      instructor: 'Yuki Matsuoka',
      jisStandard: 'JIS D 1601 / MHLW'
    },
    {
      id: 'LH-2026-8219',
      date: 'Oct 30, 2026',
      time: '04:00 PM',
      isoDate: '2026-10-30',
      title: 'AC & Refrigeration Technician (HVAC) Official Certificate',
      courseTitle: 'Commercial HVAC & Inverter Heat Pump Systems',
      trade: 'HVAC & Refrigeration',
      type: 'cert',
      typeLabel: 'Certificate Issued',
      duration: '80 Hours',
      score: 'Issued',
      grade: 'Distinction',
      instructor: 'Daiki Watanabe',
      jisStandard: 'JIS B 8607'
    },
    {
      id: 'LH-2026-7840',
      date: 'Oct 22, 2026',
      time: '02:00 PM',
      isoDate: '2026-10-22',
      title: 'Assignment 02: Hydraulic Pipework & Low-Hydrogen Welding Blueprint',
      courseTitle: 'Hydraulic Pipework & JIS Low-Hydrogen Welding',
      trade: 'Welding & Metallurgy',
      type: 'assignment',
      typeLabel: 'Assignment',
      duration: 'Submitted',
      score: '95/100',
      grade: 'A',
      instructor: 'Takeshi Mori',
      jisStandard: 'JIS Z 3801'
    },
    {
      id: 'LH-2026-7422',
      date: 'Oct 15, 2026',
      time: '11:30 AM',
      isoDate: '2026-10-15',
      title: 'Radiographic Non-Destructive Weld Inspection Assessment',
      courseTitle: 'Hydraulic Pipework & JIS Low-Hydrogen Welding',
      trade: 'Welding & Metallurgy',
      type: 'assessment',
      typeLabel: 'Assessment',
      duration: '45 min',
      score: '97/100',
      grade: 'A+',
      instructor: 'Takeshi Mori',
      jisStandard: 'JIS Z 3104'
    },
    {
      id: 'LH-2026-6990',
      date: 'Sep 28, 2026',
      time: '03:15 PM',
      isoDate: '2026-09-28',
      title: 'Enrolled in Industrial Automation & Precision Electrical Systems',
      courseTitle: 'Industrial Automation & Precision Electrical Systems',
      trade: 'Electrical & Automation',
      type: 'enrolled',
      typeLabel: 'Enrolled Course',
      duration: '10 Weeks',
      score: 'Enrolled',
      grade: 'Active',
      instructor: 'Hiroshi Sato',
      jisStandard: 'JIS C 8201'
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

  // Badge color helper
  const getTypeBadgeStyle = (type) => {
    switch (type) {
      case 'enrolled':
        return { bg: '#EFF6FF', text: '#2563EB', border: 'rgba(37, 99, 235, 0.2)' };
      case 'finished':
        return { bg: '#ECFDF5', text: '#059669', border: 'rgba(5, 150, 105, 0.25)' };
      case 'cert':
        return { bg: '#FEFCE8', text: '#B45309', border: 'rgba(234, 179, 8, 0.3)' };
      case 'assessment':
        return { bg: '#FFF7ED', text: '#EA580C', border: 'rgba(234, 88, 12, 0.25)' };
      case 'assignment':
        return { bg: '#F5F3FF', text: '#7C3AED', border: 'rgba(124, 58, 237, 0.22)' };
      case 'workshop':
        return { bg: '#ECFEFF', text: '#0891B2', border: 'rgba(8, 145, 178, 0.22)' };
      case 'lab':
      default:
        return { bg: '#EEF2FF', text: '#304FE8', border: 'rgba(48, 79, 232, 0.2)' };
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
    <div style={{ width: '100%', maxWidth: '100%', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '28px' }}>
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
          </div>
        </div>

        {/* Row 2: Category Filter Pills */}
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px', paddingTop: '4px' }}>
          {[
            { id: 'all', label: 'All Records', count: historyData.length },
            { id: 'enrolled', label: 'Enrolled Courses', count: historyData.filter(d => d.type === 'enrolled').length },
            { id: 'finished', label: 'Finished Courses', count: historyData.filter(d => d.type === 'finished').length },
            { id: 'cert', label: 'Certificates Issued', count: historyData.filter(d => d.type === 'cert').length },
            { id: 'assessment', label: 'Assessments', count: historyData.filter(d => d.type === 'assessment').length },
            { id: 'assignment', label: 'Assignments', count: historyData.filter(d => d.type === 'assignment').length },
            { id: 'lab', label: 'Labs', count: historyData.filter(d => d.type === 'lab').length },
            { id: 'workshop', label: 'Workshops', count: historyData.filter(d => d.type === 'workshop').length }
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
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
}
