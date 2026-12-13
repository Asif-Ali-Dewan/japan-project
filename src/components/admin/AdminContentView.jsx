import React, { useState, useMemo, useRef } from 'react';
import {
  Layers,
  Plus,
  Search,
  CheckCircle2,
  XCircle,
  Trash2,
  Eye,
  X,
  Video,
  FileText,
  BookOpen,
  ClipboardCheck,
  Check,
  UploadCloud,
  Wrench,
  FolderPlus,
  ChevronDown,
  ChevronRight,
  AlertTriangle
} from 'lucide-react';
import { courseContentService } from '../../data/courseContentService';
import { videoProgressService } from '../../data/videoProgressService';

const INITIAL_COURSE_LIST = [
  'Automotive Diagnostic Specialist & OBD-II Mastery',
  'Commercial HVAC & Inverter Heat Pump Systems',
  'Hydraulic Pipework & JIS Low-Hydrogen Welding',
  'Industrial Automation & Precision Electrical Systems'
];

export const INITIAL_EMPLOYER_SUBMISSIONS = [
  {
    id: 'sub-1',
    courseTitle: 'Automotive Diagnostic Specialist & OBD-II Mastery',
    type: 'video',
    title: 'Hybrid Inverter Coolant Bleed & Vacuum Fill Procedure',
    duration: '26 min',
    submittedBy: 'Kenji Takahashi (Toyota Denso)',
    submittedAt: 'Nov 29, 2026',
    badge: 'Employer Studio',
    description: 'Step-by-step workshop demonstration of electric water pump purge mode and thermal sensor verification.',
    status: 'Pending'
  },
  {
    id: 'sub-2',
    courseTitle: 'Commercial HVAC & Inverter Heat Pump Systems',
    type: 'pdf',
    title: 'JIS B 8607 Updated R-32 Leak Detection Tolerance Sheet',
    fileSize: '2.4 MB',
    submittedBy: 'Daiki Watanabe (Daikin Industries)',
    submittedAt: 'Nov 28, 2026',
    badge: 'JIS Reference PDF',
    description: 'Updated 2026 field compliance chart for commercial rooftop VRF refrigerant circuit pressure testing.',
    status: 'Pending'
  },
  {
    id: 'sub-3',
    courseTitle: 'Hydraulic Pipework & JIS Low-Hydrogen Welding',
    type: 'text',
    title: 'Post-Weld Heat Treatment (PWHT) Ramp Rate Safety Protocol',
    readTime: '10 min read',
    submittedBy: 'Takeshi Mori (Komatsu Ltd)',
    submittedAt: 'Nov 26, 2026',
    badge: 'Safety Guide',
    content: '## Post-Weld Heat Treatment Protocol\n1. Attach calibrated K-type thermocouples evenly around the 6G weld seam.\n2. Control heating ramp rate below 150°C/hr above 315°C.\n3. Hold soak temperature at 620°C ± 15°C for 1 hour per 25mm wall thickness.',
    description: 'Standard operating guidelines for thermal stress relief on high-pressure hydraulic manifolds.',
    status: 'Pending'
  }
];

export default function AdminContentView({
  mode = 'upload',
  employerSubmissions,
  setEmployerSubmissions,
  onPublishedCountChange
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCourseFilter, setSelectedCourseFilter] = useState('All');
  const [expandedCourses, setExpandedCourses] = useState({});
  const [previewItem, setPreviewItem] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isCreateCourseOpen, setIsCreateCourseOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [newCourseTitleInput, setNewCourseTitleInput] = useState('');
  const [toastMessage, setToastMessage] = useState('');

  const [coursesList, setCoursesList] = useState(() => {
    try {
      const saved = localStorage.getItem('samurai_admin_courses_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return INITIAL_COURSE_LIST;
  });

  // Published materials state synced with courseContentService
  const [allPublished, setAllPublished] = useState(() => courseContentService.getAllMaterials());

  // Add Content Form State
  const [newCourse, setNewCourse] = useState(coursesList[0] || INITIAL_COURSE_LIST[0]);
  const [newType, setNewType] = useState('video');
  const [newTitle, setNewTitle] = useState('');
  const [newMeta, setNewMeta] = useState('30 min');
  const [newBadge, setNewBadge] = useState('Official JIS Module');
  const [newDescription, setNewDescription] = useState('');
  const [newTextBody, setNewTextBody] = useState('');
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [uploadedFileSize, setUploadedFileSize] = useState('');
  const [uploadedVideoUrl, setUploadedVideoUrl] = useState('');

  const videoInputRef = useRef(null);
  const pdfInputRef = useRef(null);
  const textInputRef = useRef(null);

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const refreshPublished = () => {
    const updated = courseContentService.getAllMaterials();
    setAllPublished(updated);
    if (onPublishedCountChange) {
      const total = Object.values(updated).reduce((sum, arr) => sum + (Array.isArray(arr) ? arr.length : 0), 0);
      onPublishedCountChange(total);
    }
  };

  // Flatten published materials for table/list view
  const publishedList = useMemo(() => {
    const list = [];
    Object.keys(allPublished).forEach((courseTitle) => {
      (allPublished[courseTitle] || []).forEach((item) => {
        list.push({ ...item, courseTitle });
      });
    });
    return list.filter((item) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.courseTitle.toLowerCase().includes(q) ||
        (item.instructorName || '').toLowerCase().includes(q);
      const matchesCourse = selectedCourseFilter === 'All' || item.courseTitle === selectedCourseFilter;
      return matchesSearch && matchesCourse;
    });
  }, [allPublished, searchQuery, selectedCourseFilter]);

  const filteredSubmissions = useMemo(() => {
    return employerSubmissions.filter((sub) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        sub.title.toLowerCase().includes(q) ||
        sub.courseTitle.toLowerCase().includes(q) ||
        sub.submittedBy.toLowerCase().includes(q);
      const matchesCourse = selectedCourseFilter === 'All' || sub.courseTitle === selectedCourseFilter;
      return matchesSearch && matchesCourse;
    });
  }, [employerSubmissions, searchQuery, selectedCourseFilter]);

  // Approve Employer Content -> adds to courseContentService & updates status
  const handleApproveSubmission = (sub) => {
    courseContentService.addMaterial(sub.courseTitle, {
      type: sub.type,
      title: sub.title,
      duration: sub.duration,
      fileSize: sub.fileSize,
      readTime: sub.readTime,
      badge: sub.badge || 'Approved Content',
      description: sub.description,
      content: sub.content,
      instructorName: sub.submittedBy
    });
    setEmployerSubmissions((prev) =>
      prev.map((item) => (item.id === sub.id ? { ...item, status: 'Approved' } : item))
    );
    refreshPublished();
    triggerToast(`Approved & published "${sub.title}" to ${sub.courseTitle}.`);
  };

  const handleRejectSubmission = (sub) => {
    setEmployerSubmissions((prev) =>
      prev.map((item) => (item.id === sub.id ? { ...item, status: 'Rejected' } : item))
    );
    triggerToast(`Rejected submission "${sub.title}".`);
  };

  const handleDeletePublished = (item) => {
    courseContentService.deleteMaterial(item.courseTitle, item.id);
    setDeleteTarget(null);
    refreshPublished();
    triggerToast(`Removed "${item.title}" from published content.`);
  };

  const handleAddAdminContent = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const payload = {
      type: newType,
      title: newTitle.trim(),
      badge: newBadge.trim() || 'Admin Published',
      description: newDescription.trim() || 'Official technical training module published by Admin.',
      instructorName: 'Admin Curriculum Team'
    };

    if (newType === 'video') {
      payload.duration = newMeta || '30 min';
      if (uploadedVideoUrl) payload.videoUrl = uploadedVideoUrl;
      if (uploadedFileName) payload.fileName = uploadedFileName;
      if (uploadedFileSize) payload.fileSize = uploadedFileSize;
    }
    if (newType === 'pdf') {
      payload.fileSize = uploadedFileSize || newMeta || '3.2 MB';
      payload.fileName = uploadedFileName || `${newTitle.trim().replace(/\s+/g, '_')}.pdf`;
    }
    if (newType === 'text') {
      payload.readTime = newMeta || '10 min read';
      payload.content = newTextBody.trim() || payload.description;
      if (uploadedFileName) payload.fileName = uploadedFileName;
    }
    if (newType === 'assignment' || newType === 'lab') {
      payload.dueDate = newMeta || (newType === 'lab' ? 'Workshop Lab Session' : 'Open Submission');
    }

    courseContentService.addMaterial(newCourse, payload);
    refreshPublished();
    setIsAddModalOpen(false);
    setNewTitle('');
    setNewDescription('');
    setNewTextBody('');
    setUploadedFileName('');
    setUploadedFileSize('');
    setUploadedVideoUrl('');
    triggerToast(`Published new ${newType} module to "${newCourse}".`);
  };

  const handleCreateCourse = (e) => {
    e.preventDefault();
    const title = newCourseTitleInput.trim();
    if (!title) return;
    if (!coursesList.includes(title)) {
      const updated = [title, ...coursesList];
      setCoursesList(updated);
      try {
        localStorage.setItem('samurai_admin_courses_v1', JSON.stringify(updated));
      } catch {}
    }
    setNewCourse(title);
    setSelectedCourseFilter(title);
    setNewCourseTitleInput('');
    setIsCreateCourseOpen(false);
    setIsAddModalOpen(true);
    triggerToast(`Created course "${title}" — upload your first module below!`);
  };

  const openUploadForCourse = (courseTitle, preferredType = null) => {
    setNewCourse(courseTitle);
    if (preferredType) {
      setNewType(preferredType);
      if (preferredType === 'video') setNewMeta('30 min');
      else if (preferredType === 'pdf') setNewMeta('12 Pages');
      else if (preferredType === 'assignment') setNewMeta('Practical Assessment');
      else if (preferredType === 'lab') setNewMeta('45 min Lab');
      else setNewMeta('10 min read');
    }
    setIsAddModalOpen(true);
  };

  const toggleCourseCollapse = (courseTitle) => {
    setExpandedCourses((prev) => ({ ...prev, [courseTitle]: !prev[courseTitle] }));
  };

  const handleDeleteCourse = (courseTitle) => {
    const updatedCourses = coursesList.filter((c) => c !== courseTitle);
    setCoursesList(updatedCourses);
    try {
      localStorage.setItem('samurai_admin_courses_v1', JSON.stringify(updatedCourses));
    } catch {}
    courseContentService.deleteCourse(courseTitle);
    if (selectedCourseFilter === courseTitle) {
      setSelectedCourseFilter('All');
    }
    if (newCourse === courseTitle) {
      setNewCourse(updatedCourses[0] || '');
    }
    setDeleteTarget(null);
    refreshPublished();
    triggerToast(`Deleted course "${courseTitle}" and all its modules.`);
  };

  const getTypeIcon = (type) => {
    if (type === 'video') return <Video size={17} />;
    if (type === 'pdf') return <FileText size={17} />;
    if (type === 'assignment') return <ClipboardCheck size={17} />;
    if (type === 'lab') return <Wrench size={17} />;
    return <BookOpen size={17} />;
  };

  const pendingCount = employerSubmissions.filter((s) => s.status === 'Pending').length;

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
            {mode === 'approve' ? 'Approve Employer Content' : 'Upload & Manage Content'}
          </h1>
          <p style={{ fontSize: '13.5px', color: '#64748B', margin: 0 }}>
            {mode === 'approve'
              ? 'Review, preview, and approve or reject training modules posted by employers.'
              : 'Upload new training modules directly and manage all published course content.'}
          </p>
        </div>

        {mode === 'upload' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <button
              onClick={() => setIsCreateCourseOpen(true)}
              style={{
                padding: '11px 18px',
                borderRadius: '11px',
                border: '1px solid #CBD5E1',
                backgroundColor: '#FFFFFF',
                color: '#0B122F',
                fontSize: '13.5px',
                fontWeight: '700',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '7px'
              }}
            >
              <FolderPlus size={16} /> Create Course
            </button>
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
              <Plus size={16} /> Upload Content
            </button>
          </div>
        )}
      </div>

      {/* Search & Course Filter */}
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
        <div style={{ fontSize: '13.5px', fontWeight: '800', color: '#0B122F' }}>
          {mode === 'approve'
            ? `Pending Submissions (${pendingCount}) · Total (${employerSubmissions.length})`
            : `${coursesList.length} Courses · ${publishedList.length} Published Modules`}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', flex: '1 1 320px', justifyContent: 'flex-end' }}>
            <div style={{ position: 'relative', flex: '1 1 220px', maxWidth: '300px' }}>
              <Search size={15} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
              <input
                type="text"
                placeholder="Search content title or author..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  width: '100%',
                  padding: '9px 12px 9px 36px',
                  fontSize: '13px',
                  borderRadius: '9px',
                  border: '1px solid #E2E8F0',
                  backgroundColor: '#F8FAFC',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            <select
              value={selectedCourseFilter}
              onChange={(e) => setSelectedCourseFilter(e.target.value)}
              style={{
                padding: '9px 12px',
                borderRadius: '9px',
                border: '1px solid #E2E8F0',
                backgroundColor: '#FFFFFF',
                fontSize: '12.5px',
                fontWeight: '600',
                maxWidth: '240px'
              }}
            >
              <option value="All">All Courses</option>
              {coursesList.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
        </div>
      </div>

      {/* Course-wise Upload & Manage Content replaces the old horizontal bar & wide table */}

      {/* APPROVE CONTENT MODE: EMPLOYER SUBMISSIONS */}
      {mode === 'approve' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {filteredSubmissions.map((sub) => (
            <div
              key={sub.id}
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
                    width: '42px',
                    height: '42px',
                    borderRadius: '10px',
                    backgroundColor: '#EEF2FF',
                    color: '#304FE8',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}
                >
                  {getTypeIcon(sub.type)}
                </div>
                <div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <span style={{ fontSize: '11px', fontWeight: '800', padding: '2px 8px', borderRadius: '6px', backgroundColor: '#F1F5F9', color: '#475569', textTransform: 'uppercase' }}>
                      {sub.type}
                    </span>
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: '800',
                        padding: '2px 9px',
                        borderRadius: '100px',
                        backgroundColor: sub.status === 'Approved' ? '#ECFDF5' : sub.status === 'Rejected' ? '#FEF2F2' : '#FFF7ED',
                        color: sub.status === 'Approved' ? '#059669' : sub.status === 'Rejected' ? '#DC2626' : '#EA580C'
                      }}
                    >
                      {sub.status === 'Pending' ? 'Pending Approval' : sub.status}
                    </span>
                    <span style={{ fontSize: '11.5px', color: '#64748B' }}>{sub.submittedAt}</span>
                  </div>
                  <h3 style={{ fontSize: '16px', fontWeight: '800', color: '#0B122F', margin: '0 0 4px' }}>
                    {sub.title}
                  </h3>
                  <div style={{ fontSize: '12.5px', color: '#64748B' }}>
                    <strong>Course:</strong> {sub.courseTitle} · <strong>Posted by:</strong> {sub.submittedBy}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
                <button
                  onClick={() => setPreviewItem(sub)}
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
                  <Eye size={14} /> Preview
                </button>

                {sub.status === 'Pending' && (
                  <>
                    <button
                      onClick={() => handleApproveSubmission(sub)}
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
                      <Check size={14} strokeWidth={2.5} /> Approve & Publish
                    </button>
                    <button
                      onClick={() => handleRejectSubmission(sub)}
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
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* UPLOAD CONTENT MODE: COURSE-WISE CARDS (NO HORIZONTAL SCROLL) */}
      {mode === 'upload' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', width: '100%' }}>
          {coursesList
            .filter((courseName) => selectedCourseFilter === 'All' || selectedCourseFilter === courseName)
            .map((courseName) => {
              const rawItems = allPublished[courseName] || [];
              const q = searchQuery.toLowerCase().trim();
              const courseMatchesQuery = !q || courseName.toLowerCase().includes(q);
              const filteredItems = rawItems.filter((item) => {
                const matchesSearch =
                  !q ||
                  courseMatchesQuery ||
                  item.title.toLowerCase().includes(q) ||
                  (item.instructorName || '').toLowerCase().includes(q);
                return matchesSearch;
              });

              if (q && filteredItems.length === 0 && !courseMatchesQuery) {
                return null;
              }

              const counts = {
                video: rawItems.filter((i) => i.type === 'video').length,
                pdf: rawItems.filter((i) => i.type === 'pdf').length,
                assignment: rawItems.filter((i) => i.type === 'assignment').length,
                lab: rawItems.filter((i) => i.type === 'lab').length
              };
              const isCollapsed = !expandedCourses[courseName];

              const typeBadgeStyle = (type) => {
                if (type === 'video') return { bg: '#EEF2FF', color: '#304FE8', label: 'VIDEO' };
                if (type === 'pdf') return { bg: '#FEF2F2', color: '#DC2626', label: 'PDF' };
                if (type === 'assignment') return { bg: '#FFF7ED', color: '#EA580C', label: 'ASSIGNMENT' };
                if (type === 'lab') return { bg: '#ECFDF5', color: '#059669', label: 'LAB' };
                return { bg: '#F1F5F9', color: '#475569', label: 'TEXT' };
              };

              return (
                <div
                  key={courseName}
                  style={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '16px',
                    border: '1px solid #E2E8F0',
                    overflow: 'hidden',
                    boxShadow: '0 1px 3px rgba(11, 18, 47, 0.04)'
                  }}
                >
                  {/* Course Header */}
                  <div
                    style={{
                      padding: '18px 22px',
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '14px',
                      borderBottom: isCollapsed ? 'none' : '1px solid #F1F5F9',
                      backgroundColor: '#FFFFFF'
                    }}
                  >
                    <div
                      onClick={() => toggleCourseCollapse(courseName)}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '12px',
                        flex: '1 1 320px',
                        cursor: 'pointer'
                      }}
                    >
                      <div
                        style={{
                          width: '36px',
                          height: '36px',
                          borderRadius: '10px',
                          backgroundColor: '#EEF2FF',
                          color: '#304FE8',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                          marginTop: '2px'
                        }}
                      >
                        <Layers size={18} />
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                          <h3 style={{ margin: 0, fontSize: '15.5px', fontWeight: '800', color: '#0B122F', lineHeight: '1.35' }}>
                            {courseName}
                          </h3>
                          <span
                            style={{
                              fontSize: '11.5px',
                              fontWeight: '700',
                              color: '#475569',
                              backgroundColor: '#F1F5F9',
                              padding: '2px 9px',
                              borderRadius: '999px'
                            }}
                          >
                            {rawItems.length} {rawItems.length === 1 ? 'Module' : 'Modules'}
                          </span>
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '6px' }}>
                          <span style={{ fontSize: '11.5px', fontWeight: '600', color: '#304FE8', backgroundColor: '#EEF2FF', padding: '2px 8px', borderRadius: '6px' }}>
                            {counts.video} Video
                          </span>
                          <span style={{ fontSize: '11.5px', fontWeight: '600', color: '#DC2626', backgroundColor: '#FEF2F2', padding: '2px 8px', borderRadius: '6px' }}>
                            {counts.pdf} PDF
                          </span>
                          <span style={{ fontSize: '11.5px', fontWeight: '600', color: '#EA580C', backgroundColor: '#FFF7ED', padding: '2px 8px', borderRadius: '6px' }}>
                            {counts.assignment} Assignment
                          </span>
                          <span style={{ fontSize: '11.5px', fontWeight: '600', color: '#059669', backgroundColor: '#ECFDF5', padding: '2px 8px', borderRadius: '6px' }}>
                            {counts.lab} Lab
                          </span>
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        onClick={() => openUploadForCourse(courseName)}
                        style={{
                          padding: '8px 14px',
                          borderRadius: '9px',
                          border: 'none',
                          backgroundColor: '#304FE8',
                          color: '#FFFFFF',
                          fontSize: '12.5px',
                          fontWeight: '700',
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px'
                        }}
                      >
                        <Plus size={14} /> Upload Content
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget({ kind: 'course', title: courseName, moduleCount: rawItems.length })}
                        title={`Delete course "${courseName}"`}
                        style={{
                          width: '34px',
                          height: '34px',
                          borderRadius: '9px',
                          border: '1px solid #FECACA',
                          backgroundColor: '#FEF2F2',
                          color: '#DC2626',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer'
                        }}
                      >
                        <Trash2 size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleCourseCollapse(courseName)}
                        title={isCollapsed ? 'Expand course modules' : 'Collapse course modules'}
                        style={{
                          width: '34px',
                          height: '34px',
                          borderRadius: '9px',
                          border: '1px solid #E2E8F0',
                          backgroundColor: '#FFFFFF',
                          color: '#475569',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer'
                        }}
                      >
                        {isCollapsed ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
                      </button>
                    </div>
                  </div>

                  {/* Course Body */}
                  {!isCollapsed && (
                    <div style={{ padding: '14px 22px 18px', backgroundColor: '#FFFFFF' }}>
                      {/* Quick-add per type bar */}
                      <div
                        style={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '10px',
                          padding: '10px 14px',
                          borderRadius: '10px',
                          backgroundColor: '#F8FAFC',
                          border: '1px solid #E2E8F0',
                          marginBottom: '12px'
                        }}
                      >
                        <span style={{ fontSize: '12px', fontWeight: '700', color: '#475569' }}>
                          Quick add to this course:
                        </span>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                          {[
                            { type: 'video', label: '+ Video', icon: <Video size={13} /> },
                            { type: 'pdf', label: '+ PDF', icon: <FileText size={13} /> },
                            { type: 'assignment', label: '+ Assignment', icon: <ClipboardCheck size={13} /> },
                            { type: 'lab', label: '+ Lab', icon: <Wrench size={13} /> }
                          ].map((btn) => (
                            <button
                              key={btn.type}
                              type="button"
                              onClick={() => openUploadForCourse(courseName, btn.type)}
                              style={{
                                padding: '5px 10px',
                                borderRadius: '7px',
                                border: '1px solid #CBD5E1',
                                backgroundColor: '#FFFFFF',
                                color: '#0B122F',
                                fontSize: '12px',
                                fontWeight: '700',
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '5px'
                              }}
                            >
                              {btn.icon} {btn.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Module List */}
                      {filteredItems.length === 0 ? (
                        <div
                          style={{
                            padding: '24px 16px',
                            textAlign: 'center',
                            borderRadius: '10px',
                            border: '1px dashed #CBD5E1',
                            color: '#64748B',
                            fontSize: '13px'
                          }}
                        >
                          {rawItems.length === 0
                            ? 'No modules uploaded in this course yet. Use the quick-add buttons above to add Video, PDF, Assignment, or Lab content.'
                            : 'No modules match the active search or type filter.'}
                        </div>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          {filteredItems.map((item) => {
                            const badge = typeBadgeStyle(item.type);
                            const videoStat =
                              item.type === 'video'
                                ? videoProgressService.getProviderCourseAnalytics(courseName, 420).perVideoStats[item.id]
                                : null;
                            return (
                              <div
                                key={item.id}
                                style={{
                                  display: 'flex',
                                  flexWrap: 'wrap',
                                  alignItems: 'center',
                                  justifyContent: 'space-between',
                                  gap: '12px',
                                  padding: '12px 14px',
                                  borderRadius: '11px',
                                  border: '1px solid #E2E8F0',
                                  backgroundColor: '#FFFFFF'
                                }}
                              >
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: '1 1 320px', minWidth: 0 }}>
                                  <div
                                    style={{
                                      width: '36px',
                                      height: '36px',
                                      borderRadius: '9px',
                                      backgroundColor: badge.bg,
                                      color: badge.color,
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      flexShrink: 0
                                    }}
                                  >
                                    {getTypeIcon(item.type)}
                                  </div>
                                  <div style={{ minWidth: 0 }}>
                                    <div style={{ fontSize: '13.5px', fontWeight: '800', color: '#0B122F', wordBreak: 'break-word' }}>
                                      {item.title}
                                    </div>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px', marginTop: '4px', fontSize: '12px', color: '#64748B' }}>
                                      <span
                                        style={{
                                          fontSize: '10.5px',
                                          fontWeight: '800',
                                          padding: '2px 7px',
                                          borderRadius: '5px',
                                          backgroundColor: badge.bg,
                                          color: badge.color
                                        }}
                                      >
                                        {badge.label}
                                      </span>
                                      <span>By {item.instructorName || 'Kenji Takahashi'}</span>
                                      {(item.duration || item.fileSize || item.readTime) && (
                                        <span>· {item.duration || item.fileSize || item.readTime}</span>
                                      )}
                                      {videoStat && (
                                        <span style={{ color: '#059669', fontWeight: '700' }}>
                                          · {videoStat.avgWatchPercent}% avg watched
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                </div>

                                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                                  <button
                                    type="button"
                                    onClick={() => setPreviewItem({ ...item, courseTitle: courseName })}
                                    style={{
                                      padding: '6px 12px',
                                      borderRadius: '8px',
                                      border: '1px solid #E2E8F0',
                                      backgroundColor: '#FFFFFF',
                                      color: '#0B122F',
                                      fontSize: '12px',
                                      fontWeight: '700',
                                      cursor: 'pointer',
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: '5px'
                                    }}
                                  >
                                    <Eye size={13} /> View
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setDeleteTarget({ kind: 'content', item: { ...item, courseTitle: courseName } })}
                                    style={{
                                      padding: '6px 10px',
                                      borderRadius: '8px',
                                      border: '1px solid #FECACA',
                                      backgroundColor: '#FEF2F2',
                                      color: '#DC2626',
                                      cursor: 'pointer',
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      justifyContent: 'center'
                                    }}
                                    title="Delete content"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
        </div>
      )}

      {/* PREVIEW MODAL */}
      {previewItem && (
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
          onClick={() => setPreviewItem(null)}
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
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
              <span style={{ fontSize: '11px', fontWeight: '800', padding: '3px 9px', borderRadius: '6px', backgroundColor: '#EEF2FF', color: '#304FE8', textTransform: 'uppercase' }}>
                {previewItem.type}
              </span>
              <button onClick={() => setPreviewItem(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}>
                <X size={20} />
              </button>
            </div>
            <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#0B122F', margin: '0 0 8px' }}>{previewItem.title}</h3>
            <p style={{ fontSize: '13px', color: '#64748B', margin: '0 0 14px' }}>{previewItem.courseTitle}</p>
            {previewItem.type === 'video' && previewItem.videoUrl && (
              <div style={{ width: '100%', height: '260px', backgroundColor: '#0B122F', borderRadius: '12px', overflow: 'hidden', marginBottom: '14px' }}>
                <video src={previewItem.videoUrl} controls style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
              </div>
            )}
            <div style={{ padding: '16px', borderRadius: '12px', backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', fontSize: '13.5px', color: '#1E293B', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>
              {previewItem.content || previewItem.description}
            </div>
          </div>
        </div>
      )}

      {/* ADD CONTENT MODAL */}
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
              maxWidth: '560px',
              width: '100%',
              maxHeight: '90vh',
              overflowY: 'auto',
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.28)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ padding: '20px 24px', borderBottom: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#F8FAFC' }}>
              <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#0B122F', margin: 0 }}>
                Add & Publish New Content
              </h3>
              <button onClick={() => setIsAddModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddAdminContent} style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#0B122F', marginBottom: '6px' }}>Target Course</label>
                <select
                  value={newCourse}
                  onChange={(e) => setNewCourse(e.target.value)}
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13px', backgroundColor: '#FFFFFF', boxSizing: 'border-box' }}
                >
                  {coursesList.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#0B122F', marginBottom: '6px' }}>Content Type</label>
                  <select
                    value={newType}
                    onChange={(e) => {
                      setNewType(e.target.value);
                      setUploadedFileName('');
                      setUploadedFileSize('');
                      setUploadedVideoUrl('');
                    }}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13px', backgroundColor: '#FFFFFF', boxSizing: 'border-box' }}
                  >
                    <option value="video">Video Workshop</option>
                    <option value="pdf">Official JIS PDF</option>
                    <option value="text">Theory & Safety Guide</option>
                    <option value="assignment">Capstone Assignment</option>
                    <option value="lab">Practical Lab</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#0B122F', marginBottom: '6px' }}>
                    {newType === 'video' ? 'Duration' : newType === 'pdf' ? 'File Size' : newType === 'text' ? 'Read Time' : newType === 'lab' ? 'Lab Duration / Schedule' : 'Due Date'}
                  </label>
                  <input
                    type="text"
                    value={newMeta}
                    onChange={(e) => setNewMeta(e.target.value)}
                    placeholder="e.g. 30 min"
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#0B122F', marginBottom: '6px' }}>Module Title</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. JIS D 1601 High-Voltage Safety Briefing"
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#0B122F', marginBottom: '6px' }}>Badge Label</label>
                <input
                  type="text"
                  value={newBadge}
                  onChange={(e) => setNewBadge(e.target.value)}
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#0B122F', marginBottom: '6px' }}>Description</label>
                <textarea
                  rows={2}
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Summary of the training module..."
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                />
              </div>

              {/* FILE UPLOADER FOR VIDEO / PDF / TEXT */}
              {newType === 'video' && (
                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#0B122F', marginBottom: '6px' }}>
                    Upload Video File (.mp4, .webm, .mov)
                  </label>
                  <input
                    type="file"
                    ref={videoInputRef}
                    accept="video/*"
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setUploadedFileName(file.name);
                      setUploadedFileSize(`${(file.size / (1024 * 1024)).toFixed(2)} MB`);
                      setUploadedVideoUrl(URL.createObjectURL(file));
                      if (!newTitle) setNewTitle(file.name.replace(/\.[^/.]+$/, ''));
                    }}
                  />
                  <div
                    onClick={() => videoInputRef.current?.click()}
                    style={{
                      padding: '16px',
                      border: '2px dashed #CBD5E1',
                      borderRadius: '12px',
                      backgroundColor: uploadedFileName ? '#ECFDF5' : '#F8FAFC',
                      borderColor: uploadedFileName ? '#10B981' : '#CBD5E1',
                      textAlign: 'center',
                      cursor: 'pointer'
                    }}
                  >
                    <UploadCloud size={22} color={uploadedFileName ? '#059669' : '#304FE8'} style={{ margin: '0 auto 6px' }} />
                    <div style={{ fontSize: '13px', fontWeight: '700', color: '#0B122F' }}>
                      {uploadedFileName ? `${uploadedFileName} (${uploadedFileSize})` : 'Click to select video file from device'}
                    </div>
                  </div>
                </div>
              )}

              {newType === 'pdf' && (
                <div>
                  <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#0B122F', marginBottom: '6px' }}>
                    Upload PDF Document (.pdf)
                  </label>
                  <input
                    type="file"
                    ref={pdfInputRef}
                    accept=".pdf,application/pdf"
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const sizeStr = `${(file.size / (1024 * 1024)).toFixed(2)} MB`;
                      setUploadedFileName(file.name);
                      setUploadedFileSize(sizeStr);
                      setNewMeta(sizeStr);
                      if (!newTitle) setNewTitle(file.name.replace(/\.[^/.]+$/, ''));
                    }}
                  />
                  <div
                    onClick={() => pdfInputRef.current?.click()}
                    style={{
                      padding: '16px',
                      border: '2px dashed #CBD5E1',
                      borderRadius: '12px',
                      backgroundColor: uploadedFileName ? '#ECFDF5' : '#F8FAFC',
                      borderColor: uploadedFileName ? '#10B981' : '#CBD5E1',
                      textAlign: 'center',
                      cursor: 'pointer'
                    }}
                  >
                    <UploadCloud size={22} color={uploadedFileName ? '#059669' : '#304FE8'} style={{ margin: '0 auto 6px' }} />
                    <div style={{ fontSize: '13px', fontWeight: '700', color: '#0B122F' }}>
                      {uploadedFileName ? `${uploadedFileName} (${uploadedFileSize})` : 'Click to select PDF manual or blueprint'}
                    </div>
                  </div>
                </div>
              )}

              {newType === 'text' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#0B122F', marginBottom: '6px' }}>
                      Upload Text / Markdown File (Optional)
                    </label>
                    <input
                      type="file"
                      ref={textInputRef}
                      accept=".txt,.md,text/plain,text/markdown"
                      style={{ display: 'none' }}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setUploadedFileName(file.name);
                        if (!newTitle) setNewTitle(file.name.replace(/\.[^/.]+$/, ''));
                        const reader = new FileReader();
                        reader.onload = (ev) => {
                          if (typeof ev.target?.result === 'string') {
                            setNewTextBody(ev.target.result);
                          }
                        };
                        reader.readAsText(file);
                      }}
                    />
                    <div
                      onClick={() => textInputRef.current?.click()}
                      style={{
                        padding: '12px 14px',
                        border: '2px dashed #CBD5E1',
                        borderRadius: '10px',
                        backgroundColor: uploadedFileName ? '#ECFDF5' : '#F8FAFC',
                        borderColor: uploadedFileName ? '#10B981' : '#CBD5E1',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        cursor: 'pointer'
                      }}
                    >
                      <UploadCloud size={18} color={uploadedFileName ? '#059669' : '#304FE8'} />
                      <span style={{ fontSize: '12.5px', fontWeight: '700', color: '#0B122F' }}>
                        {uploadedFileName ? `Loaded: ${uploadedFileName}` : 'Click to upload .txt / .md file or type below'}
                      </span>
                    </div>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#0B122F', marginBottom: '6px' }}>Theory Content Body</label>
                    <textarea
                      rows={4}
                      value={newTextBody}
                      onChange={(e) => setNewTextBody(e.target.value)}
                      placeholder="Enter step-by-step instructions or safety notes..."
                      style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '13.5px', boxSizing: 'border-box' }}
                    />
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  style={{ padding: '10px 18px', borderRadius: '8px', border: 'none', backgroundColor: '#F1F5F9', color: '#334155', fontSize: '13px', fontWeight: '700', cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ padding: '10px 20px', borderRadius: '8px', border: 'none', backgroundColor: '#304FE8', color: '#FFFFFF', fontSize: '13px', fontWeight: '700', cursor: 'pointer' }}
                >
                  Publish Content
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isCreateCourseOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(11, 18, 47, 0.5)',
            backdropFilter: 'blur(4px)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px'
          }}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '18px',
              width: '100%',
              maxWidth: '460px',
              padding: '26px',
              boxShadow: '0 24px 48px rgba(11, 18, 47, 0.2)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '800', color: '#0B122F' }}>
                Create New Course
              </h3>
              <button
                type="button"
                onClick={() => setIsCreateCourseOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}
              >
                <XCircle size={20} />
              </button>
            </div>
            <form onSubmit={handleCreateCourse} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: '700', color: '#0B122F', marginBottom: '6px' }}>
                  Course Title
                </label>
                <input
                  type="text"
                  required
                  value={newCourseTitleInput}
                  onChange={(e) => setNewCourseTitleInput(e.target.value)}
                  placeholder="e.g. Precision CNC Milling & JIS Tolerance Lab"
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: '10px',
                    border: '1px solid #CBD5E1',
                    fontSize: '13.5px',
                    boxSizing: 'border-box'
                  }}
                />
                <p style={{ margin: '6px 0 0', fontSize: '12px', color: '#64748B' }}>
                  After creating the course, you can upload videos, PDFs, assignments, and practical labs directly inside it.
                </p>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setIsCreateCourseOpen(false)}
                  style={{ padding: '10px 18px', borderRadius: '8px', border: 'none', backgroundColor: '#F1F5F9', color: '#334155', fontSize: '13px', fontWeight: '700', cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ padding: '10px 20px', borderRadius: '8px', border: 'none', backgroundColor: '#0B122F', color: '#FFFFFF', fontSize: '13px', fontWeight: '700', cursor: 'pointer' }}
                >
                  Create & Upload Content
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(11, 18, 47, 0.5)',
            backdropFilter: 'blur(4px)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px'
          }}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '18px',
              width: '100%',
              maxWidth: deleteTarget.kind === 'course' ? '460px' : '430px',
              padding: '26px',
              border: deleteTarget.kind === 'course' ? '1.5px solid #FECACA' : '1px solid #E2E8F0',
              boxShadow: '0 24px 48px rgba(11, 18, 47, 0.2)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '11px',
                    backgroundColor: deleteTarget.kind === 'course' ? '#FEF2F2' : '#FFF7ED',
                    color: deleteTarget.kind === 'course' ? '#DC2626' : '#EA580C',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}
                >
                  {deleteTarget.kind === 'course' ? <AlertTriangle size={20} /> : getTypeIcon(deleteTarget.item.type)}
                </div>
                <div>
                  <div
                    style={{
                      fontSize: '11px',
                      fontWeight: '800',
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em',
                      color: deleteTarget.kind === 'course' ? '#DC2626' : '#EA580C',
                      marginBottom: '2px'
                    }}
                  >
                    {deleteTarget.kind === 'course' ? 'Permanent Course Removal' : 'Remove Single Module'}
                  </div>
                  <h3 style={{ margin: 0, fontSize: '17.5px', fontWeight: '800', color: '#0B122F' }}>
                    {deleteTarget.kind === 'course' ? 'Delete Entire Course?' : 'Delete Content Module?'}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}
              >
                <XCircle size={20} />
              </button>
            </div>

            {deleteTarget.kind === 'course' ? (
              <div
                style={{
                  padding: '14px 16px',
                  borderRadius: '12px',
                  backgroundColor: '#FEF2F2',
                  border: '1px solid #FECACA',
                  marginBottom: '18px'
                }}
              >
                <div style={{ fontSize: '14px', fontWeight: '800', color: '#0B122F', marginBottom: '4px' }}>
                  {deleteTarget.title}
                </div>
                <div style={{ fontSize: '12.5px', color: '#991B1B', lineHeight: '1.5' }}>
                  Deleting this course will permanently remove the course and all{' '}
                  <strong>
                    {deleteTarget.moduleCount} {deleteTarget.moduleCount === 1 ? 'module' : 'modules'}
                  </strong>{' '}
                  inside it.
                </div>
              </div>
            ) : (
              <div
                style={{
                  padding: '13px 15px',
                  borderRadius: '12px',
                  backgroundColor: '#F8FAFC',
                  border: '1px solid #E2E8F0',
                  marginBottom: '18px'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                  <span
                    style={{
                      fontSize: '10.5px',
                      fontWeight: '800',
                      padding: '2px 7px',
                      borderRadius: '5px',
                      backgroundColor: '#EEF2FF',
                      color: '#304FE8',
                      textTransform: 'uppercase'
                    }}
                  >
                    {deleteTarget.item.type}
                  </span>
                  <span style={{ fontSize: '12px', color: '#64748B', fontWeight: '600' }}>
                    {deleteTarget.item.courseTitle}
                  </span>
                </div>
                <div style={{ fontSize: '13.5px', fontWeight: '800', color: '#0B122F' }}>
                  {deleteTarget.item.title}
                </div>
                <div style={{ fontSize: '12px', color: '#64748B', marginTop: '4px' }}>
                  Only this module will be removed; the rest of the course stays intact.
                </div>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                style={{ padding: '10px 18px', borderRadius: '8px', border: 'none', backgroundColor: '#F1F5F9', color: '#334155', fontSize: '13px', fontWeight: '700', cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() =>
                  deleteTarget.kind === 'course'
                    ? handleDeleteCourse(deleteTarget.title)
                    : handleDeletePublished(deleteTarget.item)
                }
                style={{
                  padding: '10px 20px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: deleteTarget.kind === 'course' ? '#DC2626' : '#EA580C',
                  color: '#FFFFFF',
                  fontSize: '13px',
                  fontWeight: '700',
                  cursor: 'pointer'
                }}
              >
                {deleteTarget.kind === 'course' ? 'Delete Entire Course' : 'Remove Module'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
