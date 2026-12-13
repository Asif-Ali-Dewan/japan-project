import React, { useState, useMemo } from 'react';
import {
  Briefcase,
  Plus,
  Search,
  MapPin,
  Trash2,
  Eye,
  X,
  CheckCircle2,
  Building2,
  Check,
  XCircle,
  Users,
  Mail,
  Phone,
  Award,
  ArrowLeft
} from 'lucide-react';
import { jobsService } from '../../data/jobsService';

export default function AdminJobsView({
  roleMode = 'admin-upload', // 'admin-upload' | 'admin-approve' | 'employer'
  title: pageTitle = 'Upload & Manage Job Posts',
  subtitle: pageSubtitle = 'Publish new trade job opportunities directly to the Learner Portal job board.',
  onJobsChange
}) {
  const [jobs, setJobs] = useState(() => jobsService.getAllJobs());
  const [applications, setApplications] = useState(() => jobsService.getAllApplications());
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState(roleMode === 'admin-approve' ? 'Pending' : 'All');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [previewJob, setPreviewJob] = useState(null);
  const [applicantsModalJob, setApplicantsModalJob] = useState(null);
  const [selectedApplicant, setSelectedApplicant] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  // Form state
  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [location, setLocation] = useState('');
  const [jobType, setJobType] = useState('Full Time');
  const [salary, setSalary] = useState('');
  const [description, setDescription] = useState('');
  const [requirementsText, setRequirementsText] = useState('');
  const [benefitsText, setBenefitsText] = useState('');

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const handleOpenApplicantsModal = (job) => {
    setApplications(jobsService.getAllApplications());
    setApplicantsModalJob(job);
    setSelectedApplicant(null);
  };

  const handleUpdateApplicationStatus = (app, newStatus) => {
    const updated = jobsService.updateApplicationStatus(app.id, newStatus);
    setApplications(updated);
    setSelectedApplicant((prev) => (prev && prev.id === app.id ? { ...prev, status: newStatus } : prev));
    triggerToast(`${app.name} marked as ${newStatus}.`);
  };

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        job.title.toLowerCase().includes(q) ||
        job.company.toLowerCase().includes(q) ||
        job.location.toLowerCase().includes(q);
      const matchesType = typeFilter === 'All' || job.jobType === typeFilter;
      const matchesStatus = statusFilter === 'All' || (job.status || 'Approved') === statusFilter;
      return matchesSearch && matchesType && matchesStatus;
    });
  }, [jobs, searchQuery, typeFilter, statusFilter]);

  const handleUploadJob = (e) => {
    e.preventDefault();
    if (!title.trim() || !company.trim()) return;

    const requirements = requirementsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const benefits = benefitsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const initialStatus = roleMode === 'employer' ? 'Pending' : 'Approved';
    const submittedBy = roleMode === 'employer' ? 'Employer (Kenji Takahashi)' : 'Admin';

    const updated = jobsService.addJob(
      {
        title: title.trim(),
        company: company.trim(),
        location: location.trim() || 'Tokyo, Japan',
        jobType,
        salary: salary.trim() || '¥4,800,000 - ¥6,200,000 / year',
        description:
          description.trim() ||
          'Technical trade specialist role with certified JIS standards compliance.',
        requirements:
          requirements.length > 0
            ? requirements
            : ['Certified JIS Trade Qualification or equivalent practical experience'],
        benefits:
          benefits.length > 0
            ? benefits
            : ['Full social insurance and relocation support']
      },
      initialStatus,
      submittedBy
    );

    setJobs(updated);
    if (onJobsChange) onJobsChange(updated);
    setIsAddModalOpen(false);
    setTitle('');
    setCompany('');
    setLocation('');
    setSalary('');
    setDescription('');
    setRequirementsText('');
    setBenefitsText('');
    triggerToast(
      roleMode === 'employer'
        ? `Job post "${title.trim()}" submitted for Admin approval.`
        : `Published job post "${title.trim()}" to Learner Jobs board.`
    );
  };

  const handleUpdateJobStatus = (job, newStatus) => {
    const updated = jobsService.updateJobStatus(job.id, newStatus);
    setJobs(updated);
    if (onJobsChange) onJobsChange(updated);
    triggerToast(
      newStatus === 'Approved'
        ? `Approved "${job.title}". It is now live on the Learner Jobs board.`
        : `Rejected job post "${job.title}".`
    );
  };

  const handleDeleteJob = (job) => {
    const updated = jobsService.deleteJob(job.id);
    setJobs(updated);
    if (onJobsChange) onJobsChange(updated);
    triggerToast(`Removed job post "${job.title}".`);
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
            {pageTitle}
          </h1>
          <p style={{ fontSize: '13.5px', color: '#64748B', margin: 0 }}>
            {pageSubtitle}
          </p>
        </div>

        {roleMode !== 'admin-approve' && (
          <button
            onClick={() => setIsAddModalOpen(true)}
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
            <Plus size={16} /> {roleMode === 'employer' ? 'Post a Job' : 'Upload Job Post'}
          </button>
        )}
      </div>

      {/* Search & Filter */}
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
          <Search size={16} style={{ position: 'absolute', left: '13px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
          <input
            type="text"
            placeholder="Search job title, company, or location..."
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

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {['All', 'Pending', 'Approved', 'Rejected'].map((st) => {
            const active = statusFilter === st;
            const count = st === 'All' ? jobs.length : jobs.filter((j) => (j.status || 'Approved') === st).length;
            return (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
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

      {/* Job Posts Table */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          border: '1px solid #E2E8F0',
          overflow: 'hidden'
        }}
      >
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '840px' }}>
            <thead>
              <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
                <th style={{ padding: '14px 20px', fontSize: '11.5px', fontWeight: '800', color: '#475569', textTransform: 'uppercase' }}>Role & Company</th>
                <th style={{ padding: '14px 16px', fontSize: '11.5px', fontWeight: '800', color: '#475569', textTransform: 'uppercase' }}>Location</th>
                <th style={{ padding: '14px 16px', fontSize: '11.5px', fontWeight: '800', color: '#475569', textTransform: 'uppercase' }}>Type</th>
                <th style={{ padding: '14px 16px', fontSize: '11.5px', fontWeight: '800', color: '#475569', textTransform: 'uppercase' }}>Compensation</th>
                <th style={{ padding: '14px 16px', fontSize: '11.5px', fontWeight: '800', color: '#475569', textTransform: 'uppercase' }}>Applicants</th>
                <th style={{ padding: '14px 16px', fontSize: '11.5px', fontWeight: '800', color: '#475569', textTransform: 'uppercase' }}>Status</th>
                <th style={{ padding: '14px 20px', fontSize: '11.5px', fontWeight: '800', color: '#475569', textTransform: 'uppercase', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredJobs.map((job, idx) => (
                <tr key={job.id} style={{ borderBottom: idx === filteredJobs.length - 1 ? 'none' : '1px solid #F1F5F9' }}>
                  <td style={{ padding: '15px 20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div
                        style={{
                          width: '36px',
                          height: '36px',
                          borderRadius: '9px',
                          backgroundColor: job.brandColor || '#304FE8',
                          color: '#FFFFFF',
                          fontSize: '12px',
                          fontWeight: '800',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0
                        }}
                      >
                        {job.initials}
                      </div>
                      <div>
                        <div style={{ fontSize: '14px', fontWeight: '800', color: '#0B122F' }}>{job.title}</div>
                        <div style={{ fontSize: '12px', color: '#64748B' }}>{job.company}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '15px 16px', fontSize: '13px', color: '#475569' }}>
                    {job.location}
                  </td>
                  <td style={{ padding: '15px 16px' }}>
                    <span style={{ fontSize: '11.5px', fontWeight: '700', padding: '3px 9px', borderRadius: '6px', backgroundColor: '#EEF2FF', color: '#304FE8' }}>
                      {job.jobType}
                    </span>
                  </td>
                  <td style={{ padding: '15px 16px', fontSize: '12.5px', fontWeight: '700', color: '#0B122F' }}>
                    {job.salary}
                  </td>
                  <td style={{ padding: '15px 16px' }}>
                    {(() => {
                      const jobAppsCount = applications.filter((a) => a.jobId === job.id).length;
                      return (
                        <button
                          type="button"
                          onClick={() => handleOpenApplicantsModal(job)}
                          style={{
                            padding: '6px 11px',
                            borderRadius: '8px',
                            border: '1px solid rgba(48, 79, 232, 0.22)',
                            backgroundColor: jobAppsCount > 0 ? '#EEF2FF' : '#F8FAFC',
                            color: jobAppsCount > 0 ? '#304FE8' : '#64748B',
                            fontSize: '12px',
                            fontWeight: '700',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          <Users size={13} />
                          <span>{jobAppsCount} {jobAppsCount === 1 ? 'Applicant' : 'Applicants'}</span>
                        </button>
                      );
                    })()}
                  </td>
                  <td style={{ padding: '15px 16px' }}>
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: '800',
                        padding: '3px 9px',
                        borderRadius: '100px',
                        backgroundColor:
                          (job.status || 'Approved') === 'Approved'
                            ? '#ECFDF5'
                            : job.status === 'Rejected'
                            ? '#FEF2F2'
                            : '#FFF7ED',
                        color:
                          (job.status || 'Approved') === 'Approved'
                            ? '#059669'
                            : job.status === 'Rejected'
                            ? '#DC2626'
                            : '#EA580C'
                      }}
                    >
                      {(job.status || 'Approved') === 'Approved'
                        ? 'Live'
                        : job.status === 'Pending'
                        ? 'Pending Approval'
                        : 'Rejected'}
                    </span>
                  </td>
                  <td style={{ padding: '15px 20px', textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                      <button
                        onClick={() => setPreviewJob(job)}
                        style={{ padding: '6px 12px', borderRadius: '8px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', color: '#0B122F', fontSize: '12px', fontWeight: '700', cursor: 'pointer' }}
                      >
                        View
                      </button>
                      {roleMode === 'admin-approve' && job.status !== 'Approved' && (
                        <button
                          onClick={() => handleUpdateJobStatus(job, 'Approved')}
                          style={{ padding: '6px 12px', borderRadius: '8px', border: 'none', backgroundColor: '#10B981', color: '#FFFFFF', fontSize: '12px', fontWeight: '700', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                        >
                          <Check size={13} strokeWidth={2.5} /> Approve
                        </button>
                      )}
                      {roleMode === 'admin-approve' && job.status !== 'Rejected' && (
                        <button
                          onClick={() => handleUpdateJobStatus(job, 'Rejected')}
                          style={{ padding: '6px 10px', borderRadius: '8px', border: '1px solid #FECACA', backgroundColor: '#FEF2F2', color: '#DC2626', fontSize: '12px', fontWeight: '700', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                        >
                          <XCircle size={13} /> Reject
                        </button>
                      )}
                      {roleMode !== 'admin-approve' && (
                        <button
                          onClick={() => handleDeleteJob(job)}
                          style={{ padding: '6px 10px', borderRadius: '8px', border: '1px solid #FECACA', backgroundColor: '#FEF2F2', color: '#DC2626', cursor: 'pointer' }}
                          title="Delete job post"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* PREVIEW JOB MODAL */}
      {previewJob && (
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
          onClick={() => setPreviewJob(null)}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '20px',
              maxWidth: '580px',
              width: '100%',
              padding: '26px',
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.28)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <span style={{ fontSize: '11.5px', fontWeight: '800', padding: '3px 9px', borderRadius: '6px', backgroundColor: '#EEF2FF', color: '#304FE8' }}>
                {previewJob.jobType}
              </span>
              <button onClick={() => setPreviewJob(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}>
                <X size={20} />
              </button>
            </div>
            <h3 style={{ fontSize: '19px', fontWeight: '800', color: '#0B122F', margin: '0 0 4px' }}>{previewJob.title}</h3>
            <div style={{ fontSize: '13px', color: '#64748B', marginBottom: '16px' }}>
              {previewJob.company} · {previewJob.location} · <strong>{previewJob.salary}</strong>
            </div>
            <p style={{ fontSize: '13.5px', color: '#334155', lineHeight: '1.6', marginBottom: '16px' }}>{previewJob.description}</p>
            <div style={{ fontSize: '12.5px', fontWeight: '800', color: '#0B122F', marginBottom: '6px' }}>Requirements</div>
            <ul style={{ margin: '0 0 14px', paddingLeft: '18px', fontSize: '13px', color: '#475569' }}>
              {(previewJob.requirements || []).map((r, i) => <li key={i}>{r}</li>)}
            </ul>
          </div>
        </div>
      )}

      {/* UPLOAD JOB POST MODAL */}
      {isAddModalOpen && (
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
          onClick={() => setIsAddModalOpen(false)}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '20px',
              maxWidth: '580px',
              width: '100%',
              maxHeight: '90vh',
              overflowY: 'auto',
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.28)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ padding: '20px 24px', borderBottom: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#F8FAFC' }}>
              <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#0B122F', margin: 0 }}>Upload New Job Post</h3>
              <button onClick={() => setIsAddModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleUploadJob} style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#0B122F', marginBottom: '5px' }}>Job Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. EV High-Voltage Diagnostic Technician"
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#0B122F', marginBottom: '5px' }}>Company Name</label>
                  <input
                    type="text"
                    required
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="e.g. Toyota Motor Corp"
                    style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#0B122F', marginBottom: '5px' }}>Location</label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g. Tokyo, Japan"
                    style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#0B122F', marginBottom: '5px' }}>Job Type</label>
                  <select
                    value={jobType}
                    onChange={(e) => setJobType(e.target.value)}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13px', backgroundColor: '#FFFFFF', boxSizing: 'border-box' }}
                  >
                    <option value="Full Time">Full Time</option>
                    <option value="Contractual">Contractual</option>
                    <option value="Part Time">Part Time</option>
                    <option value="Hourly">Hourly</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#0B122F', marginBottom: '5px' }}>Salary / Rate</label>
                  <input
                    type="text"
                    value={salary}
                    onChange={(e) => setSalary(e.target.value)}
                    placeholder="e.g. ¥5,000,000 - ¥6,500,000 / year"
                    style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#0B122F', marginBottom: '5px' }}>Job Description</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the role responsibilities and JIS trade expectations..."
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#0B122F', marginBottom: '5px' }}>Requirements (one per line)</label>
                <textarea
                  rows={2}
                  value={requirementsText}
                  onChange={(e) => setRequirementsText(e.target.value)}
                  placeholder="Certified Apprentice in Automotive Systems&#10;OBD-II diagnostic experience"
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#0B122F', marginBottom: '5px' }}>Benefits (one per line)</label>
                <textarea
                  rows={2}
                  value={benefitsText}
                  onChange={(e) => setBenefitsText(e.target.value)}
                  placeholder="Full health & pension insurance&#10;Relocation & housing assistance"
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
                <button type="button" onClick={() => setIsAddModalOpen(false)} style={{ padding: '10px 18px', borderRadius: '8px', border: 'none', backgroundColor: '#F1F5F9', color: '#334155', fontSize: '13px', fontWeight: '700', cursor: 'pointer' }}>
                  Cancel
                </button>
                <button type="submit" style={{ padding: '10px 20px', borderRadius: '8px', border: 'none', backgroundColor: '#304FE8', color: '#FFFFFF', fontSize: '13px', fontWeight: '700', cursor: 'pointer' }}>
                  Publish Job Post
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* APPLICANTS & APPLICANT PROFILE MODAL */}
      {applicantsModalJob && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1050,
            backgroundColor: 'rgba(11, 18, 47, 0.6)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px'
          }}
          onClick={() => {
            setApplicantsModalJob(null);
            setSelectedApplicant(null);
          }}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '20px',
              maxWidth: '720px',
              width: '100%',
              maxHeight: '88vh',
              overflowY: 'auto',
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
                padding: '20px 26px',
                borderBottom: '1px solid #E2E8F0',
                backgroundColor: '#F8FAFC',
                position: 'sticky',
                top: 0,
                zIndex: 2
              }}
            >
              <div>
                <div style={{ fontSize: '11px', fontWeight: '800', color: '#304FE8', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  {applicantsModalJob.company} · {applicantsModalJob.location}
                </div>
                <h3 style={{ margin: '2px 0 0', fontSize: '17.5px', fontWeight: '800', color: '#0B122F' }}>
                  {selectedApplicant ? `${selectedApplicant.name} — Applicant Profile` : `Applicants for ${applicantsModalJob.title}`}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setApplicantsModalJob(null);
                  setSelectedApplicant(null);
                }}
                style={{ background: 'none', border: 'none', color: '#64748B', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
              >
                <X size={20} />
              </button>
            </div>

            <div style={{ padding: '22px 26px' }}>
              {selectedApplicant ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                  <button
                    type="button"
                    onClick={() => setSelectedApplicant(null)}
                    style={{
                      alignSelf: 'flex-start',
                      padding: '6px 12px',
                      borderRadius: '8px',
                      border: '1px solid #E2E8F0',
                      backgroundColor: '#FFFFFF',
                      color: '#334155',
                      fontSize: '12.5px',
                      fontWeight: '700',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}
                  >
                    <ArrowLeft size={14} /> Back to All Applicants
                  </button>

                  {/* Applicant Identity */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '14px', padding: '18px', borderRadius: '14px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                      <img
                        src={selectedApplicant.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=face'}
                        alt={selectedApplicant.name}
                        style={{ width: '60px', height: '60px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #E2E8F0' }}
                      />
                      <div>
                        <h4 style={{ margin: 0, fontSize: '18px', fontWeight: '800', color: '#0B122F' }}>
                          {selectedApplicant.name}
                        </h4>
                        <div style={{ fontSize: '13px', fontWeight: '700', color: '#304FE8', marginTop: '2px' }}>
                          {selectedApplicant.jisLevel || 'JIS Apprentice'} · {selectedApplicant.track}
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '6px', fontSize: '12px', color: '#64748B' }}>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            <Mail size={12} /> {selectedApplicant.email}
                          </span>
                          {selectedApplicant.phone && (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                              <Phone size={12} /> {selectedApplicant.phone}
                            </span>
                          )}
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            <MapPin size={12} /> {selectedApplicant.location}
                          </span>
                        </div>
                      </div>
                    </div>

                    <span
                      style={{
                        fontSize: '11.5px',
                        fontWeight: '800',
                        padding: '5px 12px',
                        borderRadius: '999px',
                        backgroundColor:
                          selectedApplicant.status === 'Shortlisted' || selectedApplicant.status === 'Interview Scheduled'
                            ? '#ECFDF5'
                            : selectedApplicant.status === 'Rejected'
                            ? '#FEF2F2'
                            : '#EEF2FF',
                        color:
                          selectedApplicant.status === 'Shortlisted' || selectedApplicant.status === 'Interview Scheduled'
                            ? '#059669'
                            : selectedApplicant.status === 'Rejected'
                            ? '#DC2626'
                            : '#304FE8'
                      }}
                    >
                      {selectedApplicant.status || 'Under Review'}
                    </span>
                  </div>

                  {/* Metrics */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
                    <div style={{ padding: '14px', borderRadius: '12px', border: '1px solid #E2E8F0', backgroundColor: '#F8FAFC', textAlign: 'center' }}>
                      <div style={{ fontSize: '11px', fontWeight: '800', color: '#64748B' }}>JIS SCORE</div>
                      <div style={{ fontSize: '20px', fontWeight: '800', color: '#059669', marginTop: '4px' }}>{selectedApplicant.jisScore || '95.0%'}</div>
                    </div>
                    <div style={{ padding: '14px', borderRadius: '12px', border: '1px solid #E2E8F0', backgroundColor: '#F8FAFC', textAlign: 'center' }}>
                      <div style={{ fontSize: '11px', fontWeight: '800', color: '#64748B' }}>LAB HOURS</div>
                      <div style={{ fontSize: '20px', fontWeight: '800', color: '#0B122F', marginTop: '4px' }}>{selectedApplicant.labHours || '120 hrs'}</div>
                    </div>
                    <div style={{ padding: '14px', borderRadius: '12px', border: '1px solid #E2E8F0', backgroundColor: '#F8FAFC', textAlign: 'center' }}>
                      <div style={{ fontSize: '11px', fontWeight: '800', color: '#64748B' }}>CERTIFICATES</div>
                      <div style={{ fontSize: '20px', fontWeight: '800', color: '#304FE8', marginTop: '4px' }}>{selectedApplicant.certsCount ?? 2}</div>
                    </div>
                  </div>

                  {/* Verified Trade Skills */}
                  {selectedApplicant.skills && selectedApplicant.skills.length > 0 && (
                    <div style={{ padding: '16px', borderRadius: '12px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF' }}>
                      <div style={{ fontSize: '11.5px', fontWeight: '800', color: '#64748B', textTransform: 'uppercase', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Award size={14} color="#304FE8" /> Verified Trade Skills
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                        {selectedApplicant.skills.map((skill) => (
                          <span key={skill} style={{ fontSize: '12px', fontWeight: '700', padding: '5px 11px', borderRadius: '8px', backgroundColor: '#EEF2FF', color: '#304FE8' }}>
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Bio & Cover Note */}
                  <div style={{ padding: '16px', borderRadius: '12px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF' }}>
                    <div style={{ fontSize: '11.5px', fontWeight: '800', color: '#64748B', textTransform: 'uppercase', marginBottom: '6px' }}>
                      Technical Summary
                    </div>
                    <p style={{ margin: '0 0 12px', fontSize: '13.5px', color: '#334155', lineHeight: '1.55' }}>
                      {selectedApplicant.bio || 'Verified Samurai Talent trade apprentice.'}
                    </p>
                    {selectedApplicant.coverNote && (
                      <>
                        <div style={{ fontSize: '11.5px', fontWeight: '800', color: '#64748B', textTransform: 'uppercase', marginBottom: '6px' }}>
                          Applicant Note ({selectedApplicant.appliedAt})
                        </div>
                        <div style={{ padding: '11px 14px', borderRadius: '9px', backgroundColor: '#F8FAFC', fontSize: '13px', color: '#0B122F', lineHeight: '1.5' }}>
                          "{selectedApplicant.coverNote}"
                        </div>
                      </>
                    )}
                  </div>

                  {/* Status Actions */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '10px', paddingTop: '8px', borderTop: '1px solid #E2E8F0' }}>
                    <span style={{ fontSize: '12.5px', fontWeight: '700', color: '#475569' }}>
                      Update Application Status:
                    </span>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {[
                        { label: 'Shortlist', status: 'Shortlisted', bg: '#ECFDF5', color: '#059669', border: '#A7F3D0' },
                        { label: 'Schedule Interview', status: 'Interview Scheduled', bg: '#EEF2FF', color: '#304FE8', border: '#C7D2FE' },
                        { label: 'Reject', status: 'Rejected', bg: '#FEF2F2', color: '#DC2626', border: '#FECACA' }
                      ].map((action) => (
                        <button
                          key={action.status}
                          type="button"
                          onClick={() => handleUpdateApplicationStatus(selectedApplicant, action.status)}
                          style={{
                            padding: '8px 14px',
                            borderRadius: '8px',
                            border: `1px solid ${action.border}`,
                            backgroundColor: action.bg,
                            color: action.color,
                            fontSize: '12.5px',
                            fontWeight: '700',
                            cursor: 'pointer'
                          }}
                        >
                          {action.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                (() => {
                  const jobApps = applications.filter((a) => a.jobId === applicantsModalJob.id);
                  if (jobApps.length === 0) {
                    return (
                      <div style={{ padding: '36px 20px', textAlign: 'center', color: '#64748B', fontSize: '14px' }}>
                        No applicants have applied to this job post yet.
                      </div>
                    );
                  }
                  return (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {jobApps.map((app) => (
                        <div
                          key={app.id}
                          style={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '12px',
                            padding: '14px 16px',
                            borderRadius: '12px',
                            border: '1px solid #E2E8F0',
                            backgroundColor: '#FFFFFF'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: '1 1 280px' }}>
                            <img
                              src={app.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=face'}
                              alt={app.name}
                              style={{ width: '44px', height: '44px', borderRadius: '50%', objectFit: 'cover', border: '1px solid #E2E8F0' }}
                            />
                            <div>
                              <div style={{ fontSize: '14.5px', fontWeight: '800', color: '#0B122F' }}>{app.name}</div>
                              <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>
                                {app.track} · {app.location} · JIS {app.jisScore || '95%'}
                              </div>
                              <div style={{ fontSize: '11.5px', color: '#94A3B8', marginTop: '2px' }}>
                                Applied {app.appliedAt}
                              </div>
                            </div>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <span
                              style={{
                                fontSize: '11px',
                                fontWeight: '800',
                                padding: '4px 10px',
                                borderRadius: '999px',
                                backgroundColor:
                                  app.status === 'Shortlisted' || app.status === 'Interview Scheduled'
                                    ? '#ECFDF5'
                                    : app.status === 'Rejected'
                                    ? '#FEF2F2'
                                    : '#EEF2FF',
                                color:
                                  app.status === 'Shortlisted' || app.status === 'Interview Scheduled'
                                    ? '#059669'
                                    : app.status === 'Rejected'
                                    ? '#DC2626'
                                    : '#304FE8'
                              }}
                            >
                              {app.status || 'Under Review'}
                            </span>
                            <button
                              type="button"
                              onClick={() => setSelectedApplicant(app)}
                              style={{
                                padding: '7px 14px',
                                borderRadius: '8px',
                                border: 'none',
                                backgroundColor: '#304FE8',
                                color: '#FFFFFF',
                                fontSize: '12.5px',
                                fontWeight: '700',
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '5px'
                              }}
                            >
                              <Eye size={13} /> View Profile
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })()
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
