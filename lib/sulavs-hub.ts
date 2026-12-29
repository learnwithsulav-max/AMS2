export type HubLanguage = 'ne' | 'en';

export type HubCategory = {
  id: string;
  icon: string;
  name: { ne: string; en: string };
  services: { ne: string; en: string; live?: boolean; statusSlugs?: readonly string[] }[];
};

export type HubAvailabilityStatus =
  | 'ACTIVE'
  | 'COMING_SOON'
  | 'DISABLED'
  | 'PARTIAL'
  | 'UNCONFIRMED'
  | 'UNAVAILABLE';

export type HubServiceStatusMap = Record<string, string> | null;

export const HUB_CATEGORIES: HubCategory[] = [
  { id: 'insurance', icon: 'shield', name: { ne: 'विमा, वित्त तथा सल्लाह', en: 'Insurance, Finance & Advisory' }, services: [
    { ne: 'जीवन तथा गैर-जीवन बिमा', en: 'Life/non-life insurance', statusSlugs: ['insurance-financial'] },
    { ne: 'पोलिसी व्यवस्थापन', en: 'Policy management', statusSlugs: ['insurance-financial'] },
    { ne: 'दाबी सहयोग', en: 'Claims assistance', statusSlugs: ['insurance-financial'] },
    { ne: 'Learn With Sulav', en: 'Learn With Sulav', live: true },
    { ne: 'कर/PAN/VAT/लेखा परीक्षण', en: 'Tax/PAN/VAT/audit' },
    { ne: 'ऋण कागजात', en: 'Loan documentation' },
  ] },
  { id: 'government', icon: 'building', name: { ne: 'सरकारी, कानुनी तथा कागजात', en: 'Government, Legal & Documentation' }, services: [
    { ne: 'सवारी चालक अनुमति', en: 'Driving licence' }, { ne: 'ब्लुबुक', en: 'Bluebook' },
    { ne: 'कम्पनी दर्ता', en: 'Company registration' }, { ne: 'जग्गा सेवा', en: 'Land services' },
    { ne: 'NID/राहदानी/ पुलिस रिपोर्ट', en: 'NID/passport/police report' }, { ne: 'नोटरी, अनुवाद, मान्यता', en: 'Notary, translation, attestation' },
  ] },
  { id: 'real-estate', icon: 'home', name: { ne: 'घरजग्गा, भाडा तथा निर्माण', en: 'Real Estate, Rental & Construction' }, services: [
    { ne: 'घरजग्गा खरिद/बिक्री', en: 'Buy/sell' }, { ne: 'भाडा', en: 'Rentals' },
    { ne: 'घर नक्शा पास', en: 'House map approval' }, { ne: 'भास्तु', en: 'Vastu' },
    { ne: 'थ्रीडी डिजाइन', en: '3D design' }, { ne: 'इंटेरियर तथा निर्माण', en: 'Interior and construction' },
  ] },
  { id: 'household', icon: 'tools', name: { ne: 'घरायसी सेवा तथा मर्मत', en: 'Household, Repair & Maintenance' }, services: [
    { ne: 'विद्युत/प्लम्बिङ', en: 'Electrical/plumbing', statusSlugs: ['electrician', 'plumber'] }, { ne: 'उपकरण मर्मत', en: 'Appliance repair', statusSlugs: ['ac-appliance-repair'] },
    { ne: 'रङरोगन/सुतार', en: 'Painting/carpentry' }, { ne: 'सफाई/कीरा नियन्त्रण', en: 'Cleaning/pest control', statusSlugs: ['cleaning-pest-control'] },
    { ne: 'हेरचाहकर्ता', en: 'Caregivers' }, { ne: 'प्याकर्स एण्ड मूभर्स', en: 'Packers & movers' },
  ] },
  { id: 'grocery', icon: 'basket', name: { ne: 'किराना, जरूरी सामान तथा काम', en: 'Grocery, Essentials & Errands' }, services: [
    { ne: 'खाद्य/तरकारी/मासु/दूध', en: 'Food/vegetable/meat/dairy delivery' }, { ne: 'ग्यास/पानी', en: 'Gas/water jar' },
    { ne: 'फार्मेसी', en: 'Pharmacy' }, { ne: 'कुरियर', en: 'Courier' },
    { ne: 'बिल भुक्तानी', en: 'Bill payment' }, { ne: 'उपहार', en: 'Gifts' },
  ] },
  { id: 'travel', icon: 'plane', name: { ne: 'यात्रा, आतिथ्य तथा इमिग्रेसन', en: 'Travel, Hospitality & Immigration' }, services: [
    { ne: 'विमान/बस', en: 'Flights/bus', statusSlugs: ['travel-documentation'] }, { ne: 'सवारी भाडा', en: 'Vehicle rental', statusSlugs: ['travel-documentation'] },
    { ne: 'होटेल', en: 'Hotels', statusSlugs: ['travel-documentation'] }, { ne: 'भ्रमण', en: 'Tours', statusSlugs: ['travel-documentation'] }, { ne: 'भिसा', en: 'Visa', statusSlugs: ['travel-documentation'] }, { ne: 'दूतावास कागजात/NOC', en: 'Embassy docs/NOC', statusSlugs: ['travel-documentation'] },
  ] },
  { id: 'technology', icon: 'chip', name: { ne: 'प्रविधि, IT तथा डिजिटल', en: 'Technology, IT & Digital' }, services: [
    { ne: 'वेबसाइट/एप', en: 'Websites/apps', statusSlugs: ['it-cctv-digital'] }, { ne: 'डिजिटल मार्केटिङ', en: 'Digital marketing', statusSlugs: ['it-cctv-digital'] },
    { ne: 'डिजाइन/भिडियो सम्पादन', en: 'Design/video editing', statusSlugs: ['it-cctv-digital'] }, { ne: 'PC/प्रिन्टर मर्मत', en: 'PC/printer repair', statusSlugs: ['it-cctv-digital'] },
    { ne: 'CCTV', en: 'CCTV', statusSlugs: ['it-cctv-digital'] }, { ne: 'Wi-Fi', en: 'Wi-Fi', statusSlugs: ['it-cctv-digital'] },
  ] },
  { id: 'education', icon: 'book', name: { ne: 'शिक्षा, स्वास्थ्य तथा जीवनशैली', en: 'Education, Health & Lifestyle' }, services: [
    { ne: 'लोक सेवा/बिमा/भाषा तयारी', en: 'Lok Sewa/insurance/language prep' }, { ne: 'ट्यूशन', en: 'Tuition' },
    { ne: 'CV/रोजगार', en: 'CV/job placement' }, { ne: 'डाक्टर/ल्याब/फिजियो', en: 'Doctor/lab/physio' },
    { ne: 'कार्यक्रम/भोज', en: 'Events/catering' }, { ne: 'फोटोग्राफी', en: 'Photography' },
  ] },
  { id: 'automobile', icon: 'car', name: { ne: 'सवारी तथा मर्मत', en: 'Automobile & Vehicle Care' }, services: [
    { ne: 'पुराना सवारी खरिद/बिक्री/जाँच', en: 'Second-hand buy/sell/inspection' }, { ne: 'सेवा/मर्मत', en: 'Servicing/repair' },
    { ne: 'डिटेलिङ', en: 'Detailing' }, { ne: 'टोइङ', en: 'Towing' },
  ] },
  { id: 'agriculture', icon: 'leaf', name: { ne: 'कृषि, घरपालुवा तथा बगैंचा', en: 'Agriculture, Pets & Gardening' }, services: [
    { ne: 'घरपालुवा हेरचाह', en: 'Pet care' }, { ne: 'पशुचिकित्सा', en: 'Veterinary' },
    { ne: 'छतमा खेती', en: 'Rooftop farming' }, { ne: 'बिरुवा/माटो परीक्षण', en: 'Plants/soil testing' },
  ] },
  { id: 'nri', icon: 'globe', name: { ne: 'NRN तथा प्रवासी सेवा', en: 'NRN & Diaspora Services' }, services: [
    { ne: 'अभिभावक हेरचाह', en: "Parents' care" }, { ne: 'सम्पत्ति व्यवस्थापन', en: 'Property management' },
    { ne: 'अधिकारपत्र', en: 'Power of attorney' },
  ] },
  { id: 'b2b', icon: 'briefcase', name: { ne: 'B2B तथा कार्यालय सेवा', en: 'B2B, Corporate & Office Support' }, services: [
    { ne: 'फर्निचर/स्टेसनरी', en: 'Furniture/stationery' }, { ne: 'प्रिन्टर लिज', en: 'Printer lease' },
    { ne: 'HR भर्ना', en: 'HR recruitment' }, { ne: 'कार्गो/कस्टम', en: 'Cargo/customs' },
  ] },
  { id: 'printing', icon: 'printer', name: { ne: 'प्रिन्टिङ, साइनेज तथा ब्रान्डिङ', en: 'Printing, Signage & Branding' }, services: [
    { ne: 'कार्ड/ब्रोसर/बिल बुक', en: 'Cards/brochures/bill books' }, { ne: 'ID कार्ड', en: 'ID cards' },
    { ne: 'टी-शर्ट/मग', en: 'T-shirt/mug' }, { ne: 'फ्लेक्स/थ्रीडी साइनेज', en: 'Flex/3D signboards' }, { ne: 'प्याकेजिङ', en: 'Packaging' },
  ] },
  { id: 'security', icon: 'lock', name: { ne: 'सुरक्षा तथा आपतकालीन', en: 'Security & Emergency' }, services: [
    { ne: 'स्मार्ट लक', en: 'Smart locks' }, { ne: 'आगलागी अलार्म/नियन्त्रण', en: 'Fire alarms/extinguishers' },
    { ne: 'घर अलार्म', en: 'Home alarms' }, { ne: 'सुरक्षा गार्ड', en: 'Guards' },
  ] },
];

export const HUB_CATEGORY_SLUGS = [...new Set(
  HUB_CATEGORIES.flatMap((category) => category.services.flatMap((service) => service.statusSlugs || [])),
)];

export function getHubServiceAvailability(
  service: HubCategory['services'][number],
  statusMap: HubServiceStatusMap,
): HubAvailabilityStatus {
  if (service.live) return 'ACTIVE';
  if (!service.statusSlugs?.length) return 'UNCONFIRMED';
  if (!statusMap) return 'UNAVAILABLE';

  const statuses = service.statusSlugs.map((slug) => statusMap[slug]);
  if (statuses.some((status) => status === undefined)) return 'UNCONFIRMED';
  if (statuses.every((status) => status === 'ACTIVE')) return 'ACTIVE';
  if (statuses.every((status) => status === 'COMING_SOON')) return 'COMING_SOON';
  if (statuses.every((status) => status === 'DISABLED')) return 'DISABLED';
  return 'PARTIAL';
}

export function getHubCategoryAvailability(
  category: HubCategory,
  statusMap: HubServiceStatusMap,
): HubAvailabilityStatus {
  const statuses = category.services.map((service) => getHubServiceAvailability(service, statusMap));
  if (statuses.includes('UNAVAILABLE')) return 'UNAVAILABLE';
  if (statuses.every((status) => status === 'ACTIVE')) return 'ACTIVE';
  if (statuses.every((status) => status === 'COMING_SOON')) return 'COMING_SOON';
  if (statuses.every((status) => status === 'DISABLED')) return 'DISABLED';
  if (statuses.some((status) => status === 'ACTIVE' || status === 'PARTIAL' || status === 'DISABLED')) return 'PARTIAL';
  return 'UNCONFIRMED';
}
