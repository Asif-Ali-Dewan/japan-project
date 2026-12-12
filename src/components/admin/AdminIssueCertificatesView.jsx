import React, { useState, useMemo } from 'react';
import {
  Award,
  Plus,
  Search,
  CheckCircle2,
  Trash2,
  X,
  ShieldCheck
} from 'lucide-react';
import { certificatesService } from '../../data/certificatesService';

const ADMIN_COURSES = [
  'Automotive Diagnostic Specialist & OBD-II Mastery',
  'Commercial HVAC & Inverter Heat Pump Systems',
  'Hydraulic Pipework & JIS Low-Hydrogen Welding',
  'Industrial Automation & Precision Electrical Systems',
  'Electric Vehicle High-Voltage Safety & Battery Servicing'
];

const LEARNER_OPTIONS = [
  'Alex Morgan',
  'Marcus Vance',
  'Kenzo Shiraishi',
  'Elena Rostova',
  'Tariq Al-Mansoor',
  'Yuna Kobayashi'
];

export default function AdminIssueCertificatesView() {
  const [certificates, setCertificates] = useState(() => certificatesService.getCertificates());
  const [searchQuery, setSearchQuery] = useState('');
  const [isIssueModalOpen, setIsIssueModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Form state
  const [courseTitle, setCourseTitle] = useState(ADMIN_COURSES[0]);
  const [customCourse, setCustomCourse] = useState('');
  const [learnerName, setLearnerName] = useState(LEARNER_OPTIONS[0]);
  const [customLearner, setCustomLearner] = useState('');
  const [hours, setHours] = useState('96 Workshop Hours');
  const [instructor, setInstructor] = useState('Admin Curriculum Board');

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const filteredCerts = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return certificates;
    return certificates.filter(
      (c) =>
        c.id.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.issuedTo.toLowerCase().includes(q) ||
        c.instructor.toLowerCase().includes(q)
    );
  }, [certificates, searchQuery]);

  const handleIssueSubmit = (e) => {
    e.preventDefault();
    const finalCourse = courseTitle === '__custom__' ? customCourse.trim() : courseTitle;
    const finalLearner = learnerName === '__custom__' ? customLearner.trim() : learnerName;
    if (!finalCourse || !finalLearner) return;

    const { updated, newCert } = certificatesService.issueCertificate({
      title: finalCourse,
      issuedTo: finalLearner,
      hours,
      instructor
    });

    setCertificates(updated);
    setIsIssueModalOpen(false);
    setCustomCourse('');
    setCustomLearner('');
    triggerToast(`Issued certificate ${newCert.id} to ${finalLearner} for "${finalCourse}".`);
  };

  const handleDelete = (cert) => {
    const updated = certificatesService.deleteCertificate(cert.id);
    setCertificates(updated);
    triggerToast(`Revoked certificate ${cert.id}.`);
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

      {/* Header */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          padding: '22px 26px',
          border: '1px solid #E2E8F0',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '14px'
        }}
      >
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: '800', color: '#0B122F', margin: '0 0 4px', letterSpacing: '-0.02em' }}>
            Issue Course Certificates
          </h1>
          <p style={{ fontSize: '13.5px', color: '#64748B', margin: 0 }}>
            Provide official JIS completion certificates directly for Admin-published courses and training tracks.
          </p>
        </div>

        <button
          onClick={() => setIsIssueModalOpen(true)}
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
            boxShadow: '0 2px 10px rgba(48, 79, 232, 0.25)'
          }}
        >
          <Plus size={16} /> Issue Certificate
        </button>
      </div>

      {/* Search */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          padding: '16px 20px',
          border: '1px solid #E2E8F0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          flexWrap: 'wrap'
        }}
      >
        <div style={{ position: 'relative', flex: '1 1 280px', maxWidth: '420px' }}>
          <Search size={16} style={{ position: 'absolute', left: '13px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
          <input
            type="text"
            placeholder="Search by certificate ID, course, or learner..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 14px 10px 38px',
              fontSize: '13px',
              borderRadius: '10px',
              border: '1px solid #E2E8F0',
              backgroundColor: '#F8FAFC',
              boxSizing: 'border-box'
            }}
          />
        </div>
        <div style={{ fontSize: '13px', fontWeight: '700', color: '#64748B' }}>
          Total Issued: <strong style={{ color: '#0B122F' }}>{filteredCerts.length}</strong>
        </div>
      </div>

      {/* Issued Certificates Table */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          border: '1px solid #E2E8F0',
          overflow: 'hidden'
        }}
      >
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '820px' }}>
            <thead>
              <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
                <th style={{ padding: '14px 20px', fontSize: '11.5px', fontWeight: '800', color: '#475569', textTransform: 'uppercase' }}>Certificate ID</th>
                <th style={{ padding: '14px 16px', fontSize: '11.5px', fontWeight: '800', color: '#475569', textTransform: 'uppercase' }}>Course Title</th>
                <th style={{ padding: '14px 16px', fontSize: '11.5px', fontWeight: '800', color: '#475569', textTransform: 'uppercase' }}>Issued To</th>
                <th style={{ padding: '14px 16px', fontSize: '11.5px', fontWeight: '800', color: '#475569', textTransform: 'uppercase' }}>Issued By</th>
                <th style={{ padding: '14px 16px', fontSize: '11.5px', fontWeight: '800', color: '#475569', textTransform: 'uppercase' }}>Date</th>
                <th style={{ padding: '14px 20px', fontSize: '11.5px', fontWeight: '800', color: '#475569', textTransform: 'uppercase', textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredCerts.map((cert, idx) => (
                <tr key={cert.id} style={{ borderBottom: idx === filteredCerts.length - 1 ? 'none' : '1px solid #F1F5F9' }}>
                  <td style={{ padding: '15px 20px' }}>
                    <span style={{ fontSize: '12.5px', fontWeight: '800', color: '#304FE8' }}>{cert.id}</span>
                  </td>
                  <td style={{ padding: '15px 16px' }}>
                    <div style={{ fontSize: '13.5px', fontWeight: '800', color: '#0B122F' }}>{cert.title}</div>
                    <div style={{ fontSize: '11.5px', color: '#64748B' }}>{cert.hours}</div>
                  </td>
                  <td style={{ padding: '15px 16px', fontSize: '13px', fontWeight: '700', color: '#0B122F' }}>
                    {cert.issuedTo}
                  </td>
                  <td style={{ padding: '15px 16px', fontSize: '12.5px', color: '#475569' }}>
                    {cert.instructor}
                  </td>
                  <td style={{ padding: '15px 16px', fontSize: '12.5px', color: '#64748B' }}>
                    {cert.completionDate}
                  </td>
                  <td style={{ padding: '15px 20px', textAlign: 'right' }}>
                    <button
                      onClick={() => handleDelete(cert)}
                      style={{ padding: '6px 10px', borderRadius: '8px', border: '1px solid #FECACA', backgroundColor: '#FEF2F2', color: '#DC2626', cursor: 'pointer' }}
                      title="Revoke certificate"
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ISSUE CERTIFICATE MODAL */}
      {isIssueModalOpen && (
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
          onClick={() => setIsIssueModalOpen(false)}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '20px',
              maxWidth: '520px',
              width: '100%',
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.28)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ padding: '20px 24px', borderBottom: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#F8FAFC' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Award size={20} color="#304FE8" />
                <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#0B122F', margin: 0 }}>
                  Provide Course Certification
                </h3>
              </div>
              <button onClick={() => setIsIssueModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleIssueSubmit} style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#0B122F', marginBottom: '5px' }}>
                  Select Course
                </label>
                <select
                  value={courseTitle}
                  onChange={(e) => setCourseTitle(e.target.value)}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13px', backgroundColor: '#FFFFFF', boxSizing: 'border-box' }}
                >
                  {ADMIN_COURSES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                  <option value="__custom__">+ Enter Custom Course Title...</option>
                </select>
                {courseTitle === '__custom__' && (
                  <input
                    type="text"
                    required
                    value={customCourse}
                    onChange={(e) => setCustomCourse(e.target.value)}
                    placeholder="Enter custom Admin course title"
                    style={{ width: '100%', marginTop: '8px', padding: '10px 14px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                  />
                )}
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#0B122F', marginBottom: '5px' }}>
                  Award To Learner
                </label>
                <select
                  value={learnerName}
                  onChange={(e) => setLearnerName(e.target.value)}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13px', backgroundColor: '#FFFFFF', boxSizing: 'border-box' }}
                >
                  {LEARNER_OPTIONS.map((l) => (
                    <option key={l} value={l}>{l}</option>
                  ))}
                  <option value="__custom__">+ Enter Custom Learner Name...</option>
                </select>
                {learnerName === '__custom__' && (
                  <input
                    type="text"
                    required
                    value={customLearner}
                    onChange={(e) => setCustomLearner(e.target.value)}
                    placeholder="Enter learner full name"
                    style={{ width: '100%', marginTop: '8px', padding: '10px 14px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                  />
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#0B122F', marginBottom: '5px' }}>
                    Workshop Hours
                  </label>
                  <input
                    type="text"
                    value={hours}
                    onChange={(e) => setHours(e.target.value)}
                    placeholder="e.g. 96 Workshop Hours"
                    style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#0B122F', marginBottom: '5px' }}>
                    Issuing Authority / Signer
                  </label>
                  <input
                    type="text"
                    value={instructor}
                    onChange={(e) => setInstructor(e.target.value)}
                    style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
                <button type="button" onClick={() => setIsIssueModalOpen(false)} style={{ padding: '10px 18px', borderRadius: '8px', border: 'none', backgroundColor: '#F1F5F9', color: '#334155', fontSize: '13px', fontWeight: '700', cursor: 'pointer' }}>
                  Cancel
                </button>
                <button type="submit" style={{ padding: '10px 20px', borderRadius: '8px', border: 'none', backgroundColor: '#304FE8', color: '#FFFFFF', fontSize: '13px', fontWeight: '700', cursor: 'pointer' }}>
                  Issue Certificate
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
