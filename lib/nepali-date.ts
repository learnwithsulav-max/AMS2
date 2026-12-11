// Nepali Bikram Sambat (BS) Calendar, Date Converter & Dynamic Greetings Engine

export const NEPALI_MONTHS_NE = [
  'बैशाख', 'जेठ', 'असार', 'साउन', 'भदौ', 'असोज',
  'कात्तिक', 'मंसिर', 'पुस', 'माघ', 'फागुन', 'चैत'
];

export const NEPALI_MONTHS_EN = [
  'Baisakh', 'Jestha', 'Ashadh', 'Shrawan', 'Bhadra', 'Ashwin',
  'Kartik', 'Mangsir', 'Poush', 'Magh', 'Falgun', 'Chaitra'
];

export const NEPALI_DAYS_NE = [
  'आइतबार', 'सोमबार', 'मंगलबार', 'बुधबार', 'बिहीबार', 'शुक्रबार', 'शनिबार'
];

export const NEPALI_DIGITS = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];

export function toNepaliNumber(num: number | string): string {
  return String(num).replace(/[0-9]/g, (d) => NEPALI_DIGITS[parseInt(d, 10)]);
}

// Days in each month for BS years 2075 through 2085 (official Nepal calendar)
const BS_CALENDAR_DATA: Record<number, number[]> = {
  2075: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2076: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30],
  2077: [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  2078: [31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30],
  2079: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2080: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30],
  2081: [31, 31, 32, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  2082: [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 30],
  2083: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2084: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30],
  2085: [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
};

// Anchor reference: 2081 Baisakh 1 = 2024 April 13
const ANCHOR_BS_YEAR = 2081;
const ANCHOR_AD_DATE = new Date(2024, 3, 13); // month is 0-indexed: 3 = April

export function getNepalDateKey(inputDate: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kathmandu',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(inputDate);
  const year = parts.find((part) => part.type === 'year')?.value || '2000';
  const month = parts.find((part) => part.type === 'month')?.value || '01';
  const day = parts.find((part) => part.type === 'day')?.value || '01';
  return `${year}-${month}-${day}`;
}

export interface BsDate {
  year: number;
  month: number; // 1-12
  day: number;
  monthNameEn: string;
  monthNameNe: string;
  dayNameNe: string;
  formattedBs: string;
  formattedBsNe: string;
}

export function adToBs(inputDate?: Date | string): BsDate {
  const dateKey = typeof inputDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(inputDate)
    ? inputDate
    : getNepalDateKey(inputDate instanceof Date ? inputDate : undefined);
  const [year, month, day] = dateKey.split('-').map(Number);
  const ad = new Date(year, month - 1, day);
  const utcAd = new Date(ad.getFullYear(), ad.getMonth(), ad.getDate());
  const utcAnchor = new Date(ANCHOR_AD_DATE.getFullYear(), ANCHOR_AD_DATE.getMonth(), ANCHOR_AD_DATE.getDate());

  let diffDays = Math.round((utcAd.getTime() - utcAnchor.getTime()) / (1000 * 60 * 60 * 24));

  let currentYear = ANCHOR_BS_YEAR;
  let currentMonth = 0; // 0-indexed month
  let currentDay = 1;

  if (diffDays >= 0) {
    while (diffDays > 0) {
      const yearDays = BS_CALENDAR_DATA[currentYear] || [31, 31, 32, 31, 31, 30, 30, 30, 29, 30, 29, 30];
      const daysInMonth = yearDays[currentMonth];

      if (diffDays >= daysInMonth) {
        diffDays -= daysInMonth;
        currentMonth++;
        if (currentMonth >= 12) {
          currentMonth = 0;
          currentYear++;
        }
      } else {
        currentDay += diffDays;
        diffDays = 0;
      }
    }
  } else {
    // Before anchor date
    while (diffDays < 0) {
      currentMonth--;
      if (currentMonth < 0) {
        currentMonth = 11;
        currentYear--;
      }
      const yearDays = BS_CALENDAR_DATA[currentYear] || [31, 31, 32, 31, 31, 30, 30, 30, 29, 30, 29, 30];
      const daysInMonth = yearDays[currentMonth];

      if (Math.abs(diffDays) >= daysInMonth) {
        diffDays += daysInMonth;
      } else {
        currentDay = daysInMonth + diffDays + 1;
        diffDays = 0;
      }
    }
  }

  const monthIdx = currentMonth;
  const month1Idx = currentMonth + 1;
  const dayNameNe = NEPALI_DAYS_NE[ad.getDay()];
  const formattedBs = `${currentYear}-${String(month1Idx).padStart(2, '0')}-${String(currentDay).padStart(2, '0')}`;
  const formattedBsNe = `${toNepaliNumber(currentYear)} ${NEPALI_MONTHS_NE[monthIdx]} ${toNepaliNumber(currentDay)}, ${dayNameNe}`;

  return {
    year: currentYear,
    month: month1Idx,
    day: currentDay,
    monthNameEn: NEPALI_MONTHS_EN[monthIdx],
    monthNameNe: NEPALI_MONTHS_NE[monthIdx],
    dayNameNe,
    formattedBs,
    formattedBsNe,
  };
}

export function bsToAd(year: number, month: number, day: number): Date {
  let targetYear = Number(year);
  let targetMonth = Number(month) - 1; // 0-indexed
  let targetDay = Number(day);

  let currentYear = ANCHOR_BS_YEAR;
  let currentMonth = 0;
  let totalDays = 0;

  if (targetYear >= ANCHOR_BS_YEAR) {
    while (currentYear < targetYear || (currentYear === targetYear && currentMonth < targetMonth)) {
      const yearDays = BS_CALENDAR_DATA[currentYear] || [31, 31, 32, 31, 31, 30, 30, 30, 29, 30, 29, 30];
      totalDays += yearDays[currentMonth];
      currentMonth++;
      if (currentMonth >= 12) {
        currentMonth = 0;
        currentYear++;
      }
    }
    totalDays += (targetDay - 1);
  } else {
    while (currentYear > targetYear || (currentYear === targetYear && currentMonth > targetMonth)) {
      currentMonth--;
      if (currentMonth < 0) {
        currentMonth = 11;
        currentYear--;
      }
      const yearDays = BS_CALENDAR_DATA[currentYear] || [31, 31, 32, 31, 31, 30, 30, 30, 29, 30, 29, 30];
      totalDays -= yearDays[currentMonth];
    }
    totalDays += (targetDay - 1);
  }

  const res = new Date(ANCHOR_AD_DATE);
  res.setDate(res.getDate() + totalDays);
  return res;
}

// Insurance Underwriting Age Calculation (Calculates age in completed years or nearest birthday)
export function calculateInsuranceAge(dobAd: Date | string, referenceDate: Date | string = new Date()): {
  completedAge: number;
  nearestAge: number;
} {
  const birth = new Date(dobAd);
  const ref = new Date(referenceDate);

  let age = ref.getFullYear() - birth.getFullYear();
  const m = ref.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && ref.getDate() < birth.getDate())) {
    age--;
  }

  // Nearest birthday: if elapsed months >= 6, add 1
  const birthdayThisYear = new Date(ref.getFullYear(), birth.getMonth(), birth.getDate());
  const diffTime = Math.abs(ref.getTime() - birthdayThisYear.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  const nearestAge = diffDays > 182 ? age + 1 : age;

  return {
    completedAge: Math.max(0, age),
    nearestAge: Math.max(0, nearestAge),
  };
}

// Special Day / Festival / Occasion Greetings Engine
export interface NepalGreeting {
  title: string;
  occasion: string;
  message: string;
  badge: string;
  isSpecialDay: boolean;
}

export function getTodayGreeting(adDate?: Date): NepalGreeting {
  const bs = adToBs(getNepalDateKey(adDate));
  const m = bs.month; // 1 to 12
  const d = bs.day;

  // Key Nepal Occasions by BS Month & Day
  if (m === 1 && d === 1) {
    return {
      title: 'नयाँ वर्षको हार्दिक मंगलमय शुभकामना!',
      occasion: 'नव वर्ष (Baisakh 1)',
      message: `विक्रम संवत् ${toNepaliNumber(bs.year)} को हार्दिक मंगलमय शुभकामना! नयाँ वर्षले तपाईंको बिमा व्यवसायमा नयाँ उचाइ, समृद्धि र सफलता ल्याओस्।`,
      badge: 'नव वर्ष विशेष',
      isSpecialDay: true,
    };
  }

  if (m === 6 && d === 3) {
    return {
      title: 'राष्ट्रिय संविधान दिवसको शुभकामना!',
      occasion: 'संविधान दिवस (Asoj 3)',
      message: 'नेपालको राष्ट्रिय संविधान दिवसको हार्दिक शुभकामना! सबल, सुरक्षित र समृद्ध नेपाल निर्माणमा बिमा सुरक्षाको महत्वपूर्ण भूमिका छ।',
      badge: 'राष्ट्रिय दिवस',
      isSpecialDay: true,
    };
  }

  if (m === 6 && d >= 24 && d <= 30) {
    return {
      title: 'बडा दशैंको हार्दिक मंगलमय शुभकामना!',
      occasion: 'बडा दशैं / विजयादशमी',
      message: 'माता दुर्गा भवानीले तपाईं र तपाईंको सम्पूर्ण परिवारमा सुख, शान्ति, सुस्वास्थ्य र बिमा व्यवसायमा प्रगतिको आशिर्वाद प्रदान गरून्।',
      badge: 'बडा दशैं विशेष',
      isSpecialDay: true,
    };
  }

  if (m === 7 && d >= 1 && d <= 5) {
    return {
      title: 'विजयादशमी तथा कोजाग्रत पूर्णिमाको शुभकामना!',
      occasion: 'दशैं उत्सव',
      message: 'विजयादशमीको शुभकामना! तपाईंको बिमा लक्ष्य तथा टिम विस्तारले नयाँ सफलता प्राप्त गरोस्।',
      badge: 'दशैं पावन पर्व',
      isSpecialDay: true,
    };
  }

  if (m === 7 && d >= 12 && d <= 18) {
    return {
      title: 'शुभ दीपावली तथा तिहारको हार्दिक शुभकामना!',
      occasion: 'दीपावली, लक्ष्मीपूजा तथा भाइटीका',
      message: 'दीपावलीको पावन अवसरमा धनधान्यकी देवी महालक्ष्मीले तपाईंको घर-आँगनमा ऐश्वर्य र जीवनमा सुरक्षाको उज्यालो छरून्।',
      badge: 'दीपावली विशेष',
      isSpecialDay: true,
    };
  }

  if (m === 7 && d >= 19 && d <= 23) {
    return {
      title: 'पवित्र छठ पर्वको हार्दिक शुभकामना!',
      occasion: 'छठ पर्व',
      message: 'सूर्यदेव र षष्ठी मैयाको कृपाले सम्पूर्ण परिवारमा सुख, समृद्धि, निरोगिता र कार्य सफलता छाओस्।',
      badge: 'छठ पावन पर्व',
      isSpecialDay: true,
    };
  }

  if (m === 10 && d === 1) {
    return {
      title: 'माघे संक्रान्तिको हार्दिक शुभकामना!',
      occasion: 'माघे संक्रान्ति / मकर संक्रान्ति',
      message: 'तीलको लड्डु, तरुल र चाकुको मिठाससँगै माघे संक्रान्ति तथा माघी पर्वको हार्दिक शुभकामना!',
      badge: 'माघे संक्रान्ति',
      isSpecialDay: true,
    };
  }

  if (m === 11 && d >= 14 && d <= 18) {
    return {
      title: 'महाशिवरात्रिको पावन शुभकामना!',
      occasion: 'महाशिवरात्रि',
      message: 'भगवान् पशुपतिनाथ तथा देवका देव महादेवले समस्त परिवारको कल्याण र दीर्घायु प्रदान गरून्। हर हर महादेव!',
      badge: 'महाशिवरात्रि विशेष',
      isSpecialDay: true,
    };
  }

  if (m === 11 && d >= 28) {
    return {
      title: 'फागु पूर्णिमा (होली) को रङ्गिन शुभकामना!',
      occasion: 'होली पर्व',
      message: 'रङहरूको पावन उत्सव होलीले तपाईंको जीवन र बिमा यात्रामा उमंग, हर्ष र नयाँ उत्साह भरिदेओस्।',
      badge: 'होली विशेष',
      isSpecialDay: true,
    };
  }

  // Daily professional & inspiring greeting for Learn With Sulav agents
  const hour = Number(
    new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Kathmandu',
      hour: 'numeric',
      hour12: false,
    }).format(adDate ?? new Date())
  );
  const timeGreeting = hour < 12 ? 'शुभ बिहानी' : hour < 17 ? 'शुभ दिउँसो' : 'शुभ साँझ';

  return {
    title: `${timeGreeting}! आजको दिन फलदायी रहोस्`,
    occasion: `नेपाली मिति: ${bs.formattedBsNe}`,
    message: 'आज नयाँ बिमा प्रस्ताव छलफल, पोलिसी नवीकरण र सेवाग्राहीसँगको भेटघाटमा उच्च सफलताको हार्दिक शुभकामना। लगनशीलता नै सफलताको मूल आधार हो!',
    badge: 'दैनिक बिमा ऊर्जा',
    isSpecialDay: false,
  };
}

// ============================================================================
// Hamro Patro-Style Panchanga, Tithi, Sunrise/Sunset, Parva & Muhurat Engine
// ============================================================================

const TITHI_NAMES_NE = [
  'प्रतिपदा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पञ्चमी',
  'षष्ठी', 'सप्तमी', 'अष्टमी', 'नवमी', 'दशमी',
  'एकादशी', 'द्वादशी', 'त्रयोदशी', 'चतुर्दशी', 'पूर्णिमा',
];

const NAKSHATRA_NAMES_NE = [
  'अश्विनी', 'भरणी', 'कृत्तिका', 'रोहिणी', 'मृगशिरा', 'आर्द्रा',
  'पुनर्वसु', 'पुष्य', 'आश्लेषा', 'मघा', 'पूर्वफाल्गुनी', 'उत्तरफाल्गुनी',
  'हस्त', 'चित्रा', 'स्वाती', 'विशाखा', 'अनुराधा', 'ज्येष्ठा',
  'मूल', 'पूर्वाषाढा', 'उत्तराषाढा', 'श्रवण', 'धनिष्ठा', 'शतभिषा',
  'पूर्वभाद्रपदा', 'उत्तरभाद्रपदा', 'रेवती',
];

const YOGA_NAMES_NE = [
  'विष्कम्भ', 'प्रीति', 'आयुष्मान्', 'सौभाग्य', 'शोभन', 'अतिगण्ड',
  'सुकर्मा', 'धृति', 'शूल', 'गण्ड', 'वृद्धि', 'ध्रुव',
  'व्याघात', 'हर्षण', 'वज्र', 'सिद्धि', 'व्यतीपात', 'वरीयान्',
  'परिघ', 'शिव', 'सिद्ध', 'साध्य', 'शुभ', 'शुक्ल',
  'ब्रह्म', 'इन्द्र', 'वैधृति',
];

const KARANA_NAMES_NE = [
  'बव', 'बालव', 'कौलव', 'तैतिल', 'गर', 'वणिज', 'विष्टि (भद्रा)',
];

const AD_MONTH_NAMES_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

// Rahu Kaal & Shubha Din Phal by weekday (0 = Sunday .. 6 = Saturday)
const WEEKDAY_PANCHANGA_INFO: Record<number, { rahuKaal: string; shubhaBela: string; dinPhal: string }> = {
  0: { rahuKaal: '०४:३० PM – ०६:०० PM', shubhaBela: '०७:३० AM – ११:३० AM', dinPhal: 'लाभ र स्वास्थ्यका लागि उत्तम' },
  1: { rahuKaal: '०७:३० AM – ०९:०० AM', shubhaBela: '०९:३० AM – ०१:०० PM', dinPhal: 'यात्रा र नयाँ भेटघाटका लागि शुभ' },
  2: { rahuKaal: '०३:०० PM – ०४:३० PM', shubhaBela: '१०:०० AM – ०१:३० PM', dinPhal: 'साहसिक निर्णय र फलोअपका लागि शुभ' },
  3: { rahuKaal: '१२:०० PM – ०१:३० PM', shubhaBela: '०८:०० AM – ११:४५ AM', dinPhal: 'व्यापार, हिसाब र सम्झौताका लागि उत्तम' },
  4: { rahuKaal: '०१:३० PM – ०३:०० PM', shubhaBela: '११:५३ AM – ०१:१२ PM', dinPhal: 'लाभ, अध्ययन र परामर्शका लागि अत्युत्तम' },
  5: { rahuKaal: '१०:३० AM – १२:०० PM', shubhaBela: '०७:०० AM – १०:१५ AM', dinPhal: 'नयाँ पोलिसी र ग्राहक सम्बन्धका लागि शुभ' },
  6: { rahuKaal: '०९:०० AM – १०:३० AM', shubhaBela: '१२:१५ PM – ०३:३० PM', dinPhal: 'समीक्षा र दीर्घकालीन योजनाका लागि उपयुक्त' },
};

const INTERNATIONAL_OBSERVANCES: Record<string, string> = {
  '01-01': 'अन्तर्राष्ट्रिय नयाँ वर्ष',
  '02-04': 'विश्व क्यान्सर दिवस',
  '03-08': 'अन्तर्राष्ट्रिय महिला दिवस',
  '03-22': 'विश्व जल दिवस',
  '04-07': 'विश्व स्वास्थ्य दिवस',
  '05-01': 'अन्तर्राष्ट्रिय श्रमिक दिवस',
  '06-05': 'विश्व वातावरण दिवस',
  '06-21': 'अन्तर्राष्ट्रिय योग दिवस',
  '08-12': 'अन्तर्राष्ट्रिय युवा दिवस',
  '09-08': 'अन्तर्राष्ट्रिय साक्षरता दिवस',
  '10-10': 'विश्व मानसिक स्वास्थ्य दिवस',
  '11-14': 'विश्व मधुमेह दिवस',
  '12-01': 'विश्व एड्स दिवस',
  '12-03': 'अन्तर्राष्ट्रिय अपाङ्ग दिवस',
  '12-10': 'अन्तर्राष्ट्रिय मानव अधिकार दिवस',
};

const BS_PARVA_EVENTS: Record<string, string> = {
  '01-01': 'नव वर्ष आरम्भ',
  '01-11': 'लोकतन्त्र दिवस',
  '02-15': 'गणतन्त्र दिवस',
  '06-03': 'संविधान दिवस',
  '10-01': 'माघे संक्रान्ति / माघी पर्व',
  '11-07': 'प्रजातन्त्र दिवस',
};

function normDeg(deg: number): number {
  const r = deg % 360;
  return r < 0 ? r + 360 : r;
}

function getKathmanduSunTimes(adDate: Date): { sunrise: string; sunset: string } {
  const start = new Date(adDate.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((adDate.getTime() - start.getTime()) / 86400000);
  const latRad = (27.7172 * Math.PI) / 180; // Kathmandu latitude
  const declRad = (23.44 * Math.PI / 180) * Math.sin(((2 * Math.PI) / 365) * (dayOfYear - 81));
  const cosH = -Math.tan(latRad) * Math.tan(declRad);
  const clampedCosH = Math.max(-1, Math.min(1, cosH));
  const halfDayHours = (Math.acos(clampedCosH) * 180 / Math.PI) / 15;
  // Kathmandu longitude 85.324E vs NST 86.25E -> +3.7 min solar noon offset (~12:04 NST)
  const solarNoon = 12.06 - 0.12 * Math.sin(((2 * Math.PI) / 365) * (dayOfYear - 81));
  const fmt = (h: number) => {
    const totalMin = Math.round(h * 60);
    const hh = Math.floor(totalMin / 60);
    const mm = totalMin % 60;
    const suffix = hh >= 12 ? 'PM' : 'AM';
    const h12 = hh % 12 || 12;
    return `${toNepaliNumber(String(h12).padStart(2, '0'))}:${toNepaliNumber(String(mm).padStart(2, '0'))} ${suffix}`;
  };
  return {
    sunrise: fmt(solarNoon - halfDayHours),
    sunset: fmt(solarNoon + halfDayHours),
  };
}

export interface TodayPanchanga {
  bs: BsDate;
  adFormatted: string;
  nepalSambatYear: number;
  nepalSambatNe: string;
  pakshaNe: string;
  tithiNe: string;
  tithiFullNe: string;
  nakshatraNe: string;
  yogaNe: string;
  karanaNe: string;
  sunrise: string;
  sunset: string;
  rahuKaal: string;
  shubhaBela: string;
  dinPhal: string;
  parvaList: string[];
  upcomingEvents: { bsDateNe: string; adDate: string; title: string }[];
}

export function getTodayPanchanga(inputDate?: Date): TodayPanchanga {
  const dateKey = getNepalDateKey(inputDate);
  const [year, month, day] = dateKey.split('-').map(Number);
  const ad = new Date(year, month - 1, day);
  const bs = adToBs(dateKey);

  // Julian centuries from J2000.0 at 06:00 UTC (~11:45 NST)
  const utcNoon = Date.UTC(ad.getFullYear(), ad.getMonth(), ad.getDate(), 6, 0, 0);
  const jd = utcNoon / 86400000 + 2440587.5;
  const T = (jd - 2451545.0) / 36525;

  // Mean longitudes & anomalies (Meeus simplified)
  const D = normDeg(297.8501921 + 445267.1114034 * T); // Moon elongation
  const M = normDeg(357.5291092 + 35999.0502909 * T);  // Sun mean anomaly
  const Mp = normDeg(134.9633964 + 477198.8675055 * T); // Moon mean anomaly
  const Lp = normDeg(218.3164477 + 481267.8812342 * T); // Moon mean longitude

  const toRad = (d: number) => (d * Math.PI) / 180;
  const sunLon = normDeg(
    280.46646 + 36000.76983 * T + 1.914602 * Math.sin(toRad(M)) + 0.019993 * Math.sin(toRad(2 * M))
  );
  const moonLon = normDeg(
    Lp +
      6.288774 * Math.sin(toRad(Mp)) +
      1.274027 * Math.sin(toRad(2 * D - Mp)) +
      0.658314 * Math.sin(toRad(2 * D)) +
      0.213618 * Math.sin(toRad(2 * Mp)) -
      0.185116 * Math.sin(toRad(M))
  );

  // Sidereal (Lahiri ayanamsa ~24.2 deg for 2026)
  const ayanamsa = 23.85 + 0.01397 * (ad.getFullYear() - 2000);
  const siderealMoon = normDeg(moonLon - ayanamsa);
  const siderealSun = normDeg(sunLon - ayanamsa);

  const elongation = normDeg(moonLon - sunLon);
  const tithiIndex = Math.floor(elongation / 12); // 0..29
  const isShukla = tithiIndex < 15;
  const pakshaNe = isShukla ? 'शुक्ल पक्ष' : 'कृष्ण पक्ष';
  const tithiInPaksha = tithiIndex % 15; // 0..14
  const tithiNe = tithiIndex === 29 ? 'औँसी' : TITHI_NAMES_NE[tithiInPaksha];
  const tithiFullNe = `${bs.monthNameNe} ${pakshaNe} ${tithiNe}`;

  const nakshatraIndex = Math.floor(siderealMoon / (360 / 27)) % 27;
  const yogaIndex = Math.floor(normDeg(siderealMoon + siderealSun) / (360 / 27)) % 27;
  const karanaHalfIndex = Math.floor(elongation / 6); // 0..59
  const karanaNe =
    karanaHalfIndex === 0
      ? 'किंस्तुघ्न'
      : karanaHalfIndex >= 57
      ? ['शकुनि', 'चतुष्पद', 'नाग'][karanaHalfIndex - 57]
      : KARANA_NAMES_NE[(karanaHalfIndex - 1) % 7];

  // Nepal Sambat calculation (switches around Kartik ~15)
  const nepalSambatYear =
    bs.month > 7 || (bs.month === 7 && bs.day >= 15) ? bs.year - 936 : bs.year - 937;

  const adMonthDay = `${String(ad.getMonth() + 1).padStart(2, '0')}-${String(ad.getDate()).padStart(2, '0')}`;
  const bsMonthDay = `${String(bs.month).padStart(2, '0')}-${String(bs.day).padStart(2, '0')}`;
  const parvaList: string[] = [];
  if (BS_PARVA_EVENTS[bsMonthDay]) parvaList.push(BS_PARVA_EVENTS[bsMonthDay]);
  if (INTERNATIONAL_OBSERVANCES[adMonthDay]) parvaList.push(INTERNATIONAL_OBSERVANCES[adMonthDay]);
  if (tithiInPaksha === 10) parvaList.push('एकादशी व्रत');
  if (tithiIndex === 14) parvaList.push('पूर्णिमा व्रत');
  if (tithiIndex === 29) parvaList.push('औँसी');

  // Collect next 5 upcoming events over the next 30 days
  const upcomingEvents: { bsDateNe: string; adDate: string; title: string }[] = [];
  for (let offset = 1; offset <= 30 && upcomingEvents.length < 5; offset++) {
    const nextAd = new Date(ad.getFullYear(), ad.getMonth(), ad.getDate() + offset);
    const nextBs = adToBs(nextAd);
    const nextAdKey = `${String(nextAd.getMonth() + 1).padStart(2, '0')}-${String(nextAd.getDate()).padStart(2, '0')}`;
    const nextBsKey = `${String(nextBs.month).padStart(2, '0')}-${String(nextBs.day).padStart(2, '0')}`;
    const title = BS_PARVA_EVENTS[nextBsKey] || INTERNATIONAL_OBSERVANCES[nextAdKey];
    if (title) {
      upcomingEvents.push({
        bsDateNe: `${toNepaliNumber(nextBs.day)} ${nextBs.monthNameNe}`,
        adDate: `${AD_MONTH_NAMES_SHORT[nextAd.getMonth()]} ${nextAd.getDate()}`,
        title,
      });
    }
  }

  const sunTimes = getKathmanduSunTimes(ad);
  const weekdayInfo = WEEKDAY_PANCHANGA_INFO[ad.getDay()] || WEEKDAY_PANCHANGA_INFO[0];
  const adFormatted = `${AD_MONTH_NAMES_SHORT[ad.getMonth()]} ${ad.getDate()}, ${ad.getFullYear()}`;

  return {
    bs,
    adFormatted,
    nepalSambatYear,
    nepalSambatNe: `नेपाल संवत् ${toNepaliNumber(nepalSambatYear)}`,
    pakshaNe,
    tithiNe,
    tithiFullNe,
    nakshatraNe: NAKSHATRA_NAMES_NE[nakshatraIndex],
    yogaNe: YOGA_NAMES_NE[yogaIndex],
    karanaNe,
    sunrise: sunTimes.sunrise,
    sunset: sunTimes.sunset,
    rahuKaal: weekdayInfo.rahuKaal,
    shubhaBela: weekdayInfo.shubhaBela,
    dinPhal: weekdayInfo.dinPhal,
    parvaList,
    upcomingEvents,
  };
}

export function formatNepaliRealtimeClock(inputDate: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kathmandu',
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(inputDate);

  const rawHour = Number(parts.find((p) => p.type === 'hour')?.value ?? '0') % 24;
  const minute = parts.find((p) => p.type === 'minute')?.value ?? '00';
  const second = parts.find((p) => p.type === 'second')?.value ?? '00';

  const period =
    rawHour >= 4 && rawHour < 12
      ? 'बिहानको'
      : rawHour >= 12 && rawHour < 17
      ? 'दिउँसोको'
      : rawHour >= 17 && rawHour < 20
      ? 'साँझको'
      : 'रातिको';

  const hour12 = rawHour % 12 || 12;
  const timeNe = `${toNepaliNumber(String(hour12).padStart(2, '0'))}:${toNepaliNumber(minute)}:${toNepaliNumber(second)}`;
  return `${period} ${timeNe} बज्यो`;
}
