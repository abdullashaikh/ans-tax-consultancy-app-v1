export interface ServiceFaq {
  question: string;
  answer: string;
}

export interface ServiceProcessStep {
  step: number;
  title: string;
  description: string;
  duration: string;
}

export interface ServiceDocumentCategory {
  category: string;
  items: string[];
}

export interface DelhiServiceItem {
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
  documentsRequired: ServiceDocumentCategory[];
  process: ServiceProcessStep[];
  timeline: string;
  complianceRequirements: string[];
  commonMistakes: string[];
  faqs: ServiceFaq[];
  relatedSlugs: string[];
}

export interface DelhiHubData {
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
  officeAddress: string;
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
  faqs: ServiceFaq[];
}

export const DELHI_HUB_DATA: DelhiHubData = {
  city: 'Delhi',
  regionName: 'Delhi NCR, India',
  h1: 'Tax & Accounting Services in Delhi',
  seoTitle: 'Tax Consultant in Delhi | GST, ITR & Accounting Services | ANS',
  metaDescription: 'Trusted tax consultant in Delhi. ANS Tax Consultancy provides expert GST registration, ITR filing, company registration, and accounting across Delhi NCR.',
  keywords: 'tax consultant Delhi, income tax consultant Delhi, ITR filing Delhi, GST consultant Delhi, GST registration Delhi, GST return filing Delhi, company registration Delhi, accounting services Delhi',
  canonicalPath: '/delhi',
  intro: {
    lead: 'ANS Tax Consultancy provides end-to-end taxation, corporate secretarial, and chartered accounting solutions to businesses, startups, and professionals across the National Capital Territory of Delhi.',
    description: [
      'Operating from our registered East Delhi office, our qualified chartered accountants and tax advocates deliver timely, accurate compliance across all statutory frameworks—including GST, Central Board of Direct Taxes (CBDT), Ministry of Corporate Affairs (MCA), and Trademark Registry.',
      'Whether you are an established manufacturer in Okhla, an e-commerce enterprise in Patparganj, a tech startup in South Delhi, or an individual professional seeking maximum ITR deductions, ANS ensures seamless regulatory standing with zero penalty risk.',
    ],
  },
  officeAddress: '8/131, Khichri Pur, East Delhi, Delhi – 110091, India',
  serviceAreas: [
    'East Delhi (Mayur Vihar, Laxmi Nagar, Preet Vihar, Patparganj)',
    'South Delhi (Nehru Place, Hauz Khas, Saket, Greater Kailash)',
    'Central Delhi (Connaught Place, Karol Bagh, Daryaganj)',
    'West Delhi (Janakpuri, Rajouri Garden, Netaji Subhash Place)',
    'North Delhi (Civil Lines, Pitampura, Rohini)',
    'Delhi NCR (Noida, Greater Noida, Gurugram, Ghaziabad, Faridabad)',
  ],
  whoWeServe: [
    {
      title: 'Private Limited & LLP Enterprises',
      description: 'Full-cycle statutory compliance including MCA annual ROC filings, statutory audit readiness, and corporate advance tax.',
    },
    {
      title: 'Traders, Manufacturers & Retailers',
      description: 'Multi-jurisdiction GST filing, monthly ITC 2B reconciliation, e-way bill generation, and inventory ledger maintenance.',
    },
    {
      title: 'Startups & Emerging Businesses',
      description: 'Company incorporation under SPICe+, DPIIT startup recognition, seed capital structuring, and trademark brand protection.',
    },
    {
      title: 'Salaried Professionals, Consultants & NRIs',
      description: 'Accurate ITR filing, AIS/TIS reconciliation, capital gains tax optimization, and foreign asset schedule reporting.',
    },
  ],
  coreServices: [
    {
      slug: 'gst-registration',
      title: 'GST Registration Consultant in Delhi',
      shortDesc: 'New GSTIN allotment for proprietorships, partnerships, Pvt Ltd companies, and e-commerce sellers with Aadhaar authentication.',
      badge: 'CBIC / GSTN',
    },
    {
      slug: 'gst-return-filing',
      title: 'GST Return Filing Services in Delhi',
      shortDesc: 'Monthly GSTR-1 & GSTR-3B filings, automated GSTR-2B input credit reconciliation, and annual GSTR-9 compliance.',
      badge: 'Monthly / Quarterly',
    },
    {
      slug: 'income-tax-return-filing',
      title: 'Income Tax Return (ITR) Filing in Delhi',
      shortDesc: 'Accurate ITR-1 to ITR-6 preparation with Form 26AS, AIS, and TIS cross-verification for maximum lawful refund.',
      badge: 'CBDT e-Filing',
    },
    {
      slug: 'income-tax-consultant',
      title: 'Income Tax Consultant & Scrutiny Advisory',
      shortDesc: 'Representation before Income Tax authorities for Section 143(1) adjustments, 148 notices, and capital gains planning.',
      badge: 'Senior Advisory',
    },
    {
      slug: 'company-registration',
      title: 'Company Registration in Delhi',
      shortDesc: 'End-to-end Private Limited incorporation via SPICe+ with MCA, ROC Delhi approval, DIN, DSC, PAN, and TAN.',
      badge: 'ROC Delhi',
    },
    {
      slug: 'llp-registration',
      title: 'LLP Registration Consultant in Delhi',
      shortDesc: 'Incorporate Limited Liability Partnerships with customized LLP Agreements, partner DINs, and MCA approval.',
      badge: 'LLP Act 2008',
    },
    {
      slug: 'trademark-registration',
      title: 'Trademark Registration in Delhi',
      shortDesc: 'Protect brand names, logos, and taglines via the Trademark Registry Delhi under Classes 1 to 45.',
      badge: 'CGPDTM / IP India',
    },
    {
      slug: 'fssai-registration',
      title: 'FSSAI Food License Registration in Delhi',
      shortDesc: 'Basic FSSAI registration and State Food License from the Food Safety Department GNCTD for restaurants and cloud kitchens.',
      badge: 'FoSCoS Portal',
    },
    {
      slug: 'accounting-services',
      title: 'Accounting Services for Delhi Businesses',
      shortDesc: 'Professional cloud accounting in Tally Prime, Zoho Books, and QuickBooks with monthly P&L and Balance Sheet reporting.',
      badge: 'Ind AS / AS',
    },
    {
      slug: 'bookkeeping-services',
      title: 'Bookkeeping Services in Delhi',
      shortDesc: 'Daily transaction recording, bank reconciliation, vendor bills management, and payroll ledger maintenance.',
      badge: 'SME Retainers',
    },
  ],
  process: [
    {
      step: 1,
      title: 'Initial Consultation & Diagnostic Review',
      description: 'We assess your business activity, turnover, entity structure, and existing compliance gaps to determine the precise statutory pathway.',
    },
    {
      step: 2,
      title: 'Document Collation & Verification',
      description: 'Our senior tax associates verify KYC documents, trade licenses, bank records, and financial statements to guarantee error-free submission.',
    },
    {
      step: 3,
      title: 'Government Portal Filing & Processing',
      description: 'We execute filings directly on GSTN, Income Tax, MCA, or IP India portals, monitoring ARN status and handling officer clarifications proactively.',
    },
    {
      step: 4,
      title: 'Certificate Issuance & Ongoing Compliance Calendar',
      description: 'Upon government approval, we deliver statutory certificates, return acknowledgments, and establish an automated compliance schedule for your firm.',
    },
  ],
  whyChooseUs: [
    {
      title: 'Physical Registered Presence in East Delhi',
      description: 'Our registered office at Khichri Pur, East Delhi gives local clients direct access to accessible consultation without middle-tier aggregators.',
    },
    {
      title: 'Chartered & Certified Practitioners',
      description: 'All filings are handled and reviewed by certified tax professionals and members of the Institute of Chartered Accountants of India (ICAI).',
    },
    {
      title: '100% On-Time Statutory Adherence',
      description: 'We maintain strict compliance protocols to ensure our clients never face late fees, interest penalties, or portal suspension notices.',
    },
    {
      title: 'Transparent, Itemized Engagement Terms',
      description: 'No hidden administrative fees or surprise charges. Every engagement proposal outlines exact scope, government fees, and turnaround times.',
    },
  ],
  faqs: [
    {
      question: 'Where is ANS Tax Consultancy located in Delhi?',
      answer: 'Our verified registered corporate office is located at 8/131, Khichri Pur, East Delhi, Delhi – 110091, India. We serve clients across East Delhi, South Delhi, Central Delhi, West Delhi, North Delhi, and the entire Delhi NCR region.',
    },
    {
      question: 'Can I consult with a tax advisor remotely or is an in-person meeting required?',
      answer: 'We provide both digital and in-person consultations. Our entire document collection, government portal filing, and reporting process is securely managed online via encrypted email and WhatsApp, while in-person meetings at our Delhi office are welcomed by appointment.',
    },
    {
      question: 'What tax services do you offer for Delhi-based startups and new businesses?',
      answer: 'For new ventures, we provide complete company incorporation (Pvt Ltd, LLP, OPC), PAN/TAN allotment, GST registration, MSME Udyam registration, FSSAI licensing, trademark filing, and ongoing monthly accounting retainers.',
    },
    {
      question: 'How do you handle urgent income tax or GST notices?',
      answer: 'Our senior direct and indirect tax partners review statutory notices within 2 to 4 hours. We draft legal replies, reconcile historical portal data, and represent your case before the concerned Assessing Officer or appellate authority.',
    },
  ],
};

export const DELHI_SERVICES_DATA: Record<string, DelhiServiceItem> = {
  'gst-registration': {
    slug: 'gst-registration',
    name: 'GST Registration',
    h1: 'GST Registration Consultant in Delhi',
    seoTitle: 'GST Registration Consultant in Delhi | Fast GSTIN Allotment',
    metaDescription: 'Expert GST registration consultant in Delhi. Fast GSTIN allotment for proprietorship, private limited & e-commerce. Call ANS Tax Consultancy today.',
    keywords: 'GST registration Delhi, GST consultant Delhi, new GSTIN Delhi, GST registration online Delhi, business GST registration Delhi',
    targetIntent: 'Business owners and service providers searching for GST registration in Delhi NCR',
    authority: {
      name: 'Goods and Services Tax Network (GSTN) / CBIC',
      portal: 'gst.gov.in',
      jurisdiction: 'Delhi State GST & Central GST Commissionerate',
    },
    shortDescription: 'Professional GST registration services for proprietorships, partnerships, companies, and e-commerce sellers across Delhi with Aadhaar authentication and HSN/SAC code classification.',
    whatIsIt: [
      'Goods and Services Tax (GST) registration is a mandatory 15-digit Taxpayer Identification Number (GSTIN) issued by the Central Board of Indirect Taxes and Customs (CBIC) under the CGST Act 2017 and Delhi GST Act 2017.',
      'Obtaining a GSTIN legally recognizes your business, permits you to collect GST from customers, and enables you to claim Input Tax Credit (ITC) on commercial purchases and capital expenses.',
      'Our dedicated Delhi GST desk handles the end-to-end procedure—from jurisdiction ward identification (Ward 1 to Ward 106 under Delhi State Tax) to biometric Aadhaar verification and resolving queries from GST tax officers.',
    ],
    whoNeedsIt: [
      {
        title: 'Goods Suppliers Exceeding ₹40 Lakhs Turnover',
        description: 'Any business engaged in intra-state supply of goods with annual aggregate turnover crossing ₹40 Lakhs (or ₹20 Lakhs in specified cases).',
      },
      {
        title: 'Service Providers Exceeding ₹20 Lakhs Turnover',
        description: 'Professionals, IT agencies, freelancers, and consultants whose annual gross receipts cross ₹20 Lakhs in Delhi.',
      },
      {
        title: 'Inter-State Suppliers (Section 24 Mandate)',
        description: 'Any enterprise supplying goods or services to customers located outside the National Capital Territory of Delhi, regardless of turnover.',
      },
      {
        title: 'E-commerce Operators & Marketplace Sellers',
        description: 'Vendors selling products through Amazon, Flipkart, Meesho, or their own direct-to-consumer (D2C) web stores.',
      },
      {
        title: 'Voluntary Registrants Seeking B2B Credibility',
        description: 'Startups and SMEs that register voluntarily to issue valid tax invoices and pass input tax credit to corporate clients.',
      },
    ],
    eligibility: [
      'Operating as a Sole Proprietorship, Partnership, LLP, Private Limited Company, One Person Company, or Public Limited Company.',
      'Possession of a valid Permanent Account Number (PAN) in the name of the applicant or business entity.',
      'Valid registered office or commercial business address within the National Capital Territory of Delhi.',
      'Active Indian bank account linked to the business PAN.',
      'Aadhaar card of the primary authorized signatory for biometric e-verification.',
    ],
    documentsRequired: [
      {
        category: 'Entity & Identity Documents',
        items: [
          'PAN Card of the Business Entity / Proprietor',
          'Aadhaar Card of Proprietor / Partners / Directors',
          'Photograph (Passport size) of Applicant / Authorized Signatory',
          'Certificate of Incorporation / Partnership Deed / LLP Agreement (if applicable)',
        ],
      },
      {
        category: 'Principal Place of Business (Delhi Address Proof)',
        items: [
          'Latest Electricity Bill / Water Bill / Property Tax Receipt (not older than 2 months)',
          'Rent Agreement / Lease Deed on non-judicial stamp paper (if rented)',
          'No Objection Certificate (NOC) signed by the property owner',
        ],
      },
      {
        category: 'Banking & Authorization Records',
        items: [
          'Cancelled Cheque / Bank Statement with account number, IFSC, and business name',
          'Board Resolution / Letter of Authorization for Authorized Signatory (Form GST REG-01 Annexure)',
        ],
      },
    ],
    process: [
      {
        step: 1,
        title: 'Jurisdiction & Ward Identification',
        description: 'We identify your correct Central GST Division and State GST Ward across Delhi to eliminate jurisdiction rejection.',
        duration: 'Day 1',
      },
      {
        step: 2,
        title: 'Documentation Review & HSN/SAC Code Mapping',
        description: 'Our chartered tax team maps your products/services to accurate 6-digit or 8-digit HSN/SAC codes and drafts the NOC.',
        duration: 'Day 1 - 2',
      },
      {
        step: 3,
        title: 'Online Application Filing on GST Portal',
        description: 'Submission of Form GST REG-01 with Aadhaar authentication link generation for biometric approval.',
        duration: 'Day 2',
      },
      {
        step: 4,
        title: 'ARN Generation & Query Management',
        description: 'Continuous tracking of the Application Reference Number (ARN) and immediate drafting of replies to any Form GST REG-03 clarification notices.',
        duration: 'Day 3 - 5',
      },
      {
        step: 5,
        title: 'Certificate Issuance (Form GST REG-06)',
        description: 'Issuance of the official GST Registration Certificate containing your 15-digit GSTIN and HSN master schedule.',
        duration: 'Day 3 - 7',
      },
    ],
    timeline: '3 to 7 working days (subject to Aadhaar authentication and GST department verification)',
    complianceRequirements: [
      'Display of GSTIN and Certificate of Registration prominently at the principal place of business in Delhi.',
      'Filing of monthly/quarterly returns (GSTR-1 for outward supplies, GSTR-3B for summary tax liability).',
      'Furnishing of verified bank account details on the GST portal within 30 days of registration grant.',
      'Issuing GST-compliant tax invoices containing all mandatory particulars under Rule 46 of CGST Rules.',
    ],
    commonMistakes: [
      'Submitting utility bills older than 60 days or with blurred address details.',
      'Address discrepancies between the rent agreement, electricity bill, and GST application.',
      'Selecting the incorrect State Tax Ward or Central GST Range in Delhi.',
      'Failing to complete the Aadhaar authentication link within the 15-day validity window.',
      'Using an expired lease agreement or an incomplete owner NOC.',
    ],
    faqs: [
      {
        question: 'What documents are required for GST registration in Delhi?',
        answer: 'You need the PAN and Aadhaar of the applicant/directors, passport-size photographs, electricity bill or property tax receipt for the Delhi premises (under 2 months old), a registered rent agreement with owner NOC (if rented), and a cancelled cheque or bank statement.',
      },
      {
        question: 'How long does it take to obtain a GST registration certificate in Delhi?',
        answer: 'With Aadhaar authentication, GST registration is typically granted within 3 to 7 working days. If the tax officer issues a clarification notice (REG-03), our team resolves it within 24 hours, keeping total processing time under 10 days.',
      },
      {
        question: 'Is a physical commercial office mandatory for GST registration in Delhi?',
        answer: 'No, residential premises can also be registered as the principal place of business provided you have a valid electricity bill, rent agreement (if rented), and owner NOC. Virtual place of business (VPOB) documentation is also supported for e-commerce sellers.',
      },
      {
        question: 'What is the penalty for operating a business without GST registration in Delhi?',
        answer: 'Operating without mandatory GST registration attracts a penalty equal to 100% of the tax due or ₹10,000, whichever is higher, under Section 122 of the CGST Act, along with interest under Section 50.',
      },
    ],
    relatedSlugs: ['gst-return-filing', 'company-registration', 'accounting-services', 'bookkeeping-services'],
  },

  'gst-return-filing': {
    slug: 'gst-return-filing',
    name: 'GST Return Filing',
    h1: 'GST Return Filing Services in Delhi',
    seoTitle: 'GST Return Filing Consultant in Delhi | GSTR 1 & 3B Filing',
    metaDescription: 'Timely GST return filing services in Delhi. Monthly GSTR-1, GSTR-3B, GSTR-9 annual returns & ITC 2B reconciliation. Call ANS Tax Consultancy.',
    keywords: 'GST return filing Delhi, GST consultant Delhi, GSTR 3B filing Delhi, GSTR 1 filing Delhi, annual GST return GSTR 9 Delhi',
    targetIntent: 'Businesses in Delhi seeking chartered assistance for monthly or quarterly GST returns',
    authority: {
      name: 'Goods and Services Tax Network (GSTN)',
      portal: 'gst.gov.in',
      jurisdiction: 'Delhi State & Central Tax Administration',
    },
    shortDescription: 'Comprehensive GST return filing services including monthly GSTR-1, GSTR-3B, quarterly QRMP, annual GSTR-9/9C reconciliation, and 100% accurate Input Tax Credit (ITC) claims.',
    whatIsIt: [
      'GST return filing is the mandatory periodic submission of sales invoices, purchase records, and tax payments to the government by registered taxpayers.',
      'Under the GST regime, taxpayers must file Form GSTR-1 for outward supplies and Form GSTR-3B for summary tax liability and ITC utilization.',
      'ANS Tax Consultancy utilizes advanced reconciliation tools to cross-reference your purchase register against auto-populated Form GSTR-2B, ensuring you claim every rupee of eligible input credit without falling foul of Section 16(2)(aa) or Rule 36(4).',
    ],
    whoNeedsIt: [
      {
        title: 'All Active GSTIN Holders in Delhi',
        description: 'Every registered entity—even those with zero transactions during a tax period—must file mandatory NIL returns to avoid compounding daily late fees.',
      },
      {
        title: 'Wholesale, Retail & Distribution Companies',
        description: 'Businesses managing high invoice volumes that require line-by-line B2B matching and e-invoicing compliance under Rule 48(4).',
      },
      {
        title: 'Service Providers & Consulting Agencies',
        description: 'Firms needing precise SAC code categorization, reverse charge mechanism (RCM) accounting, and export of services without payment of tax under LUT.',
      },
      {
        title: 'E-commerce Marketplace Suppliers',
        description: 'Sellers reconciling sales reports from Amazon, Flipkart, and Zepto, incorporating TCS credit under Section 52.',
      },
    ],
    eligibility: [
      'Possession of an active Goods and Services Tax Identification Number (GSTIN) registered in Delhi.',
      'Access to monthly sales ledgers, outward tax invoices, debit/credit notes, and bill of supply records.',
      'Monthly purchase bills, expense vouchers, and import documents with valid supplier GST numbers.',
      'Active login credentials or DSC/EVC access to the official GST portal.',
    ],
    documentsRequired: [
      {
        category: 'Sales Documentation',
        items: [
          'Monthly Outward Sales Invoices (B2B, B2C Large, B2C Small)',
          'Credit Notes and Debit Notes issued to clients',
          'Export Invoices with Shipping Bill and Letter of Undertaking (LUT) reference (if applicable)',
        ],
      },
      {
        category: 'Purchase & Expense Records',
        items: [
          'Purchase Register containing supplier GSTIN, invoice date, taxable value, and tax breakdown',
          'Import bills of entry and customs duty receipts',
          'Capital goods purchase invoices for ITC depreciation scheduling',
        ],
      },
      {
        category: 'Banking & Portal Data',
        items: [
          'Bank Statements showing tax liability payments and client receipts',
          'Electronic Cash and Credit Ledger balances downloaded from the GST portal',
        ],
      },
    ],
    process: [
      {
        step: 1,
        title: 'Data Collection & Invoice Sanitization',
        description: 'Monthly collation of sales and purchase registers from Tally, Busy, Zoho, or Excel spreadsheets.',
        duration: 'Monthly by 5th',
      },
      {
        step: 2,
        title: 'GSTR-2B Automated ITC Reconciliation',
        description: 'Thorough comparison between internal purchase books and government GSTR-2B to identify vendor non-filing and ineligible credits.',
        duration: 'Monthly by 8th',
      },
      {
        step: 3,
        title: 'GSTR-1 Outward Supply Return Filing',
        description: 'Filing of B2B, B2C, and HSN summary data on the GST portal before the 11th of each calendar month.',
        duration: 'Before 11th',
      },
      {
        step: 4,
        title: 'Tax Computation & Net Cash Liability Assessment',
        description: 'Offsetting eligible ITC against outward tax liability and preparing PMT-06 challans for any net tax payable.',
        duration: 'Monthly by 18th',
      },
      {
        step: 5,
        title: 'GSTR-3B Filing & Acknowledgment Delivery',
        description: 'Final submission via DSC/EVC before the 20th, delivering official government acknowledgment receipts to the client.',
        duration: 'Before 20th',
      },
    ],
    timeline: 'Completed strictly within statutory calendar deadlines (11th for GSTR-1, 20th for GSTR-3B)',
    complianceRequirements: [
      'GSTR-1 filing by the 11th of every month (or 13th for quarterly QRMP taxpayers).',
      'GSTR-3B filing and tax payment by the 20th of every month.',
      'Annual GSTR-9 return and GSTR-9C reconciliation statement by December 31 following the financial year.',
      'Maintenance of digital and physical accounts and records for 72 months from the due date of filing.',
    ],
    commonMistakes: [
      'Claiming ITC on invoices not reflected in Form GSTR-2B (violating Section 16(2)(aa)).',
      'Failing to reverse ITC on invoices unpaid to vendors within 180 days under Rule 37.',
      'Ignoring Reverse Charge Mechanism (RCM) liabilities on legal services, GTA, and director remunerations.',
      'Filing delayed GSTR-3B returns that trigger automatic daily late fees and 18% annual interest under Section 50.',
      'Mismatches between GSTR-1 turnover and GSTR-3B declared turnover leading to automated DRC-01B notices.',
    ],
    faqs: [
      {
        question: 'What are the deadlines for monthly GST return filing in Delhi?',
        answer: 'GSTR-1 (outward supplies) must be filed by the 11th of the succeeding month. GSTR-3B (tax computation and payment) is due on the 20th of the month. Late filings attract statutory late fees of ₹50/day (₹20/day for NIL returns) plus 18% annual interest.',
      },
      {
        question: 'What happens if my vendor has not filed their GST return?',
        answer: 'Under Section 16(2)(aa) of the CGST Act, you cannot claim Input Tax Credit (ITC) unless the invoice appears in your auto-populated GSTR-2B. Our monthly reconciliation identifies defaulting vendors immediately so you can follow up before filing.',
      },
      {
        question: 'Do I need to file a GST return if there were zero transactions in a month?',
        answer: 'Yes. Filing a NIL return is mandatory for all active GSTINs even when there are zero sales and zero purchases. Non-filing results in accumulating late fees and eventual cancellation of the GSTIN.',
      },
      {
        question: 'Can ANS handle annual GSTR-9 and GSTR-9C filings for Delhi companies?',
        answer: 'Yes. We prepare and file comprehensive GSTR-9 annual returns and GSTR-9C reconciliation statements, reconciling audited financial accounts with filed monthly returns to prevent department audit scrutiny.',
      },
    ],
    relatedSlugs: ['gst-registration', 'accounting-services', 'bookkeeping-services', 'income-tax-return-filing'],
  },

  'income-tax-return-filing': {
    slug: 'income-tax-return-filing',
    name: 'Income Tax Return (ITR) Filing',
    h1: 'Income Tax Return (ITR) Filing in Delhi',
    seoTitle: 'ITR Filing in Delhi | Income Tax Return Consultant | ANS',
    metaDescription: 'Expert ITR filing in Delhi for salaried, businesses, capital gains & NRIs. AIS/26AS reconciliation, maximum tax saving. Call ANS Tax Consultancy.',
    keywords: 'ITR filing Delhi, income tax return filing Delhi, tax consultant Delhi, ITR 2 filing Delhi, ITR 3 filing Delhi, income tax advisor Delhi',
    targetIntent: 'Taxpayers in Delhi searching for professional CA assistance to file individual or business income tax returns',
    authority: {
      name: 'Income Tax Department / Central Board of Direct Taxes (CBDT)',
      portal: 'incometax.gov.in',
      jurisdiction: 'Principal Chief Commissioner of Income Tax, Delhi',
    },
    shortDescription: 'Accurate e-filing of Income Tax Returns (ITR-1 to ITR-6) for salaried professionals, high-net-worth individuals, business owners, and NRIs with exhaustive AIS/TIS and Form 26AS verification.',
    whatIsIt: [
      'An Income Tax Return (ITR) is the statutory declaration submitted to the Income Tax Department stating income earned from salary, house property, business, capital gains, and other sources during a financial year.',
      'Accurate ITR filing ensures proper computation of advance tax and self-assessment tax, claims legitimate deductions (Sections 80C, 80D, 80G, 24b), and secures fast refunds with interest under Section 244A.',
      'ANS Tax Consultancy conducts an in-depth three-way reconciliation between your bank statements, Form 26AS, Annual Information Statement (AIS), and Taxpayer Information Summary (TIS) to eliminate defective notices under Section 139(9).',
    ],
    whoNeedsIt: [
      {
        title: 'Salaried Executives & Corporate Professionals',
        description: 'Individuals with Form 16 from single or multiple employers, ESOP exercise, HRA claims, and home loan interest deductions.',
      },
      {
        title: 'Business Owners & Proprietary Concerns',
        description: 'Traders and service providers filing under regular books (ITR-3) or presumptive taxation under Section 44AD/44ADA (ITR-4).',
      },
      {
        title: 'Stock Market & Real Estate Investors',
        description: 'Individuals with Short-Term and Long-Term Capital Gains on listed equities, mutual funds, cryptocurrency/VDAs, and property sales (ITR-2).',
      },
      {
        title: 'Non-Resident Indians (NRIs) with Indian Assets',
        description: 'NRIs managing rental income, NRE/NRO fixed deposits, capital gains from Indian shares, and DTAA foreign tax credit relief.',
      },
      {
        title: 'Private Limited Companies & LLPs',
        description: 'Corporate entities requiring mandatory ITR-6 filing accompanied by tax audit reports under Section 44AB.',
      },
    ],
    eligibility: [
      'Gross total income exceeding the basic tax exemption limit (₹2.5 Lakhs under Old Regime, ₹3 Lakhs under New Regime).',
      'Incurred electricity expenditure exceeding ₹1 Lakh in aggregate during the financial year.',
      'Deposited more than ₹1 Crore in one or more current bank accounts.',
      'Incurred foreign travel expenditure exceeding ₹2 Lakhs for self or any other person.',
      'Owning foreign assets or holding signing authority in foreign financial accounts.',
    ],
    documentsRequired: [
      {
        category: 'Income Certificates & Employer Records',
        items: [
          'Form 16 (Part A & Part B) from all employers during the financial year',
          'Salary slips and full-and-final settlement statements (if changed jobs)',
          'Form 16A / TDS Certificates issued by banks for fixed deposit interest',
        ],
      },
      {
        category: 'Financial Statements & Investment Proofs',
        items: [
          'Annual Bank Account Statements (all operational savings and current accounts)',
          'Capital Gains Tax Statement / P&L ledger from Zerodha, Groww, Upstox, etc.',
          'Proof of tax-saving investments (PPF, ELSS, NPS, Health Insurance, Home Loan 10BA/24b certificates)',
        ],
      },
      {
        category: 'Department Statements',
        items: [
          'Form 26AS Tax Credit Statement downloaded from the TRACES portal',
          'Annual Information Statement (AIS) and Taxpayer Information Summary (TIS)',
        ],
      },
    ],
    process: [
      {
        step: 1,
        title: 'Document Collation & Regime Comparison',
        description: 'We calculate your tax liability under both the Old Tax Regime and New Tax Regime (Section 115BAC) to identify the maximum savings.',
        duration: 'Day 1',
      },
      {
        step: 2,
        title: 'AIS / TIS / 26AS Cross-Verification',
        description: 'Matching declared income against high-value financial transactions (SFT) recorded in department databases to eliminate scrutiny triggers.',
        duration: 'Day 1 - 2',
      },
      {
        step: 3,
        title: 'ITR Form Preparation & Computation Review',
        description: 'Drafting the complete ITR JSON/utility file, calculating advance tax interest (234A/B/C), and itemizing deduction claims.',
        duration: 'Day 2',
      },
      {
        step: 4,
        title: 'E-filing on Official Income Tax Portal',
        description: 'Submitting the return directly to the CPC Bengaluru server and generating the official ITR-V acknowledgment.',
        duration: 'Day 2 - 3',
      },
      {
        step: 5,
        title: 'E-Verification & Refund Tracking',
        description: 'Assisting with Aadhaar OTP e-verification and tracking processing through Section 143(1) intimation till refund credit.',
        duration: 'Day 3 onwards',
      },
    ],
    timeline: '1 to 3 working days upon receipt of complete financial documents',
    complianceRequirements: [
      'Filing return on or before July 31 for individuals and non-audit business entities.',
      'Filing return on or before October 31 for corporate entities and taxpayers subject to tax audit.',
      'Mandatory e-verification within 30 days of filing via Aadhaar OTP, net banking, or signed ITR-V submission.',
      'Advance tax installment payments on 15th June, 15th September, 15th December, and 15th March.',
    ],
    commonMistakes: [
      'Omitting interest income from savings bank accounts and fixed deposits.',
      'Failing to reconcile transactions reported in the Annual Information Statement (AIS).',
      'Not disclosing all operational bank accounts in the ITR schedule.',
      'Filing after the July 31 deadline, attracting Section 234F late fees (up to ₹5,000) and loss of carry-forward losses.',
      'Failing to e-verify the return within 30 days, causing the return to be treated as invalid.',
    ],
    faqs: [
      {
        question: 'Who is required to file an Income Tax Return in Delhi?',
        answer: 'Any individual whose gross total income exceeds the basic exemption limit (₹2.5 Lakhs under the Old Regime, ₹3 Lakhs under the New Regime) must file an ITR. Filing is also mandatory if you hold foreign assets, deposited >₹1 Crore in a current account, spent >₹2 Lakhs on foreign travel, or have business turnover >₹60 Lakhs.',
      },
      {
        question: 'Should I choose the Old Tax Regime or the New Tax Regime?',
        answer: 'The New Tax Regime (Section 115BAC) offers lower slab rates with no exemptions, making it ideal for taxpayers with modest deductions. The Old Regime remains beneficial for taxpayers claiming significant deductions such as HRA, 80C, 80D, and Home Loan interest (Section 24b). Our team calculates your liability under both regimes to ensure you pay the absolute minimum tax.',
      },
      {
        question: 'What is AIS and why must it be reconciled before filing ITR?',
        answer: 'The Annual Information Statement (AIS) records all high-value financial transactions—including dividend payouts, stock trades, mutual fund sales, property deals, and savings interest—reported to the tax department. Failing to report items listed in your AIS leads to automated Section 143(1)(a) adjustments and defective notices.',
      },
      {
        question: 'Can ANS help me get my income tax refund credited faster?',
        answer: 'Yes. By conducting pre-filing bank validation, ensuring zero mismatch with Form 26AS, and completing prompt Aadhaar e-verification, returns processed by ANS typically receive refund credits directly into their bank accounts within 10 to 25 days of departmental processing.',
      },
    ],
    relatedSlugs: ['income-tax-consultant', 'accounting-services', 'gst-return-filing', 'bookkeeping-services'],
  },

  'income-tax-consultant': {
    slug: 'income-tax-consultant',
    name: 'Income Tax Consultant',
    h1: 'Income Tax Consultant in Delhi',
    seoTitle: 'Income Tax Consultant in Delhi | CA Tax Advisory & Notice Reply',
    metaDescription: 'Top-rated income tax consultant in Delhi. Specialized CA advisory for tax scrutiny notices, Section 148, capital gains planning & corporate tax.',
    keywords: 'income tax consultant Delhi, tax consultant Delhi, CA for income tax Delhi, tax notice reply Delhi, capital gains tax advisor Delhi',
    targetIntent: 'Individuals and businesses searching for an expert income tax consultant or CA firm in Delhi for advisory and notice handling',
    authority: {
      name: 'Income Tax Appellate Tribunal / Faceless Assessment Unit',
      portal: 'incometax.gov.in',
      jurisdiction: 'Delhi Tax Commissionerate & National Faceless Assessment Centre (NFAC)',
    },
    shortDescription: 'Senior chartered advisory for high-stakes direct tax matters: departmental scrutiny notices under Section 143(2), reassessment proceedings under Section 148, capital gains tax structuring, and appellate litigation.',
    whatIsIt: [
      'Professional income tax consultancy goes beyond basic form-filling. It involves strategic direct tax planning, lawful minimization of tax liabilities, legal dispute representation, and transactional tax structuring.',
      'Our senior partners represent clients before the National Faceless Assessment Centre (NFAC), the Commissioner of Income Tax (Appeals), and the Income Tax Appellate Tribunal (ITAT) in Delhi.',
      'We assist high-net-worth individuals (HNIs), business promoters, and corporate enterprises in navigating intricate direct tax scenarios including corporate reorganizations, ESOP taxation, angel tax, and Section 56(2)(x) deemed income provisions.',
    ],
    whoNeedsIt: [
      {
        title: 'Taxpayers Facing Scrutiny or Reassessment Notices',
        description: 'Individuals or entities served with notices under Section 131, 142(1), 143(2), 148, or penalty notices under Section 270A/271(1)(c).',
      },
      {
        title: 'Real Estate & High-Value Asset Sellers',
        description: 'Property owners and investors structuring capital gains exemptions under Sections 54, 54B, 54EC (capital gain bonds), and 54F.',
      },
      {
        title: 'High-Growth Tech Startups & Corporates',
        description: 'Firms requiring valuation certificates, Section 68 unexplained cash credit defense, and transfer pricing audit compliance.',
      },
      {
        title: 'Cross-Border & NRI Taxpayers',
        description: 'Expatriates and NRIs requiring Form 15CA/15CB remittance certificates, Lower TDS deduction certificates under Section 197, and DTAA relief.',
      },
    ],
    eligibility: [
      'Any individual, partnership, LLP, trust, or company requiring professional direct tax counsel.',
      'Entities served with summons, intimations, or notices by the Income Tax Department.',
      'Taxpayers undertaking substantial asset transfers, business sales, or capital transactions.',
    ],
    documentsRequired: [
      {
        category: 'Notice & Assessment Files',
        items: [
          'Copy of the departmental notice received (DIN number, Section 142(1), 143(2), 148, etc.)',
          'Past 3 to 6 years of filed ITR acknowledgments and computation sheets',
          'Past assessment orders (Section 143(3) / 144 / 147) and intimation sheets',
        ],
      },
      {
        category: 'Transactional & Accounting Records',
        items: [
          'Audited Balance Sheets, Profit & Loss Accounts, and Tax Audit Reports (Form 3CA/3CD)',
          'Bank account statements of all operational accounts during the assessment years in dispute',
          'Sale and purchase agreements for properties, shares, or capital assets',
        ],
      },
      {
        category: 'Exemption Documentation',
        items: [
          'Investment receipts in Section 54EC REC/PFC/NHAI capital gains bonds',
          'Bank deposit proof in Capital Gains Account Scheme (CGAS)',
        ],
      },
    ],
    process: [
      {
        step: 1,
        title: 'Case Review & Notice Risk Analysis',
        description: 'Detailed analysis of the statutory grounds of the notice, verifying DIN validity on the e-filing portal.',
        duration: 'Within 24 Hours',
      },
      {
        step: 2,
        title: 'Paper Trail & Evidence Collation',
        description: 'Gathering relevant bank transactions, invoices, agreements, and ledger confirmations to substantiate the source of funds.',
        duration: '2 - 4 Days',
      },
      {
        step: 3,
        title: 'Legal Submission & Reply Drafting',
        description: 'Drafting exhaustive legal responses referencing relevant judicial precedents from the Delhi High Court and ITAT benches.',
        duration: '3 - 5 Days',
      },
      {
        step: 4,
        title: 'Faceless Portal Submission & Video Conference',
        description: 'Uploading signed submissions with attachments to the e-proceedings portal; attending video conferences before the NFAC officer if demanded.',
        duration: 'As per hearing',
      },
      {
        step: 5,
        title: 'Assessment Closure / Appellate Filing',
        description: 'Securing clean assessment orders or drafting Form 35 appeals before the CIT(Appeals) in case of arbitrary departmental additions.',
        duration: 'Final Disposition',
      },
    ],
    timeline: 'Immediate response within statutory notice deadlines (typically 7 to 15 days from notice receipt)',
    complianceRequirements: [
      'Submitting replies to departmental notices within the deadline specified in the DIN notice.',
      'Filing quarterly advance tax payments to avoid 1% monthly interest under Sections 234B and 234C.',
      'Securing Tax Audit Reports (Form 3CA/3CD) before September 30 if business turnover exceeds ₹1 Crore (or ₹10 Crores with digital transactions).',
    ],
    commonMistakes: [
      'Ignoring income tax notices, leading to ex-parte best judgment assessment under Section 144 with heavy penalty.',
      'Submitting informal or casual replies without legal citations and documentary proof.',
      'Selling real estate below the Circle Rate / Stamp Duty Value without challenging valuation under Section 50C.',
      'Failing to deposit unutilized capital gains into a designated Capital Gains Account Scheme before the ITR deadline.',
    ],
    faqs: [
      {
        question: 'What should I do if I receive a notice under Section 143(2) or Section 148?',
        answer: 'Do not panic, but do not ignore it. Notice under Section 143(2) indicates selection for limited or complete scrutiny, while Section 148 indicates reassessment for alleged escaped income. Contact our senior Delhi tax partners immediately so we can verify the Document Identification Number (DIN) and prepare a legally grounded response within the stipulated deadline.',
      },
      {
        question: 'Can you represent my tax case before the faceless assessment authority?',
        answer: 'Yes. Under the Faceless Assessment Scheme, all proceedings are handled digitally through the e-proceedings portal. Our firm prepares technical legal submissions, uploads documentary evidence, and conducts video hearings before the National Faceless Assessment Centre (NFAC).',
      },
      {
        question: 'How can an income tax consultant help reduce capital gains on property sales?',
        answer: 'We analyze your purchase date, apply Cost Inflation Index (CII) indexation benefits, calculate eligible home improvement costs, and structure legitimate exemptions under Section 54 (reinvesting in residential house) or Section 54EC (investing in approved capital gain bonds within 6 months).',
      },
      {
        question: 'What is a Lower TDS Certificate (Form 13) and can ANS help me obtain one?',
        answer: 'Under Section 197, taxpayers expecting lower taxable income than standard TDS rates can apply to the Assessing Officer for a certificate directing payers to deduct tax at a lower or NIL rate. ANS prepares the financial forecasts and manages the complete Form 13 application till certificate issuance.',
      },
    ],
    relatedSlugs: ['income-tax-return-filing', 'accounting-services', 'company-registration', 'gst-return-filing'],
  },

  'company-registration': {
    slug: 'company-registration',
    name: 'Company Registration',
    h1: 'Company Registration Consultant in Delhi',
    seoTitle: 'Company Registration in Delhi | Private Limited Incorporation',
    metaDescription: 'Incorporate your Private Limited company in Delhi with MCA. Fast COI, DIN, DSC, PAN, TAN & bank account. Trusted CA consultant ANS Tax Consultancy.',
    keywords: 'company registration Delhi, private limited company registration Delhi, incorporate company Delhi, ROC Delhi consultant, start business Delhi',
    targetIntent: 'Entrepreneurs and business founders searching to incorporate a Private Limited Company in Delhi',
    authority: {
      name: 'Ministry of Corporate Affairs (MCA) / ROC Delhi',
      portal: 'mca.gov.in',
      jurisdiction: 'Registrar of Companies, Delhi & Haryana (NCT of Delhi)',
    },
    shortDescription: 'Complete Private Limited company registration in Delhi via MCA SPICe+ integrated web form: Name Reservation (RUN), Director Identification Numbers (DIN), Digital Signatures (DSC), Certificate of Incorporation (COI), PAN, TAN, and EPFO/ESIC registrations.',
    whatIsIt: [
      'A Private Limited Company (Pvt Ltd) is the premier legal corporate vehicle under the Companies Act 2013, offering limited liability protection, separate legal entity status, and maximum credibility with venture capital and institutional lenders.',
      'The entire incorporation process is governed by the Registrar of Companies (ROC), Delhi & Haryana, located at Paryavaran Bhawan, CGO Complex, New Delhi.',
      'ANS Tax Consultancy handles the complete incorporation workflow under MCA-21 V3, from drafting customized Memorandum of Association (MOA) and Articles of Association (AOA) to obtaining your Certificate of Incorporation and initiating commencement of business (Form INC-20A).',
    ],
    whoNeedsIt: [
      {
        title: 'Technology & High-Growth Startups',
        description: 'Ventures seeking external angel, seed, or VC funding, which universally mandate a Private Limited structure for issuing equity.',
      },
      {
        title: 'Proprietorships & Partnerships Scaling Up',
        description: 'Established traditional businesses looking to protect personal promoter assets and expand commercial operations with corporate standing.',
      },
      {
        title: 'E-commerce & D2C Brands',
        description: 'Consumer brands requiring vendor agreements, payment gateway merchant approvals, and multi-state inventory fulfillment.',
      },
      {
        title: 'Foreign Subsidiaries & Wholly Owned Units',
        description: 'Multinational corporations establishing an operating corporate subsidiary in India under automatic FDI guidelines.',
      },
    ],
    eligibility: [
      'Minimum of 2 directors (at least one must be a resident of India).',
      'Minimum of 2 shareholders (directors and shareholders can be the same individuals).',
      'No minimum paid-up capital requirement under the Companies (Amendment) Act.',
      'Valid registered office address located within the National Capital Territory of Delhi.',
      'Class 3 Digital Signature Certificate (DSC) for all proposed directors.',
    ],
    documentsRequired: [
      {
        category: 'Director & Shareholder KYC',
        items: [
          'PAN Card of all proposed Directors and Shareholders (mandatory for Indian nationals)',
          'Passport / Voter ID / Driving License as identity proof',
          'Latest Bank Statement / Electricity Bill / Telephone Bill (not older than 2 months) with complete address',
          'Passport-size photographs and specimen signatures',
        ],
      },
      {
        category: 'Registered Office in Delhi (Address Proof)',
        items: [
          'Electricity Bill / Gas Bill / Property Tax receipt of the registered office address (under 60 days old)',
          'Rent Agreement / Lease Deed on Delhi non-judicial stamp paper with property owner details',
          'Signed No Objection Certificate (NOC) from the property owner permitting corporate use',
        ],
      },
    ],
    process: [
      {
        step: 1,
        title: 'Class 3 DSC Procurement & Name Search',
        description: 'Issuance of cryptographic Class 3 Digital Signatures and preliminary name clearance search against MCA and Trademark databases.',
        duration: 'Day 1',
      },
      {
        step: 2,
        title: 'Name Reservation via SPICe+ Part A',
        description: 'Filing up to two proposed unique brand names with industrial code classification on the MCA-21 portal.',
        duration: 'Day 1 - 2',
      },
      {
        step: 3,
        title: 'Charter Drafting (e-MOA & e-AOA)',
        description: 'Customizing main business object clauses (INC-33) and governance regulations (INC-34) tailored to your operational model.',
        duration: 'Day 2 - 3',
      },
      {
        step: 4,
        title: 'SPICe+ Part B & AGILE-PRO-S Integrated Filing',
        description: 'Submission of comprehensive incorporation forms including DIN allotment, PAN/TAN application, and EPFO/ESIC/Professional Tax enrollment.',
        duration: 'Day 3 - 4',
      },
      {
        step: 5,
        title: 'ROC Delhi Approval & COI Delivery',
        description: 'Review by ROC Delhi, followed by issuance of Certificate of Incorporation with Corporate Identity Number (CIN), PAN, and TAN.',
        duration: 'Day 5 - 7',
      },
    ],
    timeline: '5 to 7 working days (subject to MCA portal processing and name approval)',
    complianceRequirements: [
      'Appointment of First Statutory Auditor (Form ADT-1) within 30 days of incorporation.',
      'Filing Declaration of Commencement of Business (Form INC-20A) within 180 days of incorporation.',
      'Conducting minimum 4 Board Meetings annually (one per calendar quarter).',
      'Annual ROC filing of Financial Statements (Form AOC-4) and Annual Return (Form MGT-7) with ROC Delhi.',
    ],
    commonMistakes: [
      'Selecting generic or descriptive company names that get rejected by the MCA for trademark conflict or lack of distinctiveness.',
      'Submitting utility bills where the premises owner name does not match the NOC signatory.',
      'Omitting the mandatory INC-20A Commencement of Business filing, resulting in heavy company and director penalties.',
      'Failing to deposit share subscription money from subscribers’ personal bank accounts into the company account.',
    ],
    faqs: [
      {
        question: 'Can I register a Private Limited company at my residential address in Delhi?',
        answer: 'Yes. The Ministry of Corporate Affairs permits residential premises in Delhi to be registered as the official registered corporate office. You only need a recent electricity or water bill, a rent agreement (if rented), and an NOC from the owner.',
      },
      {
        question: 'What is included in the ANS company registration package?',
        answer: 'Our turnkey incorporation service includes Class 3 Digital Signatures (DSC) for 2 directors, DIN allotment, MCA Name Reservation, drafting of e-MOA & e-AOA, Government filing fee assistance, Certificate of Incorporation (COI), PAN, TAN, and bank account opening assistance.',
      },
      {
        question: 'How long does company registration take in Delhi?',
        answer: 'Under normal circumstances, complete incorporation takes between 5 and 7 working days from the date complete KYC and signed utility documents are received.',
      },
      {
        question: 'What is Form INC-20A and why is it essential after incorporation?',
        answer: 'Form INC-20A is the statutory Declaration of Commencement of Business. Every company incorporated after November 2, 2018 must file this form within 180 days, proving that subscribers have deposited their agreed capital. Without it, the company cannot commence operations or borrow money.',
      },
    ],
    relatedSlugs: ['llp-registration', 'trademark-registration', 'gst-registration', 'accounting-services'],
  },

  'llp-registration': {
    slug: 'llp-registration',
    name: 'LLP Registration',
    h1: 'LLP Registration Consultant in Delhi',
    seoTitle: 'LLP Registration Consultant in Delhi | Incorporate an LLP',
    metaDescription: 'Form a Limited Liability Partnership in Delhi. Expert LLP registration, name approval, drafting LLP Agreement & ROC compliance. ANS Tax Consultancy.',
    keywords: 'LLP registration Delhi, limited liability partnership Delhi, incorporate LLP Delhi, LLP agreement Delhi, CA for LLP registration Delhi',
    targetIntent: 'Partners and professionals in Delhi looking to incorporate a Limited Liability Partnership',
    authority: {
      name: 'Ministry of Corporate Affairs / ROC Delhi',
      portal: 'mca.gov.in',
      jurisdiction: 'Registrar of Companies, Delhi & Haryana',
    },
    shortDescription: 'Specialized Limited Liability Partnership (LLP) incorporation under the LLP Act 2008 in Delhi: Name reservation (RUN-LLP), FiLLiP integrated incorporation, customized LLP Agreement drafting, and Form 3 filing with ROC Delhi.',
    whatIsIt: [
      'A Limited Liability Partnership (LLP) combines the operational flexibility of a traditional partnership firm with the limited liability shield and corporate identity of a Private Limited company.',
      'Unlike a private company, an LLP has no mandatory audit requirement unless turnover exceeds ₹40 Lakhs or partner contribution exceeds ₹25 Lakhs, significantly lowering annual recurring compliance costs.',
      'ANS Tax Consultancy assists professional services, design firms, marketing agencies, and traders in Delhi with end-to-end LLP formation and legal agreement structuring.',
    ],
    whoNeedsIt: [
      {
        title: 'Professional Service Firms',
        description: 'Chartered accountants, architects, legal consultants, management advisors, and creative agencies operating in Delhi.',
      },
      {
        title: 'Bootstrapped Businesses & Family Ventures',
        description: 'Enterprises that do not plan to raise external equity capital and wish to avoid rigorous private company board compliance.',
      },
      {
        title: 'Small & Medium Trading Enterprises',
        description: 'Merchants seeking corporate identity and limited liability without complex dividend distribution or board meeting structures.',
      },
    ],
    eligibility: [
      'Minimum of 2 Designated Partners (at least one must be a resident of India).',
      'Valid PAN card for Indian partners or notarized/apostilled passports for foreign partners.',
      'Valid registered office address within the National Capital Territory of Delhi.',
      'Class 3 Digital Signature Certificate (DSC) for all designated partners.',
    ],
    documentsRequired: [
      {
        category: 'Designated Partner Identity & Address Proof',
        items: [
          'PAN Card of all designated partners',
          'Voter ID / Driving License / Passport of all partners',
          'Bank statement / Electricity Bill / Telephone bill (under 2 months old) showing partner residence',
          'Passport-size photographs',
        ],
      },
      {
        category: 'LLP Registered Office Proof (Delhi)',
        items: [
          'Electricity Bill or Property Tax receipt of the office premises (under 2 months old)',
          'Rent Agreement / Lease Deed on Delhi stamp paper',
          'Signed Owner NOC allowing use of premises as LLP registered office',
        ],
      },
    ],
    process: [
      {
        step: 1,
        title: 'DSC Issuance & Name Approval (RUN-LLP)',
        description: 'Obtaining Class 3 DSCs and submitting up to 2 unique names ending in "LLP" on the MCA portal.',
        duration: 'Day 1 - 2',
      },
      {
        step: 2,
        title: 'Incorporation Form (FiLLiP) Submission',
        description: 'Filing integrated Form FiLLiP including Designated Partner Identification Numbers (DPINs) and registered office proof.',
        duration: 'Day 2 - 4',
      },
      {
        step: 3,
        title: 'Certificate of Incorporation Grant',
        description: 'ROC Delhi inspects the application and issues the Certificate of Incorporation with an LLP Identification Number (LLPIN).',
        duration: 'Day 4 - 6',
      },
      {
        step: 4,
        title: 'LLP Agreement Drafting & Execution',
        description: 'Drafting custom clauses governing profit sharing, partner duties, dispute resolution, and capital contribution on appropriate non-judicial Delhi stamp paper.',
        duration: 'Day 6 - 8',
      },
      {
        step: 5,
        title: 'Form 3 Filing with ROC Delhi',
        description: 'Uploading the executed LLP Agreement on the MCA portal within the mandatory 30-day statutory window.',
        duration: 'Day 8 - 10',
      },
    ],
    timeline: '7 to 10 working days including Form 3 agreement submission',
    complianceRequirements: [
      'Mandatory filing of Form 3 (LLP Agreement) within 30 days of incorporation.',
      'Annual Statement of Solvency & Accounts (Form 8) by October 30 each year.',
      'Annual Return (Form 11) by May 30 each year with ROC Delhi.',
      'Filing annual Income Tax Return (ITR-5) by July 31 (or October 31 if audit applies).',
    ],
    commonMistakes: [
      'Missing the 30-day statutory deadline to file Form 3, incurring a severe penalty of ₹100 per day with no upper limit.',
      'Printing the LLP Agreement on incorrect stamp paper value (Delhi requires stamp duty aligned with capital contribution).',
      'Not maintaining partner capital contribution deposit proofs in the official LLP bank account.',
    ],
    faqs: [
      {
        question: 'Why choose an LLP over a Private Limited Company?',
        answer: 'An LLP provides limited liability with fewer compliance burdens. There are no requirements for compulsory quarterly board meetings, statutory audit is exempted up to ₹40 Lakhs turnover (or ₹25 Lakhs capital), and profits can be distributed to partners without dividend taxation.',
      },
      {
        question: 'What is the penalty for late filing of the LLP Agreement in Form 3?',
        answer: 'Under the LLP Act, delayed filing of Form 3 attracts a severe late fee of ₹100 per day with no maximum ceiling. ANS ensures your agreement is executed and filed well within the 30-day window.',
      },
      {
        question: 'Can foreign nationals or NRIs be partners in a Delhi LLP?',
        answer: 'Yes. Non-Resident Indians and foreign nationals can be designated partners under the 100% FDI automatic route for most sectors, provided at least one designated partner is an Indian resident.',
      },
    ],
    relatedSlugs: ['company-registration', 'trademark-registration', 'gst-registration', 'accounting-services'],
  },

  'trademark-registration': {
    slug: 'trademark-registration',
    name: 'Trademark Registration',
    h1: 'Trademark Registration Consultant in Delhi',
    seoTitle: 'Trademark Registration in Delhi | Brand & Logo Protection',
    metaDescription: 'Protect your brand name, logo & slogan in Delhi. Expert trademark search, Form TM-A filing & objection replies with ANS Tax Consultancy.',
    keywords: 'trademark registration Delhi, trademark consultant Delhi, brand registration Delhi, logo registration Delhi, TM attorney Delhi',
    targetIntent: 'Businesses and entrepreneurs in Delhi seeking trademark protection and brand registration',
    authority: {
      name: 'Trade Marks Registry (CGPDTM) / Intellectual Property India',
      portal: 'ipindia.gov.in',
      jurisdiction: 'Trade Marks Registry, Plot No. 32, Sector 14, Dwarka, New Delhi – 110078',
    },
    shortDescription: 'Comprehensive intellectual property brand protection: public trademark search, Class 1 to 45 categorization, Form TM-A e-filing at the Trade Marks Registry Dwarka, Delhi, examination reply drafting, and opposition defense.',
    whatIsIt: [
      'A Trademark (TM) is a distinct visual symbol, word, logo, name, label, or tagline that distinguishes your goods or services from competitors and grants you exclusive legal ownership under the Trade Marks Act 1999.',
      'Upon filing Form TM-A, you obtain the legal right to use the ™ symbol immediately. Once approved and entered in the Register of Trade Marks, you obtain the coveted ® symbol, protecting your brand nationwide for 10 years.',
      'The regional Trade Marks Registry for Delhi NCR is located at Dwarka, New Delhi. ANS Tax Consultancy prepares thorough legal filings that preempt statutory objections under Sections 9 (absolute grounds) and 11 (relative grounds).',
    ],
    whoNeedsIt: [
      {
        title: 'Startups & Emerging Consumer Brands',
        description: 'New product and technology ventures securing brand equity prior to public launch, marketing campaigns, or investor pitches.',
      },
      {
        title: 'E-commerce Vendors & D2C Sellers',
        description: 'Amazon and Flipkart merchants requiring trademark registration to unlock Amazon Brand Registry and prevent counterfeit listing hijacking.',
      },
      {
        title: 'Retail Chains, Restaurants & Cafes',
        description: 'Food and retail businesses in Delhi preventing local competitors from copying logos, packaging styles, or trade names.',
      },
      {
        title: 'Manufacturers & Exporters',
        description: 'Industrial producers establishing proprietary brand trademarks across domestic and international distribution networks.',
      },
    ],
    eligibility: [
      'Individuals, sole proprietors, partnership firms, LLPs, Private Limited companies, and societies.',
      'Startups recognized under the Startup India (DPIIT) initiative qualify for a 50% government fee rebate.',
      'MSME Udyam registered enterprises also qualify for a 50% government fee concession (₹4,500 instead of ₹9,000).',
    ],
    documentsRequired: [
      {
        category: 'Applicant Credentials',
        items: [
          'PAN Card and Aadhaar Card of the applicant / authorized signatory',
          'Certificate of Incorporation / Partnership Deed / Udyam MSME Certificate (for 50% fee rebate)',
          'Power of Attorney (Form TM-48) signed on stamp paper authorizing ANS as agent',
        ],
      },
      {
        category: 'Brand & Specimen Assets',
        items: [
          'High-resolution brand logo / wordmark file (JPEG or PNG format)',
          'Date of first use in India (or filed on a "Proposed to be Used" basis)',
          'User Affidavit on non-judicial stamp paper supporting prior use evidence (if prior usage is claimed)',
        ],
      },
    ],
    process: [
      {
        step: 1,
        title: 'Comprehensive Trademark Search',
        description: 'Deep phonetic, visual, and conceptual search across the official IP India registry database to evaluate registrability.',
        duration: 'Day 1',
      },
      {
        step: 2,
        title: 'Class Classification & TM-48 Execution',
        description: 'Categorizing your goods/services into the correct Nice Classification (Classes 1 to 34 for goods, 35 to 45 for services).',
        duration: 'Day 1 - 2',
      },
      {
        step: 3,
        title: 'Form TM-A E-Filing & ™ Symbol Usage',
        description: 'Filing on the official gateway; issuance of the official receipt containing the Trademark Application Number, allowing immediate use of ™.',
        duration: 'Day 2',
      },
      {
        step: 4,
        title: 'Examination Report Review & Response',
        description: 'Monitoring department examination status. If an objection is raised under Section 9 or 11, we draft an exhaustive legal reply within 30 days.',
        duration: 'Month 1 - 3',
      },
      {
        step: 5,
        title: 'Journal Publication & ® Certificate Issuance',
        description: 'Advertisement in the Trade Marks Journal for 4 months. In the absence of third-party opposition, the official ® Certificate is granted.',
        duration: 'Month 6 - 8',
      },
    ],
    timeline: 'Instant application number for ™ symbol (24-48 hours); final ® certificate in 6 to 9 months',
    complianceRequirements: [
      'Maintaining evidence of commercial brand usage (invoices, marketing flyers, website screenshots).',
      'Timely responses to departmental examination reports within 30 days of notice issuance.',
      'Trademark renewal every 10 years through Form TM-R.',
    ],
    commonMistakes: [
      'Filing generic or laudatory words (e.g. "Best Cleaners" or "Superior Tech") that face absolute refusal under Section 9.',
      'Claiming an unsubstantiated prior use date without executing a notarized User Affidavit.',
      'Filing under the incorrect class, leaving core revenue streams unprotected.',
      'Missing the 30-day deadline to reply to an examination report, resulting in the application being marked "Abandoned".',
    ],
    faqs: [
      {
        question: 'When can I start using the ™ symbol on my brand in Delhi?',
        answer: 'You can use the ™ symbol immediately upon receiving the official trademark application filing receipt (Form TM-A), which ANS delivers within 24 to 48 hours of instruction.',
      },
      {
        question: 'What is the government fee for trademark registration in India?',
        answer: 'The official government fee is ₹4,500 per class for Individuals, Sole Proprietors, and entities with a valid MSME (Udyam) or DPIIT Startup certificate. For corporate entities without MSME, the fee is ₹9,000 per class.',
      },
      {
        question: 'Where is the Trade Marks Registry office in Delhi?',
        answer: 'The regional Trade Marks Registry for Delhi NCR is located at the Intellectual Property Office Building, Plot No. 32, Sector 14, Dwarka, New Delhi – 110078. However, all filings and hearings are now managed through the IP India online portal.',
      },
      {
        question: 'What happens if someone files an objection against my trademark?',
        answer: 'Objections raised by the examiner in an Examination Report are standard procedure. Our experienced IP advocates draft detailed legal rebuttals citing judicial precedents and evidence of acquired distinctiveness to clear objections.',
      },
    ],
    relatedSlugs: ['company-registration', 'llp-registration', 'fssai-registration', 'accounting-services'],
  },

  'fssai-registration': {
    slug: 'fssai-registration',
    name: 'FSSAI Registration',
    h1: 'FSSAI Food License Registration in Delhi',
    seoTitle: 'FSSAI Registration in Delhi | Food License Consultant | ANS',
    metaDescription: 'Get your FSSAI food license in Delhi. Fast Basic Registration & State Food License via FoSCoS portal for restaurants, cloud kitchens & cafes. Call ANS.',
    keywords: 'FSSAI registration Delhi, food license Delhi, FSSAI state license Delhi, cloud kitchen food license Delhi, FoSCoS registration Delhi',
    targetIntent: 'Food business operators (FBOs) in Delhi seeking FSSAI registration or State Food License',
    authority: {
      name: 'Food Safety and Standards Authority of India (FSSAI)',
      portal: 'foscos.fssai.gov.in',
      jurisdiction: 'Department of Food Safety, Government of NCT of Delhi',
    },
    shortDescription: 'End-to-end Food Safety and Standards Authority of India (FSSAI) licensing for Delhi food business operators: Basic Registration, State License, and Central License via FoSCoS portal for restaurants, cloud kitchens, bakeries, and food distributors.',
    whatIsIt: [
      'Under the Food Safety and Standards Act 2006, every Food Business Operator (FBO) involved in the manufacturing, processing, packaging, storage, transportation, or sale of food items must obtain a 14-digit FSSAI license or registration.',
      'The 14-digit FSSAI number must be displayed on food packaging, menus, and billing receipts, and is mandatory for onboarding on food delivery platforms like Zomato, Swiggy, and Blinkit.',
      'ANS Tax Consultancy manages complete FoSCoS portal compliance, ensuring layout blueprint approvals, food safety management system (FSMS) plan documentation, and resolving Designated Officer queries under the Department of Food Safety Delhi.',
    ],
    whoNeedsIt: [
      {
        title: 'Restaurants, Cafes & Quick Service Outlets',
        description: 'Dine-in and takeaway food joints operating in South Extension, Connaught Place, Hauz Khas, Rajouri Garden, and across Delhi.',
      },
      {
        title: 'Cloud Kitchens & Home Bakers',
        description: 'Delivery-only food concepts and home-based food businesses onboarding on Zomato, Swiggy, or selling via Instagram.',
      },
      {
        title: 'Food Packaging & Repackaging Units',
        description: 'Businesses manufacturing spices, packaged drinking water, bakery goods, snacks, or health supplements.',
      },
      {
        title: 'Wholesalers, Distributors & Retail Marts',
        description: 'Grocery stores, supermarkets, cold storage operators, and distributors handling packaged food products.',
      },
    ],
    eligibility: [
      'Basic FSSAI Registration: Turnover up to ₹12 Lakhs per annum.',
      'FSSAI State License: Turnover between ₹12 Lakhs and ₹20 Crores per annum.',
      'FSSAI Central License: Turnover exceeding ₹20 Crores per annum or operating across multiple Indian states.',
    ],
    documentsRequired: [
      {
        category: 'Applicant & Premises KYC',
        items: [
          'PAN Card and Aadhaar Card of the Proprietor / Partners / Directors',
          'Passport-size photograph of the applicant',
          'Electricity Bill / Water Bill of the Delhi commercial kitchen or shop (under 2 months old)',
          'Rent Agreement and Owner NOC (if rented premises)',
        ],
      },
      {
        category: 'Technical & Operational Documentation',
        items: [
          'List of food product categories to be manufactured / sold (FSSAI code mapping)',
          'Kitchen Layout Plan showing operational dimensions and equipment placement (for State License)',
          'Food Safety Management System (FSMS) declaration or plan',
          'Water testing report from a NABL-accredited laboratory (for manufacturing units)',
        ],
      },
    ],
    process: [
      {
        step: 1,
        title: 'Business Category & License Tier Determination',
        description: 'Evaluating production capacity and projected turnover to choose between Basic Registration (Form A) or State License (Form B).',
        duration: 'Day 1',
      },
      {
        step: 2,
        title: 'Document Assembly & FSMS Plan Drafting',
        description: 'Drafting food product schedules, kitchen blueprints, and Form IX nominee declarations.',
        duration: 'Day 1 - 2',
      },
      {
        step: 3,
        title: 'FoSCoS Portal Online Application Filing',
        description: 'Submitting Form A or Form B with all statutory annexures on the central FoSCoS portal.',
        duration: 'Day 2',
      },
      {
        step: 4,
        title: 'Inspection & Officer Clarification Handling',
        description: 'Responding to queries from the Food Safety Officer (FSO) / Designated Officer of GNCTD.',
        duration: 'Day 3 - 7',
      },
      {
        step: 5,
        title: '14-Digit FSSAI License Grant',
        description: 'Issuance of the digital FSSAI Certificate, enabling immediate onboarding on Zomato, Swiggy, and retail sales.',
        duration: 'Day 4 - 10',
      },
    ],
    timeline: '3 to 7 working days for Basic Registration; 10 to 20 days for State License',
    complianceRequirements: [
      'Prominently displaying the 14-digit FSSAI registration number and Food Safety Display Board at the premises.',
      'Displaying the FSSAI logo and number on all primary packaging and sales bills.',
      'Filing Annual Return (Form D1) by May 31 for manufacturers and importers.',
      'Renewing the license 30 days prior to expiry via the FoSCoS portal.',
    ],
    commonMistakes: [
      'Operating without a license, attracting penalties up to ₹5 Lakhs and imprisonment up to 6 months under Section 63.',
      'Applying under the wrong category (e.g. applying for Basic registration when turnover exceeds ₹12 Lakhs).',
      'Missing the annual return deadline (Form D-1), which incurs a daily penalty of ₹100.',
      'Providing an unreadable electricity bill or rent agreement lacking explicit owner food NOC.',
    ],
    faqs: [
      {
        question: 'Which FSSAI license is needed to sell food on Zomato and Swiggy in Delhi?',
        answer: 'You need at least an FSSAI Basic Registration (if annual turnover is under ₹12 Lakhs) or an FSSAI State License (if turnover is above ₹12 Lakhs). Both platforms require a valid 14-digit FSSAI certificate before activating your restaurant partner listing.',
      },
      {
        question: 'How long is an FSSAI license valid in Delhi?',
        answer: 'You can choose a validity period between 1 and 5 years at the time of application. ANS recommends choosing a 3 or 5-year tenure to lock in lower renewal effort and avoid annual interruption.',
      },
      {
        question: 'Where is the Department of Food Safety located in Delhi?',
        answer: 'The Department of Food Safety, Government of NCT of Delhi is headquartered at A-Block, School of Nursing Building, LNJP Hospital, New Delhi. All applications are now processed digitally via the national FoSCoS portal.',
      },
    ],
    relatedSlugs: ['trademark-registration', 'gst-registration', 'company-registration', 'accounting-services'],
  },

  'accounting-services': {
    slug: 'accounting-services',
    name: 'Accounting Services',
    h1: 'Accounting Services in Delhi',
    seoTitle: 'Accounting Services in Delhi | Professional CA Bookkeeping & P&L',
    metaDescription: 'Reliable accounting services in Delhi for SMEs, startups & corporations. Monthly financial statements, ledger review, GST & payroll accounting by ANS.',
    keywords: 'accounting services Delhi, CA accounting firm Delhi, business accounting Delhi, outsourced accounting Delhi, chartered accountant Delhi',
    targetIntent: 'Businesses and SMEs in Delhi looking to outsource their accounting and financial reporting',
    authority: {
      name: 'Institute of Chartered Accountants of India (ICAI) / MCA',
      portal: 'icai.org',
      jurisdiction: 'Indian Accounting Standards (Ind AS) & AS Compliance',
    },
    shortDescription: 'Dedicated outsourced accounting services for Delhi enterprises: chart of accounts design, journalizing, monthly Profit & Loss statements, Balance Sheet preparation, vendor ledger reconciliation, and statutory audit readiness.',
    whatIsIt: [
      'Our accounting practice delivers comprehensive corporate financial governance, transforming raw operational receipts and bills into compliant, management-ready financial statements adhering to Indian Accounting Standards (AS / Ind AS).',
      'Rather than relying on inexperienced in-house staff, Delhi businesses partner with ANS to access a multidisciplinary team of chartered accountants, accounting software specialists, and tax advisors for a fraction of the cost.',
      'We support all leading cloud and desktop platforms—including Tally Prime, Zoho Books, QuickBooks, Busy, and SAP Business One—with automated weekly data synchronization.',
    ],
    whoNeedsIt: [
      {
        title: 'Growing SMEs & Manufacturing Units',
        description: 'Enterprises in Okhla, Mayapuri, and Bawana needing cost accounting, bill of materials (BOM) tracking, and periodic inventory valuation.',
      },
      {
        title: 'Funded Startups & E-commerce Brands',
        description: 'High-growth companies requiring monthly MIS reports, burn rate analysis, investor reporting, and GAAP-compliant revenue recognition.',
      },
      {
        title: 'Professional Service Practices & Consultancies',
        description: 'Agencies and firms needing client invoicing, TDS deduction management, reimbursable expense tracking, and partner draws management.',
      },
    ],
    eligibility: [
      'Proprietorships, Partnerships, LLPs, and Companies operating in Delhi NCR.',
      'Availability of monthly bank statements, purchase bills, sales invoices, and expense vouchers.',
    ],
    documentsRequired: [
      {
        category: 'Transaction Ledgers & Documents',
        items: [
          'Monthly bank statements for all operational business accounts in PDF and Excel',
          'Sales invoices and POS daily settlement summaries',
          'Vendor purchase invoices and capital expenditure receipts',
        ],
      },
      {
        category: 'Statutory & Payroll Files',
        items: [
          'Monthly payroll register showing gross salary, EPF, ESIC, and TDS deductions',
          'Filed GST returns (GSTR-1, GSTR-3B) and TDS challans (Form 26Q)',
          'Loan account sanction letters and monthly EMI amortization schedules',
        ],
      },
    ],
    process: [
      {
        step: 1,
        title: 'Accounting Diagnostic & Chart of Accounts Setup',
        description: 'Reviewing historical books, cleaning ledgers, and building a structured Chart of Accounts aligned with your industry.',
        duration: 'Week 1',
      },
      {
        step: 2,
        title: 'Weekly Document Ingestion & Vouching',
        description: 'Recording sales, expenses, bank payments, and journals with rigorous TDS and GST tax code tagging.',
        duration: 'Ongoing Weekly',
      },
      {
        step: 3,
        title: 'Bank & Payment Gateway Reconciliation',
        description: 'Matching book balances against bank statements, credit card accounts, Razorpay/Stripe, and Cash-on-Delivery (COD) reports.',
        duration: 'Monthly by 5th',
      },
      {
        step: 4,
        title: 'Management Reporting (MIS) Delivery',
        description: 'Delivering monthly Balance Sheets, Profit & Loss accounts, Aged Debtors/Creditors analysis, and cash flow forecasts.',
        duration: 'Monthly by 10th',
      },
      {
        step: 5,
        title: 'Statutory Audit & Tax Filing Handover',
        description: 'Preparing finalized trial balances and grouping schedules for seamless statutory audit and annual ITR filing.',
        duration: 'Year-end',
      },
    ],
    timeline: 'Continuous monthly retainer with monthly reports delivered by the 10th of every calendar month',
    complianceRequirements: [
      'Maintenance of books of accounts for 8 financial years under Section 128 of the Companies Act 2013.',
      'Adherence to Income Computation and Disclosure Standards (ICDS) for direct tax calculations.',
      'Quarterly statutory TDS deduction and deposit under Chapter XVII-B of the Income Tax Act.',
    ],
    commonMistakes: [
      'Mixing personal promoter expenses with company bank accounts, violating corporate governance rules.',
      'Failing to conduct monthly bank reconciliation, masking unrecorded bank charges, bounced cheques, or embezzlement.',
      'Recording revenue on a cash basis rather than accrual basis, leading to distorted annual tax liabilities.',
      'Inadequate documentation for petty cash and expense vouchers, resulting in disallowance under Section 40A(3).',
    ],
    faqs: [
      {
        question: 'Why should I outsource accounting services to ANS in Delhi?',
        answer: 'Outsourcing to ANS eliminates the high overhead of hiring in-house accountants, guarantees CA-level supervision, ensures error-free GST and TDS compliance, and provides executive management reports on time every month.',
      },
      {
        question: 'Which accounting software do you support?',
        answer: 'We operate proficiently across Tally Prime, Zoho Books, QuickBooks, Busy, SAP, and custom cloud ERP systems. We can also help migrate your legacy paper accounts onto modern cloud accounting software.',
      },
      {
        question: 'Do your accounting services include GST and TDS compliance?',
        answer: 'Yes. Our monthly accounting retainer seamlessly integrates with our tax practice, ensuring that your monthly GST returns (GSTR-1, GSTR-3B) and quarterly TDS returns (24Q, 26Q) are reconciled and filed directly from the books.',
      },
    ],
    relatedSlugs: ['bookkeeping-services', 'gst-return-filing', 'income-tax-return-filing', 'company-registration'],
  },

  'bookkeeping-services': {
    slug: 'bookkeeping-services',
    name: 'Bookkeeping Services',
    h1: 'Bookkeeping Services in Delhi',
    seoTitle: 'Bookkeeping Services in Delhi | Daily Ledger & Bank Reconciliation',
    metaDescription: 'Accurate daily bookkeeping services in Delhi. Bank reconciliation, accounts payable/receivable, payroll ledger & expense tracking by ANS Tax Consultancy.',
    keywords: 'bookkeeping services Delhi, bookkeeper Delhi, small business bookkeeping Delhi, accounts payable receivable Delhi, daily ledger Delhi',
    targetIntent: 'Small business owners, traders, and startups in Delhi looking for daily or weekly bookkeeping assistance',
    authority: {
      name: 'General Accounting Principles (GAAP) & ICAI Standards',
      portal: 'icai.org',
      jurisdiction: 'National Capital Territory of Delhi',
    },
    shortDescription: 'Meticulous day-to-day bookkeeping services for Delhi businesses: daily transaction entry, accounts payable (AP) processing, accounts receivable (AR) tracking, bank reconciliation, and expense categorization.',
    whatIsIt: [
      'Bookkeeping is the foundational practice of systematically recording, organizing, and maintaining the financial transactions of a business on a day-to-day basis.',
      'Clean bookkeeping ensures that every invoice, vendor bill, employee expense, bank debit, and client payment is categorized accurately with supporting proof, creating an infallible audit trail.',
      'ANS Tax Consultancy provides dedicated bookkeeping retainers designed specifically for Delhi traders, service agencies, retailers, and professionals who need spotless books without administrative headaches.',
    ],
    whoNeedsIt: [
      {
        title: 'Retail Stores, Wholesalers & Distributors',
        description: 'Businesses with high daily cash, UPI, and credit card sales volume requiring continuous invoice recording.',
      },
      {
        title: 'Freelancers, Consultants & Doctors',
        description: 'Independent professionals needing simple, structured tracking of client receipts and deductible business expenses.',
      },
      {
        title: 'E-commerce & Online Sellers',
        description: 'Merchants needing reconciliation between daily courier dispatch sheets, marketplace settlements, and supplier payments.',
      },
    ],
    eligibility: [
      'Any operating business, proprietorship, or professional practice in Delhi NCR.',
    ],
    documentsRequired: [
      {
        category: 'Daily Transaction Vouchers',
        items: [
          'Purchase bills and expense receipts (physical or digital scans)',
          'Sales invoices / billing registers',
          'Monthly bank account statements and credit card statements',
          'Petty cash expense logs and UPI payment screenshots',
        ],
      },
    ],
    process: [
      {
        step: 1,
        title: 'Digital Ingestion & Setup',
        description: 'Creating a shared Google Drive or WhatsApp channel for your team to drop daily invoices, bills, and payment vouchers.',
        duration: 'Day 1',
      },
      {
        step: 2,
        title: 'Transaction Entry & Ledger Posting',
        description: 'Entering transactions into your accounting software with proper ledger grouping, HSN classification, and tax tagging.',
        duration: 'Weekly',
      },
      {
        step: 3,
        title: 'Bank & Cash Reconciliation',
        description: 'Verifying every bank debit and credit against supporting vouchers to identify missing bills or duplicate charges.',
        duration: 'Monthly by 3rd',
      },
      {
        step: 4,
        title: 'Aging Reports & Cash Summary Handover',
        description: 'Providing management with overdue receivables lists to accelerate client debt recovery and manage cash flow.',
        duration: 'Monthly by 7th',
      },
    ],
    timeline: 'Weekly and monthly bookkeeping update cycles',
    complianceRequirements: [
      'Maintaining systematic physical or digital bills and vouchers for all payments over ₹10,000.',
      'Reconciliation of cash in hand with physical cash register balances.',
    ],
    commonMistakes: [
      'Allowing bills to pile up for months, leading to rushed year-end bookkeeping full of guesswork and omissions.',
      'Losing vendor invoices, causing inability to claim GST Input Tax Credit (ITC).',
      'Failing to track customer overdue balances, leading to bad debts and squeezed working capital.',
    ],
    faqs: [
      {
        question: 'What is the difference between bookkeeping and accounting?',
        answer: 'Bookkeeping focuses on the accurate day-to-day recording of transactions (invoices, expenses, bank entries). Accounting analyzes this recorded data to produce financial statements, tax computations, audit reports, and strategic business advice. ANS provides both seamlessly.',
      },
      {
        question: 'How do I submit my bills and receipts to ANS?',
        answer: 'We make it effortless. You can upload digital photos or PDFs via encrypted WhatsApp, email, or a shared cloud drive. For physical bills, our Delhi office coordinates scheduled pickups.',
      },
      {
        question: 'How affordable are bookkeeping services for small Delhi shops or startups?',
        answer: 'Our bookkeeping retainers are tailored to your transaction volume, starting at highly accessible monthly rates for micro and small enterprises.',
      },
    ],
    relatedSlugs: ['accounting-services', 'gst-return-filing', 'income-tax-return-filing', 'gst-registration'],
  },
};
