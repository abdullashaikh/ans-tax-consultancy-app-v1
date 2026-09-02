import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import { SectionHeading } from '../shared/SectionHeading';
import { ServiceCard } from '../services/ServiceCard';
import { ServiceItem } from '../../types';
import { catalogueApi } from '../../api/catalogue.api';
import { useRegion } from '../../context/RegionContext';
import { FALLBACK_105_SERVICES } from '../../data/som105CatalogueFallback';

const INDIA_TOP_12: ServiceItem[] = [
  {
    slug: 'gst-registration',
    title: 'GST Registration (Normal & Composition)',
    shortDescription: 'Turnkey GST registration with jurisdictional approval, ARN tracking, and authorized signatory DSC setup.',
    category: 'gst',
    country: 'india',
    icon: 'Receipt',
    tagline: 'Turnkey GST Registration with 100% Approval Guarantee',
    overview: 'Complete online GST registration covering documentation, HSN/SAC code mapping, and principal place of business verification.',
    whyItMatters: 'Mandatory for interstate supply and businesses exceeding statutory turnover thresholds.',
    priceStarting: '₹1,499',
    deliverables: ['GSTIN Registration Certificate', 'Login Credentials & ARN Log', 'HSN/SAC Classification Guide'],
    faqs: [],
    offerings: [
      { title: 'New GSTIN Registration & Certificate', description: 'Jurisdictional verification and certificate issuance' },
      { title: 'Principal & Additional Place Verification', description: 'Address and premises verification support' },
      { title: 'HSN/SAC Code Selection & Advisory', description: 'Accurate tax classification guidance' },
    ],
  },
  {
    slug: 'gst-return-filing',
    title: 'Monthly & Quarterly GST Return Filing',
    shortDescription: 'GSTR-1 outward supplies, GSTR-3B tax computation, and GSTR-2B input tax credit reconciliation.',
    category: 'gst',
    country: 'india',
    icon: 'ReceiptText',
    tagline: 'Comprehensive GSTR-1, GSTR-3B & Input Tax Credit Optimization',
    overview: 'Timely filing of monthly/quarterly GST returns with invoice reconciliation to prevent ITC mismatches.',
    whyItMatters: 'Avoids daily late filing fees and Section 50 interest penalties.',
    priceStarting: '₹999/month',
    deliverables: ['Filed GSTR-1 & 3B Acknowledgments', 'GSTR-2B ITC Reconciliation Sheet', 'Tax Liability Computation'],
    faqs: [],
    offerings: [
      { title: 'GSTR-1 & GSTR-3B Monthly Filings', description: 'Complete monthly compliance and tax computation' },
      { title: 'GSTR-2B Vendor ITC Reconciliation', description: 'Match purchases with supplier filings' },
      { title: 'Electronic Cash & Credit Ledger Balancing', description: 'Optimal ledger utilization advisory' },
    ],
  },
  {
    slug: 'gst-annual-return-gstr9',
    title: 'GST Annual Return (GSTR-9 & GSTR-9C)',
    shortDescription: 'Year-end consolidation of sales, purchase turnover, reverse charge liabilities, and audited table reconciliations.',
    category: 'gst',
    country: 'india',
    icon: 'Receipt',
    tagline: 'Statutory Year-End GST Consolidation & Table Reconciliation',
    overview: 'Annual GST return preparation, cross-checking 12 monthly filings with audited balance sheets.',
    whyItMatters: 'Reconciles statutory liabilities to prevent departmental scrutiny notices.',
    priceStarting: '₹4,999',
    deliverables: ['Filed GSTR-9 Return Copy', 'Table-wise Reconciliation Statement', 'Turnover Discrepancy Note'],
    faqs: [],
    offerings: [
      { title: 'Annual Turnover & Tax Consolidation', description: 'Harmonize sales with books of accounts' },
      { title: 'RCM Liability & Credit Matching', description: 'Reverse charge mechanism audit' },
      { title: 'Audited Financial Cross-Reconciliation', description: 'Reconcile turnover with Profit & Loss statement' },
    ],
  },
  {
    slug: 'itr-filing-salaried',
    title: 'ITR Filing – Salaried Individuals',
    shortDescription: 'ITR-1 and ITR-2 filing for salaried professionals with multiple Form 16s, house property, and deductions.',
    category: 'income-tax',
    country: 'india',
    icon: 'Calculator',
    tagline: 'Maximized Deductions & Fast-Track Tax Refund Processing',
    overview: 'Accurate income tax filing comparing old vs. new tax regimes to maximize savings.',
    whyItMatters: 'Timely filing protects against Section 234F penalties and expedites refund interest.',
    priceStarting: '₹799',
    deliverables: ['ITR-V Filing Acknowledgment', 'Tax Computation Sheet', 'Refund Status Tracker'],
    faqs: [],
    offerings: [
      { title: 'Old vs New Tax Regime Optimization', description: 'Detailed comparative tax calculation' },
      { title: 'Form 16 & 26AS/AIS Reconciliation', description: 'Full match with Annual Information Statement' },
      { title: 'Fast-Track Tax Refund Assistance', description: 'Bank account pre-validation support' },
    ],
  },
  {
    slug: 'itr-filing-business',
    title: 'ITR Filing – Business & Professionals',
    shortDescription: 'ITR-3 and ITR-4 filings under Section 44AD/44ADA presumptive taxation or regular P&L balance sheets.',
    category: 'income-tax',
    country: 'india',
    icon: 'Calculator',
    tagline: 'Strategic Business Tax Computation & Expense Optimization',
    overview: 'Complete direct tax compliance for proprietary businesses, freelancing consultants, and partnerships.',
    whyItMatters: 'Establishes official financial track record for bank loans, visas, and tenders.',
    priceStarting: '₹2,499',
    deliverables: ['Filed ITR-3/4 Acknowledgment', 'Depreciation & Computation Schedule', 'Financial Statement Summary'],
    faqs: [],
    offerings: [
      { title: 'Presumptive Taxation (44AD/44ADA)', description: 'Simplified tax filing without formal audit' },
      { title: 'Business Balance Sheet Preparation', description: 'Standardized P&L and asset schedules' },
      { title: 'Advance Tax Calculation & Scheduling', description: 'Quarterly installment planning' },
    ],
  },
  {
    slug: 'private-limited-company-registration',
    title: 'Private Limited Company Registration',
    shortDescription: 'Turnkey company incorporation with SPICe+ Part A/B, DSC tokens, DIN, MOA, AOA, PAN, TAN, and bank account.',
    category: 'registration',
    country: 'india',
    icon: 'Building2',
    tagline: 'Complete Fast-Track Corporate Incorporation with MCA',
    overview: 'End-to-end corporate establishment including name reservation, legal charters, and statutory certificates.',
    whyItMatters: 'Provides limited liability protection and enables equity fundraising from venture investors.',
    priceStarting: '₹6,999',
    deliverables: ['Certificate of Incorporation (COI)', 'Drafted MOA & AOA Charters', 'PAN, TAN & Digital Signatures (2)'],
    faqs: [],
    offerings: [
      { title: 'MCA RUN Name Approval & SPICe+ Filing', description: 'Fast-track name reservation and filing' },
      { title: 'Class 3 DSC (2 Directors) & DIN Allotment', description: 'Complete director credentials setup' },
      { title: 'PAN, TAN, EPFO & ESIC Registrations', description: 'Statutory employee and tax registrations' },
    ],
  },
  {
    slug: 'limited-liability-partnership-registration',
    title: 'LLP Registration (Limited Liability Partnership)',
    shortDescription: 'LLP incorporation with RUN-LLP name reservation, FiLLiP filing, and customized LLP Agreement drafting.',
    category: 'registration',
    country: 'india',
    icon: 'Building2',
    tagline: 'Flexible Corporate Structure with Minimal Regulatory Burden',
    overview: 'Hybrid corporate vehicle combining partnership flexibility with corporate limited liability protection.',
    whyItMatters: 'No mandatory statutory audit unless turnover exceeds ₹40 Lakhs or capital exceeds ₹25 Lakhs.',
    priceStarting: '₹4,999',
    deliverables: ['LLP Incorporation Certificate', 'Stamped & Notarized LLP Agreement', 'Partner DPIN Numbers & PAN'],
    faqs: [],
    offerings: [
      { title: 'FiLLiP Form & Name Reservation', description: 'Fast-track Registrar of Companies filing' },
      { title: 'Customized LLP Agreement Drafting', description: 'Profit sharing and management clause tailoring' },
      { title: 'Form 3 Statutory Registration', description: 'Agreement registration with MCA within 30 days' },
    ],
  },
  {
    slug: 'one-person-company-registration',
    title: 'One Person Company (OPC) Registration',
    shortDescription: 'Sole entrepreneur company incorporation with 100% single owner control, limited liability, and nominee consent.',
    category: 'registration',
    country: 'india',
    icon: 'Building2',
    tagline: 'Sole Proprietorship Power with Full Corporate Credibility',
    overview: 'Corporate structure designed for solo founders requiring complete equity ownership with corporate identity.',
    whyItMatters: 'Enables solo entrepreneurs to secure government tenders and enterprise vendor contracts.',
    priceStarting: '₹5,499',
    deliverables: ['OPC Certificate of Incorporation', 'Drafted MOA/AOA with Nominee Clause', 'Director DSC, DIN, PAN, TAN'],
    faqs: [],
    offerings: [
      { title: 'SPICe+ Incorporation & Nominee Consent', description: 'Form INC-3 nominee documentation' },
      { title: 'Class 3 DSC & DIN Allotment', description: 'Single director digital credential issuance' },
      { title: 'Corporate Bank Account Resolution', description: 'Corporate bank account setup documents' },
    ],
  },
  {
    slug: 'trademark-registration',
    title: 'Trademark Registration & Search',
    shortDescription: 'Brand name, logo, and slogan IP protection with NICE classification, Vienna codification, and TM-A filing.',
    category: 'trademark',
    country: 'india',
    icon: 'ShieldCheck',
    tagline: 'Statutory 10-Year Intellectual Property & Brand Asset Protection',
    overview: 'Comprehensive trademark search across Indian IP registries followed by statutory Form TM-A submission.',
    whyItMatters: 'Grants exclusive statutory rights to use the ® symbol and prevents counterfeiters from copying your brand.',
    priceStarting: '₹1,999',
    deliverables: ['Comprehensive TM Search Report', 'Filed Form TM-A & Official Application Number', 'Immediate Legal Right to use ™ Symbol'],
    faqs: [],
    offerings: [
      { title: 'Comprehensive 45-Class TM Search', description: 'Confirmatory search before application' },
      { title: 'Form TM-A Drafting & Electronic Filing', description: 'Turnkey online IP registry submission' },
      { title: 'Immediate ™ Symbol Usage Authorization', description: 'Brand protection acknowledgment' },
    ],
  },
  {
    slug: 'fssai-registration',
    title: 'FSSAI Food Business License (Basic & State)',
    shortDescription: 'Mandatory Food Safety & Standards Authority registration for restaurants, cloud kitchens, and food manufacturers.',
    category: 'licence',
    country: 'india',
    icon: 'ShieldCheck',
    tagline: '1 to 5 Year FSSAI Food Safety Compliance & FoSCoS License',
    overview: 'End-to-end FoSCoS portal application, premise documentation, and food category validation.',
    whyItMatters: 'Mandatory compliance to operate legally on food aggregators like Zomato, Swiggy, and retail shelves.',
    priceStarting: '₹1,499',
    deliverables: ['14-Digit FSSAI Registration Certificate', 'FoSCoS Filing Acknowledgment', 'Food Safety Mandatory Display Chart'],
    faqs: [],
    offerings: [
      { title: 'Basic Registration & State License Filing', description: 'Category-specific FoSCoS submission' },
      { title: 'Kitchen Layout & Hygiene Plan Support', description: 'Standardized documentation assistance' },
      { title: 'Fast-Track Zomato/Swiggy Verification', description: 'Aggregator onboarding compliance support' },
    ],
  },
  {
    slug: 'income-tax-notice-reply',
    title: 'Income Tax Notice Reply & Scrutiny',
    shortDescription: 'Professional legal representation for Section 143(1), 139(9) defective returns, 148 reassessments, and AIS mismatches.',
    category: 'notice',
    country: 'india',
    icon: 'Calculator',
    tagline: 'Senior CA Representation on Income Tax Compliance Portal',
    overview: 'Detailed legal and financial analysis of tax departmental notices, drafting point-by-point reconciliations.',
    whyItMatters: 'Prevents unilateral best-judgment ex-parte tax orders and heavy penalty proceedings.',
    priceStarting: '₹2,999',
    deliverables: ['Detailed Point-by-Point Reply Draft', 'Portal Submission Acknowledgment', 'Income & Expense Reconciliation Pack'],
    faqs: [],
    offerings: [
      { title: 'Notice Analysis & Strategy Review', description: 'In-depth assessment of assessing officer claims' },
      { title: 'Statutory Reconciliation Drafting', description: 'Evidence compilation and legal justifications' },
      { title: 'E-Proceedings Portal Representation', description: 'Official response submission on IT portal' },
    ],
  },
  {
    slug: 'monthly-accounting-bookkeeping',
    title: 'Monthly Accounting, Bookkeeping & MIS',
    shortDescription: 'Dedicated cloud bookkeeping on Tally / Zoho / QuickBooks with monthly P&L, balance sheets, and bank reconciliations.',
    category: 'accounting',
    country: 'india',
    icon: 'Calculator',
    tagline: 'Outsourced Cloud Accounting & Real-Time Financial Visibility',
    overview: 'Full ledger maintenance, invoice management, bank reconciliations, and executive MIS reports.',
    whyItMatters: 'Provides clean audit-ready books and real-time cash flow visibility for decision makers.',
    priceStarting: '₹2,999/month',
    deliverables: ['Monthly Profit & Loss and Balance Sheet', 'Bank Reconciliation Statements (BRS)', 'Executive MIS Performance Dashboard'],
    faqs: [],
    offerings: [
      { title: 'Monthly Ledger & Journal Maintenance', description: 'Daily/weekly cloud transaction recording' },
      { title: 'Debtor & Creditor Ageing Reports', description: 'Accounts receivable & payable tracking' },
      { title: 'Audit-Ready Year-End Finalization', description: 'Seamless handoff for statutory tax audit' },
    ],
  },
];

const UAE_TOP_12: ServiceItem[] = [
  {
    slug: 'corporate-tax-registration',
    title: 'UAE Corporate Tax Registration & Filing',
    shortDescription: 'Comprehensive Federal Tax Authority (FTA) corporate tax registration, 9% taxable profit returns, and transfer pricing documentation.',
    category: 'uae-tax',
    country: 'uae',
    icon: 'Building2',
    tagline: 'FTA EmaraTax Corporate Tax Registration & Statutory 9% Filing',
    overview: 'Complete corporate tax compliance under Federal Decree-Law No. 47 for mainland and freezone entities in UAE.',
    whyItMatters: 'Mandatory corporate tax registration avoids administrative penalties up to AED 10,000.',
    priceStarting: 'AED 1,499',
    deliverables: ['EmaraTax Corporate Tax Registration', 'Corporate Tax Return Filing', 'TRN Certificate'],
    faqs: [],
    offerings: [
      { title: 'FTA EmaraTax Registration & TRN issuance', description: 'Complete TRN setup and compliance filings' },
      { title: 'Corporate Tax Computation & Return Filing', description: 'Tax computation under Federal Decree-Law No. 47' },
      { title: 'Qualifying Free Zone Person (QFZP) Optimization', description: '0% free zone corporate tax structure review' },
    ],
  },
  {
    slug: 'corporate-tax-return',
    title: 'UAE Corporate Tax Return Filing (9%)',
    shortDescription: 'Annual corporate tax return submission, taxable income computation, and foreign tax credit balancing on EmaraTax.',
    category: 'uae-tax',
    country: 'uae',
    icon: 'Calculator',
    tagline: 'Statutory 9% Corporate Tax Return Preparation & EmaraTax Submission',
    overview: 'Computation of adjusted taxable income under UAE corporate tax laws, applying exempt income rules and relief.',
    whyItMatters: 'Filing within 9 months of financial year-end avoids statutory late submission penalties.',
    priceStarting: 'AED 2,999',
    deliverables: ['Filed Corporate Tax Return Copy', 'Taxable Profit Computation Report', 'FTA Payment Advice Document'],
    faqs: [],
    offerings: [
      { title: 'Adjusted Taxable Income Calculation', description: 'Depreciation, interest & non-deductible add-backs' },
      { title: 'Small Business Relief (SBR) Application', description: '0% effective tax filing for qualifying revenues' },
      { title: 'EmaraTax Annual Return Submission', description: 'Direct FTA submission and receipt tracking' },
    ],
  },
  {
    slug: 'vat-registration',
    title: 'UAE VAT Registration (5% Standard Rate)',
    shortDescription: 'End-to-end 5% VAT compliance, statutory registration, periodic return filing, and input VAT recovery representation.',
    category: 'uae-vat',
    country: 'uae',
    icon: 'Receipt',
    tagline: '5% Standard Rate UAE VAT Registration & Certificate Issuance',
    overview: 'Full-cycle VAT services for businesses exceeding mandatory (AED 375,000) and voluntary threshold requirements.',
    whyItMatters: 'Timely filing protects against severe FTA late submission penalties.',
    priceStarting: 'AED 999',
    deliverables: ['VAT Registration Certificate', 'Tax Registration Number (TRN)', 'VAT Invoicing Compliance Guide'],
    faqs: [],
    offerings: [
      { title: 'Mandatory & Voluntary VAT Registration', description: 'Turnkey VAT registration and certificate issuance' },
      { title: 'Turnover & Supply Evidence Verification', description: 'Contracts and invoices audit for FTA approval' },
      { title: 'Tax Group Formation Advisory', description: 'Single VAT registration for multiple related entities' },
    ],
  },
  {
    slug: 'vat-return-filing',
    title: 'Quarterly VAT 201 Return Preparation',
    shortDescription: 'Standard quarterly VAT 201 return preparation, reverse charge calculations, and input tax recovery optimization.',
    category: 'uae-vat',
    country: 'uae',
    icon: 'ReceiptText',
    tagline: 'Error-Free Quarterly VAT 201 Preparation & FTA Submission',
    overview: 'Comprehensive quarterly VAT reconciliation, classifying standard-rated, zero-rated, and exempt supplies.',
    whyItMatters: 'Ensures maximized legal input VAT recovery while avoiding incorrect declaration penalties.',
    priceStarting: 'AED 799/quarter',
    deliverables: ['VAT 201 Return Summary', 'Input VAT Recovery Analysis', 'FTA Submission Acknowledgment'],
    faqs: [],
    offerings: [
      { title: 'Output VAT Calculation by Emirate', description: 'Emirates-wise revenue segregation for box 1' },
      { title: 'Input VAT Eligibility Audit', description: 'Exclude blocked and non-business expenses' },
      { title: 'Reverse Charge (RCM) Accounting', description: 'Imported services and goods tax balancing' },
    ],
  },
  {
    slug: 'business-setup-mainland',
    title: 'UAE Mainland Business Setup (DED Dubai)',
    shortDescription: 'Turnkey company incorporation across Dubai Economy (DED), Abu Dhabi DED, and all UAE mainland jurisdictions.',
    category: 'uae-setup',
    country: 'uae',
    icon: 'Layers',
    tagline: 'Dubai Mainland & Freezone Company Incorporation & Licensing',
    overview: 'Fast-track corporate establishment with license approval, MOA, investor visas, and corporate bank accounts.',
    whyItMatters: 'Enables 100% foreign ownership and direct trading anywhere across the local UAE market and GCC.',
    priceStarting: 'AED 4,999',
    deliverables: ['Commercial Trade License', 'Memorandum of Association (MOA)', 'Establishment Card & Chamber Certificate'],
    faqs: [],
    offerings: [
      { title: 'Trade License Issuance & MOA Drafting', description: 'Complete trade license approval and documentation' },
      { title: 'Investor Visa & Emirates ID Processing', description: 'Residency visa facilitation for owners and staff' },
      { title: 'Corporate Bank Account Opening Assistance', description: 'Top tier UAE commercial bank account advisory' },
    ],
  },
  {
    slug: 'business-setup-freezone',
    title: 'UAE Freezone Company Formation',
    shortDescription: 'Fast-track setup in IFZA, Meydan, DMCC, RAKEZ, and DAFZA with 0% corporate tax benefits and 100% repatriation.',
    category: 'uae-setup',
    country: 'uae',
    icon: 'Layers',
    tagline: 'Cost-Effective UAE Freezone Setup with Tax Optimization',
    overview: 'Setup in premier UAE freezones with package selection, flexi-desk licenses, and fast-track residency visas.',
    whyItMatters: 'Enjoy 100% foreign ownership, 0% import/export duties, and Qualifying Free Zone tax status.',
    priceStarting: 'AED 3,999',
    deliverables: ['Free Zone Trade License', 'Share Certificate & Certificate of Formation', 'Lease Agreement / Flexi Desk'],
    faqs: [],
    offerings: [
      { title: 'Jurisdiction & Freezone Comparison', description: 'Select optimal freezone matching your activity' },
      { title: 'Turnkey Licensing & Visa Allocation', description: 'Fast-track digital formation within 3-5 business days' },
      { title: 'Free Zone QFZP Tax Structure Review', description: 'Qualifying activities advisory for 0% tax' },
    ],
  },
  {
    slug: 'accounting-bookkeeping',
    title: 'UAE Cloud Accounting & Bookkeeping',
    shortDescription: 'Cloud bookkeeping, monthly MIS reports, VAT-compliant invoicing, and FTA audit trail maintenance.',
    category: 'uae-accounting',
    country: 'uae',
    icon: 'Calculator',
    tagline: 'FTA-compliant Bookkeeping & Management Accounts in AED',
    overview: 'Professional cloud ledger maintenance, bank reconciliation, and year-end financial reporting.',
    whyItMatters: 'FTA requires 5 years of compliant financial records to be maintained under UAE Tax Law.',
    priceStarting: 'AED 1,199/month',
    deliverables: ['Monthly P&L & Balance Sheet', 'General Ledger Audit Trail', 'WPS Payroll Processing'],
    faqs: [],
    offerings: [
      { title: 'Monthly / Quarterly Management Accounts', description: 'Real-time ledger updates and cash flow reports' },
      { title: 'IFRS-compliant General Ledger Maintenance', description: 'Strict adherence to international reporting standards' },
      { title: 'WPS Payroll & Year-End Financial Statements', description: 'Wage Protection System and statutory reports' },
    ],
  },
  {
    slug: 'payroll-wps',
    title: 'UAE WPS Payroll & Ministry Compliance',
    shortDescription: 'WPS file generation (SIF format), employee salary transfers, gratuity liability computation, and MOHRE compliance.',
    category: 'uae-payroll',
    country: 'uae',
    icon: 'Calculator',
    tagline: 'MOHRE Compliant Wages Protection System (WPS) & Gratuity',
    overview: 'Full monthly payroll processing generating compliant Salary Information Files (SIF) for UAE banks.',
    whyItMatters: 'Protects against Ministry of Human Resources (MOHRE) work permit blocks and fines.',
    priceStarting: 'AED 699/month',
    deliverables: ['Bank-Ready SIF Electronic Files', 'Itemized Monthly Pay Slips', 'End of Service Gratuity Ledger'],
    faqs: [],
    offerings: [
      { title: 'SIF File Generation for Central Bank', description: 'Accurate formatting for all UAE exchange houses' },
      { title: 'End-of-Service Gratuity Computation', description: 'UAE Labor Law compliant benefit calculations' },
      { title: 'MOHRE Inspection Defense & Records', description: 'Maintain statutory payroll logs' },
    ],
  },
  {
    slug: 'adgm-compliance',
    title: 'ADGM & DIFC Financial Compliance',
    shortDescription: 'Financial regulatory reporting, AML/CFT manual drafting, Data Protection compliance, and commercial filings.',
    category: 'uae-compliance',
    country: 'uae',
    icon: 'ShieldCheck',
    tagline: 'Common Law Jurisdiction Advisory for Abu Dhabi & Dubai',
    overview: 'Regulatory compliance for entities operating in financial free zones ADGM (Abu Dhabi) and DIFC (Dubai).',
    whyItMatters: 'Ensures full adherence to FSRA and DFSA financial services regulatory frameworks.',
    priceStarting: 'AED 4,499',
    deliverables: ['AML / CFT Governance Manual', 'Data Protection Officer (DPO) Audit', 'Annual Return Regulatory Filing'],
    faqs: [],
    offerings: [
      { title: 'FSRA & DFSA Regulatory Compliance', description: 'Financial framework compliance audits' },
      { title: 'Anti-Money Laundering (AML) Protocols', description: 'Know Your Customer & compliance manuals' },
      { title: 'Company Secretarial & Officer Filings', description: 'Board resolutions and annual returns' },
    ],
  },
  {
    slug: 'audit-assurance',
    title: 'UAE Statutory Financial Audit & Assurance',
    shortDescription: 'Independent statutory financial statement audits for freezones (DMCC, DAFZA, JAFZA) and UAE mainland banks.',
    category: 'uae-audit',
    country: 'uae',
    icon: 'ShieldCheck',
    tagline: 'Ministry & Free Zone Approved Statutory Financial Audits',
    overview: 'Independent financial examination in compliance with International Standards on Auditing (ISA) and IFRS.',
    whyItMatters: 'Mandatory for annual trade license renewals across major UAE freezones and bank credit facilities.',
    priceStarting: 'AED 3,499',
    deliverables: ['Audited Financial Statements Pack', 'Independent Auditor’s Official Opinion', 'Management Internal Control Letter'],
    faqs: [],
    offerings: [
      { title: 'Free Zone License Renewal Audits', description: 'DMCC, JAFZA, DAFZA certified audits' },
      { title: 'Commercial Bank Credit Facility Audits', description: 'Bank-approved financial statements' },
      { title: 'Internal Controls & Risk Assessment', description: 'Operational efficiency recommendations' },
    ],
  },
  {
    slug: 'esr-notification',
    title: 'Economic Substance Regulations (ESR)',
    shortDescription: 'Economic Substance notification and reporting for UAE entities conducting Relevant Activities.',
    category: 'uae-compliance',
    country: 'uae',
    icon: 'ShieldCheck',
    tagline: 'Ministry of Finance Economic Substance Filing & Governance',
    overview: 'Assessment of relevant activities (Holding, Distribution, Headquarters, Financing) and annual ESR filing.',
    whyItMatters: 'Avoids heavy non-compliance penalties up to AED 50,000 imposed by the Federal Tax Authority.',
    priceStarting: 'AED 1,999',
    deliverables: ['ESR Applicability Assessment Memo', 'Filed ESR Notification Receipt', 'Annual ESR Substance Return'],
    faqs: [],
    offerings: [
      { title: 'Core Income-Generating Activity Review', description: 'Verify UAE-based operational substance' },
      { title: 'Ministry of Finance Portal Submission', description: 'Timely notification and return filing' },
      { title: 'Board & Staff Adequacy Documentation', description: 'Document employee and expenditure sufficiency' },
    ],
  },
  {
    slug: 'transfer-pricing',
    title: 'UAE Transfer Pricing Documentation',
    shortDescription: 'Arm’s length documentation, local file, master file preparation, and disclosure forms under Corporate Tax Law.',
    category: 'uae-tax',
    country: 'uae',
    icon: 'Calculator',
    tagline: 'OECD-compliant Transfer Pricing Master & Local Files',
    overview: 'Documentation of inter-company transactions with related parties and connected persons in UAE.',
    whyItMatters: 'Statutorily required to substantiate connected party transactions under Federal Decree-Law No. 47.',
    priceStarting: 'AED 3,999',
    deliverables: ['Transfer Pricing Local File', 'Benchmarking Study & Arm’s Length Report', 'Connected Person Disclosure Pack'],
    faqs: [],
    offerings: [
      { title: 'Intercompany Transaction Benchmarking', description: 'OECD database economic comparables' },
      { title: 'Transfer Pricing Local & Master Files', description: 'Complete documentation for FTA audits' },
      { title: 'Related Party Policy Drafting', description: 'Arm’s length contractual framework' },
    ],
  },
];

export const ServicesGrid: React.FC = () => {
  const { region } = useRegion();
  const isUae = region === 'UAE';
  const defaultServices = isUae ? UAE_TOP_12 : INDIA_TOP_12;
  const [services, setServices] = useState<ServiceItem[]>(defaultServices);

  useEffect(() => {
    let isMounted = true;
    const targetRegion = isUae ? 'uae' : 'india';
    
    // Reset immediately to match current region 12 top priority services
    setServices(isUae ? UAE_TOP_12 : INDIA_TOP_12);

    catalogueApi.getServices({ region: targetRegion, limit: 12 }).then((res) => {
      if (!isMounted || !res?.services || res.services.length === 0) return;

      const dynamicServices = res.services;
      const baseList = isUae ? UAE_TOP_12 : INDIA_TOP_12;
      const updated = baseList.map((staticItem) => {
        const match = dynamicServices.find((d) => d.slug === staticItem.slug);
        if (match) {
          const currencySymbol = isUae ? 'AED ' : '₹ ';
          return {
            ...staticItem,
            title: match.name || staticItem.title,
            shortDescription: match.short_description || staticItem.shortDescription,
            priceStarting: match.discount_price
              ? `${currencySymbol}${Number(match.discount_price).toLocaleString(isUae ? 'en-US' : 'en-IN')}`
              : match.base_price
                ? `${currencySymbol}${Number(match.base_price).toLocaleString(isUae ? 'en-US' : 'en-IN')}`
                : staticItem.priceStarting,
          };
        }
        return staticItem;
      });
      setServices(updated);
    }).catch(() => {
      // Retain fallback
    });

    return () => {
      isMounted = false;
    };
  }, [isUae]);

  return (
    <section id="services" className="py-16 sm:py-24 bg-white relative overflow-hidden">
      {/* Background ambient light */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] bg-amber-500/5 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <SectionHeading
          badge={isUae ? "12 Key UAE Regulatory Services" : "12 Highest-Priority Services"}
          title={isUae ? "Specialized UAE" : "Specialized Financial &"}
          highlightedText={isUae ? "Tax & Corporate Solutions" : "Tax Advisory Solutions"}
          subtitle={
            isUae
              ? "Explore our 12 primary UAE practice services across FTA corporate tax, VAT registration, accounting, and business setup in Dubai."
              : "Explore our 12 highest-priority services covering GST, Income Tax (ITR), MCA company registration, trademark, and outsourced accounting."
          }
          align="center"
        />

        {/* Responsive Grid: 1 col on mobile, 2 on tablet, 3 on desktop, 4 on xl */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6 lg:gap-7">
          {services.map((service, index) => (
            <ServiceCard key={service.slug} service={service} index={index} />
          ))}
        </div>

        {/* View Complete Catalogue CTA */}
        <div className="mt-14 text-center">
          <Link
            to={isUae ? "/uae" : "/india"}
            className="inline-flex items-center gap-2.5 px-8 py-4 rounded-2xl bg-slate-900 hover:bg-amber-500 hover:text-slate-950 text-white font-extrabold text-xs sm:text-sm transition-all shadow-md hover:shadow-xl group cursor-pointer"
          >
            <span>
              {isUae
                ? "Explore All 15 UAE Services Across Corporate Tax & VAT (AED)"
                : "Explore All 90 India Services Across GST, ITR & MCA (₹)"}
            </span>
            <ArrowRight className="w-4 h-4 text-amber-400 group-hover:text-slate-950 group-hover:translate-x-1 transition-all" />
          </Link>
        </div>
      </div>
    </section>
  );
};


