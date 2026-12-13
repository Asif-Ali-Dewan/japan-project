import React, { useState, useMemo } from 'react';
import {
  Award,
  Search,
  CheckCircle2,
  XCircle,
  Eye,
  X,
  ShieldCheck,
  Clock,
  Check
} from 'lucide-react';

export const INITIAL_CERT_REQUESTS = [
  {
    id: 'ST-CERT-2026-9104',
    learnerName: 'Alex Morgan',
    learnerEmail: 'alex.morgan@samuraitalent.io',
    courseTitle: 'Automotive Diagnostic Specialist & OBD-II Mastery',
    jisStandard: 'JIS D 1601 / ISO 14229',
    workshopHours: '96 Workshop Hours',
    endorsedBy: 'Kenji Takahashi (Toyota Denso)',
    endorsedAt: 'Nov 29, 2026',
    score: '98.4%',
    endorsementNote: 'Completed full cylinder head teardown and dual-trace oscilloscope waveform synchronization with zero faults.',
    status: 'Pending'
  },
  {
    id: 'ST-CERT-2026-9118',
    learnerName: 'Marcus Vance',
    learnerEmail: 'm.vance@samuraitalent.io',
    courseTitle: 'Commercial HVAC & Inverter Heat Pump Systems',
    jisStandard: 'JIS B 8607 Commercial HVAC',
    workshopHours: '80 Workshop Hours',
    endorsedBy: 'Daiki Watanabe (Daikin Industries)',
    endorsedAt: 'Nov 28, 2026',
    score: '95.2%',
    endorsementNote: 'Passed standing pressure decay test under 300 microns and R-32/R-410A brazing inspection.',
    status: 'Pending'
  },
  {
    id: 'ST-CERT-2026-9082',
    learnerName: 'Elena Rostova',
    learnerEmail: 'e.rostova@samuraitalent.io',
    courseTitle: 'Industrial Automation & Precision Electrical Systems',
    jisStandard: 'JIS C 8201 / ISO 13849 Cat 4',
    workshopHours: '96 Workshop Hours',
    endorsedBy: 'Hiroshi Sato (Panasonic Energy)',
    endorsedAt: 'Nov 27, 2026',
    score: '96.8%',
    endorsementNote: 'Verified safety PLC ladder logic and dual emergency stop interlocks under fault injection.',
    status: 'Pending'
  },
  {
    id: 'ST-CERT-2026-8849',
    learnerName: 'Kenzo Shiraishi',
    learnerEmail: 'kenzo.s@samuraitalent.io',
    courseTitle: 'Hydraulic Pipework & JIS Low-Hydrogen Welding',
    jisStandard: 'JIS Z 3801 / AWS D1.1',
    workshopHours: '96 Workshop Hours',
    endorsedBy: 'Takeshi Mori (Komatsu Ltd)',
    endorsedAt: 'Nov 19, 2026',
    score: '99.1%',
    endorsementNote: '100% defect-free radiographic weld inspection across 6G pipe joints.',
    status: 'Approved'
  }
];

export default function CertificateApprovalsView({ certificates, setCertificates }) {
  const [filterStatus, setFilterStatus] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCert, setSelectedCert] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const filteredCerts = useMemo(() => {
    return certificates.filter((c) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        c.learnerName.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q) ||
        c.courseTitle.toLowerCase().includes(q) ||
        c.endorsedBy.toLowerCase().includes(q);
      const matchesStatus = filterStatus === 'All' || c.status === filterStatus;
      return matchesSearch && matchesStatus;
    });
  }, [certificates, searchQuery, filterStatus]);

  const handleUpdateStatus = (certId, newStatus) => {
    setCertificates((prev) =>
      prev.map((c) => (c.id === certId ? { ...c, status: newStatus } : c))
    );
    if (selectedCert && selectedCert.id === certId) {
      setSelectedCert((prev) => ({ ...prev, status: newStatus }));
    }
    triggerToast(
      newStatus === 'Approved'
        ? `Certificate ${certId} approved and issued to learner.`
        : `Certificate ${certId} marked as Rejected.`
    );
  };

  const getStatusStyle = (status) => {
    if (status === 'Approved') {
      return { bg: '#ECFDF5', color: '#059669' };
    }
    if (status === 'Rejected') {
      return { bg: '#FEF2F2', color: '#DC2626' };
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
            Endorsed Certificate Approvals
          </h1>
          <p style={{ fontSize: '13.5px', color: '#64748B', margin: 0 }}>
            Review employer-endorsed practical capstones and approve official JIS certificates.
          </p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          padding: '16px 20px',
          border: '1px solid #E2E8F0',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px'
        }}
      >
        <div style={{ position: 'relative', flex: '1 1 280px', maxWidth: '420px' }}>
          <Search
            size={16}
            style={{ position: 'absolute', left: '13px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }}
          />
          <input
            type="text"
            placeholder="Search learner, certificate ID, course, or employer..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 14px 10px 38px',
              fontSize: '13px',
              borderRadius: '10px',
              border: '1px solid #E2E8F0',
              backgroundColor: '#F8FAFC',
              color: '#0B122F',
              outline: 'none',
              boxSizing: 'border-box'
            }}
          />
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {['All', 'Pending', 'Approved', 'Rejected'].map((st) => {
            const active = filterStatus === st;
            const count =
              st === 'All'
                ? certificates.length
                : certificates.filter((c) => c.status === st).length;
            return (
              <button
                key={st}
                onClick={() => setFilterStatus(st)}
                style={{
                  padding: '7px 14px',
                  borderRadius: '8px',
                  border: active ? '1px solid #304FE8' : '1px solid #E2E8F0',
                  backgroundColor: active ? '#EEF2FF' : '#FFFFFF',
                  color: active ? '#304FE8' : '#64748B',
                  fontSize: '12.5px',
                  fontWeight: '700',
                  cursor: 'pointer'
                }}
              >
                {st} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Certificate List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {filteredCerts.length === 0 ? (
          <div style={{ backgroundColor: '#FFFFFF', borderRadius: '16px', padding: '48px', textAlign: 'center', border: '1px solid #E2E8F0', color: '#64748B' }}>
            No certificate endorsement requests match your filter.
          </div>
        ) : (
          filteredCerts.map((cert) => {
            const badge = getStatusStyle(cert.status);
            return (
              <div
                key={cert.id}
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: '16px',
                  padding: '20px 24px',
                  border: '1px solid #E2E8F0',
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '16px'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px', flex: '1 1 460px' }}>
                  <div
                    style={{
                      width: '44px',
                      height: '44px',
                      borderRadius: '12px',
                      backgroundColor: '#FEFCE8',
                      color: '#B45309',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}
                  >
                    <Award size={22} />
                  </div>
                  <div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px', marginBottom: '5px' }}>
                      <span style={{ fontSize: '11.5px', fontWeight: '800', color: '#304FE8' }}>{cert.id}</span>
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: '800',
                          padding: '2px 9px',
                          borderRadius: '100px',
                          backgroundColor: badge.bg,
                          color: badge.color
                        }}
                      >
                        {cert.status === 'Pending' ? 'Pending Admin Approval' : cert.status}
                      </span>
                      <span style={{ fontSize: '11.5px', color: '#64748B' }}>Endorsed {cert.endorsedAt}</span>
                    </div>

                    <h3 style={{ fontSize: '16px', fontWeight: '800', color: '#0B122F', margin: '0 0 4px' }}>
                      {cert.learnerName} — {cert.courseTitle}
                    </h3>
                    <div style={{ fontSize: '12.5px', color: '#64748B' }}>
                      <strong>Endorsed by:</strong> {cert.endorsedBy} · <strong>Standard:</strong> {cert.jisStandard} · <strong>Score:</strong> {cert.score}
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
                  <button
                    onClick={() => setSelectedCert(cert)}
                    style={{
                      padding: '8px 13px',
                      borderRadius: '8px',
                      border: '1px solid #CBD5E1',
                      backgroundColor: '#FFFFFF',
                      color: '#0B122F',
                      fontSize: '12.5px',
                      fontWeight: '700',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px'
                    }}
                  >
                    <Eye size={14} /> Inspect
                  </button>

                  {cert.status !== 'Approved' && (
                    <button
                      onClick={() => handleUpdateStatus(cert.id, 'Approved')}
                      style={{
                        padding: '8px 14px',
                        borderRadius: '8px',
                        border: 'none',
                        backgroundColor: '#10B981',
                        color: '#FFFFFF',
                        fontSize: '12.5px',
                        fontWeight: '700',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px'
                      }}
                    >
                      <Check size={14} strokeWidth={2.5} /> Approve Certificate
                    </button>
                  )}

                  {cert.status !== 'Rejected' && (
                    <button
                      onClick={() => handleUpdateStatus(cert.id, 'Rejected')}
                      style={{
                        padding: '8px 13px',
                        borderRadius: '8px',
                        border: '1px solid #FECACA',
                        backgroundColor: '#FEF2F2',
                        color: '#DC2626',
                        fontSize: '12.5px',
                        fontWeight: '700',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px'
                      }}
                    >
                      <XCircle size={14} /> Reject
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Inspection Modal */}
      {selectedCert && (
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
          onClick={() => setSelectedCert(null)}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '20px',
              maxWidth: '720px',
              width: '100%',
              overflow: 'hidden',
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.28)',
              border: '1px solid #E2E8F0'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '18px 24px',
                borderBottom: '1px solid #E2E8F0',
                backgroundColor: '#F8FAFC'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <ShieldCheck size={19} color="#304FE8" />
                <h3 style={{ fontSize: '15.5px', fontWeight: '800', color: '#0B122F', margin: 0 }}>
                  Certificate Inspection Preview
                </h3>
              </div>
              <button
                onClick={() => setSelectedCert(null)}
                style={{ background: 'none', border: 'none', color: '#64748B', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Certificate Parchment Box */}
            <div style={{ padding: '26px 28px 18px' }}>
              <div
                style={{
                  border: '8px solid #0B122F',
                  outline: '2px solid #304FE8',
                  outlineOffset: '-6px',
                  padding: '32px 26px',
                  textAlign: 'center',
                  backgroundColor: '#FFFFFF',
                  borderRadius: '4px',
                  position: 'relative'
                }}
              >
                <div
                  style={{
                    fontSize: '11px',
                    letterSpacing: '0.22em',
                    color: '#304FE8',
                    fontWeight: '800',
                    textTransform: 'uppercase',
                    marginBottom: '14px'
                  }}
                >
                  SAMURAI TALENT Academy · Official Credential
                </div>

                <h1
                  style={{
                    fontSize: '22px',
                    color: '#0B122F',
                    fontWeight: '800',
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                    margin: '0 0 10px 0'
                  }}
                >
                  Certificate of Completion
                </h1>

                <p style={{ fontSize: '13px', color: '#64748B', fontStyle: 'italic', margin: '0 0 4px 0' }}>
                  This certifies that
                </p>

                <div
                  style={{
                    fontSize: '28px',
                    fontFamily: 'Georgia, serif',
                    fontWeight: '700',
                    color: '#0B122F',
                    margin: '8px 0 14px 0',
                    borderBottom: '2px solid #E2E8F0',
                    display: 'inline-block',
                    padding: '0 28px 6px 28px'
                  }}
                >
                  {selectedCert.learnerName}
                </div>

                <p style={{ fontSize: '13px', color: '#64748B', margin: '0 0 8px 0' }}>
                  has successfully fulfilled all industry requirements and completed the capstone project for
                </p>

                <div
                  style={{
                    fontSize: '16px',
                    fontWeight: '700',
                    color: '#304FE8',
                    maxWidth: '520px',
                    margin: '0 auto 22px auto',
                    lineHeight: '1.4'
                  }}
                >
                  {selectedCert.courseTitle}
                </div>

                {/* Footer Metadata in Certificate */}
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    alignItems: 'flex-end',
                    gap: '16px',
                    borderTop: '1px solid #E2E8F0',
                    paddingTop: '16px',
                    textAlign: 'left',
                    fontSize: '11px',
                    color: '#64748B',
                    lineHeight: '1.6'
                  }}
                >
                  <div>
                    <div>
                      <strong style={{ color: '#0B122F' }}>Endorsed Date:</strong>{' '}
                      {selectedCert.endorsedAt}
                    </div>
                    <div>
                      <strong style={{ color: '#0B122F' }}>Certificate ID:</strong>{' '}
                      {selectedCert.id}
                    </div>
                    <div>
                      <strong style={{ color: '#0B122F' }}>JIS Score / Hours:</strong>{' '}
                      <span style={{ color: '#059669', fontWeight: '700' }}>
                        {selectedCert.score} · {selectedCert.workshopHours}
                      </span>
                    </div>
                  </div>

                  <div style={{ textAlign: 'center' }}>
                    <div
                      style={{
                        width: '130px',
                        borderBottom: '1px solid #0B122F',
                        marginBottom: '4px'
                      }}
                    />
                    <div style={{ fontSize: '10px', fontWeight: '700', color: '#0B122F' }}>
                      {selectedCert.endorsedBy}
                    </div>
                    <div style={{ fontSize: '9px', color: '#94A3B8' }}>
                      Endorsing Master · SAMURAI TALENT Ledger
                    </div>
                  </div>
                </div>
              </div>

              {/* Employer Endorsement Note */}
              <div
                style={{
                  marginTop: '14px',
                  padding: '12px 14px',
                  borderRadius: '10px',
                  backgroundColor: '#F8FAFC',
                  border: '1px solid #E2E8F0',
                  fontSize: '12.5px',
                  color: '#334155',
                  lineHeight: '1.5'
                }}
              >
                <strong style={{ color: '#0B122F' }}>Employer Endorsement Note:</strong> "{selectedCert.endorsementNote}"
              </div>
            </div>

            {/* Modal Actions */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '10px',
                padding: '14px 28px',
                borderTop: '1px solid #E2E8F0',
                backgroundColor: '#F8FAFC'
              }}
            >
              <button
                onClick={() => setSelectedCert(null)}
                style={{ padding: '9px 16px', borderRadius: '8px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', color: '#334155', fontSize: '13px', fontWeight: '700', cursor: 'pointer' }}
              >
                Close
              </button>
              {selectedCert.status !== 'Approved' && (
                <button
                  onClick={() => handleUpdateStatus(selectedCert.id, 'Approved')}
                  style={{ padding: '9px 18px', borderRadius: '8px', border: 'none', backgroundColor: '#10B981', color: '#FFFFFF', fontSize: '13px', fontWeight: '700', cursor: 'pointer' }}
                >
                  Approve & Issue
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
