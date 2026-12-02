import React, { useState, useMemo } from 'react';
import {
  Search,
  Send,
  MessageSquare,
  CheckCircle2
} from 'lucide-react';
import { messagesService } from '../../data/messagesService';

export default function EmployerMessagesView() {
  const [threads, setThreads] = useState(() => messagesService.getThreads());
  const [activeThreadId, setActiveThreadId] = useState(() => {
    const initial = messagesService.getThreads();
    return initial.length > 0 ? initial[0].id : null;
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [replyText, setReplyText] = useState('');

  const filteredThreads = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return threads;
    return threads.filter(
      (t) =>
        t.learnerName.toLowerCase().includes(q) ||
        (t.learnerTrack || '').toLowerCase().includes(q)
    );
  }, [threads, searchQuery]);

  const activeThread = threads.find((t) => t.id === activeThreadId) || filteredThreads[0] || null;

  const handleSelectThread = (thread) => {
    setActiveThreadId(thread.id);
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

  return (
    <div style={{ maxWidth: '1240px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          padding: '20px 24px',
          border: '1px solid #E2E8F0'
        }}
      >
        <h1 style={{ fontSize: '24px', fontWeight: '800', color: '#0B122F', margin: '0 0 4px', letterSpacing: '-0.02em' }}>
          Messages
        </h1>
        <p style={{ fontSize: '13.5px', color: '#64748B', margin: 0 }}>
          Direct communication with learners and company employees.
        </p>
      </div>

      {/* Chat Layout */}
      <div
        className="employer-messages-grid"
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          border: '1px solid #E2E8F0',
          display: 'grid',
          gridTemplateColumns: '320px 1fr',
          minHeight: '540px',
          overflow: 'hidden'
        }}
      >
        {/* Left: Conversation List */}
        <div style={{ borderRight: '1px solid #E2E8F0', display: 'flex', flexDirection: 'column', backgroundColor: '#FAFBFD' }}>
          <div style={{ padding: '14px', borderBottom: '1px solid #E2E8F0' }}>
            <div style={{ position: 'relative' }}>
              <Search size={15} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
              <input
                type="text"
                placeholder="Search conversations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  width: '100%',
                  padding: '9px 12px 9px 36px',
                  borderRadius: '9px',
                  border: '1px solid #E2E8F0',
                  backgroundColor: '#FFFFFF',
                  fontSize: '13px',
                  boxSizing: 'border-box',
                  outline: 'none'
                }}
              />
            </div>
          </div>

          <div style={{ flex: 1, overflowY: 'auto' }}>
            {filteredThreads.map((thread) => {
              const isSelected = activeThread && activeThread.id === thread.id;
              const lastMsg = thread.messages[thread.messages.length - 1];
              return (
                <div
                  key={thread.id}
                  onClick={() => handleSelectThread(thread)}
                  style={{
                    padding: '14px 16px',
                    borderBottom: '1px solid #F1F5F9',
                    backgroundColor: isSelected ? '#EEF2FF' : 'transparent',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    transition: 'background-color 0.15s ease'
                  }}
                >
                  <img
                    src={thread.learnerAvatar}
                    alt={thread.learnerName}
                    style={{ width: '42px', height: '42px', borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
                      <span style={{ fontSize: '13.5px', fontWeight: '800', color: '#0B122F', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {thread.learnerName}
                      </span>
                      <span style={{ fontSize: '11px', color: '#94A3B8', flexShrink: 0 }}>
                        {lastMsg?.time || ''}
                      </span>
                    </div>
                    <div style={{ fontSize: '11.5px', color: '#304FE8', fontWeight: '600', marginTop: '1px' }}>
                      {thread.learnerTrack}
                    </div>
                    <div style={{ fontSize: '12px', color: '#64748B', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginTop: '2px' }}>
                      {lastMsg?.sender === 'employer' ? 'You: ' : ''}{lastMsg?.text || ''}
                    </div>
                  </div>
                  {thread.unread && (
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#304FE8', flexShrink: 0 }} />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Active Chat */}
        <div style={{ display: 'flex', flexDirection: 'column', height: '540px' }}>
          {activeThread ? (
            <>
              {/* Thread Header */}
              <div style={{ padding: '16px 22px', borderBottom: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', gap: '12px' }}>
                <img
                  src={activeThread.learnerAvatar}
                  alt={activeThread.learnerName}
                  style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }}
                />
                <div>
                  <div style={{ fontSize: '15px', fontWeight: '800', color: '#0B122F' }}>{activeThread.learnerName}</div>
                  <div style={{ fontSize: '12px', color: '#64748B' }}>
                    {activeThread.learnerTrack} · {activeThread.learnerType}
                  </div>
                </div>
              </div>

              {/* Messages Feed */}
              <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: '12px', backgroundColor: '#F8FAFC' }}>
                {activeThread.messages.map((m) => {
                  const isEmployer = m.sender === 'employer';
                  return (
                    <div
                      key={m.id}
                      style={{
                        alignSelf: isEmployer ? 'flex-end' : 'flex-start',
                        maxWidth: '72%'
                      }}
                    >
                      <div
                        style={{
                          padding: '11px 15px',
                          borderRadius: isEmployer ? '14px 14px 4px 14px' : '14px 14px 14px 4px',
                          backgroundColor: isEmployer ? '#304FE8' : '#FFFFFF',
                          color: isEmployer ? '#FFFFFF' : '#0B122F',
                          border: isEmployer ? 'none' : '1px solid #E2E8F0',
                          fontSize: '13.5px',
                          lineHeight: '1.5'
                        }}
                      >
                        {m.text}
                      </div>
                      <div style={{ fontSize: '10.5px', color: '#94A3B8', marginTop: '4px', textAlign: isEmployer ? 'right' : 'left' }}>
                        {m.time}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Reply Form */}
              <form
                onSubmit={handleSendReply}
                style={{ padding: '14px 20px', borderTop: '1px solid #E2E8F0', display: 'flex', gap: '10px', backgroundColor: '#FFFFFF' }}
              >
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder={`Message ${activeThread.learnerName}...`}
                  style={{
                    flex: 1,
                    padding: '10px 14px',
                    borderRadius: '10px',
                    border: '1px solid #CBD5E1',
                    fontSize: '13.5px',
                    outline: 'none'
                  }}
                />
                <button
                  type="submit"
                  style={{
                    padding: '10px 18px',
                    borderRadius: '10px',
                    border: 'none',
                    backgroundColor: '#304FE8',
                    color: '#FFFFFF',
                    fontSize: '13px',
                    fontWeight: '700',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <Send size={14} /> Send
                </button>
              </form>
            </>
          ) : (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#94A3B8' }}>
              <MessageSquare size={36} />
              <p style={{ fontSize: '14px', marginTop: '10px' }}>Select a conversation to view messages.</p>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @media (max-width: 820px) {
          .employer-messages-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
