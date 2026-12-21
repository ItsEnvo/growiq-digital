export type Offer = {
  id: 'worker' | 'team' | 'website'
  name: string
  audience: string
  setup: string
  monthly: string
  summary: string
  includes: string[]
  lead?: boolean
}

export const OFFERS: Offer[] = [
  {
    id: 'worker',
    name: 'AI Worker',
    audience: 'Businesses with 1 to 20 employees',
    setup: '$2,500 setup',
    monthly: '$997/mo',
    summary: 'A custom AI that does a job you would otherwise hire for.',
    includes: [
      'Answers inbound leads',
      'Follows up until they book or say no',
      'Books appointments',
      'Handles intake and admin',
      'Website and CRM included',
      'Phone, text, web chat or Instagram and Facebook DMs, chosen for where your leads arrive',
    ],
    lead: true,
  },
  {
    id: 'team',
    name: 'AI Team',
    audience: '20+ employees or several departments',
    setup: '$10,000 build',
    monthly: '$1,500/mo',
    summary: 'Coordinated AI agents across intake, sales, ops and support that hand work to each other.',
    includes: [
      'A set of agents designed around your departments',
      'Work passes between agents the way it passes between people',
      'Scoped and built with your team on a call',
    ],
  },
  {
    id: 'website',
    name: 'Website + Care Plan',
    audience: 'Any service business',
    setup: '$1,500 build',
    monthly: '$197/mo',
    summary: 'A conversion-focused site that captures every lead, kept running for you.',
    includes: [
      'Conversion-focused design',
      'Lead capture wired into a CRM',
      'Hosting, maintenance and support',
      'Care plan included by default',
    ],
  },
]

export const CLIENTS = [
  {
    name: 'VSNY Van Lines',
    url: 'https://vsnyvanlines.com',
    img: '/work/vsny.jpg',
    built: 'Full site rebuild with quote requests wired straight into the CRM their sales team works from.',
    study: '/case-studies/vsny-van-lines',
  },
  {
    name: 'All On Deck Crew',
    url: 'https://allondeckcrew.com',
    img: '/work/allondeck.jpg',
    built: 'Website plus an admin portal for managing applicants in one place.',
    study: '/case-studies/all-on-deck-crew',
  },
  {
    name: 'Plugged Worldwide',
    url: 'https://pluggedworldwide.com',
    img: '/work/plugged.jpg',
    built: 'Online boutique storefront.',
  },
  {
    name: "Angie's Aesthetic",
    url: 'https://angiesaesthetic.com',
    img: '/work/angies.jpg',
    built: 'Brand website for an aesthetics practice.',
  },
  {
    name: 'Ana Vega Legacy Assisted Living',
    url: 'https://anavegalegacyalh.com',
    img: '/work/anavega.jpg',
    built: 'Website for an assisted living home.',
  },
  {
    name: 'House of Aura',
    url: 'https://houseofaura.casa',
    img: '/work/houseofaura.jpg',
    built: 'Salon website with online booking pulled live from Square.',
  },
  {
    name: 'Aurapex Rentals',
    url: 'https://aurapexrentals.com',
    img: '/work/aurapex.jpg',
    built: 'Luxury rentals site with a full-screen scroll fly-through across cars, yachts and villas.',
  },
  {
    name: 'itsenvo',
    url: 'https://www.itsenvo.com',
    img: '/work/itsenvo.jpg',
    built: 'Portfolio site for a recording, mixing and video studio.',
  },
  {
    name: 'PhantomLabsAI',
    url: 'https://phantomlabsai.com',
    img: '/work/phantomlabs.jpg',
    built: 'Trading software platform with member accounts, applications and a customer dashboard.',
  },
  {
    name: 'Vaulted Music Group',
    url: 'https://vaultedmusicgroup.com',
    img: '/work/vaulted.jpg',
    built: 'Website for an independent Miami music company, with a talent roster and services.',
  },
  {
    name: 'Angelina Lucii',
    url: 'https://angelinalucii.com',
    img: '/work/angelina.jpg',
    built: 'Creator portfolio with results, rates and a downloadable media kit.',
  },
]