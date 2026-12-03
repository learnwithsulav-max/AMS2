// Comprehensive list of Nepal Insurance Authority (Nepal Beema Pradhikaran - NIA) regulated entities.

export type InsuranceEntityType = 'regulator' | 'reinsurance' | 'life' | 'non-life' | 'micro';

export interface InsuranceCompany {
  id: string;
  name: string;
  shortName: string;
  type: InsuranceEntityType;
  logo: string;
  website: string;
  isGovt?: boolean;
}

export const NEPALI_REGULATOR_COMPANIES: InsuranceCompany[] = [
  {
    id: 'nia',
    name: 'Nepal Insurance Authority (नेपाल बीमा प्राधिकरण)',
    shortName: 'NIA (Regulator)',
    type: 'regulator',
    logo: '/logos/companies/nia.gov.np.png',
    website: 'https://nia.gov.np',
    isGovt: true,
  },
];

export const NEPALI_REINSURANCE_COMPANIES: InsuranceCompany[] = [
  {
    id: 'nepal_re',
    name: 'Nepal Reinsurance Company Ltd.',
    shortName: 'Nepal Re',
    type: 'reinsurance',
    logo: '/logos/companies/nepalre.com.np.png',
    website: 'https://nepalre.com.np',
    isGovt: true,
  },
  {
    id: 'himalayan_re',
    name: 'Himalayan Reinsurance Ltd.',
    shortName: 'Himalayan Re',
    type: 'reinsurance',
    logo: '/logos/companies/himalayanre.com.svg',
    website: 'https://himalayanre.com',
  },
];

export const NEPALI_LIFE_COMPANIES: InsuranceCompany[] = [
  { id: 'nlic', name: 'Nepal Life Insurance Co. Ltd.', shortName: 'Nepal Life', type: 'life', logo: '/logos/companies/nepallife.com.np.png', website: 'https://nepallife.com.np' },
  { id: 'licn', name: 'Life Insurance Corporation (Nepal) Ltd.', shortName: 'LIC Nepal', type: 'life', logo: '/logos/companies/licnepal.com.np.png', website: 'https://licnepal.com.np' },
  { id: 'national', name: 'National Life Insurance Co. Ltd.', shortName: 'National Life', type: 'life', logo: '/logos/companies/nationallife.com.np.png', website: 'https://nationallife.com.np' },
  { id: 'himalayan', name: 'Himalayan Life Insurance Ltd.', shortName: 'Himalayan Life', type: 'life', logo: '/logos/companies/himalayanlife.com.np.png', website: 'https://himalayanlife.com.np' },
  { id: 'suryajyoti', name: 'SuryaJyoti Life Insurance Co. Ltd.', shortName: 'SuryaJyoti Life', type: 'life', logo: '/logos/companies/suryajyotilife.com.png', website: 'https://suryajyotilife.com' },
  { id: 'asian', name: 'Asian Life Insurance Co. Ltd.', shortName: 'Asian Life', type: 'life', logo: '/logos/companies/asianlife.com.np.webp', website: 'https://asianlife.com.np' },
  { id: 'sanima_reliance', name: 'Sanima Reliance Life Insurance Ltd.', shortName: 'Sanima Reliance', type: 'life', logo: '/logos/companies/sanimareliancelife.com.png', website: 'https://sanimareliancelife.com' },
  { id: 'citizen', name: 'Citizen Life Insurance Co. Ltd.', shortName: 'Citizen Life', type: 'life', logo: '/logos/companies/citizenlifenepal.com.png', website: 'https://citizenlifenepal.com' },
  { id: 'prabhu_mahalaxmi', name: 'Prabhu Mahalaxmi Life Insurance Ltd.', shortName: 'Prabhu Mahalaxmi', type: 'life', logo: '/logos/companies/prabhu-mahalaxmi-life.png', website: 'https://pmlil.com' },
  { id: 'sun_nepal', name: 'Sun Nepal Life Insurance Co. Ltd.', shortName: 'Sun Nepal Life', type: 'life', logo: '/logos/companies/sunlife.com.np.png', website: 'https://sunlife.com.np' },
  { id: 'reliable_nepal', name: 'Reliable Nepal Life Insurance Ltd.', shortName: 'Reliable Nepal', type: 'life', logo: '/logos/companies/reliablelife.com.np.png', website: 'https://reliablelife.com.np' },
  { id: 'ime_life', name: 'IME Life Insurance Co. Ltd.', shortName: 'IME Life', type: 'life', logo: '/logos/companies/imelifeinsurance.com.png', website: 'https://imelifeinsurance.com' },
  { id: 'rbs', name: 'Rastriya Beema Sansthan (RBS)', shortName: 'Beema Sansthan', type: 'life', logo: '/logos/companies/rbs.gov.np.png', website: 'https://rbs.gov.np', isGovt: true },
  { id: 'metlife', name: 'MetLife Nepal (American Life Insurance Co.)', shortName: 'MetLife', type: 'life', logo: '/logos/companies/metlife.com.np.png', website: 'https://metlife.com.np' },
];

export const NEPALI_NON_LIFE_COMPANIES: InsuranceCompany[] = [
  { id: 'shikhar', name: 'Shikhar Insurance Co. Ltd.', shortName: 'Shikhar', type: 'non-life', logo: '/logos/companies/shikharinsurance.com.png', website: 'https://shikharinsurance.com' },
  { id: 'salico', name: 'Sagarmatha Lumbini Insurance Co. Ltd.', shortName: 'SALICO', type: 'non-life', logo: '/logos/companies/salico.com.np.png', website: 'https://salico.com.np' },
  { id: 'siddhartha_premier', name: 'Siddhartha Premier Insurance Ltd.', shortName: 'Siddhartha Premier', type: 'non-life', logo: '/logos/companies/siddharthapremier.com.np.png', website: 'https://siddharthapremier.com.np' },
  { id: 'himalayan_everest', name: 'Himalayan Everest Insurance Ltd.', shortName: 'Himalayan Everest', type: 'non-life', logo: '/logos/companies/hei.com.np.png', website: 'https://hei.com.np' },
  { id: 'neco', name: 'Neco Insurance Ltd.', shortName: 'Neco', type: 'non-life', logo: '/logos/companies/neco.com.np.png', website: 'https://neco.com.np' },
  { id: 'united_ajod', name: 'United Ajod Insurance Ltd.', shortName: 'United Ajod', type: 'non-life', logo: '/logos/companies/unitedajodinsurance.com.png', website: 'https://unitedajodinsurance.com' },
  { id: 'sanima_gic', name: 'Sanima GIC Insurance Ltd.', shortName: 'Sanima GIC', type: 'non-life', logo: '/logos/companies/sgic.com.np.png', website: 'https://sgic.com.np' },
  { id: 'igi_prudential', name: 'IGI Prudential Insurance Ltd.', shortName: 'IGI Prudential', type: 'non-life', logo: '/logos/companies/igiprudential.com.svg', website: 'https://igiprudential.com' },
  { id: 'nlg', name: 'NLG Insurance Co. Ltd.', shortName: 'NLG', type: 'non-life', logo: '/logos/companies/nlgi.com.np.png', website: 'https://nlgi.com.np' },
  { id: 'rbcl', name: 'Rastriya Beema Company Ltd. (RBCL)', shortName: 'Rastriya Beema Co', type: 'non-life', logo: '/logos/companies/rastriya-beema-company.png', website: 'https://rbcl.gov.np', isGovt: true },
  { id: 'nepal_insurance', name: 'Nepal Insurance Co. Ltd.', shortName: 'Nepal Insurance', type: 'non-life', logo: '/logos/companies/en.nepalinsurance.com.png', website: 'https://nepalinsurance.com/' },
  { id: 'prabhu_insurance', name: 'Prabhu Insurance Ltd.', shortName: 'Prabhu Insurance', type: 'non-life', logo: '/logos/companies/prabhuinsurance.com.png', website: 'https://prabhuinsurance.com' },
  { id: 'oriental', name: 'The Oriental Insurance Co. Ltd.', shortName: 'Oriental Insurance', type: 'non-life', logo: '/logos/companies/orientalinsurance.com.np.png', website: 'https://orientalinsurance.com.np' },
  { id: 'nic_nepal', name: 'National Insurance Co. Ltd.', shortName: 'National Insurance', type: 'non-life', logo: '/logos/companies/nicnepal.com.np.jpg', website: 'https://nicnepal.com.np' },
];

export const NEPALI_MICRO_COMPANIES: InsuranceCompany[] = [
  { id: 'guardian_micro', name: 'Guardian Micro Life Insurance Ltd.', shortName: 'Guardian Micro', type: 'micro', logo: '/logos/companies/gmli.com.np.jpg', website: 'https://gmli.com.np' },
  { id: 'crest_micro', name: 'Crest Micro Life Insurance Ltd.', shortName: 'Crest Micro', type: 'micro', logo: '/logos/companies/cmli.com.np.png', website: 'https://cmli.com.np' },
  { id: 'liberty_micro', name: 'Liberty Micro Life Insurance Ltd.', shortName: 'Liberty Micro', type: 'micro', logo: '/logos/companies/libertymicrolife.com.png', website: 'https://libertymicrolife.com' },
  { id: 'nepal_micro', name: 'Nepal Micro Insurance Co. Ltd.', shortName: 'Nepal Micro', type: 'micro', logo: '/logos/companies/nepalmicro.com.png', website: 'https://nepalmicro.com' },
  { id: 'protective_micro', name: 'Protective Micro Insurance Ltd.', shortName: 'Protective Micro', type: 'micro', logo: '/logos/companies/protectivemicro.com.svg', website: 'https://protectivemicro.com' },
  { id: 'star_micro', name: 'Star Micro Insurance Co. Ltd.', shortName: 'Star Micro', type: 'micro', logo: '/logos/companies/starmicroinsure.com.png', website: 'https://starmicroinsure.com' },
];

// Policy-issuing insurers (used in agent registration, policy forms, and calculators)
export const ALL_INSURANCE_COMPANIES: InsuranceCompany[] = [
  ...NEPALI_LIFE_COMPANIES,
  ...NEPALI_NON_LIFE_COMPANIES,
  ...NEPALI_MICRO_COMPANIES,
];

// Complete Nepal insurance ecosystem including NIA Regulator & Reinsurers
export const ALL_INSURANCE_ENTITIES: InsuranceCompany[] = [
  ...NEPALI_REGULATOR_COMPANIES,
  ...NEPALI_REINSURANCE_COMPANIES,
  ...ALL_INSURANCE_COMPANIES,
];

export function findInsuranceCompany(nameOrShort?: string | null): InsuranceCompany | undefined {
  if (!nameOrShort) return undefined;
  const query = nameOrShort.trim().toLowerCase();
  if (!query) return undefined;
  return (
    ALL_INSURANCE_ENTITIES.find(
      (c) =>
        c.name.toLowerCase() === query ||
        c.shortName.toLowerCase() === query ||
        c.id.toLowerCase() === query
    ) ||
    ALL_INSURANCE_ENTITIES.find(
      (c) =>
        c.name.toLowerCase().includes(query) ||
        query.includes(c.shortName.toLowerCase())
    )
  );
}

// Popular branches across Nepal for quick autocomplete & manual entry
export const POPULAR_NEPALI_BRANCHES = [
  'Butwal',
  'Kathmandu - New Road',
  'Kathmandu - Putalisadak',
  'Kathmandu - Baneshwor',
  'Lalitpur - Kumaripati',
  'Bhaktapur',
  'Pokhara - New Road',
  'Pokhara - Lakeside',
  'Chitwan - Narayangarh',
  'Biratnagar',
  'Dharan',
  'Itahari',
  'Birtamod',
  'Damak',
  'Nepalgunj',
  'Bhairahawa',
  'Dang - Ghorahi',
  'Dang - Tulsipur',
  'Hetauda',
  'Birgunj',
  'Janakpur',
  'Dhangadhi',
  'Mahendranagar',
  'Surkhet - Birendranagar',
];
