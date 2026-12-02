const STORAGE_KEY = 'samurai_job_posts_v1';

export const INITIAL_JOBS = [
  {
    id: 'job-1',
    title: 'Automotive & Powertrain Diagnostic Specialist',
    company: 'Toyota Motor Corporation',
    initials: 'TY',
    brandColor: '#E11D48',
    location: 'Yokohama, Kanagawa',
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
  }
];

export const jobsService = {
  getAllJobs: () => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((j) => ({ ...j, status: j.status || 'Approved' }));
        }
      }
    } catch (e) {
      console.error(e);
    }
    return INITIAL_JOBS.map((j) => ({ ...j, status: j.status || 'Approved' }));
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
  }
};
