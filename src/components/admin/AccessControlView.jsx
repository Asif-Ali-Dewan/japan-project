import React, { useState, useMemo } from 'react';
import {
  ShieldAlert,
  UserPlus,
  Search,
  CheckCircle2,
  Trash2,
  SlidersHorizontal,
  X,
  Lock,
  Unlock,
  AlertTriangle,
  Check
} from 'lucide-react';

export const INITIAL_ADMIN_USERS = [
  {
    id: 'usr-1',
    userCode: 'USR-2026-101',
    name: 'Alex Morgan',
    email: 'alex.morgan@samuraitalent.io',
    role: 'Apprentice / Trainee',
    department: 'Automotive & Mechanical',
    status: 'Active',
    restrictions: [],
    note: ''
  },
  {
    id: 'usr-2',
    userCode: 'USR-2026-102',
    name: 'Kenji Takahashi',
    email: 'kenji.takahashi@toyota-denso.org',
    role: 'Employer',
    department: 'Automotive & Mechanical',
    status: 'Active',
    restrictions: [],
    note: ''
  },
  {
    id: 'usr-3',
    userCode: 'USR-2026-103',
    name: 'Marcus Vance',
    email: 'm.vance@samuraitalent.io',
    role: 'Apprentice / Trainee',
    department: 'HVAC & Refrigeration',
    status: 'Active',
    restrictions: [],
    note: ''
  },
  {
    id: 'usr-4',
    userCode: 'USR-2026-104',
    name: 'Daiki Watanabe',
    email: 'daiki.w@daikin-tech.jp',
    role: 'Employer',
    department: 'HVAC & Refrigeration',
    status: 'Restricted',
    restrictions: ['Block Content Posting'],
    note: 'Pending quarterly JIS instructor audit.'
  },
  {
    id: 'usr-5',
    userCode: 'USR-2026-105',
    name: 'Tariq Al-Mansoor',
    email: 't.almansoor@samuraitalent.io',
    role: 'Apprentice / Trainee',
    department: 'Automotive & Mechanical',
    status: 'Suspended',
    restrictions: ['Block PDF & Manual Downloads', 'Block Live Workshops', 'Block Certificate Claims'],
    note: 'Account suspended manually by Admin.'
  }
];

const RESTRICTION_OPTIONS = [
  'Block PDF & Manual Downloads',
  'Block Live Workshops',
  'Block Certificate Claims',
  'Block Content Posting'
];

export default function AccessControlView({ users, setUsers }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Add User Modal
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState('Apprentice / Trainee');
  const [newDepartment, setNewDepartment] = useState('Automotive & Mechanical');
  const [newStatus, setNewStatus] = useState('Active');

  // Restrict User Modal
  const [restrictingUser, setRestrictingUser] = useState(null);
  const [draftStatus, setDraftStatus] = useState('Active');
  const [draftRestrictions, setDraftRestrictions] = useState([]);
  const [draftNote, setDraftNote] = useState('');

  const [toastMessage, setToastMessage] = useState('');

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.userCode.toLowerCase().includes(q);
      const matchesRole = roleFilter === 'All' || u.role === roleFilter;
      const matchesStatus = statusFilter === 'All' || u.status === statusFilter;
      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, searchQuery, roleFilter, statusFilter]);

  const handleAddUser = (e) => {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim()) return;

    const cleanEmail = newEmail.trim().toLowerCase();
    const internalRole = newRole === 'Employer' ? 'instructor' : 'student';

    // Register in localStorage auth map so the user can actually log in with this role
    try {
      const stored = localStorage.getItem('samurai_registered_accounts');
      const accounts = stored ? JSON.parse(stored) : {};
      accounts[cleanEmail] = internalRole;
      localStorage.setItem('samurai_registered_accounts', JSON.stringify(accounts));
    } catch (err) {
      console.error(err);
    }

    const newUser = {
      id: `usr-${Date.now()}`,
      userCode: `USR-2026-${Math.floor(200 + Math.random() * 799)}`,
      name: newName.trim(),
      email: cleanEmail,
      role: newRole,
      department: newDepartment,
      status: newStatus,
      restrictions: newStatus === 'Active' ? [] : ['Block Certificate Claims'],
      note: ''
    };

    setUsers((prev) => [newUser, ...prev]);
    setIsAddModalOpen(false);
    setNewName('');
    setNewEmail('');
    setNewRole('Apprentice / Trainee');
    setNewStatus('Active');
    triggerToast(`Manually added ${newUser.name} (${newUser.role}).`);
  };

  const handleRemoveUser = (user) => {
    setUsers((prev) => prev.filter((u) => u.id !== user.id));
    try {
      const stored = localStorage.getItem('samurai_registered_accounts');
      if (stored) {
        const accounts = JSON.parse(stored);
        delete accounts[user.email.toLowerCase()];
        localStorage.setItem('samurai_registered_accounts', JSON.stringify(accounts));
      }
    } catch (err) {
      console.error(err);
    }
    triggerToast(`Removed user ${user.name}.`);
  };

  const openRestrictModal = (user) => {
    setRestrictingUser(user);
    setDraftStatus(user.status);
    setDraftRestrictions([...(user.restrictions || [])]);
    setDraftNote(user.note || '');
  };

  const toggleRestriction = (item) => {
    if (draftStatus === 'Suspended') return;
    setDraftRestrictions((prev) => {
      const next = prev.includes(item) ? prev.filter((r) => r !== item) : [...prev, item];
      if (next.length > 0 && draftStatus === 'Active') {
        setDraftStatus('Restricted');
      } else if (next.length === 0 && draftStatus === 'Restricted') {
        setDraftStatus('Active');
      }
      return next;
    });
  };

  const handleSaveRestrictions = () => {
    if (!restrictingUser) return;
    setUsers((prev) =>
      prev.map((u) =>
        u.id === restrictingUser.id
          ? {
              ...u,
              status: draftStatus,
              restrictions: draftStatus === 'Active' ? [] : draftRestrictions,
              note: draftNote.trim()
            }
          : u
      )
    );
    triggerToast(`Updated access controls for ${restrictingUser.name} (${draftStatus}).`);
    setRestrictingUser(null);
  };

  const getStatusBadge = (status) => {
    if (status === 'Active') return { bg: '#ECFDF5', color: '#059669' };
    if (status === 'Restricted') return { bg: '#FFF7ED', color: '#EA580C' };
    return { bg: '#FEF2F2', color: '#DC2626' };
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
            User Access Control
          </h1>
          <p style={{ fontSize: '13.5px', color: '#64748B', margin: 0 }}>
            Manually add new users, remove accounts, or apply granular access restrictions across learners and employers.
          </p>
        </div>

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
          <UserPlus size={16} /> Add User Manually
        </button>
      </div>

      {/* Filters */}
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
            placeholder="Search user name, email, or user ID..."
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

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            style={{ padding: '9px 12px', borderRadius: '10px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', fontSize: '13px', fontWeight: '600' }}
          >
            <option value="All">All Roles</option>
            <option value="Apprentice / Trainee">Apprentice / Trainee</option>
            <option value="Employer">Employer</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{ padding: '9px 12px', borderRadius: '10px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', fontSize: '13px', fontWeight: '600' }}
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Restricted">Restricted</option>
            <option value="Suspended">Suspended</option>
          </select>
        </div>
      </div>

      {/* User Access Table */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          border: '1px solid #E2E8F0',
          overflow: 'hidden'
        }}
      >
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '860px' }}>
            <thead>
              <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
                <th style={{ padding: '14px 20px', fontSize: '11.5px', fontWeight: '800', color: '#475569', textTransform: 'uppercase' }}>User</th>
                <th style={{ padding: '14px 16px', fontSize: '11.5px', fontWeight: '800', color: '#475569', textTransform: 'uppercase' }}>Role</th>
                <th style={{ padding: '14px 16px', fontSize: '11.5px', fontWeight: '800', color: '#475569', textTransform: 'uppercase' }}>Status</th>
                <th style={{ padding: '14px 16px', fontSize: '11.5px', fontWeight: '800', color: '#475569', textTransform: 'uppercase' }}>Active Restrictions</th>
                <th style={{ padding: '14px 20px', fontSize: '11.5px', fontWeight: '800', color: '#475569', textTransform: 'uppercase', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((u, idx) => {
                const badge = getStatusBadge(u.status);
                return (
                  <tr key={u.id} style={{ borderBottom: idx === filteredUsers.length - 1 ? 'none' : '1px solid #F1F5F9' }}>
                    <td style={{ padding: '15px 20px' }}>
                      <div style={{ fontSize: '14px', fontWeight: '800', color: '#0B122F' }}>{u.name}</div>
                      <div style={{ fontSize: '12px', color: '#64748B' }}>{u.userCode} · {u.email}</div>
                    </td>
                    <td style={{ padding: '15px 16px' }}>
                      <span style={{ fontSize: '12px', fontWeight: '700', padding: '3px 9px', borderRadius: '6px', backgroundColor: u.role === 'Employer' ? '#EEF2FF' : '#F1F5F9', color: u.role === 'Employer' ? '#304FE8' : '#334155' }}>
                        {u.role}
                      </span>
                    </td>
                    <td style={{ padding: '15px 16px' }}>
                      <span
                        style={{
                          fontSize: '11.5px',
                          fontWeight: '700',
                          padding: '4px 10px',
                          borderRadius: '100px',
                          backgroundColor: badge.bg,
                          color: badge.color,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px'
                        }}
                      >
                        {u.status === 'Active' ? <Unlock size={12} /> : <Lock size={12} />}
                        {u.status}
                      </span>
                    </td>
                    <td style={{ padding: '15px 16px' }}>
                      {(!u.restrictions || u.restrictions.length === 0) ? (
                        <span style={{ fontSize: '12px', color: '#94A3B8' }}>None (Full Access)</span>
                      ) : (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', maxWidth: '250px' }}>
                          {u.restrictions.map((r) => (
                            <span key={r} style={{ fontSize: '11px', fontWeight: '700', padding: '2px 7px', borderRadius: '5px', backgroundColor: '#FEF2F2', color: '#DC2626' }}>
                              {r}
                            </span>
                          ))}
                        </div>
                      )}
                    </td>
                    <td style={{ padding: '15px 20px', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '8px' }}>
                        <button
                          onClick={() => openRestrictModal(u)}
                          style={{
                            padding: '7px 12px',
                            borderRadius: '8px',
                            border: '1px solid rgba(48, 79, 232, 0.25)',
                            backgroundColor: '#EEF2FF',
                            color: '#304FE8',
                            fontSize: '12px',
                            fontWeight: '700',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px'
                          }}
                        >
                          <SlidersHorizontal size={13} /> Restrict / Edit
                        </button>
                        <button
                          onClick={() => handleRemoveUser(u)}
                          title="Remove user"
                          style={{
                            padding: '7px 10px',
                            borderRadius: '8px',
                            border: '1px solid #FECACA',
                            backgroundColor: '#FEF2F2',
                            color: '#DC2626',
                            fontSize: '12px',
                            fontWeight: '700',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px'
                          }}
                        >
                          <Trash2 size={13} /> Remove
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* ADD USER MODAL */}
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
              maxWidth: '480px',
              width: '100%',
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.28)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ padding: '20px 24px', borderBottom: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#F8FAFC' }}>
              <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#0B122F', margin: 0 }}>Add User Manually</h3>
              <button onClick={() => setIsAddModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleAddUser} style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#0B122F', marginBottom: '5px' }}>Full Name</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Hana Sato"
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#0B122F', marginBottom: '5px' }}>Email Address</label>
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="hana.sato@company.jp"
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#0B122F', marginBottom: '5px' }}>Role</label>
                  <select
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value)}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13px', backgroundColor: '#FFFFFF', boxSizing: 'border-box' }}
                  >
                    <option value="Apprentice / Trainee">Apprentice / Trainee</option>
                    <option value="Employer">Employer</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#0B122F', marginBottom: '5px' }}>Initial Status</label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13px', backgroundColor: '#FFFFFF', boxSizing: 'border-box' }}
                  >
                    <option value="Active">Active</option>
                    <option value="Restricted">Restricted</option>
                  </select>
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#0B122F', marginBottom: '5px' }}>Trade / Department</label>
                <select
                  value={newDepartment}
                  onChange={(e) => setNewDepartment(e.target.value)}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13px', backgroundColor: '#FFFFFF', boxSizing: 'border-box' }}
                >
                  <option value="Automotive & Mechanical">Automotive & Mechanical</option>
                  <option value="HVAC & Refrigeration">HVAC & Refrigeration</option>
                  <option value="Welding & Metallurgy">Welding & Metallurgy</option>
                  <option value="Electrical & Automation">Electrical & Automation</option>
                </select>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
                <button type="button" onClick={() => setIsAddModalOpen(false)} style={{ padding: '10px 18px', borderRadius: '8px', border: 'none', backgroundColor: '#F1F5F9', color: '#334155', fontSize: '13px', fontWeight: '700', cursor: 'pointer' }}>
                  Cancel
                </button>
                <button type="submit" style={{ padding: '10px 20px', borderRadius: '8px', border: 'none', backgroundColor: '#304FE8', color: '#FFFFFF', fontSize: '13px', fontWeight: '700', cursor: 'pointer' }}>
                  Add User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* RESTRICT USER MODAL */}
      {restrictingUser && (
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
          onClick={() => setRestrictingUser(null)}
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
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#0B122F', margin: 0 }}>Restrict User Access</h3>
                <div style={{ fontSize: '12.5px', color: '#64748B' }}>{restrictingUser.name} ({restrictingUser.role})</div>
              </div>
              <button onClick={() => setRestrictingUser(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}>
                <X size={20} />
              </button>
            </div>

            <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px', maxHeight: '78vh', overflowY: 'auto' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '800', color: '#0B122F', marginBottom: '8px' }}>Account Status</label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {[
                    {
                      id: 'Active',
                      title: 'Active',
                      desc: 'Full access to all courses, workshops, downloads, and certificates.',
                      border: '#10B981',
                      bg: '#ECFDF5',
                      color: '#047857',
                      dot: '#10B981'
                    },
                    {
                      id: 'Restricted',
                      title: 'Restricted',
                      desc: 'User can still log in, but only the features checked below are blocked.',
                      border: '#F59E0B',
                      bg: '#FFFBEB',
                      color: '#B45309',
                      dot: '#F59E0B'
                    },
                    {
                      id: 'Suspended',
                      title: 'Suspended',
                      desc: 'Complete account lockout — user cannot log in or access any portal.',
                      border: '#DC2626',
                      bg: '#FEF2F2',
                      color: '#B91C1C',
                      dot: '#DC2626'
                    }
                  ].map((st) => {
                    const selected = draftStatus === st.id;
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => {
                          setDraftStatus(st.id);
                          if (st.id === 'Active') setDraftRestrictions([]);
                        }}
                        style={{
                          width: '100%',
                          padding: '11px 14px',
                          borderRadius: '10px',
                          border: selected ? `1.5px solid ${st.border}` : '1px solid #E2E8F0',
                          backgroundColor: selected ? st.bg : '#FFFFFF',
                          textAlign: 'left',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: '10px',
                          transition: 'all 0.15s ease'
                        }}
                      >
                        <span
                          style={{
                            width: '10px',
                            height: '10px',
                            borderRadius: '50%',
                            backgroundColor: selected ? st.dot : '#CBD5E1',
                            marginTop: '4px',
                            flexShrink: 0
                          }}
                        />
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: '13px', fontWeight: '800', color: selected ? st.color : '#0B122F' }}>
                            {st.title}
                          </div>
                          <div style={{ fontSize: '12px', color: selected ? st.color : '#64748B', marginTop: '2px', lineHeight: '1.4' }}>
                            {st.desc}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <label style={{ fontSize: '12.5px', fontWeight: '800', color: '#0B122F', margin: 0 }}>
                    Manual Feature Restrictions
                  </label>
                  <span style={{ fontSize: '11px', fontWeight: '600', color: '#64748B' }}>
                    {draftStatus === 'Suspended'
                      ? 'Disabled while Suspended'
                      : 'Select features to block (auto-sets Restricted)'}
                  </span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', opacity: draftStatus === 'Suspended' ? 0.5 : 1, pointerEvents: draftStatus === 'Suspended' ? 'none' : 'auto' }}>
                  {RESTRICTION_OPTIONS.map((opt) => {
                    const checked = draftRestrictions.includes(opt);
                    return (
                      <div
                        key={opt}
                        onClick={() => toggleRestriction(opt)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '10px 14px',
                          borderRadius: '10px',
                          border: checked ? '1.5px solid #DC2626' : '1px solid #E2E8F0',
                          backgroundColor: checked ? '#FEF2F2' : '#FFFFFF',
                          cursor: 'pointer'
                        }}
                      >
                        <span style={{ fontSize: '13px', fontWeight: '700', color: '#0B122F' }}>{opt}</span>
                        <div
                          style={{
                            width: '18px',
                            height: '18px',
                            borderRadius: '5px',
                            backgroundColor: checked ? '#DC2626' : '#FFFFFF',
                            border: checked ? 'none' : '1.5px solid #CBD5E1',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#FFFFFF'
                          }}
                        >
                          {checked && <Check size={12} strokeWidth={3} />}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '800', color: '#0B122F', marginBottom: '6px' }}>Admin Note</label>
                <input
                  type="text"
                  value={draftNote}
                  onChange={(e) => setDraftNote(e.target.value)}
                  placeholder="Reason for restriction..."
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '4px' }}>
                <button type="button" onClick={() => setRestrictingUser(null)} style={{ padding: '10px 18px', borderRadius: '8px', border: 'none', backgroundColor: '#F1F5F9', color: '#334155', fontSize: '13px', fontWeight: '700', cursor: 'pointer' }}>
                  Cancel
                </button>
                <button type="button" onClick={handleSaveRestrictions} style={{ padding: '10px 20px', borderRadius: '8px', border: 'none', backgroundColor: '#304FE8', color: '#FFFFFF', fontSize: '13px', fontWeight: '700', cursor: 'pointer' }}>
                  Save Access Rules
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
