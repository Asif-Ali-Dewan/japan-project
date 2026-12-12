import React from 'react';
import {
  Award,
  Layers,
  ShieldAlert,
  Users,
  ArrowRight,
  CheckCircle2,
  Clock
} from 'lucide-react';

export default function AdminDashboardHome({
  onNavigate,
  pendingCertCount,
  pendingContentCount,
  publishedContentCount,
  totalUsersCount,
  restrictedUsersCount
}) {
  const kpis = [
    {
      label: 'Pending Endorsed Certificates',
      value: pendingCertCount,
      sub: 'Awaiting admin sign-off',
      icon: Award,
      bg: '#FEFCE8',
      color: '#B45309',
      tab: 'certificates'
    },
    {
      label: 'Employer Content Queue',
      value: pendingContentCount,
      sub: 'Submitted by employers',
      icon: Clock,
      bg: '#FFF7ED',
      color: '#EA580C',
      tab: 'approve-content'
    },
    {
      label: 'Published Content Units',
      value: publishedContentCount,
      sub: 'Live across all courses',
      icon: Layers,
      bg: '#EEF2FF',
      color: '#304FE8',
      tab: 'upload-content'
    },
    {
      label: 'Platform Users',
      value: totalUsersCount,
      sub: `${restrictedUsersCount} restricted / suspended`,
      icon: Users,
      bg: '#ECFDF5',
      color: '#059669',
      tab: 'access-control'
    }
  ];

  return (
    <div style={{ width: '100%', maxWidth: '100%', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Welcome Banner */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          padding: '24px 28px',
          border: '1px solid #E2E8F0',
          boxShadow: '0 2px 8px rgba(11, 18, 47, 0.03)',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px'
        }}
      >
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: '800', color: '#0B122F', margin: '0 0 4px', letterSpacing: '-0.02em' }}>
            Admin Control Center
          </h1>
          <p style={{ fontSize: '13.5px', color: '#64748B', margin: 0 }}>
            Approve endorsed certificates, moderate employer content, publish new modules, and manage user access.
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
          <button
            onClick={() => onNavigate('certificates')}
            style={{
              padding: '10px 16px',
              borderRadius: '10px',
              border: '1px solid #CBD5E1',
              backgroundColor: '#FFFFFF',
              color: '#0B122F',
              fontSize: '13px',
              fontWeight: '700',
              cursor: 'pointer'
            }}
          >
            Review Certificates
          </button>
          <button
            onClick={() => onNavigate('upload-content')}
            style={{
              padding: '10px 18px',
              borderRadius: '10px',
              border: 'none',
              backgroundColor: '#304FE8',
              color: '#FFFFFF',
              fontSize: '13px',
              fontWeight: '700',
              cursor: 'pointer'
            }}
          >
            Upload Content
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '16px' }}>
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              onClick={() => onNavigate(item.tab)}
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '16px',
                padding: '20px 22px',
                border: '1px solid #E2E8F0',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#CBD5E1';
                e.currentTarget.style.boxShadow = '0 4px 14px rgba(11, 18, 47, 0.06)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = '#E2E8F0';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                <span style={{ fontSize: '12.5px', fontWeight: '700', color: '#64748B' }}>{item.label}</span>
                <div
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '10px',
                    backgroundColor: item.bg,
                    color: item.color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <Icon size={18} />
                </div>
              </div>
              <div style={{ fontSize: '28px', fontWeight: '800', color: '#0B122F', lineHeight: '1.1' }}>
                {item.value}
              </div>
              <div style={{ fontSize: '12px', color: '#64748B', marginTop: '6px' }}>
                {item.sub}
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Governance Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '18px' }}>
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '16px',
            padding: '22px 24px',
            border: '1px solid #E2E8F0',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: '16px'
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <Award size={18} color="#B45309" />
              <h3 style={{ fontSize: '16px', fontWeight: '800', color: '#0B122F', margin: 0 }}>
                Endorsed Certificate Queue
              </h3>
            </div>
            <p style={{ fontSize: '13px', color: '#64748B', margin: 0, lineHeight: '1.5' }}>
              Verify employer-endorsed practical capstones and issue official JIS certificates to learners.
            </p>
          </div>
          <button
            onClick={() => onNavigate('certificates')}
            style={{
              alignSelf: 'flex-start',
              padding: '8px 14px',
              borderRadius: '8px',
              border: '1px solid #E2E8F0',
              backgroundColor: '#F8FAFC',
              color: '#0B122F',
              fontSize: '12.5px',
              fontWeight: '700',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            Open Approvals ({pendingCertCount}) <ArrowRight size={14} />
          </button>
        </div>

        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '16px',
            padding: '22px 24px',
            border: '1px solid #E2E8F0',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: '16px'
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <Layers size={18} color="#304FE8" />
              <h3 style={{ fontSize: '16px', fontWeight: '800', color: '#0B122F', margin: 0 }}>
                Content Moderation & Authoring
              </h3>
            </div>
            <p style={{ fontSize: '13px', color: '#64748B', margin: 0, lineHeight: '1.5' }}>
              Approve or reject training modules posted by employers, manage existing courses, or publish new content.
            </p>
          </div>
          <button
            onClick={() => onNavigate('approve-content')}
            style={{
              alignSelf: 'flex-start',
              padding: '8px 14px',
              borderRadius: '8px',
              border: '1px solid #E2E8F0',
              backgroundColor: '#F8FAFC',
              color: '#0B122F',
              fontSize: '12.5px',
              fontWeight: '700',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            Approve Content ({pendingContentCount} pending) <ArrowRight size={14} />
          </button>
        </div>

        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '16px',
            padding: '22px 24px',
            border: '1px solid #E2E8F0',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: '16px'
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <ShieldAlert size={18} color="#059669" />
              <h3 style={{ fontSize: '16px', fontWeight: '800', color: '#0B122F', margin: 0 }}>
                Manual User Access Control
              </h3>
            </div>
            <p style={{ fontSize: '13px', color: '#64748B', margin: 0, lineHeight: '1.5' }}>
              Manually add new accounts, remove users, or apply granular feature restrictions to learners and employers.
            </p>
          </div>
          <button
            onClick={() => onNavigate('access-control')}
            style={{
              alignSelf: 'flex-start',
              padding: '8px 14px',
              borderRadius: '8px',
              border: '1px solid #E2E8F0',
              backgroundColor: '#F8FAFC',
              color: '#0B122F',
              fontSize: '12.5px',
              fontWeight: '700',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            Open Access Control <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
