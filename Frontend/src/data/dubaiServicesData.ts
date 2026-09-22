export interface DubaiServiceFaq {
  question: string;
  answer: string;
}

export interface DubaiServiceProcessStep {
  step: number;
  title: string;
  description: string;
  duration: string;
}

export interface DubaiServiceDocumentCategory {
  category: string;
  items: string[];
}

export interface DubaiServiceItem {
  slug: string;
  name: string;
  h1: string;
  seoTitle: string;
  metaDescription: string;
  keywords: string;
  targetIntent: string;
  authority: {
    name: string;
    portal: string;
    jurisdiction: string;
  };
  shortDescription: string;
  whatIsIt: string[];
  whoNeedsIt: {
    title: string;
    description: string;
  }[];
  eligibility: string[];
  documentsRequired: DubaiServiceDocumentCategory[];
  process: DubaiServiceProcessStep[];
  timeline: string;
  complianceRequirements: string[];
  commonMistakes: string[];
  faqs: DubaiServiceFaq[];
  relatedSlugs: string[];
}

export interface DubaiHubData {
  city: string;
  regionName: string;
  h1: string;
  seoTitle: string;
  metaDescription: string;
  keywords: string;
  canonicalPath: string;
  intro: {
    lead: string;
    description: string[];
  };
  serviceModel: string;
  serviceAreas: string[];
  whoWeServe: {
    title: string;
    description: string;
  }[];
  coreServices: {
    slug: string;
    title: string;
    shortDesc: string;
    badge: string;
  }[];
  process: {
    step: number;
    title: string;
    description: string;
  }[];
  whyChooseUs: {
    title: string;
    description: string;
  }[];
  faqs: DubaiServiceFaq[];
}

export const DUBAI_HUB_DATA: DubaiHubData = {
  city: 'Dubai',
  regionName: 'Dubai & UAE',
  h1: 'Tax & Accounting Services in Dubai',
  seoTitle: 'Tax Consultant in Dubai | UAE Corporate Tax & VAT Services',
  metaDescription: 'Expert tax consultant in Dubai. ANS Tax Consultancy provides UAE Corporate Tax (9%), VAT registration, IFRS accounting, and business setup across the UAE.',
  keywords: 'tax consultant Dubai, accounting services Dubai, bookkeeping services Dubai, VAT registration Dubai, corporate tax Dubai, business setup Dubai, company formation Dubai',
  canonicalPath: '/dubai',
  intro: {
    lead: 'ANS Tax Consultancy delivers specialized corporate tax, VAT, financial accounting, and regulatory compliance advisory to businesses operating across Dubai and the United Arab Emirates.',
    description: [
      'Through our dedicated UAE & GCC Advisory Desk, our chartered tax specialists and FTA-certified professionals guide mainland companies, free zone entities, and multinational enterprises through the UAE’s evolving regulatory landscape.',
      'We provide end-to-end expertise under Federal Decree-Law No. 47 of 2022 on Corporate Taxation (including 0% Qualifying Free Zone Person assessments and Small Business Relief), Federal Decree-Law No. 8 of 2017 on Value Added Tax, and IFRS-compliant bookkeeping.',
    ],
  },
  serviceModel: 'Specialized UAE Corporate Advisory Desk providing direct advisory and digital compliance across Dubai, Abu Dhabi, Sharjah, and all UAE Free Zones.',
  serviceAreas: [
    'Dubai Mainland (Deira, Bur Dubai, Business Bay, Downtown Dubai, Al Quoz, Jumeirah)',
    'Dubai Free Zones (DMCC, DIFC, DAFZA, JAFZA, Dubai South, Meydan, IFZA, DTEC)',
    'Northern Emirates Free Zones (RAKEZ, Shams Sharjah, UAQ FTZ, Ajman Free Zone)',
    'Abu Dhabi (ADGM, KIZAD, Masdar City)',
  ],
  whoWeServe: [
    {
      title: 'Free Zone & Qualifying Free Zone Persons (QFZP)',
      description: 'Free zone entities seeking 0% corporate tax rates under Cabinet Decision No. 55/2023, requiring strict qualifying income assessments and substance compliance.',
    },
    {
      title: 'Mainland LLCs & Sole Establishments',
      description: 'Commercial trading and professional service companies registered with the Dubai Department of Economy and Tourism (DET).',
    },
    {
      title: 'International Groups & Cross-Border Holdings',
      description: 'Foreign holding companies and subsidiaries needing arm’s length Transfer Pricing documentation, Country-by-Country (CbC) reporting, and DTAA benefits.',
    },
    {
      title: 'Entrepreneurs & Global Investors',
      description: 'Founders establishing new commercial licenses in Dubai, requiring banking assistance, residency investor visa coordination, and initial tax registration.',
    },
  ],
  coreServices: [
    {
      slug: 'vat-registration',
      title: 'VAT Registration Consultant in Dubai',
      shortDesc: 'Mandatory and voluntary UAE VAT registration on the EmaraTax portal, Tax Registration Number (TRN) issuance, and certificate grant.',
      badge: 'FTA EmaraTax',
    },
    {
      slug: 'vat-return-filing',
      title: 'VAT Return Filing (VAT 201) in Dubai',
      shortDesc: 'Quarterly and monthly VAT 201 return preparation, input VAT recovery audits, and reverse charge mechanism accounting.',
      badge: 'Quarterly / Monthly',
    },
    {
      slug: 'corporate-tax',
      title: 'Corporate Tax Consultant in Dubai',
      shortDesc: 'Strategic UAE Corporate Tax planning under Decree-Law No. 47 of 2022, 9% taxable income computation, and QFZP 0% qualification.',
      badge: '9% Corporate Tax',
    },
    {
      slug: 'corporate-tax-registration',
      title: 'Corporate Tax Registration in Dubai & UAE',
      shortDesc: 'Mandatory FTA Corporate Tax registration for all UAE commercial licenses to secure Corporate Tax TRN and avoid AED 10,000 late penalties.',
      badge: 'Mandatory FTA Filing',
    },
    {
      slug: 'accounting-services',
      title: 'Accounting Services in Dubai',
      shortDesc: 'IFRS-compliant financial accounting, monthly management reporting (MIS), and balance sheet maintenance for Free Zone license renewals.',
      badge: 'IFRS Compliant',
    },
    {
      slug: 'bookkeeping-services',
      title: 'Bookkeeping Services in Dubai',
      shortDesc: 'Systematic transaction recording, multi-currency ledger upkeep, bank reconciliation, and 7-year statutory record retention under UAE law.',
      badge: 'SME Retainers',
    },
    {
      slug: 'company-formation',
      title: 'Company Formation in Dubai',
      shortDesc: 'End-to-end company setup across Dubai Mainland (DET) and top Free Zones (DMCC, IFZA, Meydan, RAKEZ) with trade license delivery.',
      badge: 'Mainland & Free Zone',
    },
    {
      slug: 'business-setup',
      title: 'Business Setup Consultant in Dubai',
      shortDesc: 'Activity code selection, initial approvals, MOA drafting, corporate bank account guidance, and investor visa support in the UAE.',
      badge: 'Turnkey Setup',
    },
    {
      slug: 'tax-consultant',
      title: 'Tax Consultant & FTA Advisory in Dubai',
      shortDesc: 'Senior advisory on FTA tax audits, voluntary disclosures, penalty reconsiderations, and cross-border withholding tax structuring.',
      badge: 'Senior Advisory',
    },
  ],
  process: [
    {
      step: 1,
      title: 'Regulatory Assessment & Scope Mapping',
      description: 'We analyze your UAE trade license, operational activities, revenue thresholds, and corporate structure to establish your statutory liabilities.',
    },
    {
      step: 2,
      title: 'Document Assembly & KYC Validation',
      description: 'Our team reviews commercial trade licenses, Ejari/lease contracts, passport/Emirates IDs of managers, and financial ledgers.',
    },
    {
      step: 3,
      title: 'FTA EmaraTax Direct Execution',
      description: 'We execute filings directly through the official Federal Tax Authority EmaraTax digital infrastructure, monitoring application progress.',
    },
    {
      step: 4,
      title: 'Approval & Annual Compliance Calendar',
      description: 'Delivery of statutory certificates (VAT TRN / Corporate Tax TRN) and establishment of an automated UAE tax calendar.',
    },
  ],
  whyChooseUs: [
    {
      title: 'Dedicated UAE & GCC Corporate Advisory Desk',
      description: 'Specialized advisors well-versed in UAE Federal Tax Authority decrees, Ministerial Decisions, and local licensing authorities.',
    },
    {
      title: 'Zero Penalty Track Record',
      description: 'We maintain strict adherence to FTA filing deadlines, eliminating late registration fines (such as the AED 10,000 late CT registration penalty).',
    },
    {
      title: 'IFRS Standards & Free Zone Audit Readiness',
      description: 'All financial accounting complies with International Financial Reporting Standards (IFRS) required for annual Free Zone trade license renewals.',
    },
    {
      title: 'Transparent Professional Engagement',
      description: 'Clear, itemized fee schedules with no hidden charges, tailored for startups, SMEs, and international corporations.',
    },
  ],
  faqs: [
    {
      question: 'What is the role of ANS Tax Consultancy in Dubai?',
      answer: 'ANS Tax Consultancy operates a dedicated UAE & GCC Advisory Desk providing businesses in Dubai and the wider UAE with chartered advisory for Corporate Tax, VAT registration and filing, IFRS-compliant accounting, and company formation across Mainland and Free Zones.',
    },
    {
      question: 'Does every Dubai business need to register for UAE Corporate Tax?',
      answer: 'Yes. Under UAE Federal Corporate Tax Law (Federal Decree-Law No. 47 of 2022), every legal entity holding a trade license in the UAE—including Mainland, Free Zone, and offshore companies—must register for Corporate Tax with the Federal Tax Authority (FTA), regardless of profit or turnover level.',
    },
    {
      question: 'How does UAE VAT work for businesses in Dubai?',
      answer: 'The UAE levies a standard 5% Value Added Tax (VAT) under Federal Decree-Law No. 8 of 2017. Registration is mandatory if taxable supplies and imports exceed AED 375,000 over the prior 12 months, or voluntary if exceeding AED 187,500.',
    },
    {
      question: 'Can ANS assist Free Zone companies with 0% Corporate Tax qualification?',
      answer: 'Yes. We conduct comprehensive Qualifying Free Zone Person (QFZP) assessments under Cabinet Decision No. 55/2023 and Ministerial Decision No. 139/2023, auditing adequate substance, qualifying income activities, and transfer pricing requirements to safeguard 0% tax treatment.',
    },
  ],
};

export const DUBAI_SERVICES_DATA: Record<string, DubaiServiceItem> = {
  'vat-registration': {
    slug: 'vat-registration',
    name: 'VAT Registration',
    h1: 'VAT Registration Consultant in Dubai',
    seoTitle: 'VAT Registration Consultant in Dubai | UAE VAT TRN Allotment',
    metaDescription: 'Expert VAT registration in Dubai & UAE. Fast Tax Registration Number (TRN) allotment on FTA EmaraTax portal. Trusted tax advisors ANS Tax Consultancy.',
    keywords: 'VAT registration Dubai, VAT consultant Dubai, UAE VAT registration, FTA VAT TRN Dubai, apply for VAT UAE, VAT services Dubai',
    targetIntent: 'Businesses in Dubai searching to register for Value Added Tax with the Federal Tax Authority',
    authority: {
      name: 'Federal Tax Authority (FTA)',
      portal: 'tax.gov.in / EmaraTax',
      jurisdiction: 'United Arab Emirates (Federal Decree-Law No. 8 of 2017)',
    },
    shortDescription: 'Professional UAE VAT registration services: threshold analysis, EmaraTax portal application filing, Tax Registration Number (TRN) issuance, and certificate grant for Dubai Mainland and Free Zone companies.',
    whatIsIt: [
      'Value Added Tax (VAT) was introduced in the UAE on January 1, 2018 at a standard rate of 5% on most goods and services under Federal Decree-Law No. 8 of 2017 on Value Added Tax.',
      'VAT registration grants your company an official 15-digit Tax Registration Number (TRN), allowing you to legally levy 5% VAT on commercial invoices, recover input VAT incurred on operational expenses, and import goods without port clearance blocks.',
      'ANS Tax Consultancy prepares and submits your complete registration file on the FTA EmaraTax portal, preventing rejection or delay caused by incomplete turnover documentation.',
    ],
    whoNeedsIt: [
      {
        title: 'Mandatory VAT Registration (Above AED 375,000)',
        description: 'Any resident business whose taxable supplies and imports exceed AED 375,000 in the previous 12 months or are anticipated to exceed AED 375,000 in the next 30 days.',
      },
      {
        title: 'Voluntary VAT Registration (Above AED 187,500)',
        description: 'Businesses whose taxable supplies or taxable expenses exceed AED 187,500, enabling early recovery of input VAT on startup capital purchases.',
      },
      {
        title: 'Non-Resident Businesses Selling in the UAE',
        description: 'Foreign enterprises making taxable supplies in the UAE where no other person is obligated to account for VAT, regardless of threshold (zero threshold).',
      },
      {
        title: 'E-commerce & Digital Service Providers',
        description: 'Online retailers and SaaS companies selling to UAE consumers via digital payment gateways.',
      },
    ],
    eligibility: [
      'Valid Trade License issued by the Dubai Department of Economy and Tourism (DET) or an approved UAE Free Zone Authority.',
      'Demonstrated historical taxable turnover exceeding AED 375,000 (mandatory) or AED 187,500 (voluntary), substantiated by sales invoices, bank statements, or audited accounts.',
      'Physical office or approved co-working facility supported by a valid Ejari certificate or Free Zone lease agreement.',
      'Designated manager or authorized signatory holding a valid UAE Residence Visa and Emirates ID.',
    ],
    documentsRequired: [
      {
        category: 'Corporate & License Documentation',
        items: [
          'Copy of valid UAE Trade License / Certificate of Incorporation',
          'Memorandum of Association (MOA) and Articles of Association (AOA)',
          'Valid Ejari Certificate (Mainland) or Free Zone Lease Agreement showing business address',
        ],
      },
      {
        category: 'Signatory & Management KYC',
        items: [
          'Passport and valid Emirates ID of the Authorized Manager / Signatory',
          'Copy of Power of Attorney (POA) if the applicant is not named as manager in the license',
        ],
      },
      {
        category: 'Financial Turnover Evidence',
        items: [
          'Monthly turnover declaration spreadsheet signed and stamped by authorized manager',
          'Sample issued sales invoices demonstrating taxable supplies',
          'Official corporate bank account statements verifying client receipts',
          'Customs client code letter (if engaged in physical import/export of goods)',
        ],
      },
    ],
    process: [
      {
        step: 1,
        title: 'Turnover Audit & Threshold Classification',
        description: 'Auditing 12-month historical revenue to confirm mandatory (AED 375K) or voluntary (AED 187.5K) eligibility.',
        duration: 'Day 1',
      },
      {
        step: 2,
        title: 'Financial Schedule & Document Packaging',
        description: 'Preparing audited turnover schedules, extracting sample invoices, and validating signatory Emirates ID.',
        duration: 'Day 1 - 2',
      },
      {
        step: 3,
        title: 'EmaraTax Application Submission',
        description: 'Filling out the comprehensive VAT registration form on the official FTA portal and attaching verified PDF dossiers.',
        duration: 'Day 2',
      },
      {
        step: 4,
        title: 'FTA Clarification & Query Handling',
        description: 'Promptly responding to any request for further information (RFI) from Federal Tax Authority inspectors.',
        duration: 'Day 3 - 5',
      },
      {
        step: 5,
        title: 'TRN Allotment & Certificate Delivery',
        description: 'Grant of the official 15-digit TRN and delivery of the downloadable FTA VAT Registration Certificate.',
        duration: 'Day 5 - 10',
      },
    ],
    timeline: '5 to 10 working days (dependent on FTA review turnaround)',
    complianceRequirements: [
      'Issuing official Tax Invoices in AED showing separate 5% VAT rate and supplier TRN under Article 59 of the Executive Regulations.',
      'Filing periodic VAT returns (Form VAT 201) on a quarterly or monthly basis via EmaraTax.',
      'Settling net VAT payable to the FTA on or before the 28th day following the tax period.',
      'Retaining commercial accounting records and invoices for a minimum of 5 years (15 years for real estate).',
    ],
    commonMistakes: [
      'Failing to apply for mandatory registration within 30 days of crossing the AED 375,000 threshold, incurring an immediate AED 10,000 late registration fine.',
      'Submitting turnover schedules that do not match credits appearing in the corporate bank statement.',
      'Submitting expired trade licenses or unsigned lease agreements.',
      'Applying for voluntary registration without documenting the AED 187,500 expense or sales threshold.',
    ],
    faqs: [
      {
        question: 'What is the mandatory threshold for VAT registration in the UAE?',
        answer: 'The mandatory threshold is AED 375,000 in taxable turnover over the preceding 12 months, or anticipated within the next 30 days. Businesses crossing this threshold must apply within 30 days to avoid a mandatory AED 10,000 penalty.',
      },
      {
        question: 'Can a newly formed Dubai company register for VAT immediately?',
        answer: 'A new company can register under the Voluntary Registration scheme if it has incurred taxable expenses (e.g. office rent, equipment, software, fit-out) exceeding AED 187,500, enabling recovery of paid input VAT.',
      },
      {
        question: 'Are Free Zone companies exempt from UAE VAT registration?',
        answer: 'No. Free Zone companies are subject to the same VAT registration criteria as Mainland companies. Even if transactions occur within Designated Zones, companies must register once their overall qualifying turnover crosses AED 375,000.',
      },
      {
        question: 'How long does it take for the FTA to issue a VAT TRN in Dubai?',
        answer: 'The FTA typically processes completed applications within 5 to 10 working days. Providing clear invoice proofs and matching bank statements speeds up the approval process significantly.',
      },
    ],
    relatedSlugs: ['vat-return-filing', 'corporate-tax', 'accounting-services', 'tax-consultant'],
  },

  'vat-return-filing': {
    slug: 'vat-return-filing',
    name: 'VAT Return Filing',
    h1: 'VAT Return Filing Services in Dubai',
    seoTitle: 'VAT Return Filing in Dubai | UAE VAT 201 Return Services',
    metaDescription: 'Accurate VAT return filing (Form VAT 201) in Dubai. Input tax recovery, reverse charge audit & zero penalty filing by ANS Tax Consultancy.',
    keywords: 'VAT return filing Dubai, UAE VAT 201 filing, VAT consultant Dubai, file VAT return UAE, VAT refund Dubai, FTA tax filing',
    targetIntent: 'VAT-registered companies in Dubai seeking chartered tax assistance to prepare and file Form VAT 201',
    authority: {
      name: 'Federal Tax Authority (FTA)',
      portal: 'tax.gov.in / EmaraTax',
      jurisdiction: 'United Arab Emirates',
    },
    shortDescription: 'Comprehensive quarterly and monthly VAT return filing (Form VAT 201) for Dubai businesses: standard-rated sales, zero-rated exports, reverse charge imports, input VAT recovery audits, and payment settlement.',
    whatIsIt: [
      'VAT return filing is the statutory obligation to report output tax collected and input tax paid to the Federal Tax Authority using official Form VAT 201 on the EmaraTax portal.',
      'Most UAE businesses are assigned quarterly tax periods by the FTA, while large taxpayers or specific high-volume traders file monthly.',
      'ANS Tax Consultancy conducts pre-filing audits of your sales invoices, credit notes, import customs reports, and expense vouchers to guarantee total reconciliation between your ledger and portal entries.',
    ],
    whoNeedsIt: [
      {
        title: 'All Active UAE VAT TRN Holders',
        description: 'Every VAT-registered Mainland or Free Zone entity must file a return for every assigned period, even if no commercial transactions occurred (NIL return).',
      },
      {
        title: 'Import & Export Trading Houses',
        description: 'Businesses clearing goods through UAE ports where customs VAT is auto-populated in Box 6 and Box 7 of Form VAT 201.',
      },
      {
        title: 'Cross-Border B2B Service Providers',
        description: 'Companies providing services to foreign clients, requiring verification of zero-rated export status under Article 31 of the Executive Regulations.',
      },
    ],
    eligibility: [
      'Active Tax Registration Number (TRN) issued by the Federal Tax Authority.',
      'Access to the company’s EmaraTax login portal.',
      'Completed sales and purchase registers for the designated tax period.',
    ],
    documentsRequired: [
      {
        category: 'Output Tax Records (Sales)',
        items: [
          'Detailed sales register itemizing standard-rated (5%), zero-rated (0%), and exempt supplies',
          'Tax invoices issued to clients in compliance with UAE VAT invoice standards',
          'Credit notes and debit notes issued during the tax period',
        ],
      },
      {
        category: 'Input Tax Records (Expenses & Purchases)',
        items: [
          'Supplier tax invoices containing valid supplier TRN and address',
          'Customs import declarations and proof of import VAT payment (auto-populated in Box 6)',
          'Foreign vendor invoices subject to Reverse Charge Mechanism (RCM) in Box 3',
        ],
      },
    ],
    process: [
      {
        step: 1,
        title: 'Ledger Audit & Transaction Classification',
        description: 'Classifying sales across UAE Emirates (Dubai, Abu Dhabi, etc.) and separating standard, zero-rated, and exempt revenues.',
        duration: 'Within 5 Days of Period End',
      },
      {
        step: 2,
        title: 'Input VAT Recovery Verification',
        description: 'Scrutinizing vendor invoices to exclude entertainment, motor vehicle personal use, or non-business disallowances.',
        duration: 'Within 10 Days',
      },
      {
        step: 3,
        title: 'Form VAT 201 Computation Drafting',
        description: 'Populating standard Boxes 1 to 17, reconciling customs import values against the Federal Customs Authority link.',
        duration: 'Within 15 Days',
      },
      {
        step: 4,
        title: 'EmaraTax Submission & GIBAN Generation',
        description: 'Filing the return online and generating the unique GIBAN reference for electronic payment.',
        duration: 'Before 25th of Filing Month',
      },
      {
        step: 5,
        title: 'Payment Confirmation & Archive Delivery',
        description: 'Confirming tax receipt by FTA and providing a comprehensive compliance audit dossier for your records.',
        duration: 'Before 28th',
      },
    ],
    timeline: 'Must be completed and paid on or before the 28th day following the close of the tax period',
    complianceRequirements: [
      'Submission of Form VAT 201 by the 28th of the month following the end of the tax period.',
      'Payment of net tax due into the FTA GIBAN account before the same deadline.',
      'Maintaining detailed VAT accounts for at least 5 years.',
    ],
    commonMistakes: [
      'Recovering input VAT on entertainment expenses or personal vehicle costs specifically prohibited under Article 53.',
      'Failing to report Reverse Charge Mechanism (RCM) on foreign services (e.g. AWS, Google Ads, offshore consultants) in Box 3.',
      'Incorrect apportionment of sales by Emirate in Box 1.',
      'Filing after the 28th, attracting a late filing penalty of AED 1,000 for the first offense and AED 2,000 for repeated offenses, plus monthly percentage late payment fines.',
    ],
    faqs: [
      {
        question: 'When is the deadline to file a VAT return in Dubai?',
        answer: 'The statutory deadline is the 28th day of the month following the end of your assigned tax period (e.g. Q1 ending March 31 must be filed and paid by April 28). If the 28th falls on a public holiday or weekend, the deadline moves to the next business day.',
      },
      {
        question: 'What happens if my business has zero sales in a tax period?',
        answer: 'You must file a NIL VAT return on EmaraTax before the deadline. Failing to file a NIL return triggers the same AED 1,000 late filing penalty as an active business.',
      },
      {
        question: 'Can foreign digital services (like software subscriptions) be claimed in a VAT return?',
        answer: 'Foreign digital services provided to a UAE business are subject to the Reverse Charge Mechanism (RCM). You must declare output VAT in Box 3 and claim eligible input VAT in Box 10, resulting in zero net cash outflow when fully recoverable.',
      },
    ],
    relatedSlugs: ['vat-registration', 'corporate-tax', 'accounting-services', 'bookkeeping-services'],
  },

  'corporate-tax': {
    slug: 'corporate-tax',
    name: 'Corporate Tax',
    h1: 'Corporate Tax Consultant in Dubai',
    seoTitle: 'Corporate Tax Consultant in Dubai | UAE 9% Corporate Tax Advisory',
    metaDescription: 'Senior Corporate Tax consultants in Dubai. Expert UAE 9% tax planning, Free Zone 0% QFZP assessment & Small Business Relief with ANS Tax Consultancy.',
    keywords: 'corporate tax Dubai, corporate tax consultant Dubai, UAE corporate tax advisory, 9 percent corporate tax UAE, QFZP corporate tax Dubai, corporate tax return Dubai',
    targetIntent: 'Business owners and corporate CFOs in Dubai seeking strategic corporate tax planning and return filing',
    authority: {
      name: 'Federal Tax Authority (FTA) / Ministry of Finance (MoF)',
      portal: 'mof.gov.ae / tax.gov.in',
      jurisdiction: 'United Arab Emirates (Federal Decree-Law No. 47 of 2022)',
    },
    shortDescription: 'Strategic UAE Corporate Tax consultancy: taxable income computation, 9% headline rate structuring, Small Business Relief under Ministerial Decision No. 73/2023, 0% Qualifying Free Zone Person (QFZP) audits, and Transfer Pricing compliance.',
    whatIsIt: [
      'The United Arab Emirates introduced a federal Corporate Tax under Federal Decree-Law No. 47 of 2022, applicable to financial years commencing on or after June 1, 2023.',
      'The standard corporate tax rate is 0% on taxable income up to AED 375,000, and 9% on taxable income exceeding AED 375,000. Qualifying Free Zone Persons (QFZPs) can benefit from a 0% rate on qualifying income.',
      'ANS Tax Consultancy assists Dubai enterprises in optimizing deductions, evaluating interest capping rules (General Interest Deduction Limitation under Section 30), and aligning related-party transactions with Transfer Pricing arm’s length principles.',
    ],
    whoNeedsIt: [
      {
        title: 'UAE Mainland Commercial Enterprises',
        description: 'LLCs and establishments generating profits above AED 375,000 subject to the 9% standard corporate tax rate.',
      },
      {
        title: 'Free Zone Entities Seeking 0% Tax Treatment',
        description: 'Companies in DMCC, DAFZA, JAFZA, and IFZA requiring strict audit compliance to qualify as a Qualifying Free Zone Person (QFZP).',
      },
      {
        title: 'Small Businesses & Startups (Under AED 3M Revenue)',
        description: 'Enterprises evaluating Small Business Relief (SBR) to elect to be treated as having no taxable income up to tax periods ending December 31, 2026.',
      },
      {
        title: 'Multinational Groups with Related-Party Transactions',
        description: 'Entities requiring Transfer Pricing documentation (Local File and Master File) under Article 55 of the Corporate Tax Law.',
      },
    ],
    eligibility: [
      'All juridical persons incorporated in the UAE (Mainland and Free Zone).',
      'Foreign juridical persons having a Permanent Establishment (PE) or place of effective management in the UAE.',
      'Natural persons conducting commercial business activities in the UAE with gross turnover exceeding AED 1 Million annually (Cabinet Decision No. 49/2023).',
    ],
    documentsRequired: [
      {
        category: 'Financial Statements & Audits',
        items: [
          'Audited Financial Statements prepared in accordance with IFRS standards',
          'General Ledger, Trial Balance, and Chart of Accounts for the tax period',
          'Fixed asset registers with statutory tax depreciation schedules',
        ],
      },
      {
        category: 'Corporate Tax Adjustments Documentation',
        items: [
          'Schedule of entertainment expenses (subject to 50% disallowance under Article 32)',
          'Related-party loan agreements and interest computation schedules',
          'Exempt income records (dividends received from UAE and qualifying foreign participations)',
        ],
      },
    ],
    process: [
      {
        step: 1,
        title: 'Corporate Tax Health Check & Diagnostic',
        description: 'Reviewing entity classification, accounting policies, revenue thresholds, and qualifying free zone status.',
        duration: 'Week 1',
      },
      {
        step: 2,
        title: 'Taxable Income Computation & Adjustment',
        description: 'Adjusting accounting net profit for disallowable expenses, 50% entertainment caps, interest limitations, and exempt income.',
        duration: 'Week 2',
      },
      {
        step: 3,
        title: 'Relief Election & Transfer Pricing Review',
        description: 'Evaluating Small Business Relief (revenue <= AED 3M) or QFZP 0% qualifying income ratios (de minimis test).',
        duration: 'Week 3',
      },
      {
        step: 4,
        title: 'Annual Corporate Tax Return Filing',
        description: 'Filing the official Corporate Tax Return on EmaraTax within 9 months of the financial year end.',
        duration: 'Statutory Window',
      },
      {
        step: 5,
        title: 'Tax Settlement & Audit Defense Dossier',
        description: 'Facilitating tax payment and preparing defense documentation for future FTA audit verification.',
        duration: 'Completion',
      },
    ],
    timeline: 'Annual return must be filed and tax paid within 9 months from the end of the financial year',
    complianceRequirements: [
      'Mandatory registration for Corporate Tax with the FTA.',
      'Maintaining audited financial statements (mandatory for Free Zone entities and entities with revenue > AED 50M).',
      'Filing return within 9 months following the close of the financial year (e.g. September 30 for December 31 year-end).',
      'Retaining accounting and tax records for at least 7 years.',
    ],
    commonMistakes: [
      'Assuming Free Zone companies are automatically exempt from Corporate Tax without fulfilling substance and qualifying income criteria.',
      'Failing to register for Corporate Tax before FTA deadlines, triggering an AED 10,000 fine.',
      'Deducting 100% of client entertainment expenses instead of applying the statutory 50% cap.',
      'Ignoring transfer pricing documentation on related-party loans and management fees.',
    ],
    faqs: [
      {
        question: 'What is the UAE Corporate Tax rate for Dubai companies?',
        answer: 'The headline corporate tax rate is 0% on taxable net profit up to AED 375,000, and 9% on taxable net profit exceeding AED 375,000. Qualifying Free Zone Persons can maintain a 0% rate on qualifying income.',
      },
      {
        question: 'What is Small Business Relief (SBR) under UAE Corporate Tax?',
        answer: 'Under Ministerial Decision No. 73/2023, eligible resident taxable persons with gross revenue equal to or below AED 3 Million in the relevant and prior tax periods can elect for Small Business Relief. When elected, the business is treated as having no taxable income for that period.',
      },
      {
        question: 'How does a Free Zone company maintain 0% Corporate Tax in Dubai?',
        answer: 'To qualify as a Qualifying Free Zone Person (QFZP), the company must: (1) derive qualifying income from qualifying activities or transactions with other free zone persons, (2) maintain adequate economic substance in the free zone, (3) comply with transfer pricing rules, (4) have audited financial statements, and (5) ensure non-qualifying revenue does not exceed 5% of total revenue or AED 5 Million (de minimis test).',
      },
      {
        question: 'When is the deadline to file the UAE Corporate Tax Return?',
        answer: 'Taxable persons must file their Corporate Tax Return and settle any tax due within 9 months following the end of their financial year (e.g. for a financial year ending December 31, 2024, the deadline is September 30, 2025).',
      },
    ],
    relatedSlugs: ['corporate-tax-registration', 'vat-return-filing', 'accounting-services', 'tax-consultant'],
  },

  'corporate-tax-registration': {
    slug: 'corporate-tax-registration',
    name: 'Corporate Tax Registration',
    h1: 'Corporate Tax Registration in Dubai & UAE',
    seoTitle: 'Corporate Tax Registration Dubai | Avoid AED 10,000 FTA Fine',
    metaDescription: 'Mandatory Corporate Tax registration in Dubai & UAE. Fast FTA EmaraTax registration, TRN allotment & penalty prevention. ANS Tax Consultancy.',
    keywords: 'corporate tax registration Dubai, UAE corporate tax registration, register corporate tax UAE, FTA corporate tax TRN, corporate tax fine UAE',
    targetIntent: 'UAE companies and trade license holders in Dubai needing to complete mandatory Corporate Tax registration with the FTA',
    authority: {
      name: 'Federal Tax Authority (FTA)',
      portal: 'tax.gov.in / EmaraTax',
      jurisdiction: 'United Arab Emirates (Cabinet Decision No. 10 of 2024)',
    },
    shortDescription: 'Mandatory UAE Corporate Tax registration on the FTA EmaraTax platform for all Dubai Mainland, Free Zone, and Offshore license holders to obtain Corporate Tax TRN and eliminate the AED 10,000 late penalty.',
    whatIsIt: [
      'Under the UAE Corporate Tax Law and FTA Decision No. 3 of 2024, all juridical entities holding a valid UAE trade license must register for Corporate Tax within strict deadlines linked to their month of incorporation.',
      'Failing to submit a Corporate Tax registration application within the FTA’s stipulated timeline triggers an automatic, non-waivable administrative penalty of AED 10,000 under Cabinet Decision No. 10 of 2024.',
      'ANS Tax Consultancy processes your corporate tax registration with same-day document validation and submission on EmaraTax, guaranteeing timely TRN allotment.',
    ],
    whoNeedsIt: [
      {
        title: 'All UAE Mainland Companies (LLC, Sole Establishment)',
        description: 'Every entity licensed by the Dubai Department of Economy and Tourism (DET) or other UAE economic departments.',
      },
      {
        title: 'All UAE Free Zone Companies (FZCO, FZE, Branch)',
        description: 'Companies registered in DMCC, IFZA, DAFZA, JAFZA, Meydan, RAKEZ, and all other UAE free trade zones.',
      },
      {
        title: 'Foreign Companies Operating Through a Branch in UAE',
        description: 'Branches of foreign entities having a Permanent Establishment or nexus in the UAE.',
      },
      {
        title: 'Dormant or Inactive Trade Licenses',
        description: 'Even companies with zero turnover or no operational activity must register to remain legally compliant.',
      },
    ],
    eligibility: [
      'Possession of an active or renewable UAE Trade License / Commercial Register.',
      'Designated manager or authorized signatory with valid Emirates ID.',
    ],
    documentsRequired: [
      {
        category: 'License & Corporate Documents',
        items: [
          'Copy of valid UAE Commercial Trade License / Commercial Register',
          'Memorandum of Association (MOA) and any recent amendments',
          'Ejari Certificate or Free Zone Lease Agreement',
        ],
      },
      {
        category: 'Signatory Identification',
        items: [
          'Passport and Emirates ID copy of the Authorized Manager',
          'Power of Attorney or Board Resolution confirming signatory authority',
        ],
      },
    ],
    process: [
      {
        step: 1,
        title: 'License Review & Timeline Verification',
        description: 'Checking license issue date against FTA Decision No. 3 of 2024 deadlines to determine urgency.',
        duration: 'Day 1',
      },
      {
        step: 2,
        title: 'EmaraTax Corporate Profile Setup',
        description: 'Linking your trade license and manager profile to the central Federal Tax Authority system.',
        duration: 'Day 1 - 2',
      },
      {
        step: 3,
        title: 'Application Submission & Documentation Upload',
        description: 'Submitting corporate details, shareholding structure, financial year end, and attaching verified documents.',
        duration: 'Day 2',
      },
      {
        step: 4,
        title: 'Corporate Tax TRN Issuance',
        description: 'Receiving the official Corporate Tax Registration Number (Corporate Tax TRN) and compliance certificate.',
        duration: 'Day 3 - 7',
      },
    ],
    timeline: '3 to 7 working days for FTA processing and TRN issuance',
    complianceRequirements: [
      'Registering within the specific statutory deadline set by the FTA based on month of license issuance.',
      'Updating registration within 20 business days in case of trade name, address, or manager changes.',
    ],
    commonMistakes: [
      'Missing the FTA registration deadline, incurring an unavoidable AED 10,000 administrative fine.',
      'Assuming that having a VAT TRN means the company is already registered for Corporate Tax (they are separate registrations).',
      'Selecting the incorrect financial year start and end dates, which causes issues for annual return filing.',
    ],
    faqs: [
      {
        question: 'What is the penalty for late Corporate Tax registration in the UAE?',
        answer: 'Under Cabinet Decision No. 10 of 2024, the administrative penalty for failing to submit a Corporate Tax registration application within the designated FTA deadline is a flat AED 10,000.',
      },
      {
        question: 'Is Corporate Tax registration required if my Dubai business is in a Free Zone?',
        answer: 'Yes. Free Zone entities are legally required to register for Corporate Tax. Registering is mandatory even if you intend to claim the 0% Qualifying Free Zone Person tax rate.',
      },
      {
        question: 'Is Corporate Tax TRN the same as VAT TRN?',
        answer: 'No. The Corporate Tax TRN and VAT TRN are distinct tax registrations. While both are managed through the EmaraTax portal, you must apply separately for Corporate Tax registration.',
      },
    ],
    relatedSlugs: ['corporate-tax', 'vat-registration', 'accounting-services', 'company-formation'],
  },

  'accounting-services': {
    slug: 'accounting-services',
    name: 'Accounting Services',
    h1: 'Accounting Services in Dubai',
    seoTitle: 'Accounting Services in Dubai | IFRS Accounting & Free Zone Audit',
    metaDescription: 'Premier accounting services in Dubai for Mainland & Free Zone businesses. IFRS compliant, monthly financial statements, VAT & Corporate Tax alignment by ANS.',
    keywords: 'accounting services Dubai, accounting firm Dubai, IFRS accounting Dubai, chartered accountant Dubai, outsourced accounting UAE, corporate accounting Dubai',
    targetIntent: 'Companies in Dubai searching for professional IFRS accounting firms and outsourced CFO services',
    authority: {
      name: 'Ministry of Economy / UAE Commercial Companies Law',
      portal: 'moec.gov.ae',
      jurisdiction: 'International Financial Reporting Standards (IFRS) Compliance',
    },
    shortDescription: 'Professional IFRS-compliant accounting services for Dubai enterprises: monthly financial statements (Balance Sheet, P&L, Cash Flow), Chart of Accounts design, Free Zone audit readiness, and tax-aligned bookkeeping.',
    whatIsIt: [
      'With the introduction of UAE Corporate Tax and VAT, maintaining accurate, IFRS-compliant accounting records is no longer optional—it is a strict statutory mandate under UAE Commercial Companies Law (Federal Decree-Law No. 32 of 2021) and Ministerial Decision No. 114 of 2023.',
      'Our Dubai accounting practice provides comprehensive monthly bookkeeping and management accounting, ensuring your books satisfy the rigorous scrutiny of Free Zone authorities, external auditors, the Federal Tax Authority, and corporate banks.',
      'We support cloud platforms such as Zoho Books, QuickBooks Online, Xero, Tally Prime, and NetSuite, tailored to multi-currency and cross-border commercial operations.',
    ],
    whoNeedsIt: [
      {
        title: 'Free Zone Companies Requiring Audited Financials',
        description: 'Entities in DMCC, DIFC, DAFZA, and JAFZA where submission of audited accounts is mandatory for annual trade license renewal.',
      },
      {
        title: 'Mainland Commercial & Trading Firms',
        description: 'Businesses needing gross margin tracking, landed cost computations, inventory valuation, and monthly management reporting.',
      },
      {
        title: 'Companies Seeking Bank Financing & Letters of Credit',
        description: 'Firms requiring pristine IFRS financial statements to secure working capital credit facilities from UAE banks.',
      },
    ],
    eligibility: [
      'Any operating Mainland, Free Zone, or Offshore business entity in Dubai or the UAE.',
    ],
    documentsRequired: [
      {
        category: 'Financial Source Records',
        items: [
          'Monthly corporate bank account statements for all AED, USD, and foreign currency accounts',
          'Sales invoices and client contract agreements',
          'Supplier purchase bills, customs clearance documents, and commercial invoices',
          'Payroll registers and employee Wages Protection System (WPS) files',
        ],
      },
    ],
    process: [
      {
        step: 1,
        title: 'Accounting Diagnostic & IFRS Chart Setup',
        description: 'Configuring multi-currency ledgers, tax codes, and revenue recognition rules aligned with IFRS standards.',
        duration: 'Week 1',
      },
      {
        step: 2,
        title: 'Regular Document Ingestion & Vouching',
        description: 'Posting transactions, categorizing VAT treatments (5%, 0%, exempt, out-of-scope), and tagging cost centers.',
        duration: 'Weekly',
      },
      {
        step: 3,
        title: 'Multi-Currency Bank Reconciliation',
        description: 'Reconciling bank accounts, payment gateway settlements (Stripe, Network International), and currency exchange variances.',
        duration: 'Monthly by 5th',
      },
      {
        step: 4,
        title: 'Management Accounts (MIS) Delivery',
        description: 'Presenting monthly Balance Sheet, P&L, aged receivables, and cash flow reports to company leadership.',
        duration: 'Monthly by 10th',
      },
      {
        step: 5,
        title: 'Tax Alignment & Audit Preparation',
        description: 'Cross-verifying accounting profit against Corporate Tax rules and facilitating annual external audit sign-off.',
        duration: 'Year-End',
      },
    ],
    timeline: 'Monthly accounting retainer with finalized management reports delivered by the 10th of every month',
    complianceRequirements: [
      'Preparation of accounts in accordance with IFRS or IFRS for SMEs under Ministerial Decision No. 114 of 2023.',
      'Mandatory retention of commercial books and supporting vouchers for at least 7 years under UAE Tax Procedures Law.',
    ],
    commonMistakes: [
      'Failing to maintain proper accounts, triggering severe administrative fines under UAE Tax Procedures Law.',
      'Operating without IFRS compliance, causing external auditors to issue qualified audit opinions.',
      'Neglecting currency exchange rate adjustments on foreign transactions, distorting taxable profit.',
    ],
    faqs: [
      {
        question: 'Are businesses in Dubai legally required to maintain accounting books?',
        answer: 'Yes. Under Federal Decree-Law No. 32 of 2021 (Commercial Companies Law) and UAE Corporate Tax Law, every company operating in Dubai must maintain accounting records prepared in accordance with IFRS standards for a minimum of 7 years.',
      },
      {
        question: 'Do Free Zones in Dubai require audited financial statements?',
        answer: 'Most leading Dubai Free Zones—including DMCC, DIFC, DAFZA, and JAFZA—mandate the submission of audited financial statements prepared by an approved auditor as a condition for annual trade license renewal.',
      },
      {
        question: 'Can ANS handle multi-currency accounting for international trade?',
        answer: 'Yes. Our team specializes in multi-currency accounting (AED, USD, EUR, GBP, INR), managing realized and unrealized foreign exchange gains and losses in full compliance with IAS 21.',
      },
    ],
    relatedSlugs: ['bookkeeping-services', 'corporate-tax', 'vat-return-filing', 'company-formation'],
  },

  'bookkeeping-services': {
    slug: 'bookkeeping-services',
    name: 'Bookkeeping Services',
    h1: 'Bookkeeping Services in Dubai',
    seoTitle: 'Bookkeeping Services in Dubai | Daily Ledger & Bank Reconciliation',
    metaDescription: 'Accurate day-to-day bookkeeping services in Dubai. Multi-currency bank reconciliation, accounts payable/receivable & expense tracking by ANS Tax Consultancy.',
    keywords: 'bookkeeping services Dubai, bookkeeper Dubai, SME bookkeeping UAE, accounts payable Dubai, cloud bookkeeping Dubai',
    targetIntent: 'Small businesses and startups in Dubai looking for reliable daily or weekly bookkeeping services',
    authority: {
      name: 'UAE Tax Procedures Law (Federal Decree-Law No. 28 of 2022)',
      portal: 'tax.gov.in',
      jurisdiction: 'United Arab Emirates',
    },
    shortDescription: 'Meticulous day-to-day bookkeeping services for Dubai companies: daily transaction recording, accounts payable and receivable tracking, multi-currency bank reconciliation, and 7-year statutory record preservation.',
    whatIsIt: [
      'Bookkeeping is the structured recording of every financial transaction—including client invoices, vendor payments, petty cash, bank fees, and salary dispatches.',
      'Clean bookkeeping ensures your company has verifiable records to support VAT declarations and Corporate Tax deductions during an FTA tax audit.',
      'ANS Tax Consultancy provides dedicated bookkeeping retainers for Dubai businesses, eliminating the risk of unrecorded expenses, lost receipts, and delayed invoicing.',
    ],
    whoNeedsIt: [
      {
        title: 'Startups & Micro Businesses in Dubai',
        description: 'New ventures needing disciplined ledger upkeep without the expense of a full-time resident accountant.',
      },
      {
        title: 'Trading & Retail Businesses',
        description: 'Companies managing continuous supplier bills, shipping freight charges, and customer collections.',
      },
      {
        title: 'Consultancy & Service Agencies',
        description: 'Agencies needing billable time tracking, retainer invoicing, and vendor expense categorization.',
      },
    ],
    eligibility: [
      'Any operating business entity in Dubai or the UAE with active commercial transactions.',
    ],
    documentsRequired: [
      {
        category: 'Daily Vouchers',
        items: [
          'Sales invoices and debit notes issued to clients',
          'Vendor bills, utility receipts, and software subscription vouchers',
          'Monthly bank statements and credit card transaction logs',
        ],
      },
    ],
    process: [
      {
        step: 1,
        title: 'Secure Digital Portal Ingestion',
        description: 'Establishing a cloud folder or WhatsApp channel for your staff to upload receipts and bills.',
        duration: 'Day 1',
      },
      {
        step: 2,
        title: 'Ledger Posting & Tax Coding',
        description: 'Entering transactions into software, tagging appropriate VAT rates, and verifying vendor TRNs.',
        duration: 'Weekly',
      },
      {
        step: 3,
        title: 'Bank & Petty Cash Reconciliation',
        description: 'Verifying every bank movement against supporting bills to ensure 100% reconciliation.',
        duration: 'Monthly by 3rd',
      },
      {
        step: 4,
        title: 'Monthly Summary & Aging Reports',
        description: 'Delivering debtors aging summaries so you know exactly which clients owe payment.',
        duration: 'Monthly by 7th',
      },
    ],
    timeline: 'Weekly and monthly bookkeeping update cycles',
    complianceRequirements: [
      'Mandatory retention of all bookkeeping vouchers and records for at least 7 years under UAE Tax Procedures Law.',
    ],
    commonMistakes: [
      'Mixing owner personal expenses with company bank accounts.',
      'Failing to retain tax invoices for expenses under AED 10,000, losing VAT input recovery rights.',
    ],
    faqs: [
      {
        question: 'How long must bookkeeping records be kept in Dubai?',
        answer: 'Under UAE Federal Decree-Law No. 28 of 2022 on Tax Procedures, all accounting books, commercial registers, invoices, and vouchers must be retained for at least 7 years following the end of the tax period to which they relate.',
      },
      {
        question: 'Can ANS handle cloud bookkeeping in Zoho Books or QuickBooks for Dubai companies?',
        answer: 'Yes. We are experienced in Zoho Books, QuickBooks, Xero, and Tally Prime, configuring them for UAE VAT, multi-currency invoicing, and FTA compliance.',
      },
    ],
    relatedSlugs: ['accounting-services', 'vat-return-filing', 'corporate-tax', 'business-setup'],
  },

  'company-formation': {
    slug: 'company-formation',
    name: 'Company Formation',
    h1: 'Company Formation in Dubai',
    seoTitle: 'Company Formation in Dubai | Mainland & Free Zone Setup | ANS',
    metaDescription: 'Set up your company in Dubai. Expert company formation across Mainland (DET) and top Free Zones (DMCC, IFZA, Meydan). Fast trade license with ANS.',
    keywords: 'company formation Dubai, business setup Dubai, open company in Dubai, Free Zone company Dubai, Mainland LLC Dubai, Dubai trade license',
    targetIntent: 'Foreign investors and entrepreneurs looking to incorporate a company in Dubai Mainland or Free Zones',
    authority: {
      name: 'Dubai Department of Economy and Tourism (DET) / Free Zone Authorities',
      portal: 'ded.ae / Free Zone Portals',
      jurisdiction: 'Government of Dubai / UAE Commercial Companies Law',
    },
    shortDescription: 'Turnkey company formation in Dubai: Mainland LLC incorporation (100% foreign ownership) under Dubai DET, Free Zone setups across DMCC, IFZA, DAFZA, and Meydan, trade license issuance, investor visa processing, and bank account guidance.',
    whatIsIt: [
      'Dubai offers two primary legal jurisdictions for company formation: Dubai Mainland (governed by the Department of Economy and Tourism, allowing unrestricted trade across the UAE and government contracting) and Free Zones (offering 100% foreign ownership, zero customs duty, and streamlined licensing).',
      'Under the amended UAE Commercial Companies Law, foreign nationals can now hold 100% ownership in Dubai Mainland commercial and industrial companies without needing an Emirati local sponsor.',
      'ANS Tax Consultancy delivers end-to-end incorporation advisory, assisting foreign entrepreneurs, holding groups, and Indian businesses with activity code selection, legal drafting, investor visa clearance, and corporate banking.',
    ],
    whoNeedsIt: [
      {
        title: 'International Traders & E-Commerce Ventures',
        description: 'Companies seeking a global logistics and re-export hub connecting Asia, Europe, and Africa with zero customs on transit goods.',
      },
      {
        title: 'Technology & FinTech Startups',
        description: 'Founders establishing operations in Dubai’s innovation hubs (DIFC, DTEC, Meydan) to access venture capital and talent.',
      },
      {
        title: 'Professional Service Providers & Consultants',
        description: 'Management consultants, IT firms, and marketing agencies providing services to clients across the GCC.',
      },
    ],
    eligibility: [
      'Entrepreneurs and investors of any nationality (subject to UAE security clearance).',
      'Valid passport with at least 6 months validity.',
      'Appropriate commercial or professional activity selected from the official DET / Free Zone activity catalog.',
    ],
    documentsRequired: [
      {
        category: 'Shareholder & Director KYC',
        items: [
          'Passport copy of all proposed shareholders and managers (clear color scan)',
          'Passport-size digital photograph with white background',
          'Current UAE entry stamp or visit visa / residence visa (if already in UAE)',
          'Emirates ID copy (if applicant is a UAE resident)',
        ],
      },
      {
        category: 'Corporate Information',
        items: [
          '3 proposed company trade names in order of preference',
          'Brief business activity summary describing core services / products',
        ],
      },
    ],
    process: [
      {
        step: 1,
        title: 'Jurisdiction & Activity Code Selection',
        description: 'Comparing Mainland vs Free Zone costs, physical office needs, and visa quotas to select the optimal jurisdiction.',
        duration: 'Day 1',
      },
      {
        step: 2,
        title: 'Trade Name Reservation & Initial Approval',
        description: 'Reserving your company trade name and securing security/initial clearance from DET or the Free Zone Authority.',
        duration: 'Day 2 - 3',
      },
      {
        step: 3,
        title: 'MOA Drafting & Lease Contract Execution',
        description: 'Drafting the Memorandum of Association and finalizing your Ejari (Mainland) or Free Zone flexi-desk agreement.',
        duration: 'Day 3 - 5',
      },
      {
        step: 4,
        title: 'Trade License Issuance',
        description: 'Payment of licensing fees and receipt of the official Dubai Commercial Trade License.',
        duration: 'Day 5 - 7',
      },
      {
        step: 5,
        title: 'Establishment Card, Visa & Bank Account Support',
        description: 'Processing the company establishment card, investor residence visas, Emirates ID biometric scheduling, and corporate bank introduction.',
        duration: 'Week 2 - 3',
      },
    ],
    timeline: 'Trade license issued in 5 to 7 working days; investor visa and bank account in 2 to 3 weeks',
    complianceRequirements: [
      'Annual trade license renewal before expiry date.',
      'Registration for UAE Corporate Tax within FTA deadlines.',
      'Maintaining registered office lease / flexi-desk.',
      'Filing Economic Substance Regulations (ESR) and UBO notifications if applicable.',
    ],
    commonMistakes: [
      'Choosing the wrong jurisdiction (e.g. Free Zone when the primary business model requires selling directly to UAE Mainland consumers without a distributor).',
      'Selecting mismatched business activity codes, causing licensing authority rejection.',
      'Ignoring immediate Corporate Tax and VAT registration obligations post-incorporation.',
    ],
    faqs: [
      {
        question: 'Can a foreigner own 100% of a company in Dubai Mainland?',
        answer: 'Yes. Following major reforms to the UAE Commercial Companies Law, foreign investors can own 100% of most commercial and industrial companies in Dubai Mainland without requiring an Emirati national partner or sponsor.',
      },
      {
        question: 'What is the difference between Dubai Mainland and Free Zone company formation?',
        answer: 'Mainland companies are licensed by the Dubai Department of Economy and Tourism (DET) and can trade anywhere in the UAE and internationally with no restrictions. Free Zone companies are licensed by specific free zone authorities, offering cost-effective packages and 0% customs duties, but direct trade within the UAE Mainland requires a local distributor or mainland branch.',
      },
      {
        question: 'Does forming a company in Dubai entitle me to an investor residence visa?',
        answer: 'Yes. Company shareholders and directors are eligible for a 2-year renewable UAE Investor / Partner Residence Visa, which also allows sponsoring family members.',
      },
    ],
    relatedSlugs: ['business-setup', 'corporate-tax-registration', 'accounting-services', 'vat-registration'],
  },

  'business-setup': {
    slug: 'business-setup',
    name: 'Business Setup',
    h1: 'Business Setup Consultant in Dubai',
    seoTitle: 'Business Setup Consultant in Dubai | Expert Company Setup & Advisory',
    metaDescription: 'Trusted business setup consultant in Dubai. Complete advisory on trade license, Free Zone selection, investor visas & corporate banking with ANS.',
    keywords: 'business setup consultant Dubai, business setup Dubai, company setup consultant UAE, start a business in Dubai, business advisory Dubai',
    targetIntent: 'Investors and international founders seeking strategic consulting for establishing business operations in Dubai',
    authority: {
      name: 'Dubai Department of Economy and Tourism / UAE Federal Government',
      portal: 'invest.dubai.ae',
      jurisdiction: 'United Arab Emirates',
    },
    shortDescription: 'Strategic business setup consultancy in Dubai: commercial feasibility analysis, Mainland vs Free Zone structural design, trade activity licensing, regulatory approvals, corporate banking guidance, and investor visa execution.',
    whatIsIt: [
      'Setting up a successful enterprise in Dubai requires strategic legal structuring—aligning your business goals with the right jurisdiction, licensing authority, office solution, and corporate tax architecture.',
      'ANS Tax Consultancy acts as your dedicated setup partner, advising on commercial regulations, minimizing upfront formation expenditure, and ensuring seamless compliance from Day 1.',
      'We eliminate bureaucratic delays by handling approvals across government entities including DET, Dubai Municipality, Civil Defense, Ministry of Human Resources and Emiratisation (MOHRE), and Free Zone authorities.',
    ],
    whoNeedsIt: [
      {
        title: 'Foreign Corporate Groups Expanding to the GCC',
        description: 'Enterprises establishing regional headquarters or branch offices to tap the Middle East market.',
      },
      {
        title: 'Individual Investors & Digital Nomads',
        description: 'Professionals seeking zero personal income tax, global mobility, and an internationally respected base of operations.',
      },
      {
        title: 'Import/Export Traders & Logistics Operators',
        description: 'Operators leveraging Dubai’s world-class maritime and aviation infrastructure (Jebel Ali, Dubai World Central).',
      },
    ],
    eligibility: [
      'Entrepreneurs and corporate entities meeting UAE commercial licensing criteria.',
    ],
    documentsRequired: [
      {
        category: 'Promoter & Business Information',
        items: [
          'Passport copies of all shareholders and proposed officers',
          'Curriculum Vitae (CV) / profile of business promoters',
          'Bank reference letters or proof of funds (for specific activities)',
        ],
      },
    ],
    process: [
      {
        step: 1,
        title: 'Feasibility & Jurisdiction Strategy',
        description: 'Auditing your business model to recommend Mainland, Free Zone (DMCC, IFZA, Meydan, RAKEZ), or Offshore.',
        duration: 'Day 1',
      },
      {
        step: 2,
        title: 'Activity Approval & Document Preparation',
        description: 'Securing trade name clearance and drafting shareholder agreements.',
        duration: 'Day 2 - 3',
      },
      {
        step: 3,
        title: 'License Delivery & Visa Processing',
        description: 'Issuance of commercial license, establishment card, and processing investor visas.',
        duration: 'Day 4 - 8',
      },
      {
        step: 4,
        title: 'Banking & Tax Readiness Handover',
        description: 'Assisting with corporate bank account documentation and registering for Corporate Tax and VAT.',
        duration: 'Week 2 - 3',
      },
    ],
    timeline: 'Turnkey setup completed within 7 to 14 business days',
    complianceRequirements: [
      'Complying with Ultimate Beneficial Owner (UBO) filing requirements.',
      'Mandatory registration for UAE Corporate Tax with the FTA.',
    ],
    commonMistakes: [
      'Rushing into a cheap Free Zone license without checking corporate bank account acceptance standards.',
      'Failing to plan for Corporate Tax and VAT structuring during initial licensing.',
    ],
    faqs: [
      {
        question: 'Why hire a business setup consultant in Dubai rather than doing it yourself?',
        answer: 'A professional consultant ensures you select the correct jurisdiction and activity codes, prevents expensive licensing mistakes, secures optimal visa quotas, expedites corporate bank account approval, and sets up your tax compliance properly from Day 1.',
      },
      {
        question: 'How difficult is it to open a corporate bank account in Dubai?',
        answer: 'UAE banks enforce stringent KYC and AML due diligence. Having a well-structured company profile, documented source of funds, real office lease (Ejari/flexi-desk), and expert guidance from ANS significantly improves your corporate account approval timeline.',
      },
    ],
    relatedSlugs: ['company-formation', 'corporate-tax-registration', 'accounting-services', 'tax-consultant'],
  },

  'tax-consultant': {
    slug: 'tax-consultant',
    name: 'Tax Consultant',
    h1: 'Tax Consultant & FTA Advisory in Dubai',
    seoTitle: 'Tax Consultant in Dubai | FTA Tax Advisory & Corporate Tax Expert',
    metaDescription: 'Leading tax consultant in Dubai. Strategic FTA advisory, Corporate Tax, VAT dispute resolution, voluntary disclosures & penalty reconsideration by ANS.',
    keywords: 'tax consultant Dubai, FTA tax consultant Dubai, UAE tax advisor, corporate tax advisor Dubai, VAT consultant Dubai, tax dispute Dubai',
    targetIntent: 'Businesses in Dubai seeking senior chartered tax consultation and representation for Federal Tax Authority matters',
    authority: {
      name: 'Federal Tax Authority (FTA)',
      portal: 'tax.gov.in / EmaraTax',
      jurisdiction: 'United Arab Emirates',
    },
    shortDescription: 'Senior chartered tax consultancy in Dubai: strategic UAE Corporate Tax and VAT planning, FTA tax audit assistance, Voluntary Disclosures (VD) under Article 8 of Tax Procedures Law, penalty reconsideration petitions, and cross-border tax structuring.',
    whatIsIt: [
      'As the UAE shifts into a comprehensive tax environment, businesses face scrutiny from the Federal Tax Authority (FTA) across VAT, Corporate Tax, and Economic Substance Regulations.',
      'Our senior tax advisory practice provides proactive risk mitigation, diagnostic health checks, and legal defense representation for administrative penalties, tax assessments, and audit notices.',
      'We assist CFOs, business promoters, and multinational groups in managing double taxation treaty (DTAA) relief, permanent establishment risks, and transfer pricing compliance.',
    ],
    whoNeedsIt: [
      {
        title: 'Companies Facing FTA Tax Audits or Scrutiny',
        description: 'Businesses served with an FTA audit notification requiring line-by-line reconciliation of filed VAT 201 returns against general ledgers.',
      },
      {
        title: 'Businesses Subject to Administrative Penalties',
        description: 'Firms needing to file formal Reconsideration Petitions under Article 27 of the Tax Procedures Law to cancel or reduce penalties.',
      },
      {
        title: 'Taxpayers with Unintentional Historical Errors',
        description: 'Firms submitting Voluntary Disclosures (Form VD 211) to rectify tax understatements and prevent severe audit penalties.',
      },
      {
        title: 'Groups Structuring Cross-Border Operations',
        description: 'Corporates needing international tax treaty advisory, withholding tax optimization, and economic substance compliance.',
      },
    ],
    eligibility: [
      'Any operating Mainland, Free Zone, or foreign company operating in the UAE.',
    ],
    documentsRequired: [
      {
        category: 'Audit & Notice Files',
        items: [
          'Copy of FTA communication, audit notification, or penalty assessment notice',
          'Past filed VAT 201 and Corporate Tax returns with computation worksheets',
          'Audited financial statements and general ledgers for the audit period',
        ],
      },
    ],
    process: [
      {
        step: 1,
        title: 'Case Analysis & Exposure Audit',
        description: 'Conducting an immediate diagnostic review of the statutory notice and assessing financial exposure.',
        duration: 'Within 24 Hours',
      },
      {
        step: 2,
        title: 'Reconciliation & Dossier Preparation',
        description: 'Reconciling general ledgers, tax invoices, and bank statements to substantiate the taxpayer’s legal position.',
        duration: '2 - 4 Days',
      },
      {
        step: 3,
        title: 'Legal Submission / Reconsideration Drafting',
        description: 'Drafting formal legal petitions referencing relevant provisions of the Tax Procedures Law and Executive Regulations.',
        duration: '3 - 5 Days',
      },
      {
        step: 4,
        title: 'FTA Portal Submission & Representation',
        description: 'Submitting petitions via EmaraTax and representing the client before FTA case officers.',
        duration: 'Statutory Window',
      },
    ],
    timeline: 'Emergency notice review within 24 to 48 hours; statutory reconsideration within 40 business days',
    complianceRequirements: [
      'Submitting Reconsideration Petitions within 40 business days of notification of the penalty or decision.',
      'Full disclosure of facts when submitting Voluntary Disclosures (Form VD 211).',
    ],
    commonMistakes: [
      'Ignoring FTA audit communications, leading to automatic maximum administrative penalties and frozen bank accounts.',
      'Filing a Reconsideration Petition after the strict 40-business-day window has expired.',
      'Submitting informal replies without legal citations to the Tax Procedures Law.',
    ],
    faqs: [
      {
        question: 'What should I do if my Dubai business receives an FTA Tax Audit notice?',
        answer: 'Contact our senior tax advisory desk immediately. The FTA typically gives 5 business days notice before initiating a tax audit. We review your filed returns, reconcile invoices and bank records, identify potential exposure areas, and represent your company during the audit.',
      },
      {
        question: 'Can administrative penalties issued by the FTA be waived or reduced?',
        answer: 'Yes. Under Article 27 of the Tax Procedures Law, taxpayers can submit a formal Reconsideration Petition to the FTA within 40 business days of the penalty notice, presenting factual and legal grounds for waiver or reduction.',
      },
      {
        question: 'What is a Voluntary Disclosure (VD) in the UAE?',
        answer: 'A Voluntary Disclosure (Form VD 211) is an official mechanism allowing a taxpayer to notify the FTA of an error or omission in a previously filed tax return. Filing a proactive VD significantly reduces penalty percentages compared to errors discovered during an FTA audit.',
      },
    ],
    relatedSlugs: ['corporate-tax', 'vat-registration', 'vat-return-filing', 'accounting-services'],
  },
};
