// All copy for the page lives here.

export const BOOKING_URL = 'mailto:contact@buckleydigital.com.au?subject=Book%20a%2015-minute%20call'
export const EMAIL = 'contact@buckleydigital.com.au'

export const nav = {
  links: [
    { label: 'Work', href: '#work' },
    { label: 'Services', href: '#services' },
    { label: 'Process', href: '#process' },
    { label: 'Pricing', href: '#pricing' },
    { label: 'FAQ', href: '#faq' },
  ],
  cta: 'Book a call',
}

export const hero = {
  pill: 'Websites for Australian trades · Since 2020',
  h1: ['Websites that win', 'the next job.'],
  sub: 'We design and build websites and quote tools for kitchens, bathrooms, roofs, solar and everyone in between. Fixed price, from $2,000.',
  primary: 'Book a 15-min call',
  secondary: 'Try the quote tool',
  meta: 'Fixed price · Live in 2–4 weeks · You own it',
}

export const demo = {
  business: 'Your Bathroom Co. · Brisbane',
  note: 'Demo · nothing is sent',
  owner: 'Dan',
  title: 'What will my bathroom cost?',
  jobLabel: 'Job',
  sizeLabel: 'Size',
  finishLabel: 'Finish',
  priceLabel: 'Estimated price, inc. GST',
  cta: 'Get my exact quote',
  formTitle: 'Where should we send it?',
  nameLabel: 'Your name',
  suburbLabel: 'Suburb',
  timingLabel: 'When',
  submit: 'Send my quote request',
  back: 'Back',
  thanks: (name: string) => `Thanks ${name}. Dan will be in touch shortly.`,
  again: 'Price another job',
  leadsLabel: 'Leads',
  empty: 'New enquiries land here.',
  newLead: 'New lead',
  justNow: 'just now',
  sms: (name: string) => `Hi ${name}, it's Dan from Your Bathroom Co. Thanks for the quote request. Are you free for a quick call tomorrow at 10?`,
  smsNote: 'Sent automatically via QuoteLeads · 6s after submit',
  footer: 'Enquiry to reply: 6 seconds.',
  tabs: ['Customer', 'You'] as const,
  jobs: [
    // base + per m² by finish. Example rates only.
    { name: 'Full renovation', base: 9000, perM2: [1800, 2300, 3100] },
    { name: 'Ensuite', base: 7000, perM2: [1500, 1950, 2700] },
    { name: 'Refresh', base: 2500, perM2: [600, 850, 1200] },
  ],
  finishes: ['Budget', 'Mid-range', 'Premium'],
  timings: ['ASAP', 'Within 3 months', 'Just planning'],
  size: { min: 3, max: 15 },
  script: { name: 'Sarah', suburb: 'Paddington', timing: 1, job: 0, size: 8, finish: 1 },
}

export const proof = [
  { value: 2020, from: 2008, format: (n: number) => String(n), label: 'building websites for trades since' },
  { value: 4, from: 0, format: (n: number) => `2–${n}`, label: 'weeks from first call to live site' },
  { value: 100, from: 0, format: (n: number) => `${n}%`, label: 'yours: the site, domain and content' },
]

export const work = {
  h2: 'Live sites, not mockups.',
  label: 'Tap to visit',
  items: [
    { n: '01', name: 'Oztech Bathrooms', trade: 'Bathroom renovations', city: 'Sydney', url: 'https://oztechbathrooms.com.au', host: 'oztechbathrooms.com.au', img: 'images/work-oz-full.webp', w: 800, h: 3333 },
    { n: '02', name: "Stanley's Painting", trade: 'House painting', city: 'Gold Coast', url: 'https://www.stanleyspainting.com.au', host: 'stanleyspainting.com.au', img: 'images/work-sps-full.webp', w: 800, h: 2186 },
    { n: '03', name: 'QuoteLeads', trade: 'Lead generation for trades', city: 'Australia', url: 'https://quoteleads.com.au', host: 'quoteleads.com.au', img: 'images/work-ql-full.webp', w: 800, h: 3333 },
  ],
  visit: 'Visit site',
}

export const services = {
  h2: 'One team, from first sketch to first enquiry.',
  quote: {
    title: 'Quote tools',
    body: 'Cost calculators, colour visualisers and 3D configurators, built on your rates and your jobs.',
    roofLabel: 'Roof',
    trimLabel: 'Gutters',
    before: 'Hold for before',
    link: 'Give the 3D house a spin',
    roof: [
      ['Night sky', '#1f2023'],
      ['Charcoal', '#3b3c3e'],
      ['Basalt', '#6d6e70'],
      ['Pale eucalypt', '#7c8670'],
      ['Heritage red', '#6e2b22'],
      ['Surf white', '#e6e4da'],
    ] as [string, string][],
    trim: [
      ['Match roof', null],
      ['Surf white', '#e6e4da'],
      ['Charcoal', '#3b3c3e'],
      ['Dune', '#b3ae9f'],
    ] as [string, string | null][],
  },
  google: {
    title: 'Google & Maps',
    body: 'Show up when your suburb searches for your trade, with a page for every service and area you cover.',
    query: 'bathroom renovation paddington',
    top: { name: 'Your Bathroom Co.', meta: 'Bathroom renovations · Paddington', snippet: 'Fixed-price bathrooms and ensuites. Get an instant estimate online.' },
  },
  web: {
    title: 'Websites',
    body: 'Fast, phone-first sites that show your best work, with quote forms people actually finish.',
    loaded: 'Loaded in 0.9s',
  },
  leads: {
    title: 'Leads & ads',
    body: 'Need leads too? QuoteLeads runs the ads and follow-up, and plugs straight into your new site.',
    steps: [
      { chip: 'Survey', text: 'One-tap questions qualify the job, budget and timing' },
      { chip: 'Alert', text: 'The full lead lands on your phone the second they submit' },
      { chip: 'CRM', text: 'Every answer saved against the lead, ready to quote' },
      { chip: 'SMS', text: 'A text goes out in your name within seconds and books the call' },
    ],
  },
}

export const process = {
  h2: 'Three steps. No lock-in.',
  body: "You'll know exactly what you're getting and what it costs before anything is built.",
  steps: [
    { n: '01', title: 'A quick call', body: '15 minutes. We look at your site, your Google listing and your local competitors.' },
    { n: '02', title: 'A plan and a fixed price', body: 'What will actually make a difference, and exactly what it costs. No pressure to go ahead.' },
    { n: '03', title: 'Live and working', body: 'We build, test and launch it. Then it brings in enquiries while you work.' },
  ],
}

export const statement = {
  text: 'We turn your best jobs into websites that win the next one.',
  label: 'Buckley Digital · Since 2020',
}

export const pricing = {
  h2: 'Fixed price. Yours to keep.',
  plans: [
    {
      name: 'Website',
      price: 'From $2,000',
      features: ['Phone-first site that shows your best work', 'A page for every service and area', 'Quote forms people finish', 'The site, domain and content are yours'],
      cta: 'Book a call',
      featured: false,
    },
    {
      name: 'Website + quote tool',
      price: 'Fixed quote after the call',
      tag: 'Where most of the work is',
      features: ['Everything in Website', 'A cost calculator, colour visualiser or 3D configurator', 'Built on your own rates'],
      cta: 'Book a call',
      featured: true,
    },
  ],
  note: 'Need ads and lead follow-up as well? QuoteLeads runs those separately, and only if you want it.',
}

export const faq = {
  h2: 'Straight answers.',
  items: [
    { q: 'How much does it cost?', a: "Websites start from $2,000. If your new site wins you one extra $15,000 job a month, that's $180,000 a year. After a quick call you get a fixed price in writing. If you want ads and lead follow-up as well, QuoteLeads runs those separately, and only if you want it." },
    { q: 'How long until I see results?', a: 'Your site goes live in 2 to 4 weeks. Most clients notice more enquiries within the first month or two, and Google rankings keep building over 3 to 6 months.' },
    { q: 'Am I locked into a contract?', a: "No lock-in contracts. Monthly services can be cancelled with 30 days' notice." },
    { q: 'Do I own the website?', a: 'Yes. The site, domain and content are yours. If you ever leave, you take it with you.' },
    { q: 'I already have a website. Can you fix it?', a: "Sometimes a fix is enough, sometimes a rebuild is cheaper in the long run. We'll tell you honestly on the call." },
    { q: 'Where do you work?', a: "Brisbane, Sydney, Melbourne and Australia-wide. Everything happens over the phone and online, so it doesn't matter where you're based." },
  ],
}

export const footer = {
  h2: 'Ready for a busier calendar?',
  body: "Book a 15-minute call. We'll look at your website and Google listing and tell you where jobs are slipping through.",
  cta: 'Book a call',
  cols: [
    { title: 'Contact', links: [{ label: EMAIL, href: `mailto:${EMAIL}` }, { label: 'Book a call', href: BOOKING_URL }] },
    { title: 'Service areas', links: [{ label: 'Brisbane' }, { label: 'Sydney' }, { label: 'Melbourne' }, { label: 'Australia-wide' }] },
    { title: 'Site', links: [{ label: 'Work', href: '#work' }, { label: 'Services', href: '#services' }, { label: 'Process', href: '#process' }, { label: 'FAQ', href: '#faq' }] },
    { title: 'Legal', links: [{ label: 'Privacy policy', href: 'privacy.html' }, { label: 'ABN 83 894 208 171' }] },
  ] as { title: string; links: { label: string; href?: string }[] }[],
  copyright: '© 2026 Buckley Digital',
}
