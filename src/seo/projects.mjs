// Destinations, visual direction and filters are independent of translated copy.
export const projectMetadata = {
  'invoiceflow-ui': { tone: 'silver', device: 'invoice', lead: 'dashboard', category: ['dashboard'], featured: true, liveUrl: 'https://invoiceflow-ui.vercel.app/' },
  'luxora-ecommerce': { tone: 'copper', device: 'luxora', lead: 'home', category: ['website'], featured: true, liveUrl: 'https://luxora-ecommerce-template.vercel.app/', githubUrl: null },
  invoxa: { tone: 'sage', device: 'invoxa', lead: 'dashboard', category: ['dashboard'], featured: true, liveUrl: 'https://invoxa-beige.vercel.app/' },
  'aurelia-admin': { tone: 'violet', device: 'aurelia', lead: 'dashboard', category: ['dashboard'], featured: true, liveUrl: 'https://aurelia-admin-five.vercel.app/' },
  'adhyashakti-solar': { tone: 'solar', device: 'solar', lead: 'home', category: ['website'], liveUrl: 'https://adhyashakti-solar.vercel.app/' },
  'shree-krishna-nasta-house': { tone: 'sand', device: 'nasta', lead: 'home', category: ['website'], liveUrl: 'https://www.shreekrishnanastahouse.com/', githubUrl: 'https://github.com/bhavik1094/shreekrishnanastahouse' },
};

// Filename suffix and translation key, in case-study reading order.
export const invoxaViews = [
  ['dashboard', 'dashboard'], ['products-services', 'products'], ['clients', 'clients'],
  ['settings', 'settings'], ['mobile-dashboard', 'mobile'],
];

export const aureliaViews = [['', 'dashboard'], ['users', 'users'], ['orders', 'orders']];

export const nastaViews = [
  ['', 'home'], ['menu', 'menu'], ['party-menu', 'party'], ['story', 'story'], ['packaging', 'packaging'],
];

export const solarViews = [
  ['', 'home'], ['systems', 'systems'], ['comparison', 'comparison'], ['about', 'about'],
  ['site-assessment', 'assessment'], ['rooftop-guide', 'guide'], ['quote-checklist', 'quote'], ['mobile-home', 'mobile'],
];

