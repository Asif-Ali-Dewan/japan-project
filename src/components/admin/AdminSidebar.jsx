import React from 'react';
import {
  LayoutDashboard,
  Award,
  Upload,
  FileCheck,
  Briefcase,
  ShieldAlert,
  Bell,
  User,
  LogOut,
  X
} from 'lucide-react';

export default function AdminSidebar({
  activeTab,
  setActiveTab,
  onLogout,
  onCloseMobile,
  pendingCertCount = 0,
  pendingContentCount = 0,
  pendingJobsCount = 0
}) {
  const menuGroups = [
    {
      title: 'Administration',
      items: [
        { id: 'dashboard', label: 'Admin Dashboard', icon: LayoutDashboard },
        { id: 'access-control', label: 'User Access Control', icon: ShieldAlert }
      ]
    },
    {
      title: 'Approvals',
      items: [
        {
          id: 'certificates',
          label: 'Certificate Approvals',
          icon: Award,
          badge: pendingCertCount > 0 ? String(pendingCertCount) : null
        },
        {
          id: 'approve-content',
          label: 'Approve Content',
          icon: FileCheck,
          badge: pendingContentCount > 0 ? String(pendingContentCount) : null
        },
        {
          id: 'approve-jobs',
          label: 'Approve Job Posts',
          icon: Briefcase,
          badge: pendingJobsCount > 0 ? String(pendingJobsCount) : null
        }
      ]
    },
    {
      title: 'Upload',
      items: [
        {
          id: 'upload-content',
          label: 'Upload Content',
          icon: Upload
        },
        {
          id: 'upload-jobs',
          label: 'Upload Job Posts',
          icon: Briefcase
        },
        {
          id: 'issue-certificates',
          label: 'Issue Certificates',
          icon: Award
        }
      ]
    },
    {
      title: 'Account & Alerts',
      items: [
        { id: 'notifications', label: 'Notifications', icon: Bell, badge: '2' },
        { id: 'profile', label: 'Admin Profile', icon: User }
      ]
    }
  ];

  return (
    <aside
      style={{
        width: 'min(280px, 85vw)',
        backgroundColor: '#FFFFFF',
        borderRight: '1px solid rgba(226, 228, 238, 0.85)',
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        maxHeight: '100dvh',
        position: 'sticky',
        top: 0,
        zIndex: 50,
        boxSizing: 'border-box',
        boxShadow: '2px 0 16px rgba(11, 18, 47, 0.02)'
      }}
    >
      {/* Brand Logo Header */}
      <div
        style={{
          padding: '22px 24px',
          borderBottom: '1px solid rgba(226, 228, 238, 0.75)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '10px',
              border: '1px solid var(--line)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: '#FFFFFF',
              padding: '5px',
              boxShadow: '0 2px 6px rgba(11, 18, 47, 0.05)'
            }}
          >
            <img
              src="/logo.png"
              alt="SAMURAI TALENT Logo"
              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
            />
          </div>
          <div>
            <div
              style={{
                fontSize: '15px',
                fontWeight: '800',
                color: 'var(--navy)',
                letterSpacing: '-0.02em',
                lineHeight: '1.2'
              }}
            >
              SAMURAI TALENT
            </div>
            <div
              style={{
                fontSize: '10px',
                fontWeight: '700',
                color: '#304FE8',
                letterSpacing: '0.06em',
                marginTop: '2px'
              }}
            >
              ADMIN PORTAL
            </div>
          </div>
        </div>

        {onCloseMobile && (
          <button
            onClick={onCloseMobile}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--muted)',
              display: 'flex',
              alignItems: 'center'
            }}
          >
            <X size={20} />
          </button>
        )}
      </div>

      {/* Navigation Links */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '20px 14px',
          display: 'flex',
          flexDirection: 'column',
          gap: '22px'
        }}
      >
        {menuGroups.map((group) => (
          <div key={group.title}>
            <div
              style={{
                fontSize: '10.5px',
                fontWeight: '700',
                color: '#94A3B8',
                letterSpacing: '0.07em',
                textTransform: 'uppercase',
                padding: '0 12px 10px'
              }}
            >
              {group.title}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      if (onCloseMobile) onCloseMobile();
                    }}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '12px 14px',
                      borderRadius: '10px',
                      border: 'none',
                      backgroundColor: isActive ? '#EEF2FF' : 'transparent',
                      color: isActive ? '#304FE8' : '#475569',
                      fontSize: '13.5px',
                      fontWeight: isActive ? '700' : '600',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                      textAlign: 'left'
                    }}
                    onMouseEnter={(e) => {
                      if (!isActive) e.currentTarget.style.backgroundColor = '#F8FAFC';
                    }}
                    onMouseLeave={(e) => {
                      if (!isActive) e.currentTarget.style.backgroundColor = 'transparent';
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '11px' }}>
                      <Icon size={17} strokeWidth={isActive ? 2.3 : 1.9} />
                      <span>{item.label}</span>
                    </div>
                    {item.badge && (
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: '700',
                          padding: '2px 8px',
                          borderRadius: '100px',
                          backgroundColor: isActive ? '#304FE8' : '#FEF2F2',
                          color: isActive ? '#FFFFFF' : '#DC2626'
                        }}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Sign Out Footer */}
      <div style={{ padding: '16px 14px', borderTop: '1px solid rgba(226, 228, 238, 0.75)' }}>
        <button
          onClick={onLogout}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '11px 14px',
            borderRadius: '10px',
            border: 'none',
            backgroundColor: 'transparent',
            color: '#64748B',
            fontSize: '13.5px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.15s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#FEF2F2';
            e.currentTarget.style.color = '#DC2626';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent';
            e.currentTarget.style.color = '#64748B';
          }}
        >
          <LogOut size={17} />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
