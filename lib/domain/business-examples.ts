export interface BusinessProfileExample {
  id: string;
  category: string;
  tagline: string;
  name: string;
  description: string;
  services: string;
  target_customer: string;
  geography: string;
  tone: string;
  cta: string;
}

export const BUSINESS_PROFILE_EXAMPLES: BusinessProfileExample[] = [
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
  },
  {
    id: 'clearpath-finops',
    category: 'Fractional CFO',
    tagline: 'Cash-flow forecasting & SaaS finance ops for founders',
    name: 'ClearPath FinOps',
    description:
      'ClearPath gives venture-backed and bootstrapped tech founders clean monthly financials, reliable runway models, and board-ready reporting without the overhead of a full-time CFO. We clean up messy chart-of-accounts structures, standardize ARR/MRR cohort tracking, and work directly alongside founders before fundraising, pricing changes, or hiring waves.',
    services:
      'Monthly MIS packs, P&L variance analysis, and 18-month rolling cash-flow forecasts; SaaS KPI architecture (ARR, NRR, CAC payback, burn multiple, gross margin by product); fundraising data-room preparation and investor Q&A support; pricing and packaging scenario modeling; multi-entity consolidation (India/US/Singapore); finance-stack automation.',
    target_customer:
      'CEOs, Co-founders, and Heads of Finance at B2B SaaS, AI, and digital-product companies generating $1M-$15M ARR (15-120 employees) who have outgrown basic bookkeeping and want sharper visibility into unit economics, collections, and hiring affordability.',
    geography: 'Bengaluru, Singapore, San Francisco, and remote APAC',
    tone: 'Analytical, candid, founder-friendly',
    cta: 'Message me if you want a sanity check on your runway model assumptions.',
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
  },
];
