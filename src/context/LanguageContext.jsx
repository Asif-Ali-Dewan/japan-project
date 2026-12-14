import React, { createContext, useContext, useState, useEffect } from 'react';

const LanguageContext = createContext();

export const translations = {
  en: {
    nav: {
      acceleration: 'Acceleration',
      courses: 'Courses',
      certificates: 'Certificates',
      jobs: 'Jobs',
      teach: 'Teach',
      login: 'Log In',
      getStarted: 'Get Started'
    },
    portal: {
      searchPlaceholder: 'Search labs, apprentices...',
      notifications: 'Notifications',
      logout: 'Sign Out',
      activeStatus: 'Active',
      instructorMode: 'Instructor Mode',
      studentMode: 'Apprentice Mode'
    }
  },
  ja: {
    nav: {
      acceleration: 'キャリア加速',
      courses: '講座一覧',
      certificates: 'JIS資格認定',
      jobs: '就職求人',
      teach: '講師募集',
      login: 'ログイン',
      getStarted: '始める'
    },
    portal: {
      searchPlaceholder: '講座・見習いを検索...',
      notifications: 'お知らせ',
      logout: 'サインアウト',
      activeStatus: '稼働中',
      instructorMode: '指導員モード',
      studentMode: '見習い受講生モード'
    }
  },
  bn: {
    nav: {
      acceleration: 'ক্যারিয়ার ত্বরান্বিত',
      courses: 'কোর্সসমূহ',
      certificates: 'সার্টিফিকেট',
      jobs: 'চাকরি',
      teach: 'শেখান',
      login: 'লগ ইন',
      getStarted: 'শুরু করুন'
    },
    portal: {
      searchPlaceholder: 'ল্যাব, শিক্ষানবিস খুঁজুন...',
      notifications: 'বিজ্ঞপ্তি',
      logout: 'সাইন আউট',
      activeStatus: 'সক্রিয়',
      instructorMode: 'প্রশিক্ষক মোড',
      studentMode: 'শিক্ষানবিস মোড'
    }
  },
  my: {
    nav: {
      acceleration: 'အရှိန်မြှင့်တင်ရေး',
      courses: 'သင်တန်းများ',
      certificates: 'လက်မှတ်များ',
      jobs: 'အလုပ်အကိုင်များ',
      teach: 'သင်ကြားရန်',
      login: 'ဝင်ရောက်ရန်',
      getStarted: 'စတင်ရန်'
    },
    portal: {
      searchPlaceholder: 'သင်တန်းနှင့် အလုပ်သင် ရှာဖွေရန်...',
      notifications: 'အသိပေးချက်များ',
      logout: 'ထွက်ရန်',
      activeStatus: 'အသုံးပြုနေသည်',
      instructorMode: 'နည်းပြမုဒ်',
      studentMode: 'သင်တန်းသားမုဒ်'
    }
  },
  id: {
    nav: {
      acceleration: 'Akselerasi',
      courses: 'Kursus',
      certificates: 'Sertifikat',
      jobs: 'Lowongan',
      teach: 'Mengajar',
      login: 'Masuk',
      getStarted: 'Mulai'
    },
    portal: {
      searchPlaceholder: 'Cari lab, peserta...',
      notifications: 'Notifikasi',
      logout: 'Keluar',
      activeStatus: 'Aktif',
      instructorMode: 'Mode Instruktur',
      studentMode: 'Mode Peserta'
    }
  }
};

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    try {
      return localStorage.getItem('samurai_language') || 'en';
    } catch {
      return 'en';
    }
  });

  const toggleLanguage = (lang) => {
    const next = lang || (language === 'en' ? 'ja' : 'en');
    setLanguage(next);
    try {
      localStorage.setItem('samurai_language', next);
    } catch {}
  };

  const t = translations[language] || translations.en;

  return (
    <LanguageContext.Provider value={{ language, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    return {
      language: 'en',
      toggleLanguage: () => {},
      t: translations.en
    };
  }
  return ctx;
}
