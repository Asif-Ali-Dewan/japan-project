import React, { useState, useMemo } from 'react';
import {
  Clock,
  CheckCircle2,
  X,
  RotateCcw,
  Award,
  BookOpen
} from 'lucide-react';
import { quizzesService } from '../../data/quizzesService';

const ENROLLED_COURSES = [
  'Automotive Mechanic & Engine Diagnostics',
  'Electrical Installation & Repair',
  'AC & Refrigeration Technician (HVAC)',
  'Welding & Metal Fabrication',
  'Plumbing Systems & Hydraulic Pipework',
  'Carpentry & Architectural Woodworking',
  'Pipe Fitting & Maintenance',
  'Motorcycle Mechanic & Small Engine Repair'
];

export default function QuizzesAssessmentsView() {
  const [quizzes] = useState(() => quizzesService.getQuizzesForCourses(ENROLLED_COURSES));
  const [attempts, setAttempts] = useState(() => quizzesService.getAttemptsByLearner());
  const [courseFilter, setCourseFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Active Quiz Runner State
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [submittedResult, setSubmittedResult] = useState(null);

  const filteredQuizzes = useMemo(() => {
    return quizzes.filter((q) => {
      const matchesCourse = courseFilter === 'All' || q.courseTitle === courseFilter;
      const hasAttempt = !!attempts[q.id];
      const matchesStatus =
        statusFilter === 'All' ||
        (statusFilter === 'Pending' && !hasAttempt) ||
        (statusFilter === 'Completed' && hasAttempt);
      return matchesCourse && matchesStatus;
    });
  }, [quizzes, attempts, courseFilter, statusFilter]);

  const availableCourseNames = useMemo(() => {
    const set = new Set(quizzes.map((q) => q.courseTitle));
    return ['All', ...Array.from(set)];
  }, [quizzes]);

  const statusCounts = useMemo(() => {
    const taken = quizzes.filter((q) => !!attempts[q.id]).length;
    return {
      All: quizzes.length,
      Pending: quizzes.length - taken,
      Completed: taken
    };
  }, [quizzes, attempts]);

  const openQuizRunner = (quiz, reviewOnly = false) => {
    setActiveQuiz(quiz);
    if (reviewOnly && attempts[quiz.id]) {
      setSelectedAnswers(attempts[quiz.id].answers || {});
      setSubmittedResult(attempts[quiz.id]);
    } else {
      setSelectedAnswers({});
      setSubmittedResult(null);
    }
  };

  const handleSelectOption = (questionIndex, optionIndex) => {
    if (submittedResult) return;
    setSelectedAnswers((prev) => ({ ...prev, [questionIndex]: optionIndex }));
  };

  const handleSubmitQuiz = (e) => {
    e.preventDefault();
    if (!activeQuiz) return;
    const result = quizzesService.submitAttempt(activeQuiz.id, selectedAnswers);
    if (result) {
      setSubmittedResult(result);
      setAttempts(quizzesService.getAttemptsByLearner());
    }
  };

  const typeBadgeColor = (type) => {
    if (type === 'Assessment') return { bg: '#FFF7ED', color: '#EA580C' };
    return { bg: '#EEF2FF', color: '#304FE8' };
  };

  const answeredCount = Object.keys(selectedAnswers).length;
  const totalQuestions = activeQuiz?.questions?.length || 0;

  return (
    <div style={{ width: '100%', maxWidth: '100%', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Clean Filter Bar */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '14px',
          padding: '18px 24px',
          border: '1px solid #E5E7EB',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '14px'
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '14px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: '800', color: '#0B122F', margin: 0 }}>
            Quizzes & Assessments
          </h2>

          <div style={{ display: 'inline-flex', backgroundColor: '#F3F4F6', padding: '3px', borderRadius: '9px', gap: '2px' }}>
            {[
              { id: 'All', label: `All (${statusCounts.All})` },
              { id: 'Pending', label: `Pending (${statusCounts.Pending})` },
              { id: 'Completed', label: `Taken & Evaluated (${statusCounts.Completed})` }
            ].map((tab) => {
              const active = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '7px',
                    border: 'none',
                    backgroundColor: active ? '#FFFFFF' : 'transparent',
                    color: active ? '#0B122F' : '#64748B',
                    fontSize: '12.5px',
                    fontWeight: '700',
                    cursor: 'pointer',
                    boxShadow: active ? '0 1px 2px rgba(0,0,0,0.06)' : 'none'
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <select
          value={courseFilter}
          onChange={(e) => setCourseFilter(e.target.value)}
          style={{
            padding: '9px 12px',
            borderRadius: '9px',
            border: '1px solid #D1D5DB',
            backgroundColor: '#FFFFFF',
            color: '#0B122F',
            fontSize: '13px',
            fontWeight: '600',
            cursor: 'pointer',
            maxWidth: '280px'
          }}
        >
          {availableCourseNames.map((c) => (
            <option key={c} value={c}>
              {c === 'All' ? 'All Enrolled Courses' : c}
            </option>
          ))}
        </select>
      </div>

      {/* Quizzes & Assessments Grid / List with Clean Hierarchy */}
      {filteredQuizzes.length === 0 ? (
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '14px',
            border: '1px solid #E5E7EB',
            padding: '48px 24px',
            textAlign: 'center',
            color: '#64748B',
            fontSize: '14px'
          }}
        >
          No quizzes or assessments match your selected filter.
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(460px, 1fr))',
            gap: '16px'
          }}
        >
          {filteredQuizzes.map((quiz) => {
            const attempt = attempts[quiz.id];
            const badge = typeBadgeColor(quiz.type);
            return (
              <div
                key={quiz.id}
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: '14px',
                  border: '1px solid #E5E7EB',
                  padding: '22px 24px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '18px',
                  boxShadow: '0 2px 8px rgba(11, 18, 47, 0.03)'
                }}
              >
                {/* Top Hierarchy: Type Pill & Course Name + Completion Status */}
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', marginBottom: '10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: '800',
                          padding: '3px 9px',
                          borderRadius: '6px',
                          backgroundColor: badge.bg,
                          color: badge.color,
                          textTransform: 'uppercase',
                          flexShrink: 0
                        }}
                      >
                        {quiz.type}
                      </span>
                      <span
                        style={{
                          fontSize: '12px',
                          fontWeight: '600',
                          color: '#64748B',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}
                      >
                        <BookOpen size={12} style={{ flexShrink: 0 }} />
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{quiz.courseTitle}</span>
                      </span>
                    </div>

                    {attempt && (
                      <span
                        style={{
                          fontSize: '11.5px',
                          fontWeight: '800',
                          padding: '3px 10px',
                          borderRadius: '999px',
                          backgroundColor: '#ECFDF5',
                          color: '#059669',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          flexShrink: 0
                        }}
                      >
                        <CheckCircle2 size={13} />
                        Marks: {attempt.correctCount}/{attempt.totalQuestions} ({attempt.scorePercent}%)
                      </span>
                    )}
                  </div>

                  {/* Primary Title */}
                  <h3 style={{ fontSize: '16.5px', fontWeight: '800', color: '#0B122F', margin: 0, lineHeight: '1.35' }}>
                    {quiz.title}
                  </h3>
                </div>

                {/* Bottom Row: Minimal Meta + Clear Action */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '12px',
                    paddingTop: '14px',
                    borderTop: '1px solid #F3F4F6'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '12.5px', color: '#64748B', fontWeight: '500' }}>
                    <span>{quiz.questions?.length || 0} Questions</span>
                    <span>·</span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <Clock size={12} /> {quiz.durationMinutes} min
                    </span>
                    <span>·</span>
                    <span>{attempt ? `Evaluated: ${attempt.submittedAt}` : quiz.dueDate}</span>
                  </div>

                  {attempt ? (
                    <div style={{ display: 'inline-flex', gap: '8px' }}>
                      <button
                        type="button"
                        onClick={() => openQuizRunner(quiz, true)}
                        style={{
                          padding: '7px 14px',
                          borderRadius: '8px',
                          border: '1px solid #D1D5DB',
                          backgroundColor: '#FFFFFF',
                          color: '#0B122F',
                          fontSize: '12.5px',
                          fontWeight: '700',
                          cursor: 'pointer'
                        }}
                      >
                        View Evaluation
                      </button>
                      <button
                        type="button"
                        onClick={() => openQuizRunner(quiz, false)}
                        style={{
                          padding: '7px 14px',
                          borderRadius: '8px',
                          border: 'none',
                          backgroundColor: '#F3F4F6',
                          color: '#0B122F',
                          fontSize: '12.5px',
                          fontWeight: '700',
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px'
                        }}
                      >
                        <RotateCcw size={12} /> Retake
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openQuizRunner(quiz, false)}
                      style={{
                        padding: '8px 18px',
                        borderRadius: '8px',
                        border: 'none',
                        backgroundColor: '#304FE8',
                        color: '#FFFFFF',
                        fontSize: '12.5px',
                        fontWeight: '700',
                        cursor: 'pointer'
                      }}
                    >
                      Start {quiz.type}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Interactive Quiz / Assessment Runner Modal */}
      {activeQuiz && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1200,
            backgroundColor: 'rgba(11, 18, 47, 0.6)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px'
          }}
          onClick={() => setActiveQuiz(null)}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '18px',
              maxWidth: '720px',
              width: '100%',
              maxHeight: '90vh',
              overflowY: 'auto',
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.28)',
              border: '1px solid #E5E7EB'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div
              style={{
                padding: '20px 26px',
                borderBottom: '1px solid #E5E7EB',
                backgroundColor: '#F9FAFB',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                position: 'sticky',
                top: 0,
                zIndex: 2
              }}
            >
              <div>
                <div style={{ fontSize: '11.5px', fontWeight: '800', color: '#304FE8', textTransform: 'uppercase' }}>
                  {activeQuiz.courseTitle} · {activeQuiz.type}
                </div>
                <h3 style={{ margin: '3px 0 0', fontSize: '18px', fontWeight: '800', color: '#0B122F' }}>
                  {activeQuiz.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveQuiz(null)}
                style={{ background: 'none', border: 'none', color: '#64748B', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmitQuiz} style={{ padding: '24px 26px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
              {/* Result Banner if submitted */}
              {submittedResult && (
                <div
                  style={{
                    padding: '16px 20px',
                    borderRadius: '12px',
                    backgroundColor: '#F8FAFC',
                    border: '1px solid #E5E7EB',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '12px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <Award size={26} color="#304FE8" />
                    <div>
                      <div style={{ fontSize: '15.5px', fontWeight: '800', color: '#0B122F' }}>
                        Evaluated Result: {submittedResult.correctCount} / {submittedResult.totalQuestions} Marks ({submittedResult.scorePercent}%)
                      </div>
                      <div style={{ fontSize: '13px', color: '#475569' }}>
                        Submitted {submittedResult.submittedAt}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedAnswers({});
                      setSubmittedResult(null);
                    }}
                    style={{
                      padding: '8px 14px',
                      borderRadius: '8px',
                      border: '1px solid #D1D5DB',
                      backgroundColor: '#FFFFFF',
                      color: '#0B122F',
                      fontSize: '12.5px',
                      fontWeight: '700',
                      cursor: 'pointer'
                    }}
                  >
                    Retake {activeQuiz.type}
                  </button>
                </div>
              )}

              {/* Questions */}
              {activeQuiz.questions.map((q, qIdx) => {
                const chosen = selectedAnswers[qIdx];
                return (
                  <div
                    key={q.id || qIdx}
                    style={{
                      padding: '18px',
                      borderRadius: '12px',
                      border: '1px solid #E5E7EB',
                      backgroundColor: '#FFFFFF'
                    }}
                  >
                    <div style={{ fontSize: '13.5px', fontWeight: '800', color: '#0B122F', marginBottom: '12px', lineHeight: '1.45' }}>
                      {qIdx + 1}. {q.prompt}
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {q.options.map((opt, oIdx) => {
                        const isSelected = chosen === oIdx;
                        const isCorrect = q.correctIndex === oIdx;

                        let borderColor = isSelected ? '#304FE8' : '#E5E7EB';
                        let bgColor = isSelected ? '#F8FAFC' : '#FFFFFF';
                        if (submittedResult) {
                          if (isCorrect) {
                            borderColor = '#10B981';
                            bgColor = '#ECFDF5';
                          } else if (isSelected && !isCorrect) {
                            borderColor = '#EF4444';
                            bgColor = '#FEF2F2';
                          }
                        }

                        return (
                          <button
                            key={oIdx}
                            type="button"
                            disabled={!!submittedResult}
                            onClick={() => handleSelectOption(qIdx, oIdx)}
                            style={{
                              width: '100%',
                              textAlign: 'left',
                              padding: '11px 14px',
                              borderRadius: '9px',
                              border: `1.5px solid ${borderColor}`,
                              backgroundColor: bgColor,
                              color: '#0B122F',
                              fontSize: '13px',
                              fontWeight: isSelected ? '700' : '500',
                              cursor: submittedResult ? 'default' : 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: '10px'
                            }}
                          >
                            <span>
                              <strong style={{ marginRight: '8px', color: '#475569' }}>
                                {String.fromCharCode(65 + oIdx)}.
                              </strong>
                              {opt}
                            </span>
                            {submittedResult && isCorrect && (
                              <span style={{ fontSize: '11px', fontWeight: '800', color: '#059669' }}>Correct</span>
                            )}
                            {submittedResult && isSelected && !isCorrect && (
                              <span style={{ fontSize: '11px', fontWeight: '800', color: '#DC2626' }}>Your Answer</span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}

              {/* Footer Actions */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingTop: '12px',
                  borderTop: '1px solid #E5E7EB'
                }}
              >
                <span style={{ fontSize: '12.5px', color: '#64748B', fontWeight: '600' }}>
                  {answeredCount} of {totalQuestions} answered
                </span>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button
                    type="button"
                    onClick={() => setActiveQuiz(null)}
                    style={{
                      padding: '10px 18px',
                      borderRadius: '8px',
                      border: '1px solid #D1D5DB',
                      backgroundColor: '#FFFFFF',
                      color: '#334155',
                      fontSize: '13px',
                      fontWeight: '700',
                      cursor: 'pointer'
                    }}
                  >
                    Close
                  </button>
                  {!submittedResult && (
                    <button
                      type="submit"
                      disabled={answeredCount < totalQuestions}
                      style={{
                        padding: '10px 22px',
                        borderRadius: '8px',
                        border: 'none',
                        backgroundColor: answeredCount < totalQuestions ? '#CBD5E1' : '#304FE8',
                        color: '#FFFFFF',
                        fontSize: '13px',
                        fontWeight: '700',
                        cursor: answeredCount < totalQuestions ? 'not-allowed' : 'pointer'
                      }}
                    >
                      Submit {activeQuiz.type}
                    </button>
                  )}
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
