import type { ProspectStatus } from '@/lib/db/database.types';

export interface DemoSegment {
  name: string;
  job_titles: string[];
  industries: string[];
  company_sizes: string[];
  search_keywords: string[];
  search_queries: string[];
  pain_points: string[];
  research_questions: string[];
}

export interface DemoIdea {
  title: string;
  hook: string;
  angle: string;
  cta: string;
}

export interface DemoProspect {
  full_name: string;
  job_title: string;
  company: string;
  supplied_notes: string;
  segmentIndex: number;
  status: ProspectStatus;
  contactedDaysAgo?: number;
  repliedDaysAgo?: number;
  meetingDaysAgo?: number;
  eventNote?: string;
}

export interface DemoFollowUp {
  prospectIndex: number;
  dueInDays: number; // negative = overdue
  note: string;
}

export interface BusinessProfileExample {
  id: string;
  category: string;
  tagline: string;
  name: string;
  website?: string;
  contact_email?: string;
  contact_phone?: string;
  description: string;
  services: string;
  target_customer: string;
  geography: string;
  tone: string; // max 60 chars to satisfy DB constraint
  cta: string; // max 300 chars
  demoData: {
    segments: DemoSegment[];
    ideas: DemoIdea[];
    prospects: DemoProspect[];
    samplePost: {
      ideaIndex: number;
      title: string;
      body: string;
    };
    sampleOutreach: {
      prospectIndex: number;
      connection_note: string;
      opening_message: string;
    };
    followUps: DemoFollowUp[];
  };
}

export const BUSINESS_PROFILE_EXAMPLES: BusinessProfileExample[] = [
  {
    id: 'auraa-media-studio',
    category: 'Marketing & AI Agency',
    tagline: 'Integrated digital growth, branding, software & AI automation',
    name: 'Auraa Media Studio',
    website: 'https://www.auraamediastudio.com/',
    contact_email: 'hello@auraa.co.in',
    contact_phone: '+91 98362 29179',
    description:
      'Auraa Media Studio (https://www.auraamediastudio.com/) is an integrated marketing and technology agency helping businesses improve brand awareness, acquire qualified leads and convert marketing opportunities into commercial outcomes. The agency brings together digital strategy, creative storytelling, software development, AI-powered automation and growth consulting to improve customer acquisition, sales processes, lead management and measurable performance. Its approach connects marketing activities with operational systems and commercial accountability. Public contact: hello@auraa.co.in | +91 98362 29179.',
    services:
      'Digital marketing strategy & management; SEO, local SEO & AI search visibility; Meta & Google advertising; social media management; LinkedIn personal branding & B2B lead generation; influencer & UGC campaigns; corporate branding, design, packaging, video, reels, CGI & photography; websites, landing pages, WordPress, Shopify, web/mobile apps, custom SaaS, CRM & dashboards; AI agents, AI calling agents, WhatsApp chatbots, lead qualification, sales follow-up & process automation; performance audits, lead leakage audits, growth ops audits & fractional CMO.',
    target_customer:
      'Founders, CEOs, managing directors, business owners, marketing heads, sales directors and operations managers at growing companies across education and EdTech, healthcare and wellness, real estate and interiors, e-commerce and D2C, hospitality and travel, B2B SaaS and professional services. Focus on businesses that need qualified lead generation, stronger brand positioning, improved advertising performance, better sales follow-up and more efficient marketing operations.',
    geography: 'Kolkata (Head Office), Gurugram, Bengaluru, Delhi, UAE, Spain and Canada.',
    tone: 'Professional, strategic, consultative, evidence-driven',
    cta: 'Book a free growth consultation with Auraa Media Studio to identify opportunities to improve your marketing, lead generation and business processes.',
    demoData: {
      segments: [
        {
          name: 'EdTech & Education Founders',
          job_titles: ['Founder', 'CEO', 'Head of Admissions', 'Marketing Head'],
          industries: ['Education', 'EdTech', 'Test Prep & Upskilling'],
          company_sizes: ['20-150 employees'],
          search_keywords: ['EdTech', 'Admissions', 'Founder', 'India', 'Performance Marketing'],
          search_queries: ['Founder AND EdTech India', 'Head of Admissions AND education'],
          pain_points: [
            'High ad spend with inconsistent lead-to-enrolment follow-up (hypothesis)',
            'Enquiries dropping off before counselling calls due to slow response (hypothesis)',
          ],
          research_questions: [
            'Do they run active enquiry landing pages across multiple courses?',
            'Are they hiring admissions counsellors or digital marketers?',
          ],
        },
        {
          name: 'Healthcare & Wellness Directors',
          job_titles: ['Managing Director', 'Clinic Director', 'Growth Head'],
          industries: ['Healthcare', 'Diagnostics', 'Wellness & Aesthetics'],
          company_sizes: ['15-120 employees'],
          search_keywords: ['Clinic Director', 'Healthcare', 'Local SEO', 'Patient Acquisition'],
          search_queries: ['Clinic Director AND wellness', 'Managing Director AND diagnostics'],
          pain_points: [
            'Fragmented local SEO and missed after-hours appointment enquiries (hypothesis)',
            'No unified tracking between Meta/Google ads and booked consultations (hypothesis)',
          ],
          research_questions: [
            'Do they operate across multiple branches or cities?',
            'Do they offer online consultation booking with instant confirmation?',
          ],
        },
        {
          name: 'D2C, Real Estate & Hospitality Leaders',
          job_titles: ['Co-Founder', 'Sales Director', 'Brand Head', 'Operations Manager'],
          industries: ['E-commerce & D2C', 'Real Estate & Interiors', 'Hospitality'],
          company_sizes: ['20-200 employees'],
          search_keywords: ['D2C', 'Real Estate', 'Hospitality', 'WhatsApp Automation'],
          search_queries: ['Sales Director AND real estate interiors', 'Founder AND D2C brand'],
          pain_points: [
            'Creative fatigue slowing paid campaign efficiency (hypothesis)',
            'Manual lead qualification across WhatsApp, Instagram, and web forms (hypothesis)',
          ],
          research_questions: [
            'Do they publish regular reels, UGC, or property showcase videos?',
            'Do their landing pages connect cleanly into a CRM or WhatsApp flow?',
          ],
        },
      ],
      ideas: [
        {
          title: 'Where qualified leads actually leak after the click',
          hook: 'Most growth problems are not traffic problems. They are handoff problems.',
          angle: 'Break down the gap between ad click, form submission, WhatsApp reply, and sales call.',
          cta: 'Book a free growth consultation with Auraa Media Studio.',
        },
        {
          title: 'Connecting brand storytelling with CRM accountability',
          hook: 'Great creative gets attention. Operational systems turn it into pipeline.',
          angle: 'Explain how creative, landing pages, and lead qualification dashboards work together.',
          cta: 'Where does your team lose visibility between marketing and sales?',
        },
        {
          title: 'AI search visibility is reshaping local discovery',
          hook: 'Buyers no longer scroll ten blue links before choosing a clinic, school, or agency.',
          angle: 'Outline practical SEO, local SEO, and structured content steps teams can audit now.',
          cta: 'Want to compare notes on your local and AI search visibility?',
        },
        {
          title: 'Why WhatsApp speed changes enquiry quality',
          hook: 'When a prospect messages after hours, silence feels like a closed door.',
          angle: 'Show how consultative qualification bots route serious enquiries cleanly to human teams.',
          cta: 'How fast does your team respond to evening enquiries?',
        },
      ],
      prospects: [
        {
          full_name: 'Ritwik Chatterjee (Demo)',
          job_title: 'Founder',
          company: 'EduSpark Academy (Fictional)',
          supplied_notes: 'Recently shared thoughts on scaling admissions across Kolkata and Bengaluru cohorts.',
          segmentIndex: 0,
          status: 'new',
        },
        {
          full_name: 'Sana Mirza (Demo)',
          job_title: 'Marketing Head',
          company: 'VerdeLiving Interiors (Fictional)',
          supplied_notes: 'Focuses on residential interior projects in Gurugram and Delhi NCR.',
          segmentIndex: 2,
          status: 'new',
        },
        {
          full_name: 'Dr. Pranav Kulkarni (Demo)',
          job_title: 'Clinic Director',
          company: 'Aurelia Wellness Clinics (Fictional)',
          supplied_notes: 'Expanding preventive wellness clinics and reviewing local SEO visibility.',
          segmentIndex: 1,
          status: 'contacted',
          contactedDaysAgo: 5,
          eventNote: 'Sent manual connection note',
        },
        {
          full_name: 'Nandini Bose (Demo)',
          job_title: 'Co-Founder',
          company: 'LoomCraft D2C (Fictional)',
          supplied_notes: 'Runs a Shopify-based home textiles brand exploring Meta ads and UGC creative.',
          segmentIndex: 2,
          status: 'contacted',
          contactedDaysAgo: 3,
          eventNote: 'Sent opening message after acceptance',
        },
        {
          full_name: 'Karanveer Gill (Demo)',
          job_title: 'Sales Director',
          company: 'Horizon Estates Group (Fictional)',
          supplied_notes: 'Asked about lead qualification workflows for inbound property enquiries.',
          segmentIndex: 2,
          status: 'replied',
          contactedDaysAgo: 7,
          repliedDaysAgo: 4,
          eventNote: 'Replied asking for a lead leakage audit overview',
        },
        {
          full_name: 'Elena Navarro (Demo)',
          job_title: 'Managing Director',
          company: 'SolMar Boutique Hotels (Fictional)',
          supplied_notes: 'Oversees direct booking strategy across hospitality properties in Spain.',
          segmentIndex: 2,
          status: 'replied',
          contactedDaysAgo: 6,
          repliedDaysAgo: 2,
          eventNote: 'Replied with interest in landing pages and WhatsApp follow-up',
        },
        {
          full_name: 'Daniel Brooks (Demo)',
          job_title: 'CEO',
          company: 'CloudLedger Advisory (Fictional)',
          supplied_notes: 'B2B professional services team in Canada exploring LinkedIn branding and B2B leads.',
          segmentIndex: 0,
          status: 'meeting_booked',
          contactedDaysAgo: 8,
          repliedDaysAgo: 5,
          meetingDaysAgo: 1,
          eventNote: 'Booked free growth consultation slot',
        },
        {
          full_name: 'Farah Al-Mansoor (Demo)',
          job_title: 'Operations Manager',
          company: 'Oasis Learning Hub (Fictional)',
          supplied_notes: 'Evaluating options later next quarter; not prioritized right now.',
          segmentIndex: 0,
          status: 'closed',
        },
      ],
      samplePost: {
        ideaIndex: 0,
        title: 'Where qualified leads actually leak after the click',
        body: 'Most growth problems are not traffic problems. They are handoff problems.\n\nA prospect sees your ad, clicks through, fills out a form—and then waits hours for a reply.\n\nWhen we run growth operations audits at Auraa Media Studio, the same three gaps usually stand out:\n1. Landing pages and ads operate separately from CRM tracking.\n2. Enquiries sit across shared inboxes and chat apps without one clear owner.\n3. Follow-up stops after one missed call instead of structured, respectful touchpoints.\n\nConnecting creative, technology, and lead management makes marketing far more accountable.\n\nBook a free growth consultation with Auraa Media Studio to identify opportunities to improve your marketing, lead generation and business processes.',
      },
      sampleOutreach: {
        prospectIndex: 0,
        connection_note:
          'Hi Ritwik, I noticed your post on scaling admissions across Kolkata and Bengaluru. At Auraa Media Studio we work on connecting marketing, CRM follow-up, and enquiry routing for education teams. Would be glad to connect.',
        opening_message:
          'Thanks for connecting, Ritwik. As EduSpark grows across cities, how is your team currently handling admissions follow-up between web forms, WhatsApp, and counsellor calls?',
      },
      followUps: [
        { prospectIndex: 2, dueInDays: -1, note: 'Follow up with Dr. Pranav on local SEO audit notes' },
        { prospectIndex: 4, dueInDays: 1, note: 'Share lead leakage checklist with Karanveer' },
        { prospectIndex: 6, dueInDays: 2, note: 'Prepare agenda for Daniel growth consultation' },
      ],
    },
  },
  {
    id: 'brightbridge',
    category: 'Ops Automation',
    tagline: 'Lead follow-up & CRM routing for service businesses',
    name: 'BrightBridge Automation',
    description:
      'We help growing service businesses eliminate slow, manual lead follow-up that quietly loses warm enquiries. Instead of forcing teams into bloated enterprise software, we build lightweight CRM pipelines, instant acknowledgement workflows, and clear ownership rules across website forms, WhatsApp, and email so every enquiry gets a timely, consistent next step without adding headcount.',
    services:
      'Lead follow-up automation and SLA alerts; HubSpot, Pipedrive, or Zoho CRM pipeline architecture and cleanup; multi-channel enquiry routing (web forms, email, WhatsApp handoffs); automated calendar booking and pre-call reminders; weekly owner-level conversion reporting; 30-day team onboarding and SOP documentation.',
    target_customer:
      'Founders, managing directors, and operations heads of 10-50 employee service businesses (marketing agencies, boutique consulting firms, IT services, clinics, and staffing teams) who rely on inbound enquiries or referrals and still track leads across spreadsheets, shared inboxes, and chat threads.',
    geography: 'Mumbai, Bengaluru, Pune, and remote India',
    tone: 'Consultative, practical, no-hype',
    cta: 'Reply with your current enquiry flow for a quick 10-minute workflow audit.',
    demoData: {
      segments: [
        {
          name: 'Service Agency Founders',
          job_titles: ['Founder', 'Managing Director', 'Agency Owner'],
          industries: ['Digital Agencies', 'IT Services'],
          company_sizes: ['10-50 employees'],
          search_keywords: ['Founder', 'Agency', 'Mumbai', 'Client Services'],
          search_queries: ['Founder AND digital agency Mumbai'],
          pain_points: ['Inbound enquiries sit in shared inboxes for hours (hypothesis)'],
          research_questions: ['Are they hiring account managers or ops coordinators?'],
        },
        {
          name: 'Operations Heads at Consulting Firms',
          job_titles: ['Head of Operations', 'Operations Manager'],
          industries: ['Management Consulting', 'HR & Staffing'],
          company_sizes: ['15-50 employees'],
          search_keywords: ['Operations', 'Consulting', 'CRM', 'Workflow'],
          search_queries: ['Head of Operations AND consulting'],
          pain_points: ['Follow-up tasks slip during busy delivery weeks (hypothesis)'],
          research_questions: ['Do they mention scaling delivery or CRM cleanup?'],
        },
      ],
      ideas: [
        {
          title: 'Why spreadsheets break at 15 employees',
          hook: 'The tracker that got you to 5 clients quietly costs you deals at 25.',
          angle: 'Compare manual tabs against lightweight CRM ownership.',
          cta: 'How do you track follow-ups today?',
        },
        {
          title: 'One owner per lead, zero ambiguity',
          hook: 'When everyone owns the inbox, nobody owns the reply.',
          angle: 'Practical SLA rules for inbound forms.',
          cta: 'Reply with your enquiry flow for a quick audit.',
        },
      ],
      prospects: [
        { full_name: 'Rohan Mehta (Demo)', job_title: 'Founder', company: 'SampleCraft Digital (Fictional)', supplied_notes: 'Hiring two account managers in Mumbai.', segmentIndex: 0, status: 'new' },
        { full_name: 'Ananya Rao (Demo)', job_title: 'Agency Owner', company: 'PixelHarbor Media (Fictional)', supplied_notes: 'Expanding B2B retainer team.', segmentIndex: 0, status: 'contacted', contactedDaysAgo: 6 },
        { full_name: 'Siddharth Joshi (Demo)', job_title: 'Operations Manager', company: 'ClearLedger Ops (Fictional)', supplied_notes: 'Handles onboarding for 30+ SME clients.', segmentIndex: 1, status: 'contacted', contactedDaysAgo: 4 },
        { full_name: 'Arjun Deshmukh (Demo)', job_title: 'Founder', company: 'NorthStar Studio (Fictional)', supplied_notes: 'Asked about intake form routing.', segmentIndex: 0, status: 'replied', contactedDaysAgo: 7, repliedDaysAgo: 4 },
        { full_name: 'Kabir Malhotra (Demo)', job_title: 'Founder', company: 'Vertex Partners (Fictional)', supplied_notes: 'Confirmed workflow walkthrough call.', segmentIndex: 0, status: 'meeting_booked', contactedDaysAgo: 9, repliedDaysAgo: 6, meetingDaysAgo: 2 },
        { full_name: 'Pooja Verma (Demo)', job_title: 'Operations Lead', company: 'UrbanCare Clinics (Fictional)', supplied_notes: 'Revisit next half-year.', segmentIndex: 1, status: 'closed' },
      ],
      samplePost: {
        ideaIndex: 0,
        title: 'Why spreadsheets break at 15 employees',
        body: 'The spreadsheet that got your service business to 5 clients will quietly cost you deals at 25.\n\nThree signs it is time for a simple CRM pipeline:\n1. You cannot see who replied last without asking in Slack.\n2. Leads sit unassigned over weekends.\n3. Follow-ups depend on memory.\n\nKeep the setup light. One pipeline, one owner per lead, one reminder date.',
      },
      sampleOutreach: {
        prospectIndex: 0,
        connection_note: 'Hi Rohan, saw SampleCraft Digital is growing its account team. Would love to connect and swap notes on keeping lead handoffs smooth.',
        opening_message: 'Thanks for connecting, Rohan. As you bring on new account managers, how are you keeping inbound enquiries routed cleanly?',
      },
      followUps: [
        { prospectIndex: 1, dueInDays: -1, note: 'Send gentle follow-up to Ananya' },
        { prospectIndex: 3, dueInDays: 1, note: 'Share CRM routing checklist with Arjun' },
      ],
    },
  },
  {
    id: 'northline-cyber',
    category: 'Cybersecurity',
    tagline: 'SOC 2, ISO 27001 & vCISO readiness for B2B SaaS',
    name: 'Northline Cyber Advisory',
    description:
      'Northline helps mid-market B2B software companies turn messy security questionnaires and stalled enterprise deals into repeatable trust programs. Led by former security architects, we bridge the gap between engineering reality and auditor expectations—building pragmatic controls that protect customer data without slowing down weekly product releases.',
    services:
      'SOC 2 Type I/II and ISO 27001 readiness programs; fractional vCISO leadership and board-level risk reporting; vendor security questionnaire playbooks for sales teams; cloud security posture reviews (AWS, GCP, Azure); incident response tabletop exercises; annual penetration-test scoping and remediation tracking.',
    target_customer:
      'CTOs, Heads of Engineering, CISOs, and COOs at Series A-C B2B SaaS companies (40-250 employees) selling into regulated enterprise, healthcare, or financial-services buyers who need audit-ready security documentation before closing six-figure contracts.',
    geography: 'London, Manchester, Dublin, and remote UK/EU',
    tone: 'Calm, authoritative, plain-English',
    cta: 'Happy to share our 1-page SOC 2 scoping checklist if helpful.',
    demoData: {
      segments: [
        {
          name: 'Series A-B SaaS CTOs',
          job_titles: ['CTO', 'VP Engineering', 'Head of Platform'],
          industries: ['B2B SaaS', 'Fintech'],
          company_sizes: ['40-250 employees'],
          search_keywords: ['CTO', 'SOC 2', 'SaaS', 'London'],
          search_queries: ['CTO AND B2B SaaS London'],
          pain_points: ['Enterprise security questionnaires stalling sales cycles (hypothesis)'],
          research_questions: ['Do they maintain a public Trust Center or security page?'],
        },
        {
          name: 'COOs & Compliance Leads',
          job_titles: ['COO', 'Head of Security', 'Compliance Manager'],
          industries: ['Healthtech', 'Enterprise Software'],
          company_sizes: ['50-250 employees'],
          search_keywords: ['ISO 27001', 'vCISO', 'Compliance', 'UK'],
          search_queries: ['COO AND healthtech UK'],
          pain_points: ['Preparing for ISO 27001 without distracting engineering (hypothesis)'],
          research_questions: ['Are they expanding into regulated UK/EU enterprise accounts?'],
        },
      ],
      ideas: [
        {
          title: 'What actually stalls enterprise security reviews',
          hook: 'It is rarely a missing firewall. It is unclear evidence.',
          angle: 'Explain how a clean evidence library cuts questionnaire turnaround.',
          cta: 'Happy to share our 1-page SOC 2 scoping checklist.',
        },
        {
          title: 'Running SOC 2 readiness without slowing weekly deploys',
          hook: 'Security controls fail when they fight engineering habits.',
          angle: 'Practical guardrails for fast-moving SaaS teams.',
          cta: 'How is your team preparing for audit season?',
        },
      ],
      prospects: [
        { full_name: 'Oliver Grant (Demo)', job_title: 'CTO', company: 'MetricFlow SaaS (Fictional)', supplied_notes: 'Recently raised Series A and expanding into UK banks.', segmentIndex: 0, status: 'new' },
        { full_name: 'Hannah Davies (Demo)', job_title: 'VP Engineering', company: 'PulseGrid Cloud (Fictional)', supplied_notes: 'Hiring first security engineer.', segmentIndex: 0, status: 'contacted', contactedDaysAgo: 5 },
        { full_name: 'Liam O’Connor (Demo)', job_title: 'COO', company: 'MedBridge Data (Fictional)', supplied_notes: 'Preparing ISO 27001 roadmap for Dublin office.', segmentIndex: 1, status: 'replied', contactedDaysAgo: 8, repliedDaysAgo: 3 },
        { full_name: 'Priya Menon (Demo)', job_title: 'Head of Platform', company: 'FinStack EU (Fictional)', supplied_notes: 'Requested SOC 2 scoping call.', segmentIndex: 0, status: 'meeting_booked', contactedDaysAgo: 10, repliedDaysAgo: 6, meetingDaysAgo: 2 },
        { full_name: 'George Patel (Demo)', job_title: 'Compliance Lead', company: 'SafeSync Tech (Fictional)', supplied_notes: 'Already completed audit internally.', segmentIndex: 1, status: 'closed' },
      ],
      samplePost: {
        ideaIndex: 0,
        title: 'What actually stalls enterprise security reviews',
        body: 'Most stalled enterprise security reviews do not fail on architecture.\n\nThey stall on documentation.\n\nSales waits on engineering, engineering hunts for policy screenshots, and deals slip into the next quarter.\n\nA calm, reusable evidence library solves 80% of the friction before an auditor ever asks.',
      },
      sampleOutreach: {
        prospectIndex: 0,
        connection_note: 'Hi Oliver, congrats on MetricFlow’s expansion into financial services buyers. Happy to connect on pragmatic SOC 2 readiness for growing engineering teams.',
        opening_message: 'Thanks for connecting, Oliver. As you start working through bank security questionnaires, is SOC 2 Type I on the roadmap this year?',
      },
      followUps: [
        { prospectIndex: 1, dueInDays: -1, note: 'Check in with Hannah on security checklist' },
        { prospectIndex: 2, dueInDays: 2, note: 'Send ISO 27001 timeline overview to Liam' },
      ],
    },
  },
  {
    id: 'kaveri-coldchain',
    category: 'Industrial IoT',
    tagline: 'Real-time temperature & spoilage monitoring for logistics',
    name: 'Kaveri ColdChain Labs',
    description:
      'Kaveri manufactures wireless temperature and humidity sensors paired with an operations dashboard built specifically for perishable freight and cold storage. We replace manual clipboards and post-delivery claims with live excursion alerts, automated compliance logs, and lane-by-lane visibility so QA and logistics managers catch cooling failures before cargo spoils.',
    services:
      'Plug-and-play Bluetooth and cellular temperature loggers; real-time SMS/WhatsApp excursion alerting for reefers and walk-in cold rooms; automated GDP/FSSAI audit-ready compliance reports; warehouse thermal mapping studies; carrier SLA benchmarking dashboards; ERP and WMS webhook integrations.',
    target_customer:
      'VP Supply Chain, Cold-Chain QA Managers, Plant Directors, and Fleet Owners at pharmaceutical distributors, dairy processors, specialty food exporters, and third-party cold-storage operators managing 5-100+ refrigerated vehicles or multi-site warehouses.',
    geography: 'Pune, Hyderabad, Ahmedabad, Chennai, and pan-India',
    tone: 'Direct, operational, evidence-led',
    cta: 'Open to comparing notes on reducing excursion claims on your top lanes.',
    demoData: {
      segments: [
        {
          name: 'Pharma Cold-Chain QA Heads',
          job_titles: ['QA Manager', 'VP Supply Chain', 'Head of Logistics'],
          industries: ['Pharmaceuticals', 'Cold Storage 3PL'],
          company_sizes: ['50-500 employees'],
          search_keywords: ['Cold Chain', 'GDP', 'Pharma Logistics', 'Hyderabad'],
          search_queries: ['QA Manager AND pharma cold chain'],
          pain_points: ['Manual temperature log compilation slows batch release (hypothesis)'],
          research_questions: ['Do they ship temperature-sensitive biologics or vaccines?'],
        },
        {
          name: 'Dairy & Food Fleet Operators',
          job_titles: ['Plant Director', 'Fleet Owner', 'Operations Head'],
          industries: ['Dairy Processing', 'Food Export'],
          company_sizes: ['25-300 employees'],
          search_keywords: ['Reefer Fleet', 'Dairy', 'Cold Storage', 'Pune'],
          search_queries: ['Fleet Owner AND reefer logistics India'],
          pain_points: ['Spoilage discovered only at customer unloading dock (hypothesis)'],
          research_questions: ['Do they run long-haul overnight reefer routes?'],
        },
      ],
      ideas: [
        {
          title: 'Why post-delivery loggers never stop spoilage',
          hook: 'A USB logger tells you why cargo spoiled. It cannot save it.',
          angle: 'Compare passive logs with live excursion alerting.',
          cta: 'Open to comparing notes on your top cold lanes.',
        },
        {
          title: 'Preparing GDP compliance reports in minutes',
          hook: 'Audit week should not mean chasing handwritten clipboards.',
          angle: 'Practical checklist for digitizing cold-room monitoring.',
          cta: 'How are your cold rooms logged today?',
        },
      ],
      prospects: [
        { full_name: 'Mahesh Reddy (Demo)', job_title: 'VP Supply Chain', company: 'BioRoute Pharma (Fictional)', supplied_notes: 'Manages 4 cold hubs near Hyderabad.', segmentIndex: 0, status: 'new' },
        { full_name: 'Sunita Deshpande (Demo)', job_title: 'QA Manager', company: 'Apex ColdStor (Fictional)', supplied_notes: 'Preparing for annual GDP audit.', segmentIndex: 0, status: 'contacted', contactedDaysAgo: 6 },
        { full_name: 'Harish Patel (Demo)', job_title: 'Fleet Owner', company: 'FreshLine Reefers (Fictional)', supplied_notes: 'Operates 28 refrigerated trucks across Gujarat.', segmentIndex: 1, status: 'replied', contactedDaysAgo: 8, repliedDaysAgo: 4 },
        { full_name: 'Rajesh Iyer (Demo)', job_title: 'Plant Director', company: 'CreamPeak Dairy (Fictional)', supplied_notes: 'Interested in live reefer trial.', segmentIndex: 1, status: 'meeting_booked', contactedDaysAgo: 9, repliedDaysAgo: 5, meetingDaysAgo: 1 },
      ],
      samplePost: {
        ideaIndex: 0,
        title: 'Why post-delivery loggers never stop spoilage',
        body: 'A passive USB logger is great for proving a failure happened.\n\nIt cannot prevent one.\n\nWhen reefer temperatures drift at 2 AM, operations teams need an immediate alert—not a PDF report three days later after the claim arrives.',
      },
      sampleOutreach: {
        prospectIndex: 0,
        connection_note: 'Hi Mahesh, would love to connect with fellow supply chain leaders managing cold-chain hubs around Hyderabad.',
        opening_message: 'Thanks for connecting, Mahesh. Are your cold rooms using automated excursion alerts today, or still compiling trip logs manually?',
      },
      followUps: [
        { prospectIndex: 1, dueInDays: -2, note: 'Follow up with Sunita on thermal mapping sheet' },
        { prospectIndex: 3, dueInDays: 3, note: 'Prep sensor trial specs for Rajesh' },
      ],
    },
  },
  {
    id: 'velvetfork',
    category: 'Hospitality Design',
    tagline: 'Turnkey commercial kitchen design & equipment supply',
    name: 'VelvetFork Hospitality Studio',
    description:
      'VelvetFork designs, engineers, and equips high-throughput commercial kitchens for independent restaurant groups, cloud kitchens, and boutique hotels. By uniting culinary workflow planning, MEP coordination, and direct equipment procurement under one roof, we help operators avoid costly construction rework, shorten launch timelines, and lower energy and maintenance costs over five years.',
    services:
      'Front-of-house and back-of-house kitchen layout design; menu-to-equipment capacity modeling; MEP, ventilation, and food-safety drawing packages; direct procurement and factory staging of commercial cooking and refrigeration gear; site supervision, commissioning, and chef handover; preventative maintenance contracts.',
    target_customer:
      'Restaurant founders, F&B directors, hospitality developers, and multi-brand cloud-kitchen operators launching 1-10 new sites, relocating central production kitchens, or retrofitting aging hotel banquet kitchens with tighter labor and energy budgets.',
    geography: 'Dubai, Abu Dhabi, Doha, and Riyadh',
    tone: 'Design-savvy, commercially grounded, warm',
    cta: 'Launching a kitchen this year? Happy to review your floor plan layout.',
    demoData: {
      segments: [
        {
          name: 'Restaurant & F&B Founders',
          job_titles: ['Restaurant Founder', 'F&B Director', 'Managing Partner'],
          industries: ['Restaurants', 'Boutique Hotels'],
          company_sizes: ['15-200 employees'],
          search_keywords: ['F&B Director', 'Dubai', 'Restaurant Launch', 'Hospitality'],
          search_queries: ['F&B Director AND hospitality Dubai'],
          pain_points: ['Kitchen layout rework delaying opening dates (hypothesis)'],
          research_questions: ['Have they announced a new venue opening in the Gulf?'],
        },
        {
          name: 'Cloud Kitchen Operators',
          job_titles: ['Head of Operations', 'Central Kitchen Lead'],
          industries: ['Cloud Kitchens', 'Food Delivery'],
          company_sizes: ['20-150 employees'],
          search_keywords: ['Cloud Kitchen', 'Central Kitchen', 'Riyadh', 'Doha'],
          search_queries: ['Operations AND cloud kitchen UAE'],
          pain_points: ['High energy cost and poor station ergonomics (hypothesis)'],
          research_questions: ['Are they expanding multi-brand delivery hubs?'],
        },
      ],
      ideas: [
        {
          title: 'The floor-plan mistake that adds weeks to opening day',
          hook: 'Ordering equipment before locking MEP drawings always costs twice.',
          angle: 'Walk through the right design-to-procurement sequence.',
          cta: 'Launching a kitchen this year? Happy to review your layout.',
        },
        {
          title: 'Designing high-output kitchens for smaller teams',
          hook: 'Steps saved on the line compound on every dinner service.',
          angle: 'Simple workflow zones for faster ticket times.',
          cta: 'What bottleneck slows your peak service most?',
        },
      ],
      prospects: [
        { full_name: 'Tariq Haddad (Demo)', job_title: 'F&B Director', company: 'CedarTable Group (Fictional)', supplied_notes: 'Opening two dining venues in Dubai Marina.', segmentIndex: 0, status: 'new' },
        { full_name: 'Aisha Al-Harbi (Demo)', job_title: 'Head of Operations', company: 'QuickPlate Hubs (Fictional)', supplied_notes: 'Scaling central kitchen in Riyadh.', segmentIndex: 1, status: 'contacted', contactedDaysAgo: 4 },
        { full_name: 'Marco Bellini (Demo)', job_title: 'Managing Partner', company: 'CasaVero Dining (Fictional)', supplied_notes: 'Requested layout review for new bistro.', segmentIndex: 0, status: 'replied', contactedDaysAgo: 7, repliedDaysAgo: 3 },
        { full_name: 'Layla Mansour (Demo)', job_title: 'Hospitality Developer', company: 'Oasis Suites (Fictional)', supplied_notes: 'Booked banquet kitchen retrofit call.', segmentIndex: 0, status: 'meeting_booked', contactedDaysAgo: 10, repliedDaysAgo: 6, meetingDaysAgo: 2 },
      ],
      samplePost: {
        ideaIndex: 0,
        title: 'The floor-plan mistake that adds weeks to opening day',
        body: 'In commercial kitchen builds, the most expensive delays start on paper.\n\nOrdering cooking gear before ventilation, drainage, and power loads are aligned leads to rushed site changes.\n\nLock menu capacity → layout flow → MEP drawings → procurement, in that order.',
      },
      sampleOutreach: {
        prospectIndex: 0,
        connection_note: 'Hi Tariq, saw CedarTable is expanding in Dubai Marina. Would love to connect and share notes on smooth kitchen launches.',
        opening_message: 'Thanks for connecting, Tariq. Are your MEP and kitchen layouts locked for the new sites yet?',
      },
      followUps: [
        { prospectIndex: 1, dueInDays: -1, note: 'Follow up with Aisha on central kitchen capacity' },
        { prospectIndex: 2, dueInDays: 2, note: 'Send floor plan checklist to Marco' },
      ],
    },
  },
  {
    id: 'heliogrid-talent',
    category: 'Executive Search',
    tagline: 'Specialist leadership hiring for climate & energy teams',
    name: 'HelioGrid Talent Partners',
    description:
      'HelioGrid is a retained executive search firm dedicated solely to climate tech, grid-scale storage, and industrial decarbonization companies. Rather than recycling generic recruiter slates, our research team maps adjacent energy, automotive, and infrastructure operators to help founders and investors land rare commercial, project-finance, and engineering leaders.',
    services:
      'Retained C-suite and VP searches (VP Commercial, Head of Project Development, VP Manufacturing, Chief Engineer); compensation benchmarking and equity structuring for early-stage hardware/energy teams; diversity-focused market mapping across climate sub-sectors; board and operating-advisor introductions; structured reference checks.',
    target_customer:
      'Founders, CEOs, Talent Partners at climate VC/PE funds, and Chief People Officers at Seed to Series C climate-tech, battery, solar, EV-infrastructure, and carbon-management companies hiring critical first-time functional leaders.',
    geography: 'Austin, Denver, Boston, and remote United States',
    tone: 'Insightful, human, relationship-first',
    cta: 'Happy to share compensation benchmarks for your next key energy hire.',
    demoData: {
      segments: [
        {
          name: 'Climate-Tech Founders & CEOs',
          job_titles: ['CEO', 'Co-Founder', 'Chief People Officer'],
          industries: ['Grid Storage', 'EV Infrastructure', 'Solar'],
          company_sizes: ['20-250 employees'],
          search_keywords: ['Climate Tech', 'Battery', 'VP Commercial', 'Austin'],
          search_queries: ['CEO AND grid storage OR battery'],
          pain_points: ['First commercial leadership hire takes 6+ months (hypothesis)'],
          research_questions: ['Are they scaling from pilot plants to commercial deployments?'],
        },
        {
          name: 'Climate VC Talent Partners',
          job_titles: ['Talent Partner', 'Operating Partner'],
          industries: ['Venture Capital', 'Private Equity'],
          company_sizes: ['10-100 employees'],
          search_keywords: ['Talent Partner', 'Climate VC', 'Boston', 'Denver'],
          search_queries: ['Talent Partner AND climate venture'],
          pain_points: ['Portfolio founders need adjacent industrial operators (hypothesis)'],
          research_questions: ['Do they share open portfolio leadership searches publicly?'],
        },
      ],
      ideas: [
        {
          title: 'Why your first VP Commercial should come from adjacent infra',
          hook: 'Pure-play climate talent is scarce—adjacent operators often scale faster.',
          angle: 'Map transferable project-finance and utility sales experience.',
          cta: 'Happy to share comp benchmarks for your next hire.',
        },
        {
          title: 'Structuring equity for hardware leadership roles',
          hook: 'Software comp bands do not translate cleanly to manufacturing leaders.',
          angle: 'Balanced base, milestone bonus, and equity expectations.',
          cta: 'What role has been hardest to scope this year?',
        },
      ],
      prospects: [
        { full_name: 'Claire Bennett (Demo)', job_title: 'CEO', company: 'VoltNest Storage (Fictional)', supplied_notes: 'Scaling battery pack manufacturing near Austin.', segmentIndex: 0, status: 'new' },
        { full_name: 'Nathan Cole (Demo)', job_title: 'Chief People Officer', company: 'SunArc Grid (Fictional)', supplied_notes: 'Hiring VP Project Development.', segmentIndex: 0, status: 'contacted', contactedDaysAgo: 5 },
        { full_name: 'Maya Lin (Demo)', job_title: 'Talent Partner', company: 'GreenPeak Ventures (Fictional)', supplied_notes: 'Supports 14 climate-tech portfolio teams.', segmentIndex: 1, status: 'replied', contactedDaysAgo: 8, repliedDaysAgo: 3 },
        { full_name: 'Owen Carter (Demo)', job_title: 'Co-Founder', company: 'CarbonShift Labs (Fictional)', supplied_notes: 'Scheduled search scoping call.', segmentIndex: 0, status: 'meeting_booked', contactedDaysAgo: 9, repliedDaysAgo: 5, meetingDaysAgo: 1 },
      ],
      samplePost: {
        ideaIndex: 0,
        title: 'Why your first VP Commercial should come from adjacent infra',
        body: 'Climate startups often search inside the same tiny pool for commercial leaders.\n\nYet the strongest operators frequently come from adjacent power, EPC, and industrial sectors—bringing deep buyer relationships and project-finance fluency from day one.',
      },
      sampleOutreach: {
        prospectIndex: 0,
        connection_note: 'Hi Claire, following VoltNest’s growth in Austin. Always glad to connect with climate hardware founders building commercial teams.',
        opening_message: 'Thanks for connecting, Claire. As you ramp production, are you scoping any VP-level manufacturing or commercial hires?',
      },
      followUps: [
        { prospectIndex: 1, dueInDays: -1, note: 'Check in with Nathan on VP Development profile' },
        { prospectIndex: 2, dueInDays: 2, note: 'Share comp benchmark summary with Maya' },
      ],
    },
  },
];

export function getBusinessExampleById(id: string): BusinessProfileExample | undefined {
  return BUSINESS_PROFILE_EXAMPLES.find((e) => e.id === id);
}
