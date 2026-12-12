import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Search,
  Send,
  MessageSquare,
  ArrowLeft,
  CheckCheck,
  ShieldCheck
} from 'lucide-react';
import { messagesService } from '../../data/messagesService';

const EMPLOYER_PROFILES = {
  'msg-lrn-1': {
    employerName: 'Kenji Takahashi',
    company: 'Toyota Denso Japan',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    role: 'Verified Employer'
  },
  'msg-lrn-2': {
    employerName: 'Daiki Watanabe',
    company: 'Daikin Industries',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    role: 'Verified Employer'
  },
  'msg-lrn-6': {
    employerName: 'Hiroshi Sato',
    company: 'Panasonic Energy',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
    role: 'Verified Employer'
  }
};

export default function LearnerMessagesView() {
  const [threads, setThreads] = useState(() => messagesService.getThreads());
  const [activeThreadId, setActiveThreadId] = useState(() => {
    const all = messagesService.getThreads();
    const alexThread = all.find((t) => t.learnerName === 'Alex Morgan') || all[0];
    return alexThread ? alexThread.id : null;
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [replyText, setReplyText] = useState('');
  const [mobileShowChat, setMobileShowChat] = useState(false);

  const messagesEndRef = useRef(null);

  // Sync if employer sends a message in another tab or same browser session
  useEffect(() => {
    const syncMessages = () => setThreads(messagesService.getThreads());
    window.addEventListener('storage', syncMessages);
    window.addEventListener('focus', syncMessages);
    return () => {
      window.removeEventListener('storage', syncMessages);
      window.removeEventListener('focus', syncMessages);
    };
  }, []);

  // Build learner-facing employer conversations (prioritizing Alex Morgan's active thread)
  const learnerThreads = useMemo(() => {
    const enriched = threads.map((t) => {
      const emp = EMPLOYER_PROFILES[t.id] || {
        employerName: 'Kenji Takahashi',
        company: 'Toyota Denso Japan',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
        role: 'Verified Employer'
      };
      return { ...t, ...emp };
    });

    const q = searchQuery.toLowerCase().trim();
    if (!q) return enriched;
    return enriched.filter(
      (t) =>
        t.employerName.toLowerCase().includes(q) ||
        t.company.toLowerCase().includes(q) ||
        (t.learnerTrack || '').toLowerCase().includes(q)
    );
  }, [threads, searchQuery]);

  const activeThread =
    learnerThreads.find((t) => t.id === activeThreadId) || learnerThreads[0] || null;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeThread?.id, activeThread?.messages?.length]);

  const handleSelectThread = (thread) => {
    setActiveThreadId(thread.id);
    setMobileShowChat(true);
    if (thread.learnerUnread) {
      const updated = messagesService.markLearnerRead(thread.id);
      setThreads(updated);
    }
  };

  const handleSendReply = (e) => {
    e.preventDefault();
    if (!activeThread || !replyText.trim()) return;

    const updated = messagesService.sendLearnerReply(activeThread.id, replyText);
    setThreads(updated);
    setReplyText('');
  };

  return (
    <div style={{ width: '100%', maxWidth: '100%', margin: '0 auto' }}>
      <div
        className={`learner-chat-shell ${mobileShowChat ? 'mobile-chat-active' : ''}`}
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '20px',
          border: '1px solid #E2E8F0',
          boxShadow: '0 4px 20px rgba(11, 18, 47, 0.04)',
          display: 'grid',
          gridTemplateColumns: '340px 1fr',
          height: 'calc(100vh - 140px)',
          minHeight: '600px',
          overflow: 'hidden'
        }}
      >
        {/* LEFT PANE: EMPLOYER CONVERSATIONS */}
        <div
          className="chat-sidebar-pane"
          style={{
            borderRight: '1px solid #E2E8F0',
            display: 'flex',
            flexDirection: 'column',
            backgroundColor: '#FAFBFD',
            minHeight: 0
          }}
        >
          <div style={{ padding: '18px 18px 14px', borderBottom: '1px solid #E2E8F0', backgroundColor: '#FFFFFF' }}>
            <h2 style={{ fontSize: '20px', fontWeight: '800', color: '#0B122F', margin: '0 0 12px', letterSpacing: '-0.02em' }}>
              Messages
            </h2>
            <div style={{ position: 'relative' }}>
              <Search size={15} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
              <input
                type="text"
                placeholder="Search employer or company..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  width: '100%',
                  padding: '9px 12px 9px 36px',
                  borderRadius: '10px',
                  border: '1px solid #E2E8F0',
                  backgroundColor: '#F8FAFC',
                  fontSize: '13px',
                  boxSizing: 'border-box',
                  outline: 'none'
                }}
              />
            </div>
          </div>

          <div style={{ flex: 1, overflowY: 'auto' }}>
            {learnerThreads.map((thread) => {
              const isSelected = activeThread && activeThread.id === thread.id;
              const lastMsg = thread.messages[thread.messages.length - 1];
              return (
                <div
                  key={thread.id}
                  onClick={() => handleSelectThread(thread)}
                  style={{
                    padding: '15px 18px',
                    borderBottom: '1px solid #F1F5F9',
                    backgroundColor: isSelected ? '#EEF2FF' : 'transparent',
                    borderLeft: isSelected ? '3px solid #304FE8' : '3px solid transparent',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <div style={{ position: 'relative', flexShrink: 0 }}>
                    <img
                      src={thread.avatar}
                      alt={thread.employerName}
                      style={{ width: '44px', height: '44px', borderRadius: '50%', objectFit: 'cover' }}
                    />
                    <span
                      style={{
                        position: 'absolute',
                        bottom: '1px',
                        right: '1px',
                        width: '10px',
                        height: '10px',
                        borderRadius: '50%',
                        backgroundColor: '#10B981',
                        border: '2px solid #FFFFFF'
                      }}
                    />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
                      <span style={{ fontSize: '14px', fontWeight: '800', color: '#0B122F', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {thread.employerName}
                      </span>
                      <span style={{ fontSize: '11px', color: '#94A3B8', flexShrink: 0 }}>
                        {lastMsg?.time || ''}
                      </span>
                    </div>
                    <div style={{ fontSize: '11.5px', color: '#304FE8', fontWeight: '700', marginTop: '2px' }}>
                      {thread.company}
                    </div>
                    <div style={{ fontSize: '12.5px', color: thread.learnerUnread ? '#0B122F' : '#64748B', fontWeight: thread.learnerUnread ? '700' : '400', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginTop: '3px' }}>
                      {lastMsg?.sender === 'learner' ? 'You: ' : ''}{lastMsg?.text || ''}
                    </div>
                  </div>
                  {thread.learnerUnread && (
                    <span style={{ width: '9px', height: '9px', borderRadius: '50%', backgroundColor: '#304FE8', flexShrink: 0 }} />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT PANE: ACTIVE CHAT WITH EMPLOYER */}
        <div
          className="chat-main-pane"
          style={{
            display: 'flex',
            flexDirection: 'column',
            minHeight: 0,
            backgroundColor: '#FFFFFF'
          }}
        >
          {activeThread ? (
            <>
              <div
                style={{
                  padding: '16px 24px',
                  borderBottom: '1px solid #E2E8F0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                  backgroundColor: '#FFFFFF'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <button
                    className="chat-mobile-back"
                    onClick={() => setMobileShowChat(false)}
                    style={{
                      display: 'none',
                      background: '#F1F5F9',
                      border: 'none',
                      borderRadius: '8px',
                      padding: '7px',
                      cursor: 'pointer',
                      color: '#0B122F'
                    }}
                  >
                    <ArrowLeft size={16} />
                  </button>
                  <img
                    src={activeThread.avatar}
                    alt={activeThread.employerName}
                    style={{ width: '44px', height: '44px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #EEF2FF' }}
                  />
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '16px', fontWeight: '800', color: '#0B122F' }}>
                        {activeThread.employerName}
                      </span>
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: '700',
                          padding: '2px 8px',
                          borderRadius: '100px',
                          backgroundColor: '#ECFDF5',
                          color: '#059669',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}
                      >
                        <ShieldCheck size={11} /> {activeThread.role}
                      </span>
                    </div>
                    <div style={{ fontSize: '12px', color: '#10B981', fontWeight: '600', marginTop: '2px' }}>
                      Online · {activeThread.company}
                    </div>
                  </div>
                </div>
              </div>

              {/* Message Feed */}
              <div
                style={{
                  flex: 1,
                  overflowY: 'auto',
                  padding: '24px 28px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '16px',
                  backgroundColor: '#F8FAFC'
                }}
              >
                {activeThread.messages.map((m) => {
                  const isLearner = m.sender === 'learner';
                  return (
                    <div
                      key={m.id}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-end',
                        justifyContent: isLearner ? 'flex-end' : 'flex-start',
                        gap: '10px'
                      }}
                    >
                      {!isLearner && (
                        <img
                          src={activeThread.avatar}
                          alt={activeThread.employerName}
                          style={{ width: '30px', height: '30px', borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
                        />
                      )}
                      <div style={{ maxWidth: '68%' }}>
                        <div
                          style={{
                            padding: '12px 16px',
                            borderRadius: isLearner ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                            backgroundColor: isLearner ? '#304FE8' : '#FFFFFF',
                            color: isLearner ? '#FFFFFF' : '#0B122F',
                            border: isLearner ? 'none' : '1px solid #E2E8F0',
                            boxShadow: isLearner
                              ? '0 2px 10px rgba(48, 79, 232, 0.2)'
                              : '0 1px 4px rgba(11, 18, 47, 0.04)',
                            fontSize: '14px',
                            lineHeight: '1.55'
                          }}
                        >
                          {m.text}
                        </div>
                        <div
                          style={{
                            fontSize: '11px',
                            color: '#94A3B8',
                            marginTop: '5px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: isLearner ? 'flex-end' : 'flex-start',
                            gap: '4px'
                          }}
                        >
                          <span>{m.time}</span>
                          {isLearner && <CheckCheck size={13} color="#304FE8" />}
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Reply Input */}
              <div style={{ borderTop: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', padding: '14px 20px' }}>
                <form onSubmit={handleSendReply} style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder={`Reply to ${activeThread.employerName}...`}
                    style={{
                      flex: 1,
                      padding: '12px 16px',
                      borderRadius: '12px',
                      border: '1.5px solid #E2E8F0',
                      backgroundColor: '#F8FAFC',
                      fontSize: '14px',
                      outline: 'none',
                      color: '#0B122F'
                    }}
                  />
                  <button
                    type="submit"
                    disabled={!replyText.trim()}
                    style={{
                      padding: '12px 22px',
                      borderRadius: '12px',
                      border: 'none',
                      backgroundColor: replyText.trim() ? '#304FE8' : '#E2E8F0',
                      color: replyText.trim() ? '#FFFFFF' : '#94A3B8',
                      fontSize: '13.5px',
                      fontWeight: '700',
                      cursor: replyText.trim() ? 'pointer' : 'not-allowed',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '7px'
                    }}
                  >
                    <Send size={15} /> Send
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#94A3B8', padding: '24px' }}>
              <MessageSquare size={40} />
              <p style={{ fontSize: '14px', marginTop: '10px' }}>No messages yet.</p>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @media (max-width: 820px) {
          .learner-chat-shell {
            grid-template-columns: 1fr !important;
            height: calc(100vh - 120px) !important;
          }
          .learner-chat-shell .chat-main-pane {
            display: none !important;
          }
          .learner-chat-shell.mobile-chat-active .chat-sidebar-pane {
            display: none !important;
          }
          .learner-chat-shell.mobile-chat-active .chat-main-pane {
            display: flex !important;
          }
          .chat-mobile-back {
            display: inline-flex !important;
          }
        }
      `}</style>
    </div>
  );
}
