import React, { useState, useRef, useEffect } from 'react';
import LanguageToggle from '../LanguageToggle';
import AdminSidebar from './AdminSidebar';
import AdminDashboardHome from './AdminDashboardHome';
import CertificateApprovalsView, { INITIAL_CERT_REQUESTS } from './CertificateApprovalsView';
import AdminContentView, { INITIAL_EMPLOYER_SUBMISSIONS } from './AdminContentView';
import AdminJobsView from './AdminJobsView';
import AdminIssueCertificatesView from './AdminIssueCertificatesView';
import AccessControlView, { INITIAL_ADMIN_USERS } from './AccessControlView';
import NotificationsView from '../dashboard/NotificationsView';
import { courseContentService } from '../../data/courseContentService';
import { jobsService } from '../../data/jobsService';
import {
  Bell,
  Menu,
  LogOut,
  User,
  ChevronDown,
  ShieldCheck
} from 'lucide-react';

export default function AdminPortal({ onLogout }) {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const profileDropdownRef = useRef(null);

  // Persisted Admin State
  const [certificates, setCertificates] = useState(() => {
    try {
      const saved = localStorage.getItem('samurai_admin_certs_v1');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return INITIAL_CERT_REQUESTS;
  });

  const [employerSubmissions, setEmployerSubmissions] = useState(() => {
    try {
      const saved = localStorage.getItem('samurai_admin_submissions_v1');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return INITIAL_EMPLOYER_SUBMISSIONS;
  });

  const [users, setUsers] = useState(() => {
    try {
      const saved = localStorage.getItem('samurai_admin_users_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const existingIds = new Set(parsed.map((u) => u.id));
          const missing = INITIAL_ADMIN_USERS.filter((u) => !existingIds.has(u.id));
          return [...parsed, ...missing];
        }
      }
    } catch (e) {}
    return INITIAL_ADMIN_USERS;
  });

  const [publishedContentCount, setPublishedContentCount] = useState(() => {
    const all = courseContentService.getAllMaterials();
    return Object.values(all).reduce((sum, arr) => sum + (Array.isArray(arr) ? arr.length : 0), 0);
  });

  const [pendingJobsCount, setPendingJobsCount] = useState(() =>
    jobsService.getAllJobs().filter((j) => j.status === 'Pending').length
  );

  useEffect(() => {
    try {
      localStorage.setItem('samurai_admin_certs_v1', JSON.stringify(certificates));
    } catch (e) {}
  }, [certificates]);

  useEffect(() => {
    try {
      localStorage.setItem('samurai_admin_submissions_v1', JSON.stringify(employerSubmissions));
    } catch (e) {}
  }, [employerSubmissions]);

  useEffect(() => {
    try {
      localStorage.setItem('samurai_admin_users_v1', JSON.stringify(users));
    } catch (e) {}
  }, [users]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target)) {
        setProfileDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const pendingCertCount = certificates.filter((c) => c.status === 'Pending').length;
  const pendingContentCount = employerSubmissions.filter((s) => s.status === 'Pending').length;
  const restrictedUsersCount = users.filter((u) => u.status !== 'Active').length;

  const tabTitles = {
    dashboard: 'Admin Dashboard',
    certificates: 'Certificate Approvals',
    'upload-content': 'Upload Content',
    'upload-jobs': 'Upload Job Posts',
    'issue-certificates': 'Issue Course Certificates',
    'approve-content': 'Approve Content',
    'approve-jobs': 'Approve Job Posts',
    'access-control': 'User Access Control',
    notifications: 'Notifications',
    profile: 'Admin Profile'
  };

  return (
    <div
      style={{
        display: 'flex',
        minHeight: '100vh',
        backgroundColor: '#F7F8FC',
        fontFamily: 'var(--font, system-ui, sans-serif)'
      }}
    >
      {/* Desktop Sidebar */}
      <div className="portal-desktop-sidebar">
        <AdminSidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onLogout={onLogout}
          pendingCertCount={pendingCertCount}
          pendingContentCount={pendingContentCount}
          pendingJobsCount={pendingJobsCount}
        />
      </div>

      {/* Mobile Drawer Sidebar */}
      {mobileSidebarOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1000,
            backgroundColor: 'rgba(11, 18, 47, 0.5)',
            backdropFilter: 'blur(4px)',
            display: 'flex'
          }}
          onClick={() => setMobileSidebarOpen(false)}
        >
          <div onClick={(e) => e.stopPropagation()}>
            <AdminSidebar
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              onLogout={onLogout}
              onCloseMobile={() => setMobileSidebarOpen(false)}
              pendingCertCount={pendingCertCount}
              pendingContentCount={pendingContentCount}
              pendingJobsCount={pendingJobsCount}
            />
          </div>
        </div>
      )}

      {/* Main Content */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, minHeight: '100vh' }}>
        {/* Full-width Edge-to-Edge Top Navbar */}
        <header
          className="portal-header"
          style={{
            position: 'sticky',
            top: 0,
            left: 0,
            right: 0,
            width: '100%',
            zIndex: 500,
            backgroundColor: '#FFFFFF',
            borderBottom: '1px solid #E5E7EB',
            boxShadow: '0 1px 4px rgba(0, 0, 0, 0.05)',
            padding: '12px 32px',
            boxSizing: 'border-box'
          }}
        >
          <div style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <button
                className="portal-mobile-toggle"
                onClick={() => setMobileSidebarOpen(true)}
                style={{
                  display: 'none',
                  background: 'none',
                  border: 'none',
                  color: '#0B122F',
                  cursor: 'pointer',
                  padding: '4px'
                }}
              >
                <Menu size={22} />
              </button>
              <div style={{ fontSize: '15px', fontWeight: '800', color: '#0B122F', letterSpacing: '-0.01em' }}>
                {tabTitles[activeTab] || 'Admin Dashboard'}
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <LanguageToggle />

              <button
                onClick={() => setActiveTab('notifications')}
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '50%',
                  backgroundColor: '#F8FAFC',
                  border: '1px solid #E2E8F0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  color: '#475569',
                  position: 'relative'
                }}
              >
                <Bell size={18} />
                <span style={{ position: 'absolute', top: '6px', right: '7px', width: '7px', height: '7px', borderRadius: '50%', backgroundColor: '#EF4444' }} />
              </button>

              <div ref={profileDropdownRef} style={{ position: 'relative' }}>
                <button
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '5px 14px 5px 8px',
                    borderRadius: '100px',
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #E2E8F0',
                    cursor: 'pointer'
                  }}
                >
                  <div
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      backgroundColor: '#304FE8',
                      color: '#FFFFFF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: '800',
                      fontSize: '13px'
                    }}
                  >
                    AD
                  </div>
                  <div className="portal-user-name" style={{ textAlign: 'left', lineHeight: '1.2' }}>
                    <div style={{ fontSize: '13px', fontWeight: '800', color: '#0B122F' }}>System Admin</div>
                    <div style={{ fontSize: '10.5px', color: '#687588', fontWeight: '600' }}>Admin</div>
                  </div>
                  <ChevronDown size={14} style={{ color: '#687588' }} />
                </button>

                {profileDropdownOpen && (
                  <div
                    style={{
                      position: 'absolute',
                      right: 0,
                      top: 'calc(100% + 8px)',
                      width: '250px',
                      backgroundColor: '#FFFFFF',
                      borderRadius: '16px',
                      padding: '12px',
                      boxShadow: '0 20px 40px rgba(11, 18, 47, 0.12)',
                      border: '1px solid #E2E8F0',
                      zIndex: 600
                    }}
                  >
                    <div style={{ padding: '8px 12px 12px', borderBottom: '1px solid #E2E8F0', marginBottom: '8px' }}>
                      <div style={{ fontSize: '14px', fontWeight: '800', color: '#0B122F' }}>System Admin</div>
                      <div style={{ fontSize: '11.5px', color: '#687588', marginTop: '2px' }}>admin@samuraitalent.io</div>
                      <div style={{ marginTop: '6px', display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '2px 8px', borderRadius: '4px', backgroundColor: '#EEF2FF', color: '#304FE8', fontSize: '10.5px', fontWeight: '700' }}>
                        <ShieldCheck size={11} /> Platform Administrator
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setActiveTab('profile');
                        setProfileDropdownOpen(false);
                      }}
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        borderRadius: '8px',
                        border: 'none',
                        backgroundColor: 'transparent',
                        color: '#4B5563',
                        fontSize: '13px',
                        fontWeight: '600',
                        cursor: 'pointer',
                        textAlign: 'left'
                      }}
                    >
                      <User size={15} /> Admin Profile
                    </button>

                    <button
                      onClick={onLogout}
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        borderRadius: '8px',
                        border: 'none',
                        backgroundColor: 'transparent',
                        color: '#DC2626',
                        fontSize: '13px',
                        fontWeight: '600',
                        cursor: 'pointer',
                        textAlign: 'left',
                        marginTop: '4px'
                      }}
                    >
                      <LogOut size={15} /> Sign Out
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Body */}
        <div className="portal-content-container" style={{ flex: 1, padding: '32px 32px 64px' }}>
          {activeTab === 'dashboard' && (
            <AdminDashboardHome
              onNavigate={(tab) => setActiveTab(tab)}
              pendingCertCount={pendingCertCount}
              pendingContentCount={pendingContentCount}
              publishedContentCount={publishedContentCount}
              totalUsersCount={users.length}
              restrictedUsersCount={restrictedUsersCount}
            />
          )}

          {activeTab === 'certificates' && (
            <CertificateApprovalsView
              certificates={certificates}
              setCertificates={setCertificates}
            />
          )}

          {activeTab === 'upload-content' && (
            <AdminContentView
              mode="upload"
              employerSubmissions={employerSubmissions}
              setEmployerSubmissions={setEmployerSubmissions}
              onPublishedCountChange={setPublishedContentCount}
            />
          )}

          {activeTab === 'upload-jobs' && (
            <AdminJobsView
              roleMode="admin-upload"
              onJobsChange={(updated) =>
                setPendingJobsCount(updated.filter((j) => j.status === 'Pending').length)
              }
            />
          )}

          {activeTab === 'issue-certificates' && (
            <AdminIssueCertificatesView />
          )}

          {activeTab === 'approve-jobs' && (
            <AdminJobsView
              roleMode="admin-approve"
              title="Approve Employer Job Posts"
              subtitle="Review job openings submitted by employers. Approved jobs go live on the Learner Portal."
              onJobsChange={(updated) =>
                setPendingJobsCount(updated.filter((j) => j.status === 'Pending').length)
              }
            />
          )}

          {activeTab === 'approve-content' && (
            <AdminContentView
              mode="approve"
              employerSubmissions={employerSubmissions}
              setEmployerSubmissions={setEmployerSubmissions}
              onPublishedCountChange={setPublishedContentCount}
            />
          )}

          {activeTab === 'access-control' && (
            <AccessControlView
              users={users}
              setUsers={setUsers}
            />
          )}

          {activeTab === 'notifications' && (
            <div style={{ width: '100%', maxWidth: '100%', margin: '0 auto' }}>
              <NotificationsView onNavigateTab={(tab) => setActiveTab(tab)} />
            </div>
          )}

          {activeTab === 'profile' && (
            <div style={{ maxWidth: '800px', margin: '0 auto' }}>
              <div style={{ backgroundColor: '#FFFFFF', borderRadius: '16px', padding: '32px', border: '1px solid #E2E8F0' }}>
                <h2 style={{ fontSize: '20px', fontWeight: '800', color: '#0B122F', margin: '0 0 8px' }}>
                  Platform Administrator
                </h2>
                <p style={{ fontSize: '13.5px', color: '#64748B', margin: 0 }}>
                  Signed in as <strong>admin@samuraitalent.io</strong> with full permissions for certificate approvals, content moderation, and user access control.
                </p>
              </div>
            </div>
          )}
        </div>
      </main>

      <style>{`
        @media (max-width: 900px) {
          .portal-desktop-sidebar {
            display: none !important;
          }
          .portal-mobile-toggle {
            display: flex !important;
          }
          .portal-header {
            padding: 10px 16px !important;
          }
          .portal-content-container {
            padding: 20px 16px 48px !important;
          }
        }
        @media (max-width: 600px) {
          .portal-user-name {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}
