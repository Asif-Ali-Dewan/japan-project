import React, { useState, useRef, useEffect } from 'react';
import { Globe, ChevronDown, Check } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const LANGUAGE_OPTIONS = [
  { code: 'en', name: 'English', native: 'EN' },
  { code: 'ja', name: 'Japanese', native: '日本語' },
  { code: 'bn', name: 'Bangla', native: 'বাংলা' },
  { code: 'my', name: 'Myanmar', native: 'မြန်မာ' },
  { code: 'id', name: 'Indonesian', native: 'Bahasa' }
];

export default function LanguageToggle({ className = '', style = {}, variant = 'default' }) {
  const { language, toggleLanguage } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const isTransparent = variant === 'transparent';

  const currentLang =
    LANGUAGE_OPTIONS.find((opt) => opt.code === language) || LANGUAGE_OPTIONS[0];

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return (
    <div
      ref={dropdownRef}
      className={`lang-toggle-wrapper ${className}`}
      style={{
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        flexShrink: 0,
        userSelect: 'none',
        ...style
      }}
    >
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label="Select language"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '7px',
          padding: '6px 12px',
          borderRadius: '100px',
          border: isTransparent ? '1px solid rgba(255, 255, 255, 0.3)' : '1px solid #E2E8F0',
          backgroundColor: isTransparent ? 'rgba(255, 255, 255, 0.14)' : '#F8FAFC',
          color: isTransparent ? '#FFFFFF' : '#0B122F',
          backdropFilter: isTransparent ? 'blur(10px)' : 'none',
          fontSize: '12.5px',
          fontWeight: '700',
          cursor: 'pointer',
          transition: 'all 0.2s ease',
          outline: 'none'
        }}
      >
        <Globe size={14} style={{ opacity: 0.9, flexShrink: 0 }} />
        <span>{currentLang.native}</span>
        <ChevronDown
          size={13}
          style={{
            opacity: 0.8,
            transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.2s ease'
          }}
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          aria-label="Language options"
          style={{
            position: 'absolute',
            top: 'calc(100% + 8px)',
            right: 0,
            minWidth: '180px',
            backgroundColor: '#FFFFFF',
            borderRadius: '12px',
            border: '1px solid #E2E8F0',
            boxShadow: '0 12px 32px rgba(11, 18, 47, 0.14)',
            padding: '6px',
            zIndex: 1200,
            display: 'flex',
            flexDirection: 'column',
            gap: '2px'
          }}
        >
          {LANGUAGE_OPTIONS.map((opt) => {
            const isSelected = opt.code === currentLang.code;
            return (
              <button
                key={opt.code}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  toggleLanguage(opt.code);
                  setIsOpen(false);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  width: '100%',
                  padding: '8px 10px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: isSelected ? '#EEF2FF' : 'transparent',
                  color: isSelected ? '#1C36D0' : '#0B122F',
                  fontSize: '13px',
                  fontWeight: isSelected ? '700' : '600',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'background-color 0.15s ease'
                }}
                onMouseEnter={(e) => {
                  if (!isSelected) e.currentTarget.style.backgroundColor = '#F8FAFC';
                }}
                onMouseLeave={(e) => {
                  if (!isSelected) e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span>{opt.name}</span>
                  <span style={{ fontSize: '11.5px', color: isSelected ? '#304FE8' : '#64748B', fontWeight: '600' }}>
                    {opt.native}
                  </span>
                </span>
                {isSelected && <Check size={14} color="#304FE8" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
