import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Search,
  Send,
  MessageSquare,
  Plus,
  X,
  ArrowLeft,
  CheckCheck
} from 'lucide-react';
import { messagesService } from '../../data/messagesService';

const QUICK_LEARNERS = [
  {
    id: 'lrn-1',
    name: 'Alex Morgan',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    track: 'Automotive Diagnostics',
    learnerType: 'Company Employee'
  },
  {
    id: 'lrn-2',
    name: 'Marcus Vance',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    track: 'Commercial HVAC & Heat Pumps',
    learnerType: 'Company Employee'
  },
  {
    id: 'lrn-3',
    name: 'Kenzo Shiraishi',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
    track: 'Hydraulic & Pressure Welding',
    learnerType: 'Company Employee'
  },
  {
    id: 'lrn-4',
    name: 'Elena Rostova',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
    track: 'EV Battery Assembly',
    learnerType: 'Normal Learner'
  },
  {
    id: 'lrn-5',
    name: 'Tariq Al-Mansoor',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80',
    track: 'Automotive Diagnostics',
    learnerType: 'Normal Learner'
  },
  {
    id: 'lrn-6',
    name: 'Yuna Kobayashi',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80',
    track: 'Electrical & Automation',
    learnerType: 'Normal Learner'
  }
];

const QUICK_REPLIES = [
  'Great work on your latest lab submission!',
  'Please join our upcoming live workshop session.',
  'Are you available for a quick technical interview?'
];

export default function EmployerMessagesView() {
  const [threads, setThreads] = useState(() => messagesService.getThreads());
  const [activeThreadId, setActiveThreadId] = useState(() => {
    const initial = messagesService.getThreads();
    return initial.length > 0 ? initial[0].id : null;
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [threadFilter, setThreadFilter] = useState('all'); // 'all' | 'unread' | 'employees'
  const [replyText, setReplyText] = useState('');
  const [isComposeOpen, setIsComposeOpen] = useState(false);
  const [mobileShowChat, setMobileShowChat] = useState(false);

  const messagesEndRef = useRef(null);

  const filteredThreads = useMemo(() => {
    return threads.filter((t) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        t.learnerName.toLowerCase().includes(q) ||
        (t.learnerTrack || '').toLowerCase().includes(q);
      const matchesFilter =
        threadFilter === 'all' ||
        (threadFilter === 'unread' && t.unread) ||
        (threadFilter === 'employees' && t.learnerType === 'Company Employee');
      return matchesSearch && matchesFilter;
    });
  }, [threads, searchQuery, threadFilter]);

  const activeThread = threads.find((t) => t.id === activeThreadId) || filteredThreads[0] || null;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeThread?.id, activeThread?.messages?.length]);

  const handleSelectThread = (thread) => {
    setActiveThreadId(thread.id);
    setMobileShowChat(true);
    if (thread.unread) {
      const updated = messagesService.markRead(thread.id);
      setThreads(updated);
    }
  };

  const handleSendReply = (e) => {
    e.preventDefault();
    if (!activeThread || !replyText.trim()) return;

    const updated = messagesService.sendMessage(
      {
        id: activeThread.learnerId,
        name: activeThread.learnerName,
        avatar: activeThread.learnerAvatar,
        track: activeThread.learnerTrack,
        learnerType: activeThread.learnerType
      },
      replyText
    );
    setThreads(updated);
    setActiveThreadId(updated[0].id);
    setReplyText('');
  };

  const handleStartNewChat = (learner) => {
    const existing = threads.find(
      (t) => t.learnerId === learner.id || t.learnerName === learner.name
    );
    if (existing) {
      setActiveThreadId(existing.id);
      setMobileShowChat(true);
      setIsComposeOpen(false);
      return;
    }
    const updated = messagesService.sendMessage(
      learner,
      `Hello ${learner.name}, let's connect regarding ${learner.track}.`
    );
    setThreads(updated);
    setActiveThreadId(updated[0].id);
    setMobileShowChat(true);
    setIsComposeOpen(false);
  };

  return (
    <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
      <div
        className={`employer-chat-shell ${mobileShowChat ? 'mobile-chat-active' : ''}`}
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
        {/* LEFT PANE: CONVERSATIONS */}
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
          {/* Sidebar Header + Compose Button */}
          <div style={{ padding: '18px 18px 12px', borderBottom: '1px solid #E2E8F0', backgroundColor: '#FFFFFF' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: '800', color: '#0B122F', margin: 0, letterSpacing: '-0.02em' }}>
                Messages
              </h2>
              <button
                onClick={() => setIsComposeOpen(true)}
                style={{
                  padding: '7px 12px',
                  borderRadius: '9px',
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
                <Plus size={14} /> New Chat
              </button>
            </div>

            {/* Search */}
            <div style={{ position: 'relative', marginBottom: '12px' }}>
              <Search size={15} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
              <input
                type="text"
                placeholder="Search learner or trade..."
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

            {/* Filter Pills */}
            <div style={{ display: 'flex', gap: '6px' }}>
              {[
                { id: 'all', label: 'All' },
                { id: 'unread', label: 'Unread' },
                { id: 'employees', label: 'Employees' }
              ].map((f) => {
                const active = threadFilter === f.id;
                return (
                  <button
                    key={f.id}
                    onClick={() => setThreadFilter(f.id)}
                    style={{
                      flex: 1,
                      padding: '6px 8px',
                      borderRadius: '8px',
                      border: 'none',
                      backgroundColor: active ? '#EEF2FF' : '#F1F5F9',
                      color: active ? '#304FE8' : '#64748B',
                      fontSize: '12px',
                      fontWeight: '700',
                      cursor: 'pointer'
                    }}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Threads List */}
          <div style={{ flex: 1, overflowY: 'auto' }}>
            {filteredThreads.length === 0 ? (
              <div style={{ padding: '36px 20px', textAlign: 'center', color: '#94A3B8', fontSize: '13px' }}>
                No conversations match your filter.
              </div>
            ) : (
              filteredThreads.map((thread) => {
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
                        src={thread.learnerAvatar}
                        alt={thread.learnerName}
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
                          {thread.learnerName}
                        </span>
                        <span style={{ fontSize: '11px', color: '#94A3B8', flexShrink: 0 }}>
                          {lastMsg?.time || ''}
                        </span>
                      </div>
                      <div style={{ fontSize: '11.5px', color: '#304FE8', fontWeight: '700', marginTop: '2px' }}>
                        {thread.learnerTrack}
                      </div>
                      <div style={{ fontSize: '12.5px', color: thread.unread ? '#0B122F' : '#64748B', fontWeight: thread.unread ? '700' : '400', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginTop: '3px' }}>
                        {lastMsg?.sender === 'employer' ? 'You: ' : ''}{lastMsg?.text || ''}
                      </div>
                    </div>
                    {thread.unread && (
                      <span style={{ width: '9px', height: '9px', borderRadius: '50%', backgroundColor: '#304FE8', flexShrink: 0 }} />
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* RIGHT PANE: ACTIVE CONVERSATION */}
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
              {/* Active Chat Header */}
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
                    src={activeThread.learnerAvatar}
                    alt={activeThread.learnerName}
                    style={{ width: '44px', height: '44px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #EEF2FF' }}
                  />
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '16px', fontWeight: '800', color: '#0B122F' }}>
                        {activeThread.learnerName}
                      </span>
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: '700',
                          padding: '2px 8px',
                          borderRadius: '100px',
                          backgroundColor: activeThread.learnerType === 'Company Employee' ? '#EEF2FF' : '#F1F5F9',
                          color: activeThread.learnerType === 'Company Employee' ? '#304FE8' : '#475569'
                        }}
                      >
                        {activeThread.learnerType}
                      </span>
                    </div>
                    <div style={{ fontSize: '12px', color: '#10B981', fontWeight: '600', marginTop: '2px' }}>
                      Online · {activeThread.learnerTrack}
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
                  const isEmployer = m.sender === 'employer';
                  return (
                    <div
                      key={m.id}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-end',
                        justifyContent: isEmployer ? 'flex-end' : 'flex-start',
                        gap: '10px'
                      }}
                    >
                      {!isEmployer && (
                        <img
                          src={activeThread.learnerAvatar}
                          alt={activeThread.learnerName}
                          style={{ width: '30px', height: '30px', borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
                        />
                      )}
                      <div style={{ maxWidth: '68%' }}>
                        <div
                          style={{
                            padding: '12px 16px',
                            borderRadius: isEmployer ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                            backgroundColor: isEmployer ? '#304FE8' : '#FFFFFF',
                            color: isEmployer ? '#FFFFFF' : '#0B122F',
                            border: isEmployer ? 'none' : '1px solid #E2E8F0',
                            boxShadow: isEmployer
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
                            justifyContent: isEmployer ? 'flex-end' : 'flex-start',
                            gap: '4px'
                          }}
                        >
                          <span>{m.time}</span>
                          {isEmployer && <CheckCheck size={13} color="#304FE8" />}
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Quick Reply Suggestions + Composer */}
              <div style={{ borderTop: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', padding: '12px 20px 16px' }}>
                {/* Quick Reply Chips */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '7px', marginBottom: '10px' }}>
                  {QUICK_REPLIES.map((qr) => (
                    <button
                      key={qr}
                      type="button"
                      onClick={() => setReplyText(qr)}
                      style={{
                        padding: '5px 11px',
                        borderRadius: '100px',
                        border: '1px solid #E2E8F0',
                        backgroundColor: '#F8FAFC',
                        color: '#475569',
                        fontSize: '11.5px',
                        fontWeight: '600',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = '#304FE8';
                        e.currentTarget.style.color = '#304FE8';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = '#E2E8F0';
                        e.currentTarget.style.color = '#475569';
                      }}
                    >
                      {qr}
                    </button>
                  ))}
                </div>

                {/* Input Row */}
                <form onSubmit={handleSendReply} style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder={`Type a message to ${activeThread.learnerName}...`}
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
                      gap: '7px',
                      transition: 'all 0.15s ease'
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
              <p style={{ fontSize: '14px', marginTop: '10px' }}>Select a conversation or start a new chat.</p>
            </div>
          )}
        </div>
      </div>

      {/* NEW CHAT MODAL */}
      {isComposeOpen && (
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
          onClick={() => setIsComposeOpen(false)}
        >
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '20px',
              maxWidth: '460px',
              width: '100%',
              padding: '24px',
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.28)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: '800', color: '#0B122F', margin: 0 }}>Start New Conversation</h3>
              <button onClick={() => setIsComposeOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B' }}>
                <X size={20} />
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '360px', overflowY: 'auto' }}>
              {QUICK_LEARNERS.map((lrn) => (
                <button
                  key={lrn.id}
                  onClick={() => handleStartNewChat(lrn)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '12px',
                    border: '1px solid #E2E8F0',
                    backgroundColor: '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    cursor: 'pointer',
                    textAlign: 'left'
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F8FAFC')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#FFFFFF')}
                >
                  <img src={lrn.avatar} alt={lrn.name} style={{ width: '38px', height: '38px', borderRadius: '50%', objectFit: 'cover' }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '14px', fontWeight: '800', color: '#0B122F' }}>{lrn.name}</div>
                    <div style={{ fontSize: '12px', color: '#64748B' }}>{lrn.track} · {lrn.learnerType}</div>
                  </div>
                  <Send size={14} color="#304FE8" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <style>{`
        @media (max-width: 820px) {
          .employer-chat-shell {
            grid-template-columns: 1fr !important;
            height: calc(100vh - 120px) !important;
          }
          .employer-chat-shell .chat-main-pane {
            display: none !important;
          }
          .employer-chat-shell.mobile-chat-active .chat-sidebar-pane {
            display: none !important;
          }
          .employer-chat-shell.mobile-chat-active .chat-main-pane {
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
