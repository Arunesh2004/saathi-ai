export type SchemeCategory = 
  | 'agriculture'
  | 'scholarship'
  | 'pension'
  | 'disability'
  | 'women_entrepreneurship'
  | 'health'
  | 'housing'
  | 'employment';

export interface EligibilityRules {
  minAge?: number;
  maxAge?: number;
  maxIncome?: number;
  occupations?: string[];
  states?: string[]; // 'ALL' for national
  disabilityRequired?: boolean;
  minDisabilityPercentage?: number;
  acceptedDisabilityTypes?: string[];
  gender?: 'male' | 'female' | 'any';
  categories?: string[]; // e.g. SC, ST, OBC, General
}

export type OfficialSourceType = 'Central Government' | 'State Government' | 'Public Sector Undertaking' | 'Statutory Body';
export type VerificationStatus = 'Verified' | 'Needs Update' | 'Deprecated';

export interface Scheme {
  id: string;
  title: string;
  description: string;
  category: SchemeCategory;
  ministry: string;
  governmentDomain: string;
  officialSourceType: OfficialSourceType;
  verificationStatus: VerificationStatus;
  lastReviewedAt: string; // ISO timestamp of our verification
  official_link: string;
  eligibility_rules: EligibilityRules;
  required_documents: string[];
  benefits: string[];
  application_process: string[]; // Steps for guided assistance
  state: string; // 'Central' or specific state name
  language: string; // e.g., 'en', 'hi'
  tags: string[];
  last_updated: string; // Upstream scheme last updated
  confidence_level: number;
}

export const schemesDataset: Scheme[] = [
  {
    id: "scheme_disability_adip",
    title: "Assistance to Disabled Persons for Purchase/Fitting of Aids and Appliances (ADIP)",
    description: "Financial assistance to purchase sophisticated and scientifically manufactured modern standard aids and appliances that can promote physical, social, and psychological rehabilitation of Persons with Disabilities by reducing the effects of disabilities.",
    category: "disability",
    ministry: "Ministry of Social Justice and Empowerment",
    governmentDomain: "disabilityaffairs.gov.in",
    officialSourceType: "Central Government",
    verificationStatus: "Verified",
    lastReviewedAt: new Date().toISOString(),
    official_link: "https://disabilityaffairs.gov.in/content/page/adip.php",
    eligibility_rules: {
      disabilityRequired: true,
      minDisabilityPercentage: 40,
      maxIncome: 30000, // Per month income shouldn't exceed 30,000
      states: ["ALL"],
      gender: "any"
    },
    required_documents: [
      "Disability Certificate (UDID)",
      "Income Certificate",
      "Aadhaar Card",
      "Passport Size Photograph"
    ],
    benefits: [
      "100% cost covered if monthly income < ₹22,500",
      "50% cost covered if monthly income is ₹22,501 to ₹30,000",
      "Subsidies on motorized tricycles, wheelchairs, hearing aids, and prosthetics."
    ],
    application_process: [
      "Obtain a valid UDID card or Disability Certificate.",
      "Get an Income Certificate from the Revenue Department.",
      "Visit the nearest ALIMCO center or District Disability Rehabilitation Center (DDRC).",
      "Submit the application form with required documents to the implementing agency."
    ],
    state: "Central",
    language: "en",
    tags: ["disability", "aids", "wheelchair", "hearing aid", "ADIP", "rehabilitation", "prosthetic"],
    last_updated: "2023-04-01",
    confidence_level: 1.0
  },
  {
    id: "scheme_disability_igndps",
    title: "Indira Gandhi National Disability Pension Scheme (IGNDPS)",
    description: "A component of the National Social Assistance Programme (NSAP) providing monthly financial assistance to persons with severe or multiple disabilities belonging to BPL (Below Poverty Line) households.",
    category: "disability",
    ministry: "Ministry of Rural Development",
    governmentDomain: "nsap.nic.in",
    officialSourceType: "Central Government",
    verificationStatus: "Verified",
    lastReviewedAt: new Date().toISOString(),
    official_link: "https://nsap.nic.in/",
    eligibility_rules: {
      minAge: 18,
      maxAge: 79,
      disabilityRequired: true,
      minDisabilityPercentage: 80,
      categories: ["BPL"],
      states: ["ALL"],
      gender: "any"
    },
    required_documents: [
      "Disability Certificate indicating ≥80% severe/multiple disability",
      "BPL Ration Card",
      "Age Proof (Birth Certificate/Aadhaar)",
      "Bank Account Passbook"
    ],
    benefits: [
      "Central contribution of ₹300 per month.",
      "State governments often contribute an additional amount (varying by state, usually ₹400 to ₹1500)."
    ],
    application_process: [
      "Procure a BPL Certificate and Severe Disability Certificate.",
      "Visit the Gram Panchayat / Municipality Office.",
      "Fill the NSAP application form for IGNDPS.",
      "Submit the form to the local Block Development Officer (BDO) or Social Welfare Officer."
    ],
    state: "Central",
    language: "en",
    tags: ["disability", "pension", "severe", "BPL", "financial aid", "monthly"],
    last_updated: "2023-01-15",
    confidence_level: 0.99
  },
  {
    id: "scheme_disability_niramaya",
    title: "Niramaya Health Insurance Scheme",
    description: "An affordable health insurance scheme for persons with Autism, Cerebral Palsy, Mental Retardation, and Multiple Disabilities, provided by the National Trust.",
    category: "health",
    ministry: "Ministry of Social Justice and Empowerment (The National Trust)",
    governmentDomain: "thenationaltrust.gov.in",
    officialSourceType: "Statutory Body",
    verificationStatus: "Verified",
    lastReviewedAt: new Date().toISOString(),
    official_link: "https://thenationaltrust.gov.in/content/scheme/niramaya.php",
    eligibility_rules: {
      disabilityRequired: true,
      minDisabilityPercentage: 40,
      acceptedDisabilityTypes: ["Autism", "Cerebral Palsy", "Mental Retardation", "Multiple Disabilities"],
      states: ["ALL"],
      gender: "any"
    },
    required_documents: [
      "Disability Certificate issued by District Medical Board",
      "Aadhaar Card",
      "Address Proof",
      "BPL Certificate (if claiming fee exemption)"
    ],
    benefits: [
      "Health insurance cover up to ₹1.0 Lakh.",
      "OPD treatments including medicines, pathology, and therapies.",
      "No pre-insurance medical tests required.",
      "Treatment available at any hospital."
    ],
    application_process: [
      "Locate a Registered Organization (RO) of the National Trust in your district.",
      "Submit the application form along with enrollment fee (₹250 for BPL, ₹500 for Non-BPL) to the RO.",
      "RO registers the beneficiary on the National Trust portal.",
      "Once approved, download the Niramaya E-Card."
    ],
    state: "Central",
    language: "en",
    tags: ["health", "insurance", "autism", "cerebral palsy", "medical", "treatment", "disability"],
    last_updated: "2023-08-10",
    confidence_level: 0.98
  },
  {
    id: "scheme_disability_nhfdc_loan",
    title: "NHFDC Divyangjan Swavalamban Yojana",
    description: "Concessional credit/loans to Persons with Disabilities for starting any activity contributing directly or indirectly to income generation or helping them in their overall process of empowerment.",
    category: "women_entrepreneurship", // using this category as entrepreneurship for now
    ministry: "National Handicapped Finance and Development Corporation (NHFDC)",
    governmentDomain: "nhfdc.nic.in",
    officialSourceType: "Public Sector Undertaking",
    verificationStatus: "Verified",
    lastReviewedAt: new Date().toISOString(),
    official_link: "https://www.nhfdc.nic.in/schemes",
    eligibility_rules: {
      minAge: 18,
      maxAge: 60,
      disabilityRequired: true,
      minDisabilityPercentage: 40,
      states: ["ALL"],
      gender: "any"
    },
    required_documents: [
      "UDID Card / Disability Certificate",
      "Aadhaar Card",
      "Detailed Project Report / Business Plan",
      "Educational / Skill Certificates (if applicable)"
    ],
    benefits: [
      "Loan up to ₹50 Lakhs for business/entrepreneurship.",
      "Concessional Interest Rates: 5% to 9% depending on loan amount.",
      "1% interest rebate for female beneficiaries."
    ],
    application_process: [
      "Prepare a viable business plan.",
      "Apply online through the NHFDC portal or visit the State Channelizing Agency (SCA).",
      "Submit the application with project details and KYC.",
      "Loan is disbursed after project approval by the screening committee."
    ],
    state: "Central",
    language: "en",
    tags: ["loan", "business", "entrepreneurship", "startup", "finance", "disability", "credit"],
    last_updated: "2024-02-01",
    confidence_level: 0.97
  },
  {
    id: "scheme_disability_scholarship_pre",
    title: "Pre-Matric Scholarship for Students with Disabilities",
    description: "Financial assistance to students with disabilities studying in classes IX and X to support their education and reduce the dropout rate.",
    category: "scholarship",
    ministry: "Department of Empowerment of Persons with Disabilities",
    governmentDomain: "scholarships.gov.in",
    officialSourceType: "Central Government",
    verificationStatus: "Verified",
    lastReviewedAt: new Date().toISOString(),
    official_link: "https://scholarships.gov.in/",
    eligibility_rules: {
      disabilityRequired: true,
      minDisabilityPercentage: 40,
      maxIncome: 250000,
      states: ["ALL"],
      gender: "any"
    },
    required_documents: [
      "Disability Certificate (UDID)",
      "Income Certificate (< ₹2.5 Lakh)",
      "Previous Year Marksheet",
      "Aadhaar Card",
      "Bank Account Details"
    ],
    benefits: [
      "Maintenance allowance of ₹500/month (Hostelers) or ₹800/month (Day Scholars).",
      "Book grant of ₹1000 per annum.",
      "Disability-specific allowances (e.g., reader allowance for visually impaired)."
    ],
    application_process: [
      "Register on the National Scholarship Portal (NSP).",
      "Fill the Pre-Matric Scholarship application form.",
      "Upload digital copies of required documents.",
      "Submit the application for institutional verification before the deadline."
    ],
    state: "Central",
    language: "en",
    tags: ["scholarship", "education", "student", "school", "financial aid", "tuition", "disability"],
    last_updated: "2024-01-05",
    confidence_level: 0.98
  }
];
