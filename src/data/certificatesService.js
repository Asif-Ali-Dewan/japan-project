const STORAGE_KEY = 'samurai_issued_certificates_v1';

const INITIAL_CERTIFICATES = [
  {
    id: 'ST-CERT-2026-8849',
    title: 'Automotive Mechanic & Engine Diagnostics',
    issuedTo: 'Olivia Martin',
    completionDate: 'November 14, 2026',
    instructor: 'Yuki Matsuoka',
    hours: '96 Workshop Hours'
  },
  {
    id: 'ST-CERT-2026-7210',
    title: 'AC & Refrigeration Technician (HVAC)',
    issuedTo: 'Olivia Martin',
    completionDate: 'October 28, 2026',
    instructor: 'Daiki Watanabe',
    hours: '80 Workshop Hours'
  },
  {
    id: 'ST-CERT-2026-6401',
    title: 'Welding & Structural Metal Fabrication',
    issuedTo: 'Olivia Martin',
    completionDate: 'September 19, 2026',
    instructor: 'Takeshi Mori',
    hours: '96 Workshop Hours'
  },
  {
    id: 'ST-CERT-2026-5128',
    title: 'Electrical Installation & 3-Phase Power Distribution',
    issuedTo: 'Olivia Martin',
    completionDate: 'August 05, 2026',
    instructor: 'Hiroshi Sato',
    hours: '96 Workshop Hours'
  }
];

export const certificatesService = {
  getCertificates: () => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error(e);
    }
    return INITIAL_CERTIFICATES;
  },

  issueCertificate: ({ title, issuedTo, instructor = 'Admin Curriculum Board', hours = '96 Workshop Hours' }) => {
    const current = certificatesService.getCertificates();
    const randomCode = Math.floor(1000 + Math.random() * 8999);
    const formattedDate = new Date().toLocaleDateString('en-US', {
      month: 'long',
      day: '2-digit',
      year: 'numeric'
    });

    const newCert = {
      id: `ST-CERT-2026-${randomCode}`,
      title: title.trim(),
      issuedTo: issuedTo.trim(),
      completionDate: formattedDate,
      instructor: instructor.trim() || 'Admin Curriculum Board',
      hours: hours.trim() || '96 Workshop Hours'
    };

    const updated = [newCert, ...current];
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
    return { updated, newCert };
  },

  deleteCertificate: (certId) => {
    const current = certificatesService.getCertificates();
    const updated = current.filter((c) => c.id !== certId);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
    return updated;
  }
};
