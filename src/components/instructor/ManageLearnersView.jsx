import React, { useState, useEffect, useMemo } from 'react';
import {
  Users,
  UserPlus,
  Search,
  ShieldCheck,
  BookOpen,
  Video,
  FileText,
  ClipboardCheck,
  CheckCircle2,
  X,
  Lock,
  Unlock,
  SlidersHorizontal,
  Trash2,
  Check,
  AlertCircle,
  Send
} from 'lucide-react';

const AVAILABLE_COURSES = [
  {
    id: 'crs-1',
    title: 'Automotive Diagnostic Specialist & OBD-II Mastery',
    category: 'Automotive & Mechanical'
  },
  {
    id: 'crs-2',
    title: 'Commercial HVAC & Inverter Heat Pump Systems',
    category: 'HVAC & Refrigeration'
  },
  {
    id: 'crs-3',
    title: 'Hydraulic Pipework & JIS Low-Hydrogen Welding',
    category: 'Welding & Metallurgy'
  },
  {
    id: 'crs-4',
    title: 'Industrial Automation & Precision Electrical Systems',
    category: 'Electrical & Automation'
  }
];

const CONTENT_TYPES = [
  {
    id: 'video',
    label: 'Video Workshops & Lab Recordings',
    shortLabel: 'Video Labs',
    icon: Video
  },
  {
    id: 'pdf',
    label: 'Official JIS PDF Manuals & Blueprints',
    shortLabel: 'JIS PDFs',
    icon: FileText
  },
  {
    id: 'text',
    label: 'Theory & Safety Guides',
    shortLabel: 'Theory Guides',
    icon: BookOpen
  },
  {
    id: 'assignment',
    label: 'Capstone Assignments & Exams',
    shortLabel: 'Capstones',
    icon: ClipboardCheck
  }
];

const INITIAL_EMPLOYEES = [
  {
    id: 'emp-1',
    employeeCode: 'EMP-2026-014',
    name: 'Alex Morgan',
    email: 'alex.morgan@toyota-denso.jp',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&h=120&q=80',
    department: 'Automotive & Mechanical',
    roleTitle: 'Senior Diagnostic Technician',
    learnerType: 'Company Employee',
    status: 'Active',
    allowedCourses: ['crs-1', 'crs-4'],
    allowedContentTypes: ['video', 'pdf', 'text', 'assignment']
  },
  {
    id: 'emp-2',
    employeeCode: 'EMP-2026-028',
    name: 'Marcus Vance',
    email: 'm.vance@daikin-tech.jp',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&h=120&q=80',
    department: 'HVAC & Refrigeration',
    roleTitle: 'Field HVAC Specialist',
    learnerType: 'Company Employee',
    status: 'Active',
    allowedCourses: ['crs-2'],
    allowedContentTypes: ['video', 'pdf', 'text']
  },
  {
    id: 'emp-3',
    employeeCode: 'EMP-2026-041',
    name: 'Kenzo Shiraishi',
    email: 'kenzo.s@komatsu-ind.jp',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&h=120&q=80',
    department: 'Welding & Metallurgy',
    roleTitle: 'Plant Fabrication Lead',
    learnerType: 'Company Employee',
    status: 'Active',
    allowedCourses: ['crs-3', 'crs-4'],
    allowedContentTypes: ['video', 'pdf', 'text', 'assignment']
  },
  {
    id: 'emp-4',
    employeeCode: 'EMP-2026-053',
    name: 'Elena Rostova',
    email: 'e.rostova@panasonic-energy.jp',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&h=120&q=80',
    department: 'Electrical & Automation',
    roleTitle: 'Junior Assembly Trainee',
    learnerType: 'Normal Learner',
    status: 'Active',
    allowedCourses: ['crs-4'],
    allowedContentTypes: ['pdf', 'text']
  },
  {
    id: 'emp-5',
    employeeCode: 'EMP-2026-067',
    name: 'Tariq Al-Mansoor',
    email: 't.almansoor@toyota-denso.jp',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=120&h=120&q=80',
    department: 'Automotive & Mechanical',
    roleTitle: 'Apprentice Mechanic',
    learnerType: 'Normal Learner',
    status: 'Suspended',
    allowedCourses: ['crs-1'],
    allowedContentTypes: ['text']
  }
];

const STORAGE_KEY = 'samurai_employer_managed_learners_v1';

export default function ManageLearnersView() {
  const [employees, setEmployees] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error(e);
    }
    return INITIAL_EMPLOYEES;
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [learnerTypeFilter, setLearnerTypeFilter] = useState('All');

  // Invite Modal state
  const [invitingEmployee, setInvitingEmployee] = useState(null);
  const [inviteTargetType, setInviteTargetType] = useState('Course');
  const [inviteTargetName, setInviteTargetName] = useState(AVAILABLE_COURSES[0].title);

  // Access Control Modal state
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [draftCourses, setDraftCourses] = useState([]);
  const [draftContentTypes, setDraftContentTypes] = useState([]);
  const [draftStatus, setDraftStatus] = useState('Active');

  // Add Employee Modal state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newDepartment, setNewDepartment] = useState('Automotive & Mechanical');
  const [newRoleTitle, setNewRoleTitle] = useState('');
  const [newCourses, setNewCourses] = useState(['crs-1']);
  const [newContentTypes, setNewContentTypes] = useState(['video', 'pdf', 'text']);

  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(employees));
    } catch (e) {
      console.error(e);
    }
  }, [employees]);

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const filteredEmployees = useMemo(() => {
    return employees.filter((emp) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        emp.name.toLowerCase().includes(q) ||
        emp.email.toLowerCase().includes(q) ||
        emp.employeeCode.toLowerCase().includes(q) ||
        emp.roleTitle.toLowerCase().includes(q);

      const matchesDept = departmentFilter === 'All' || emp.department === departmentFilter;
      const matchesStatus = statusFilter === 'All' || emp.status === statusFilter;
      const empType = emp.learnerType || 'Company Employee';
      const matchesType = learnerTypeFilter === 'All' || empType === learnerTypeFilter;
      return matchesSearch && matchesDept && matchesStatus && matchesType;
    });
  }, [employees, searchQuery, departmentFilter, statusFilter, learnerTypeFilter]);

  // Open Access Control Modal
  const openAccessModal = (emp) => {
    setEditingEmployee(emp);
    setDraftCourses([...emp.allowedCourses]);
    setDraftContentTypes([...emp.allowedContentTypes]);
    setDraftStatus(emp.status);
  };

  const toggleDraftCourse = (courseId) => {
    setDraftCourses((prev) =>
      prev.includes(courseId) ? prev.filter((id) => id !== courseId) : [...prev, courseId]
    );
  };

  const toggleDraftContentType = (typeId) => {
    setDraftContentTypes((prev) =>
      prev.includes(typeId) ? prev.filter((id) => id !== typeId) : [...prev, typeId]
    );
  };

  const applyAccessPreset = (preset) => {
    if (preset === 'full') {
      setDraftCourses(AVAILABLE_COURSES.map((c) => c.id));
      setDraftContentTypes(CONTENT_TYPES.map((t) => t.id));
    } else if (preset === 'manuals-only') {
      setDraftContentTypes(['pdf', 'text']);
    } else if (preset === 'no-exams') {
      setDraftContentTypes(['video', 'pdf', 'text']);
    }
  };

  const handleSaveAccess = () => {
    if (!editingEmployee) return;
    setEmployees((prev) =>
      prev.map((emp) =>
        emp.id === editingEmployee.id
          ? {
              ...emp,
              status: draftStatus,
              allowedCourses: draftCourses,
              allowedContentTypes: draftContentTypes
            }
          : emp
      )
    );
    triggerToast(`Updated course & content access for ${editingEmployee.name}.`);
    setEditingEmployee(null);
  };

  const handleQuickToggleStatus = (empId) => {
    setEmployees((prev) =>
      prev.map((emp) => {
        if (emp.id !== empId) return emp;
        const nextStatus = emp.status === 'Active' ? 'Suspended' : 'Active';
        triggerToast(`${emp.name} is now ${nextStatus}.`);
        return { ...emp, status: nextStatus };
      })
    );
  };

  const handleRemoveEmployee = (emp) => {
    setEmployees((prev) => prev.filter((e) => e.id !== emp.id));
    triggerToast(`Removed ${emp.name} from company learners.`);
  };

  const handleAddEmployee = (e) => {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim()) return;
    const newEmp = {
      id: `emp-${Date.now()}`,
      employeeCode: `EMP-2026-0${Math.floor(70 + Math.random() * 29)}`,
      name: newName.trim(),
      email: newEmail.trim(),
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&h=120&q=80',
      department: newDepartment,
      roleTitle: newRoleTitle.trim() || 'Technical Apprentice',
      status: 'Active',
      allowedCourses: newCourses,
      allowedContentTypes: newContentTypes
    };
    setEmployees((prev) => [newEmp, ...prev]);
    setIsAddModalOpen(false);
    setNewName('');
    setNewEmail('');
    setNewRoleTitle('');
    setNewCourses(['crs-1']);
    setNewContentTypes(['video', 'pdf', 'text']);
    triggerToast(`Added ${newEmp.name} and assigned course permissions.`);
  };

  const activeCount = employees.filter((e) => e.status === 'Active').length;
  const restrictedCount = employees.filter(
    (e) => e.allowedContentTypes.length < CONTENT_TYPES.length || e.allowedCourses.length < AVAILABLE_COURSES.length
  ).length;

  return (
    <div style={{ width: '100%', maxWidth: '100%', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Toast Notification */}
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
            border: '1px solid rgba(255, 255, 255, 0.1)'
          }}
        >
          <CheckCircle2 size={18} color="#10B981" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Header */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          padding: '22px 26px',
          border: '1px solid #E2E8F0',
          boxShadow: '0 2px 8px rgba(11, 18, 47, 0.03)'
        }}
      >
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: '800', color: '#0B122F', margin: '0 0 4px', letterSpacing: '-0.02em' }}>
            Manage Employees & Learners
          </h1>
          <p style={{ fontSize: '13.5px', color: '#64748B', margin: 0 }}>
            Control employee accounts, assign trade courses, and restrict which content types each learner can view.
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
            gap: '8px',
            boxShadow: '0 2px 10px rgba(48, 79, 232, 0.25)',
            transition: 'all 0.15s ease'
          }}
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#233EC8')}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#304FE8')}
        >
          <UserPlus size={16} /> Add Employee / Learner
        </button>
      </div>

      {/* 3 Clean Summary KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '16px',
            padding: '20px 24px',
            border: '1px solid #E2E8F0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <div>
            <div style={{ fontSize: '12.5px', fontWeight: '700', color: '#64748B' }}>Total Employees</div>
            <div style={{ fontSize: '28px', fontWeight: '800', color: '#0B122F', marginTop: '4px' }}>
              {employees.length}
            </div>
          </div>
          <div style={{ width: '42px', height: '42px', borderRadius: '12px', backgroundColor: '#EEF2FF', color: '#304FE8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Users size={20} />
          </div>
        </div>

        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '16px',
            padding: '20px 24px',
            border: '1px solid #E2E8F0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <div>
            <div style={{ fontSize: '12.5px', fontWeight: '700', color: '#64748B' }}>Active Learners</div>
            <div style={{ fontSize: '28px', fontWeight: '800', color: '#059669', marginTop: '4px' }}>
              {activeCount}
            </div>
          </div>
          <div style={{ width: '42px', height: '42px', borderRadius: '12px', backgroundColor: '#ECFDF5', color: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <CheckCircle2 size={20} />
          </div>
        </div>

        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '16px',
            padding: '20px 24px',
            border: '1px solid #E2E8F0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <div>
            <div style={{ fontSize: '12.5px', fontWeight: '700', color: '#64748B' }}>Custom Access Policies</div>
            <div style={{ fontSize: '28px', fontWeight: '800', color: '#0B122F', marginTop: '4px' }}>
              {restrictedCount}
            </div>
          </div>
          <div style={{ width: '42px', height: '42px', borderRadius: '12px', backgroundColor: '#FFF7ED', color: '#EA580C', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ShieldCheck size={20} />
          </div>
        </div>
      </div>

      {/* Search & Filters */}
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
            placeholder="Search employee name, ID, email, or role..."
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

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px' }}>
          <select
            value={learnerTypeFilter}
            onChange={(e) => setLearnerTypeFilter(e.target.value)}
            style={{
              padding: '9px 12px',
              borderRadius: '10px',
              border: '1px solid #E2E8F0',
              backgroundColor: '#FFFFFF',
              color: '#0B122F',
              fontSize: '13px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            <option value="All">All Learners</option>
            <option value="Company Employee">Company Employees</option>
            <option value="Normal Learner">Normal Learners</option>
          </select>

          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            style={{
              padding: '9px 12px',
              borderRadius: '10px',
              border: '1px solid #E2E8F0',
              backgroundColor: '#FFFFFF',
              color: '#0B122F',
              fontSize: '13px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            <option value="All">All Departments</option>
            <option value="Automotive & Mechanical">Automotive & Mechanical</option>
            <option value="HVAC & Refrigeration">HVAC & Refrigeration</option>
            <option value="Welding & Metallurgy">Welding & Metallurgy</option>
            <option value="Electrical & Automation">Electrical & Automation</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{
              padding: '9px 12px',
              borderRadius: '10px',
              border: '1px solid #E2E8F0',
              backgroundColor: '#FFFFFF',
              color: '#0B122F',
              fontSize: '13px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Suspended">Suspended</option>
          </select>
        </div>
      </div>

      {/* Employee Access Table */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          border: '1px solid #E2E8F0',
          boxShadow: '0 2px 8px rgba(11, 18, 47, 0.03)',
          overflow: 'hidden'
        }}
      >
        {filteredEmployees.length === 0 ? (
          <div style={{ padding: '48px 24px', textAlign: 'center', color: '#64748B' }}>
            No employees match your current filter.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '880px' }}>
              <thead>
                <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
                  <th style={{ padding: '14px 20px', fontSize: '11.5px', fontWeight: '800', color: '#475569', textTransform: 'uppercase' }}>
                    Employee / Learner
                  </th>
                  <th style={{ padding: '14px 16px', fontSize: '11.5px', fontWeight: '800', color: '#475569', textTransform: 'uppercase' }}>
                    Department
                  </th>
                  <th style={{ padding: '14px 16px', fontSize: '11.5px', fontWeight: '800', color: '#475569', textTransform: 'uppercase' }}>
                    Assigned Courses
                  </th>
                  <th style={{ padding: '14px 16px', fontSize: '11.5px', fontWeight: '800', color: '#475569', textTransform: 'uppercase' }}>
                    Allowed Content Types
                  </th>
                  <th style={{ padding: '14px 16px', fontSize: '11.5px', fontWeight: '800', color: '#475569', textTransform: 'uppercase' }}>
                    Status
                  </th>
                  <th style={{ padding: '14px 20px', fontSize: '11.5px', fontWeight: '800', color: '#475569', textTransform: 'uppercase', textAlign: 'right' }}>
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredEmployees.map((emp, idx) => {
                  const isActive = emp.status === 'Active';
                  return (
                    <tr
                      key={emp.id}
                      style={{
                        borderBottom: idx === filteredEmployees.length - 1 ? 'none' : '1px solid #F1F5F9',
                        transition: 'background-color 0.15s ease'
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#FAFBFD')}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#FFFFFF')}
                    >
                      {/* Employee */}
                      <td style={{ padding: '16px 20px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <img
                            src={emp.avatar}
                            alt={emp.name}
                            style={{ width: '38px', height: '38px', borderRadius: '50%', objectFit: 'cover', border: '1px solid #E2E8F0' }}
                          />
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                              <span style={{ fontSize: '14px', fontWeight: '800', color: '#0B122F' }}>{emp.name}</span>
                              <span
                                style={{
                                  fontSize: '10.5px',
                                  fontWeight: '700',
                                  padding: '2px 7px',
                                  borderRadius: '4px',
                                  backgroundColor: (emp.learnerType || 'Company Employee') === 'Company Employee' ? '#EEF2FF' : '#F1F5F9',
                                  color: (emp.learnerType || 'Company Employee') === 'Company Employee' ? '#304FE8' : '#475569'
                                }}
                              >
                                {emp.learnerType || 'Company Employee'}
                              </span>
                            </div>
                            <div style={{ fontSize: '12px', color: '#64748B' }}>
                              {emp.employeeCode} · {emp.email}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Department */}
                      <td style={{ padding: '16px 16px' }}>
                        <div style={{ fontSize: '13px', fontWeight: '700', color: '#0B122F' }}>{emp.department}</div>
                        <div style={{ fontSize: '11.5px', color: '#64748B' }}>{emp.roleTitle}</div>
                      </td>

                      {/* Assigned Courses */}
                      <td style={{ padding: '16px 16px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                          <span style={{ fontSize: '13px', fontWeight: '800', color: '#304FE8' }}>
                            {emp.allowedCourses.length} of {AVAILABLE_COURSES.length} Courses
                          </span>
                          <span style={{ fontSize: '11.5px', color: '#64748B', maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {emp.allowedCourses.length === 0
                              ? 'No courses assigned'
                              : AVAILABLE_COURSES.filter((c) => emp.allowedCourses.includes(c.id))
                                  .map((c) => c.title.split(' ')[0])
                                  .join(', ')}
                          </span>
                        </div>
                      </td>

                      {/* Allowed Content Types */}
                      <td style={{ padding: '16px 16px' }}>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', maxWidth: '230px' }}>
                          {emp.allowedContentTypes.length === 0 ? (
                            <span style={{ fontSize: '11.5px', color: '#DC2626', fontWeight: '700' }}>All Content Blocked</span>
                          ) : (
                            CONTENT_TYPES.filter((t) => emp.allowedContentTypes.includes(t.id)).map((t) => (
                              <span
                                key={t.id}
                                style={{
                                  fontSize: '11px',
                                  fontWeight: '700',
                                  padding: '3px 8px',
                                  borderRadius: '6px',
                                  backgroundColor: '#EEF2FF',
                                  color: '#304FE8'
                                }}
                              >
                                {t.shortLabel}
                              </span>
                            ))
                          )}
                        </div>
                      </td>

                      {/* Status */}
                      <td style={{ padding: '16px 16px' }}>
                        <button
                          onClick={() => handleQuickToggleStatus(emp.id)}
                          title="Click to toggle access status"
                          style={{
                            padding: '4px 10px',
                            borderRadius: '100px',
                            border: 'none',
                            backgroundColor: isActive ? '#ECFDF5' : '#FEF2F2',
                            color: isActive ? '#059669' : '#DC2626',
                            fontSize: '11.5px',
                            fontWeight: '700',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px'
                          }}
                        >
                          {isActive ? <Unlock size={12} /> : <Lock size={12} />}
                          {emp.status}
                        </button>
                      </td>

                      {/* Actions */}
                      <td style={{ padding: '16px 20px', textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                          <button
                            onClick={() => {
                              setInvitingEmployee(emp);
                              setInviteTargetType('Course');
                              setInviteTargetName(AVAILABLE_COURSES[0].title);
                            }}
                            style={{
                              padding: '7px 11px',
                              borderRadius: '8px',
                              backgroundColor: '#ECFDF5',
                              border: '1px solid rgba(5, 150, 105, 0.25)',
                              color: '#059669',
                              fontSize: '12.5px',
                              fontWeight: '700',
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '5px'
                            }}
                          >
                            <Send size={13} /> Invite
                          </button>
                          <button
                            onClick={() => openAccessModal(emp)}
                            style={{
                              padding: '7px 13px',
                              borderRadius: '8px',
                              backgroundColor: '#EEF2FF',
                              border: '1px solid rgba(48, 79, 232, 0.25)',
                              color: '#304FE8',
                              fontSize: '12.5px',
                              fontWeight: '700',
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '6px'
                            }}
                          >
                            <SlidersHorizontal size={13} /> Manage Access
                          </button>
                          <button
                            onClick={() => handleRemoveEmployee(emp)}
                            title="Remove employee"
                            style={{
                              padding: '7px',
                              borderRadius: '8px',
                              backgroundColor: '#FFFFFF',
                              border: '1px solid #E2E8F0',
                              color: '#64748B',
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center'
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = '#FEF2F2';
                              e.currentTarget.style.color = '#DC2626';
                              e.currentTarget.style.borderColor = '#FECACA';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = '#FFFFFF';
                              e.currentTarget.style.color = '#64748B';
                              e.currentTarget.style.borderColor = '#E2E8F0';
                            }}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* =================================================================== */}
      {/* MODAL 1: MANAGE COURSE & CONTENT ACCESS PER EMPLOYEE                */}
      {/* =================================================================== */}
      {editingEmployee && (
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
          onClick={() => setEditingEmployee(null)}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '20px',
              maxWidth: '640px',
              width: '100%',
              maxHeight: '90vh',
              overflowY: 'auto',
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.28)',
              border: '1px solid #E2E8F0'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div
              style={{
                padding: '22px 26px',
                borderBottom: '1px solid #E2E8F0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                backgroundColor: '#F8FAFC'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <img
                  src={editingEmployee.avatar}
                  alt={editingEmployee.name}
                  style={{ width: '42px', height: '42px', borderRadius: '50%', objectFit: 'cover' }}
                />
                <div>
                  <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#0B122F', margin: 0 }}>
                    Course & Content Permissions
                  </h3>
                  <div style={{ fontSize: '12.5px', color: '#64748B' }}>
                    {editingEmployee.name} ({editingEmployee.employeeCode})
                  </div>
                </div>
              </div>
              <button
                onClick={() => setEditingEmployee(null)}
                style={{ background: 'none', border: 'none', color: '#64748B', cursor: 'pointer', padding: '4px' }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <div style={{ padding: '24px 26px', display: 'flex', flexDirection: 'column', gap: '22px' }}>
              {/* Account Status + Presets */}
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '12.5px', fontWeight: '700', color: '#0B122F' }}>Portal Access:</span>
                  <button
                    type="button"
                    onClick={() => setDraftStatus(draftStatus === 'Active' ? 'Suspended' : 'Active')}
                    style={{
                      padding: '5px 12px',
                      borderRadius: '100px',
                      border: 'none',
                      backgroundColor: draftStatus === 'Active' ? '#ECFDF5' : '#FEF2F2',
                      color: draftStatus === 'Active' ? '#059669' : '#DC2626',
                      fontSize: '12px',
                      fontWeight: '700',
                      cursor: 'pointer'
                    }}
                  >
                    {draftStatus}
                  </button>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ fontSize: '11.5px', fontWeight: '700', color: '#64748B' }}>Presets:</span>
                  <button
                    type="button"
                    onClick={() => applyAccessPreset('full')}
                    style={{ padding: '4px 10px', borderRadius: '6px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', fontSize: '11.5px', fontWeight: '700', color: '#304FE8', cursor: 'pointer' }}
                  >
                    Full Access
                  </button>
                  <button
                    type="button"
                    onClick={() => applyAccessPreset('no-exams')}
                    style={{ padding: '4px 10px', borderRadius: '6px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', fontSize: '11.5px', fontWeight: '700', color: '#475569', cursor: 'pointer' }}
                  >
                    No Exams
                  </button>
                  <button
                    type="button"
                    onClick={() => applyAccessPreset('manuals-only')}
                    style={{ padding: '4px 10px', borderRadius: '6px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', fontSize: '11.5px', fontWeight: '700', color: '#475569', cursor: 'pointer' }}
                  >
                    Manuals Only
                  </button>
                </div>
              </div>

              {/* Section 1: Which Courses Can This Employee View? */}
              <div>
                <div style={{ fontSize: '13.5px', fontWeight: '800', color: '#0B122F', marginBottom: '10px' }}>
                  1. Visible Courses ({draftCourses.length} selected)
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {AVAILABLE_COURSES.map((course) => {
                    const checked = draftCourses.includes(course.id);
                    return (
                      <label
                        key={course.id}
                        onClick={() => toggleDraftCourse(course.id)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '12px 14px',
                          borderRadius: '10px',
                          border: checked ? '1.5px solid #304FE8' : '1px solid #E2E8F0',
                          backgroundColor: checked ? '#F5F7FF' : '#FFFFFF',
                          cursor: 'pointer',
                          transition: 'all 0.15s ease'
                        }}
                      >
                        <div>
                          <div style={{ fontSize: '13.5px', fontWeight: '700', color: '#0B122F' }}>{course.title}</div>
                          <div style={{ fontSize: '11.5px', color: '#64748B' }}>{course.category}</div>
                        </div>
                        <div
                          style={{
                            width: '20px',
                            height: '20px',
                            borderRadius: '6px',
                            backgroundColor: checked ? '#304FE8' : '#FFFFFF',
                            border: checked ? 'none' : '1.5px solid #CBD5E1',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#FFFFFF',
                            flexShrink: 0
                          }}
                        >
                          {checked && <Check size={13} strokeWidth={3} />}
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Section 2: Which Type of Content Can This Employee View? */}
              <div>
                <div style={{ fontSize: '13.5px', fontWeight: '800', color: '#0B122F', marginBottom: '10px' }}>
                  2. Allowed Content Types ({draftContentTypes.length} selected)
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '10px' }}>
                  {CONTENT_TYPES.map((type) => {
                    const Icon = type.icon;
                    const checked = draftContentTypes.includes(type.id);
                    return (
                      <div
                        key={type.id}
                        onClick={() => toggleDraftContentType(type.id)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '12px 14px',
                          borderRadius: '10px',
                          border: checked ? '1.5px solid #304FE8' : '1px solid #E2E8F0',
                          backgroundColor: checked ? '#F5F7FF' : '#FFFFFF',
                          cursor: 'pointer'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <Icon size={16} color={checked ? '#304FE8' : '#64748B'} />
                          <span style={{ fontSize: '12.5px', fontWeight: '700', color: '#0B122F' }}>
                            {type.label}
                          </span>
                        </div>
                        <div
                          style={{
                            width: '18px',
                            height: '18px',
                            borderRadius: '5px',
                            backgroundColor: checked ? '#304FE8' : '#FFFFFF',
                            border: checked ? 'none' : '1.5px solid #CBD5E1',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#FFFFFF',
                            flexShrink: 0
                          }}
                        >
                          {checked && <Check size={12} strokeWidth={3} />}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Footer Actions */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', paddingTop: '8px', borderTop: '1px solid #F1F5F9' }}>
                <button
                  type="button"
                  onClick={() => setEditingEmployee(null)}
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
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveAccess}
                  style={{
                    padding: '10px 20px',
                    borderRadius: '8px',
                    backgroundColor: '#304FE8',
                    border: 'none',
                    color: '#FFFFFF',
                    fontSize: '13px',
                    fontWeight: '700',
                    cursor: 'pointer'
                  }}
                >
                  Save Permissions
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL 2: ADD NEW EMPLOYEE / LEARNER                                 */}
      {/* =================================================================== */}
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
              maxWidth: '540px',
              width: '100%',
              maxHeight: '90vh',
              overflowY: 'auto',
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.28)',
              border: '1px solid #E2E8F0'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                padding: '20px 24px',
                borderBottom: '1px solid #E2E8F0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                backgroundColor: '#F8FAFC'
              }}
            >
              <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#0B122F', margin: 0 }}>
                Add Employee / Learner
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                style={{ background: 'none', border: 'none', color: '#64748B', cursor: 'pointer', padding: '4px' }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddEmployee} style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#0B122F', marginBottom: '6px' }}>
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ren Takahashi"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#0B122F', marginBottom: '6px' }}>
                  Company Email
                </label>
                <input
                  type="email"
                  required
                  placeholder="ren.takahashi@company.jp"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#0B122F', marginBottom: '6px' }}>
                    Department
                  </label>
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

                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#0B122F', marginBottom: '6px' }}>
                    Job Title
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Apprentice Mechanic"
                    value={newRoleTitle}
                    onChange={(e) => setNewRoleTitle(e.target.value)}
                    style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#0B122F', marginBottom: '8px' }}>
                  Initial Course Access
                </label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {AVAILABLE_COURSES.map((c) => {
                    const active = newCourses.includes(c.id);
                    return (
                      <div
                        key={c.id}
                        onClick={() =>
                          setNewCourses((prev) =>
                            prev.includes(c.id) ? prev.filter((id) => id !== c.id) : [...prev, c.id]
                          )
                        }
                        style={{
                          padding: '9px 12px',
                          borderRadius: '8px',
                          border: active ? '1.5px solid #304FE8' : '1px solid #E2E8F0',
                          backgroundColor: active ? '#F5F7FF' : '#FFFFFF',
                          fontSize: '12.5px',
                          fontWeight: '700',
                          color: '#0B122F',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between'
                        }}
                      >
                        <span>{c.title}</span>
                        {active && <Check size={14} color="#304FE8" />}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '8px' }}>
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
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
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    padding: '10px 20px',
                    borderRadius: '8px',
                    backgroundColor: '#304FE8',
                    border: 'none',
                    color: '#FFFFFF',
                    fontSize: '13px',
                    fontWeight: '700',
                    cursor: 'pointer'
                  }}
                >
                  Add Employee
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL 3: INVITE EMPLOYEE TO COURSE / LAB / WORKSHOP                 */}
      {/* =================================================================== */}
      {invitingEmployee && (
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
          onClick={() => setInvitingEmployee(null)}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '20px',
              maxWidth: '480px',
              width: '100%',
              padding: '24px',
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.28)',
              border: '1px solid #E2E8F0'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#0B122F', margin: 0 }}>
                Invite {invitingEmployee.name}
              </h3>
              <button
                onClick={() => setInvitingEmployee(null)}
                style={{ background: 'none', border: 'none', color: '#64748B', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>
            <p style={{ fontSize: '13px', color: '#64748B', margin: '0 0 16px' }}>
              Send a direct invitation to <strong>{invitingEmployee.email}</strong> to join a Course, Lab, or Workshop.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                triggerToast(`Invited ${invitingEmployee.name} to ${inviteTargetType}: "${inviteTargetName}"`);
                setInvitingEmployee(null);
              }}
              style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}
            >
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#0B122F', marginBottom: '6px' }}>
                  Invitation Type
                </label>
                <select
                  value={inviteTargetType}
                  onChange={(e) => {
                    const val = e.target.value;
                    setInviteTargetType(val);
                    if (val === 'Workshop') setInviteTargetName('ECU Can-Bus Oscilloscope Deep Dive');
                    else if (val === 'Lab') setInviteTargetName('Dual-Trace Oscilloscope Sensor Lab');
                    else setInviteTargetName(AVAILABLE_COURSES[0].title);
                  }}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13px', backgroundColor: '#FFFFFF', boxSizing: 'border-box' }}
                >
                  <option value="Course">Course</option>
                  <option value="Lab">Practical Lab</option>
                  <option value="Workshop">Live Workshop</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#0B122F', marginBottom: '6px' }}>
                  Select {inviteTargetType}
                </label>
                <select
                  value={inviteTargetName}
                  onChange={(e) => setInviteTargetName(e.target.value)}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13px', backgroundColor: '#FFFFFF', boxSizing: 'border-box' }}
                >
                  {inviteTargetType === 'Course' &&
                    AVAILABLE_COURSES.map((c) => (
                      <option key={c.id} value={c.title}>{c.title}</option>
                    ))}
                  {inviteTargetType === 'Lab' && (
                    <>
                      <option value="Dual-Trace Oscilloscope Sensor Lab">Dual-Trace Oscilloscope Sensor Lab</option>
                      <option value="Deep Vacuum Evacuation Under 300 Microns">Deep Vacuum Evacuation Under 300 Microns</option>
                      <option value="JIS Z 3801 3G Vertical-Up Root Pass Lab">JIS Z 3801 3G Vertical-Up Root Pass Lab</option>
                    </>
                  )}
                  {inviteTargetType === 'Workshop' && (
                    <>
                      <option value="ECU Can-Bus Oscilloscope Deep Dive">ECU Can-Bus Oscilloscope Deep Dive</option>
                      <option value="3-Phase Commercial Power Distribution">3-Phase Commercial Power Distribution</option>
                      <option value="Master Inspection Q&A: Pipe Welding">Master Inspection Q&A: Pipe Welding</option>
                    </>
                  )}
                </select>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
                <button
                  type="button"
                  onClick={() => setInvitingEmployee(null)}
                  style={{ padding: '9px 16px', borderRadius: '8px', border: 'none', backgroundColor: '#F1F5F9', color: '#334155', fontSize: '13px', fontWeight: '700', cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ padding: '9px 18px', borderRadius: '8px', border: 'none', backgroundColor: '#304FE8', color: '#FFFFFF', fontSize: '13px', fontWeight: '700', cursor: 'pointer' }}
                >
                  Send Invitation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
