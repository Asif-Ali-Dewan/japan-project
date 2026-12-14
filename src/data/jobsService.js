const STORAGE_KEY = 'samurai_job_posts_v1';
const APPLICATIONS_STORAGE_KEY = 'samurai_job_applications_v1';

export const INITIAL_APPLICATIONS = [
  {
    id: 'app-1',
    jobId: 'job-1',
    name: 'Hana Takahashi',
    email: 'hana.takahashi@samuraitalent.io',
    phone: '+81 80-3192-4410',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&h=150&fit=crop&crop=face',
    location: 'Nagoya, Aichi',
    track: 'Automotive & EV Diagnostics',
    jisLevel: 'JIS Level 2 Technician',
    jisScore: '96.8%',
    labHours: '132.0 hrs',
    certsCount: 3,
    skills: ['OBD-II Diagnostics', 'Hybrid Inverter Safety', 'CAN-FD Bus', 'Oscilloscope'],
    bio: 'Hybrid powertrain technician trained in JIS D 1601 ECU diagnostics and CAT IV high-voltage safety protocols.',
    coverNote: 'Completed 132 lab hours in hybrid powertrain diagnostics and ready for Yokohama plant deployment.',
    appliedAt: '1 day ago',
    status: 'Shortlisted'
  },
  {
    id: 'app-2',
    jobId: 'job-1',
    name: 'Kenji Sato',
    email: 'kenji.sato@samuraitalent.io',
    phone: '+81 90-7741-2209',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&h=150&fit=crop&crop=face',
    location: 'Kawasaki, Kanagawa',
    track: 'Automotive Diagnostics',
    jisLevel: 'JIS Apprentice Level 1',
    jisScore: '93.5%',
    labHours: '108.5 hrs',
    certsCount: 2,
    skills: ['OBD-II Scanning', 'ECU Calibration', 'Battery Thermal Check'],
    bio: 'Apprentice automotive diagnostic specialist focused on emission trim analysis and sensor waveform verification.',
    coverNote: 'Looking forward to contributing to Toyota production vehicle diagnostics.',
    appliedAt: '2 days ago',
    status: 'Under Review'
  },
  {
    id: 'app-3',
    jobId: 'job-2',
    name: 'Alex Morgan',
    email: 'alex.morgan@samuraitalent.io',
    phone: '+81 90-4812-3391',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=face',
    location: 'Yokohama, Kanagawa',
    track: 'Automotive & HVAC Systems',
    jisLevel: 'JIS Level 2 Technician',
    jisScore: '98.4%',
    labHours: '148.5 hrs',
    certsCount: 4,
    skills: ['OBD-II Diagnostics', 'Dual-Trace Oscilloscope', 'HV Safety LOTO', 'R-32 Brazing'],
    bio: 'Certified diagnostic specialist experienced in inverter waveform synchronization and high-voltage isolation checks.',
    coverNote: 'Cross-trained in inverter compressor troubleshooting and commercial heat pump diagnostics.',
    appliedAt: '5 hours ago',
    status: 'Interview Scheduled'
  },
  {
    id: 'app-4',
    jobId: 'job-2',
    name: 'Marcus Vance',
    email: 'marcus.vance@samuraitalent.io',
    phone: '+81 80-5519-8832',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
    location: 'Osaka, Japan',
    track: 'Commercial HVAC & Heat Pumps',
    jisLevel: 'JIS Certified Technician',
    jisScore: '94.2%',
    labHours: '112.0 hrs',
    certsCount: 2,
    skills: ['R-32 / R-410A Brazing', 'Vacuum < 300 Microns', 'VRF Heat Pumps', 'IPM Diagnostics'],
    bio: 'Field HVAC technician specializing in nitrogen purge brazing, deep vacuum evacuation, and commercial multi-split inverter diagnostics.',
    coverNote: 'Based in Osaka with valid driver license and full JIS B 8607 brazing compliance.',
    appliedAt: '1 day ago',
    status: 'Shortlisted'
  },
  {
    id: 'app-5',
    jobId: 'job-3',
    name: 'Yuki Nakamura',
    email: 'yuki.nakamura@samuraitalent.io',
    phone: '+81 90-6102-9941',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face',
    location: 'Saitama, Japan',
    track: 'Welding & Hydraulic Pipework',
    jisLevel: 'JIS Z 3801 6G Welder',
    jisScore: '97.1%',
    labHours: '164.0 hrs',
    certsCount: 4,
    skills: ['SMAW / GTAW 6G', 'Hydraulic Schematics', '350 Bar Hydrostatic Test', 'Shop 5S'],
    bio: 'Pipework welding specialist with defect-free radiographic weld history across high-pressure hydraulic manifolds.',
    coverNote: 'Certified in JIS Z 3801 manual welding and experienced with heavy excavator assemblies.',
    appliedAt: '3 days ago',
    status: 'Under Review'
  },
  {
    id: 'app-6',
    jobId: 'job-emp-1',
    name: 'Alex Morgan',
    email: 'alex.morgan@samuraitalent.io',
    phone: '+81 90-4812-3391',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=face',
    location: 'Yokohama, Kanagawa',
    track: 'Automotive Diagnostics',
    jisLevel: 'JIS Level 2 Technician',
    jisScore: '98.4%',
    labHours: '148.5 hrs',
    certsCount: 4,
    skills: ['OBD-II Diagnostics', 'Dual-Trace Oscilloscope', 'HV Safety LOTO', 'CAN-FD Bus'],
    bio: 'Certified diagnostic specialist experienced in hybrid Atkinson powertrain waveform synchronization and high-voltage inverter isolation checks.',
    coverNote: 'Interested in the Senior EV Battery & Inverter Diagnostic Engineer opening in Yokohama.',
    appliedAt: '6 hours ago',
    status: 'Under Review'
  }
];

export const INITIAL_JOBS = [
  {
    id: 'job-1',
    title: 'Automotive & Powertrain Diagnostic Specialist',
    company: 'Toyota Motor Corporation',
    initials: 'TY',
    brandColor: '#E11D48',
    location: 'Yokohama, Kanagawa',
    regionScope: 'Inside Japan',
    level: 'Senior / Lead',
    languageRequirement: 'JLPT N2',
    jobType: 'Full Time',
    applicants: 42,
    matchPercentage: 98,
    salary: '¥5,200,000 - ¥6,800,000 / year',
    postedTime: '2 days ago',
    description: 'Lead ECU scanning, OBD-II oscilloscope diagnostics, and hybrid powertrain circuit troubleshooting for production vehicles adhering to Japanese Industrial Standards.',
    requirements: [
      'Certified Apprentice in Automotive Systems or equivalent',
      'Hands-on experience with OBD-II diagnostic tooling & oscilloscope readouts',
      'Familiarity with JIS workshop safety and hybrid high-voltage safety',
      'Basic Japanese conversational ability for technical floor coordination'
    ],
    benefits: [
      'Full health, pension, and employment insurance coverage',
      'Relocation assistance & subsidized technical apprentice housing',
      'Annual tooling stipend and JIS master certification support'
    ]
  },
  {
    id: 'job-2',
    title: 'Commercial HVAC & Heat Pump Field Technician',
    company: 'Daikin Industries, Ltd.',
    initials: 'DK',
    brandColor: '#0284C7',
    location: 'Osaka, Japan',
    regionScope: 'Inside Japan',
    level: 'Mid-Level Specialist',
    languageRequirement: 'JLPT N3',
    jobType: 'Full Time',
    applicants: 34,
    matchPercentage: 96,
    salary: '¥4,800,000 - ¥6,200,000 / year',
    postedTime: '1 day ago',
    description: 'Install, commission, and maintain large-scale VRV/VRF heat pump systems and thermodynamic chillers across commercial high-rises and factories.',
    requirements: [
      'EPA / Japanese Refrigerant Recovery Certification (R-410A / R-32)',
      'Practical brazing, vacuum decay testing, and manifold gauge diagnostics',
      'Knowledge of inverter compressor troubleshooting',
      'Valid driver license for Kansai regional service dispatch'
    ],
    benefits: [
      'Company utility vehicle provided',
      'Twice-yearly bonus structure',
      'Direct pathway to Daikin Master Technician sign-off'
    ]
  },
  {
    id: 'job-3',
    title: 'Heavy Plant Welder & Hydraulic Pipework Specialist',
    company: 'Komatsu Industrial Ltd.',
    initials: 'KM',
    brandColor: '#D97706',
    location: 'Oyama, Tochigi',
    regionScope: 'Inside Japan',
    level: 'Senior / Lead',
    languageRequirement: 'JLPT N4',
    jobType: 'Contractual',
    applicants: 28,
    matchPercentage: 94,
    salary: '¥4,500,000 - ¥5,800,000 / year',
    postedTime: '3 days ago',
    description: 'Execute SMAW and GTAW pipe joints on hydraulic reservoirs, high-pressure line manifolds, and heavy crawler excavator sub-assemblies.',
    requirements: [
      'JIS Z 3801 manual welding qualification or international 3G/4G equivalent',
      'Ability to interpret hydraulic schematics and fabrication blueprints',
      'Experience in high-pressure leak testing up to 350 bar',
      'Rigorous compliance with shop 5S and protective equipment standards'
    ],
    benefits: [
      'High overtime pay multiplier for scheduled plant turnarounds',
      'Contract-to-hire option after 12 months with strong appraisal',
      'On-site canteen and wellness facilities'
    ]
  },
  {
    id: 'job-4',
    title: 'Lithium Battery Assembly Maintenance Electrician',
    company: 'Panasonic Energy Co.',
    initials: 'PS',
    brandColor: '#2563EB',
    location: 'Tokushima, Japan',
    regionScope: 'Inside Japan',
    level: 'Mid-Level Specialist',
    languageRequirement: 'JLPT N3',
    jobType: 'Full Time',
    applicants: 52,
    matchPercentage: 92,
    salary: '¥4,900,000 - ¥6,400,000 / year',
    postedTime: '4 days ago',
    description: 'Diagnose and maintain automated cell winding, ultrasonic welding stations, and 3-phase automated conveyor distribution panels in cleanroom environments.',
    requirements: [
      'Electrical installation & maintenance certification (Type 2 Electrician equivalent)',
      'Experience with PLC I/O diagnostic checks and multimeter isolation',
      'Comfort working in ESD-protected cleanroom facilities',
      'Solid troubleshooting discipline with documented root cause reports'
    ],
    benefits: [
      'Cleanroom premium allowance',
      'Comprehensive pension and stock purchase plan',
      'Structured technical advancement roadmap'
    ]
  },
  {
    id: 'job-5',
    title: 'Cryogenic & Industrial Refrigeration Pipe Fitter',
    company: 'Mitsubishi Heavy Industries',
    initials: 'MH',
    brandColor: '#DC2626',
    location: 'Yokohama, Kanagawa',
    regionScope: 'Inside Japan',
    level: 'Senior / Lead',
    languageRequirement: 'JLPT N1',
    jobType: 'Contractual',
    applicants: 22,
    matchPercentage: 91,
    salary: '¥5,500,000 - ¥7,000,000 / year',
    postedTime: 'Just now',
    description: 'Perform precision pipe fitting, flange alignment, and silver brazing on liquid nitrogen and ammonia commercial refrigeration pipelines.',
    requirements: [
      'Proven experience in commercial copper and stainless steel piping',
      'Familiarity with hydrostatic pressure testing procedures',
      'Blueprint reading and isometric pipe routing capabilities',
      'Commitment to Japanese industrial safety protocols'
    ],
    benefits: [
      'Specialized hazardous trade allowance',
      'Housing subsidy in the Greater Tokyo/Yokohama area',
      'Full equipment and customized PPE provided'
    ]
  },
  {
    id: 'job-6',
    title: 'Agricultural Machinery Overhaul Mechanic',
    company: 'Kubota Corporation',
    initials: 'KB',
    brandColor: '#16A34A',
    location: 'Tsukuba, Ibaraki',
    regionScope: 'Inside Japan',
    level: 'Junior Technician',
    languageRequirement: 'JLPT N5',
    jobType: 'Hourly',
    applicants: 19,
    matchPercentage: 89,
    salary: '¥2,600 / hour',
    postedTime: '5 days ago',
    description: 'Overhaul diesel engines, hydrostatic transmissions, and PTO drive shafts for combine harvesters and utility tractors.',
    requirements: [
      'Hands-on mechanical repair background with 4-stroke small diesel units',
      'Proficiency in torque wrench calibration and gear tolerance measurement',
      'Ability to test run machinery safely on test tracks',
      'Enthusiasm for Japanese agricultural precision technology'
    ],
    benefits: [
      'Flexible hourly shift patterns',
      'Tooling allowances and overtime pay',
      'Employee machinery discount program'
    ]
  },
  {
    id: 'job-7',
    title: 'EV Wire Harness & Battery Pack Apprentice',
    company: 'Honda R&D Tochigi Center',
    initials: 'HD',
    brandColor: '#EA580C',
    location: 'Haga, Tochigi',
    regionScope: 'Inside Japan',
    level: 'Apprentice / Trainee',
    languageRequirement: 'No Language Requirement',
    jobType: 'Part Time',
    applicants: 31,
    matchPercentage: 88,
    salary: '¥2,400 / hour',
    postedTime: '1 week ago',
    description: 'Assist prototype build engineers with wire routing, CAN bus connector pinouts, and test bench harness assembly under senior mentor guidance.',
    requirements: [
      'Basic electrical schematic reading and crimping proficiency',
      'High attention to detail with wire bundling and heat shrink tubing',
      'Current learner or recent graduate in electrical or automotive trade track',
      'Team-first attitude and eagerness to learn prototype R&D workflows'
    ],
    benefits: [
      'Flexible part-time schedule (20-25 hrs/week)',
      'Free commuter shuttle from Utsunomiya Station',
      'Direct exposure to future EV prototype development'
    ]
  },
  {
    id: 'job-8',
    title: 'Municipal Pumping & Hydraulic Valve Inspector',
    company: 'Ebara Corporation',
    initials: 'EB',
    brandColor: '#0D9488',
    location: 'Tokyo, Japan',
    regionScope: 'Inside Japan',
    level: 'Junior Technician',
    languageRequirement: 'JLPT N4',
    jobType: 'Hourly',
    applicants: 15,
    matchPercentage: 85,
    salary: '¥2,750 / hour',
    postedTime: '3 days ago',
    description: 'Inspect municipal wastewater pumps, impellers, mechanical seals, and automated butterfly valves across Tokyo metropolitan treatment stations.',
    requirements: [
      'Practical background in mechanical pumps and fluid conveyance',
      'Proficiency with dial indicators, feeler gauges, and vibration pens',
      'JIS-compliant safety harness and confined space awareness',
      'Clear documentation of inspection checklists'
    ],
    benefits: [
      'Metropolitan transit expense fully reimbursed',
      'Generous hourly night differential',
      'Public infrastructure contractor credential upon 6 months'
    ],
    status: 'Approved',
    submittedBy: 'Admin'
  },
  {
    id: 'job-9',
    title: 'Hybrid Inverter & Powertrain Calibration Technician',
    company: 'Toyota Denso Service Japan',
    initials: 'TD',
    brandColor: '#304FE8',
    location: 'Nagoya, Aichi',
    regionScope: 'Inside Japan',
    level: 'Mid-Level Specialist',
    languageRequirement: 'JLPT N2',
    jobType: 'Full Time',
    applicants: 0,
    matchPercentage: 97,
    salary: '¥5,400,000 - ¥6,900,000 / year',
    postedTime: '1 hour ago',
    description: 'Perform inverter cooling circuit diagnostics, dual-trace oscilloscope sensor synchronization, and high-voltage isolation checks.',
    requirements: [
      'JIS D 1601 Automotive Diagnostics Certification',
      'CAT IV 1000V High-Voltage safety qualification'
    ],
    benefits: [
      'Company housing subsidy',
      'Full health & pension package'
    ],
    status: 'Pending',
    submittedBy: 'Employer (Kenji Takahashi)'
  },
  {
    id: 'job-10',
    title: 'Overseas EV Battery & Powertrain Commissioning Tech',
    company: 'Toyota Motor Asia Pacific',
    initials: 'TM',
    brandColor: '#304FE8',
    location: 'Bangkok, Thailand',
    regionScope: 'Outside Japan',
    level: 'Mid-Level Specialist',
    languageRequirement: 'English',
    jobType: 'Full Time',
    applicants: 18,
    matchPercentage: 93,
    salary: '¥4,600,000 - ¥6,000,000 / year',
    postedTime: '1 day ago',
    description: 'Support regional EV assembly line commissioning, OBD-II telemetry calibration, and JIS safety training for overseas partner plants.',
    requirements: [
      'JIS Automotive & EV Diagnostics certification or equivalent',
      'Fluent English technical communication',
      'Willingness to work on-site at Bangkok regional assembly hub'
    ],
    benefits: [
      'Overseas expatriate housing & travel allowance',
      'International medical insurance',
      'Annual home-leave flight stipend'
    ],
    status: 'Approved',
    submittedBy: 'Admin'
  },
  {
    id: 'job-11',
    title: 'Industrial HVAC & Chiller Installation Specialist',
    company: 'Daikin Europe Service Hub',
    initials: 'DE',
    brandColor: '#0284C7',
    location: 'Düsseldorf, Germany',
    regionScope: 'Outside Japan',
    level: 'Junior Technician',
    languageRequirement: 'No Language Requirement',
    jobType: 'Contractual',
    applicants: 12,
    matchPercentage: 90,
    salary: '¥4,200,000 - ¥5,400,000 / year',
    postedTime: '2 days ago',
    description: 'Install and pressure-test commercial VRF heat pump systems alongside Japanese-trained lead engineers at partner industrial sites.',
    requirements: [
      'Commercial HVAC brazing & vacuum decay testing certification',
      'Hands-on manifold & inverter diagnostics experience'
    ],
    benefits: [
      'Relocation & visa sponsorship',
      'Tooling kit and safety gear provided'
    ],
    status: 'Approved',
    submittedBy: 'Admin'
  }
];

export const jobsService = {
  getAllJobs: () => {
    const enrichJob = (j) => {
      const seed = INITIAL_JOBS.find((init) => init.id === j.id);
      return {
        ...j,
        status: j.status || 'Approved',
        regionScope: j.regionScope || seed?.regionScope || 'Inside Japan',
        level: j.level || seed?.level || 'Mid-Level Specialist',
        languageRequirement: j.languageRequirement || seed?.languageRequirement || 'JLPT N3'
      };
    };
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const enriched = parsed.map(enrichJob);
          // Ensure newly added overseas sample jobs appear if not yet in cached storage
          const existingIds = new Set(enriched.map((j) => j.id));
          const missingOverseas = INITIAL_JOBS.filter(
            (init) => (init.id === 'job-10' || init.id === 'job-11') && !existingIds.has(init.id)
          ).map(enrichJob);
          return [...enriched, ...missingOverseas];
        }
      }
    } catch (e) {
      console.error(e);
    }
    return INITIAL_JOBS.map(enrichJob);
  },

  getJobs: () => {
    return jobsService.getAllJobs().filter((j) => j.status === 'Approved');
  },

  addJob: (jobData, status = 'Approved', submittedBy = 'Admin') => {
    const current = jobsService.getAllJobs();
    const companyWords = (jobData.company || 'ST').trim().split(/\s+/);
    const initials =
      companyWords.length >= 2
        ? `${companyWords[0][0]}${companyWords[1][0]}`.toUpperCase()
        : (jobData.company || 'ST').slice(0, 2).toUpperCase();

    const colors = ['#304FE8', '#0284C7', '#059669', '#D97706', '#E11D48', '#7C3AED'];
    const newJob = {
      id: `job-${Date.now()}`,
      initials,
      brandColor: colors[current.length % colors.length],
      applicants: 0,
      matchPercentage: 95,
      postedTime: 'Just now',
      status,
      submittedBy,
      ...jobData
    };

    const updated = [newJob, ...current];
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
    return updated;
  },

  updateJobStatus: (jobId, newStatus) => {
    const current = jobsService.getAllJobs();
    const updated = current.map((j) =>
      j.id === jobId ? { ...j, status: newStatus } : j
    );
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
    return updated;
  },

  deleteJob: (jobId) => {
    const current = jobsService.getAllJobs();
    const updated = current.filter((j) => j.id !== jobId);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
    return updated;
  },

  getAllApplications: () => {
    try {
      const stored = localStorage.getItem(APPLICATIONS_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.error(e);
    }
    return INITIAL_APPLICATIONS;
  },

  getApplicationsByJob: (jobId) => {
    return jobsService.getAllApplications().filter((a) => a.jobId === jobId);
  },

  applyToJob: (jobId, applicant) => {
    const currentApps = jobsService.getAllApplications();
    const email = (applicant.email || 'alex.morgan@samuraitalent.io').toLowerCase();
    const exists = currentApps.some(
      (a) => a.jobId === jobId && (a.email || '').toLowerCase() === email
    );
    if (exists) return currentApps;

    const newApp = {
      id: `app-${Date.now()}`,
      jobId,
      appliedAt: 'Just now',
      status: 'Under Review',
      ...applicant
    };
    const updatedApps = [newApp, ...currentApps];
    try {
      localStorage.setItem(APPLICATIONS_STORAGE_KEY, JSON.stringify(updatedApps));
      const jobs = jobsService.getAllJobs().map((j) =>
        j.id === jobId ? { ...j, applicants: (j.applicants || 0) + 1 } : j
      );
      localStorage.setItem(STORAGE_KEY, JSON.stringify(jobs));
    } catch (e) {
      console.error(e);
    }
    return updatedApps;
  },

  withdrawApplication: (jobId, email = 'alex.morgan@samuraitalent.io') => {
    const currentApps = jobsService.getAllApplications();
    const targetEmail = email.toLowerCase();
    const updatedApps = currentApps.filter(
      (a) => !(a.jobId === jobId && (a.email || '').toLowerCase() === targetEmail)
    );
    try {
      localStorage.setItem(APPLICATIONS_STORAGE_KEY, JSON.stringify(updatedApps));
      if (updatedApps.length !== currentApps.length) {
        const jobs = jobsService.getAllJobs().map((j) =>
          j.id === jobId ? { ...j, applicants: Math.max(0, (j.applicants || 0) - 1) } : j
        );
        localStorage.setItem(STORAGE_KEY, JSON.stringify(jobs));
      }
    } catch (e) {
      console.error(e);
    }
    return updatedApps;
  },

  updateApplicationStatus: (applicationId, newStatus) => {
    const currentApps = jobsService.getAllApplications();
    const updatedApps = currentApps.map((a) =>
      a.id === applicationId ? { ...a, status: newStatus } : a
    );
    try {
      localStorage.setItem(APPLICATIONS_STORAGE_KEY, JSON.stringify(updatedApps));
    } catch (e) {
      console.error(e);
    }
    return updatedApps;
  }
};
