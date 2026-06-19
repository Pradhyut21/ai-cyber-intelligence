// Seed data for the ANVESHA platform.
// This represents Karnataka State Police records for the Datathon 2026.

export interface Case {
  id: string;
  fir_number: string; // KSP format: CR No. XXX/YYYY
  title: string;
  title_kn: string;
  description: string;
  description_kn: string;
  status: 'open' | 'closed' | 'under_investigation';
  crime_type: 'theft' | 'assault' | 'cybercrime' | 'financial fraud' | 'organized crime' | 'trafficking' | 'narcotics' | 'homicide';
  date_reported: string;
  district: string;
  station: string;
  latitude: number;
  longitude: number;
  created_at: string;
}

export interface Accused {
  id: string;
  name: string;
  alias: string;
  age: number;
  gender: string;
  nationality: string;
  address: string;
  risk_score: number; // 0-100
  modus_operandi: string;
  modus_operandi_kn: string;
  total_cases: number;
  repeat_offender: boolean;
  photo_url: string;
  created_at: string;
}

export interface Victim {
  id: string;
  name: string;
  age: number;
  gender: string;
  address: string;
  case_id: string;
  statement_summary: string;
  statement_summary_kn: string;
  created_at: string;
}

export interface CaseAccused {
  case_id: string;
  accused_id: string;
  role: string;
}

export interface Relationship {
  id: string;
  entity_a_id: string;
  entity_a_type: 'accused' | 'victim' | 'case' | 'location' | 'financial';
  entity_b_id: string;
  entity_b_type: 'accused' | 'victim' | 'case' | 'location' | 'financial';
  relationship_type: 'associated with' | 'linked to' | 'active in' | 'flagged transaction' | 'brother' | 'gang leader' | 'accomplice';
  strength: number; // 1-10
}

export interface Transaction {
  id: string;
  accused_id: string;
  amount: number;
  transaction_type: 'deposit' | 'withdrawal' | 'transfer';
  flagged: boolean;
  linked_case_id: string;
  date: string;
  description: string;
}

export interface CrimeTrend {
  id: string;
  district: string;
  crime_type: string;
  month: string; // e.g. "Jan", "Feb"
  year: number;
  count: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'investigator' | 'analyst' | 'supervisor' | 'policymaker';
  district: string;
  station: string;
}

export interface Conversation {
  id: string;
  user_id: string;
  title: string;
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  role: 'user' | 'assistant';
  content: string;
  language: 'EN' | 'KN';
  citations: string[]; // List of FIR numbers referenced
  created_at: string;
}

// Districts list
export const DISTRICTS = [
  'Bengaluru Urban',
  'Mysuru',
  'Mangaluru',
  'Hubballi',
  'Belagavi',
  'Kalaburagi',
  'Davanagere',
  'Shivamogga',
  'Tumakuru',
  'Vijayapura'
];

// District coordinate mappings
export const DISTRICT_COORDS: Record<string, { lat: number; lng: number }> = {
  'Bengaluru Urban': { lat: 12.9716, lng: 77.5946 },
  'Mysuru': { lat: 12.2958, lng: 76.6394 },
  'Mangaluru': { lat: 12.9141, lng: 74.8560 },
  'Hubballi': { lat: 15.3647, lng: 75.1240 },
  'Belagavi': { lat: 15.8497, lng: 74.4977 },
  'Kalaburagi': { lat: 17.3297, lng: 76.8343 },
  'Davanagere': { lat: 14.4644, lng: 75.9218 },
  'Shivamogga': { lat: 13.9299, lng: 75.5681 },
  'Tumakuru': { lat: 13.3392, lng: 77.1015 },
  'Vijayapura': { lat: 16.8302, lng: 75.7100 }
};

// Seed Cases (50+ cases)
export const SEED_CASES: Case[] = Array.from({ length: 55 }).map((_, index) => {
  const id = `c_${index + 1}`;
  const year = 2025 + Math.floor(index / 25);
  const num = String(index + 1).padStart(3, '0');
  const fir_number = `CR No. ${num}/${year}`;
  
  const crimeTypes: Case['crime_type'][] = [
    'theft', 'assault', 'cybercrime', 'financial fraud', 
    'organized crime', 'trafficking', 'narcotics', 'homicide'
  ];
  const crime_type = crimeTypes[index % crimeTypes.length];
  const district = DISTRICTS[index % DISTRICTS.length];
  
  const stations: Record<string, string> = {
    'Bengaluru Urban': 'Cubbon Park Police Station',
    'Mysuru': 'Lashkar Police Station',
    'Mangaluru': 'Pandeshwar Police Station',
    'Hubballi': 'Gokul Road Police Station',
    'Belagavi': 'Khade Bazar Police Station',
    'Kalaburagi': 'Chowk Police Station',
    'Davanagere': 'Gandhinagar Police Station',
    'Shivamogga': 'Doddapet Police Station',
    'Tumakuru': 'Kyathasandra Police Station',
    'Vijayapura': 'Golgumbaz Police Station'
  };
  const station = stations[district] || 'Town Police Station';
  
  const coords = DISTRICT_COORDS[district];
  // Slightly jitter the coordinates to separate cases in the same district on the map
  const lat = coords.lat + (Math.sin(index) * 0.05);
  const lng = coords.lng + (Math.cos(index) * 0.05);

  const titles: Record<Case['crime_type'], { en: string; kn: string }> = {
    'theft': {
      en: 'Burglary at Commercial Gold Showroom',
      kn: 'ವಾಣಿಜ್ಯ ಚಿನ್ನದ ಶೋರೂಂನಲ್ಲಿ ಕನ್ನಗಳವು'
    },
    'assault': {
      en: 'Clash Between Local Groups Over Land Dispute',
      kn: 'ಭೂ ವಿವಾದದ ಹಿನ್ನೆಲೆಯಲ್ಲಿ ಸ್ಥಳೀಯ ಗುಂಪುಗಳ ನಡುವೆ ಘರ್ಷಣೆ'
    },
    'cybercrime': {
      en: 'Phishing Campaign Targeting Senior Citizen Accounts',
      kn: 'ಹಿರಿಯ ನಾಗರಿಕರ ಖಾತೆಗಳನ್ನು ಗುರಿಯಾಗಿಸಿಕೊಂಡು ಫಿಶಿಂಗ್ ವಂಚನೆ'
    },
    'financial fraud': {
      en: 'Multimillion Rupee Ponzi Scheme Operation',
      kn: 'ಬಹುಕೋಟಿ ರೂಪಾಯಿ ಹೂಡಿಕೆ ವಂಚನೆ (ಪೋಂಜಿ ಸ್ಕೀಮ್)'
    },
    'organized crime': {
      en: 'Illegal Sand Smuggling and Extortion Cartel',
      kn: 'ಅಕ್ರಮ ಮರಳು ಸಾಗಾಣಿಕೆ ಮತ್ತು ಸುಲಿಗೆ ಜಾಲ'
    },
    'trafficking': {
      en: 'Inter-State Commercial Human Trafficking Syndicate',
      kn: 'ಅಂತರರಾಜ್ಯ ವಾಣಿಜ್ಯ ಮಾನವ ಕಳ್ಳಸಾಗಣೆ ಜಾಲ'
    },
    'narcotics': {
      en: 'Seizure of High-Grade Synthetic Drugs Near Colleges',
      kn: 'ಕಾಲೇಜುಗಳ ಬಳಿ ಭಾರಿ ಪ್ರಮಾಣದ ಕೃತಕ ಮಾದಕ ದ್ರವ್ಯ ಜಪ್ತಿ'
    },
    'homicide': {
      en: 'Conspiracy and Murder of Local Businessman',
      kn: 'ಸ್ಥಳೀಯ ಉದ್ಯಮಿಯ ಕೊಲೆ ಮತ್ತು ಪಿತೂರಿ ಪ್ರಕರಣ'
    }
  };

  const descriptions: Record<Case['crime_type'], { en: string; kn: string }> = {
    'theft': {
      en: `A sophisticated breaking-and-entering took place at midnight. Thieves bypassed motion sensors and CCTV, stealing gold ornaments valued at approx. ₹45 Lakhs. Physical evidence recovered includes glass cutter marks and fingerprint smudges near the rear vault window. Suspicion falls on an insider or professional repeat offender.`,
      kn: `ಮಧ್ಯರಾತ್ರಿ ಅತ್ಯಾಧುನಿಕ ತಂತ್ರಜ್ಞಾನ ಬಳಸಿ ಕನ್ನಗಳವು ಮಾಡಲಾಗಿದೆ. ಕಳ್ಳರು ಚಲನೆ ಸಂವೇದಕಗಳು ಮತ್ತು ಸಿಸಿಟಿವಿಯನ್ನು ತಪ್ಪಿಸಿ, ಸುಮಾರು ₹೪೫ ಲಕ್ಷ ಮೌಲ್ಯದ ಚಿನ್ನದ ಆಭರಣಗಳನ್ನು ಕದ್ದಿದ್ದಾರೆ. ಹಿಂಭಾಗದ ಕಮಾನು ಕಿಟಕಿಯ ಬಳಿ ಗಾಜು ಕತ್ತರಿಸಿದ ಗುರುತುಗಳು ಮತ್ತು ಬೆರಳಚ್ಚುಗಳು ಪತ್ತೆಯಾಗಿವೆ. ಒಳಗಿನವರ ಅಥವಾ ವೃತ್ತಿಪರ ಕಳ್ಳರ ಕೈವಾಡ ಇರುವ ಶಂಕೆ ವ್ಯಕ್ತವಾಗಿದೆ.`
    },
    'assault': {
      en: `Altercation escalated in public square leading to serious physical assault of three victims. Iron rods and agricultural tools were weaponized. The primary suspect is an associate of local gang. Tensions remain high in the area, requiring police patrolling.`,
      kn: `ಸಾರ್ವಜನಿಕ ಸ್ಥಳದಲ್ಲಿ ವಾಗ್ವಾದ ವಿಕೋಪಕ್ಕೆ ಹೋಗಿ ಮೂವರ ಮೇಲೆ ತೀವ್ರ ಹಲ್ಲೆ ನಡೆದಿದೆ. ಕಬ್ಬಿಣದ ಸರಳುಗಳು ಮತ್ತು ಕೃಷಿ ಉಪಕರಣಗಳನ್ನು ಆಯುಧಗಳಾಗಿ ಬಳಸಲಾಗಿದೆ. ಪ್ರಮುಖ ಶಂಕಿತ ಸ್ಥಳೀಯ ಗ್ಯಾಂಗ್ ನ ಸಹಚರನಾಗಿದ್ದಾನೆ. ಈ ಪ್ರದೇಶದಲ್ಲಿ ಬಿಗುವಿನ ವಾತಾವರಣ ಮುಂದುವರಿದಿದ್ದು, ಪೊಲೀಸ್ ಗಸ್ತು ಅಗತ್ಯವಿದೆ.`
    },
    'cybercrime': {
      en: `Victims reported unauthorized transfers after receiving spoofed text messages posing as public utility companies. Analysis of the network traffic traced the hosting servers to an overseas domain. Total losses calculated at ₹18.5 Lakhs from multiple bank accounts.`,
      kn: `ಸಾರ್ವಜನಿಕ ಸೇವಾ ಕಂಪನಿಗಳಂತೆ ನಕಲಿ ಸಂದೇಶಗಳನ್ನು ಸ್ವೀಕರಿಸಿದ ನಂತರ ಖಾತೆಯಿಂದ ಹಣ ವರ್ಗಾವಣೆಯಾಗಿರುವ ಬಗ್ಗೆ ಸಂತ್ರಸ್ತರು ದೂರು ನೀಡಿದ್ದಾರೆ. ನೆಟ್‌ವರ್ಕ್ ಟ್ರಾಫಿಕ್ ವಿಶ್ಲೇಷಣೆಯಿಂದ ಸರ್ವರ್ ಅಂತರರಾಜ್ಯ ಅಥವಾ ವಿದೇಶಿ ಡೊಮೇನ್‌ಗಳಲ್ಲಿ ಹೋಸ್ಟ್ ಆಗಿರುವುದು ಪತ್ತೆಯಾಗಿದೆ. ಒಟ್ಟು ₹೧೮.೫ ಲಕ್ಷ ಹಾನಿಯಾಗಿದೆ.`
    },
    'financial fraud': {
      en: `Under the guise of double-return schemes within 90 days, the operators collected funds from over 250 deposits. Main promoters are currently absconding. Bank accounts linked to the company have been frozen. A forensic audit shows systematic siphoning of capital to shell companies.`,
      kn: `೯೦ ದಿನಗಳಲ್ಲಿ ದುಪ್ಪಟ್ಟು ಹಣ ನೀಡುವುದಾಗಿ ನಂಬಿಸಿ ಚಾಲಕರು ೨೫೦ಕ್ಕೂ ಹೆಚ್ಚು ಠೇವಣಿದಾರರಿಂದ ಹಣ ಸಂಗ್ರಹಿಸಿದ್ದಾರೆ. ಮುಖ್ಯ ಪ್ರವರ್ತಕರು ಸದ್ಯ ತಲೆಮರೆಸಿಕೊಂಡಿದ್ದಾರೆ. ಕಂಪನಿಗೆ ಸಂಬಂಧಿಸಿದ ಬ್ಯಾಂಕ್ ಖಾತೆಗಳನ್ನು ಮುಟ್ಟುಗೋಲು ಹಾಕಿಕೊಳ್ಳಲಾಗಿದೆ.`
    },
    'organized crime': {
      en: `A ring of truck operators acting in unison with local brokers engaged in illegal extraction from river beds without permits. Threat letters and physical force were used on regional environmental enforcement officials who tried to halt operations.`,
      kn: `ಸ್ಥಳೀಯ ದಲ್ಲಾಳಿಗಳೊಂದಿಗೆ ಸೇರಿ ಲಾರಿ ಚಾಲಕರು ಯಾವುದೇ ಪರವಾನಗಿ ಇಲ್ಲದೆ ನದಿ ಪಾತ್ರದಿಂದ ಅಕ್ರಮ ಮರಳು ಗಣಿಗಾರಿಕೆ ನಡೆಸುತ್ತಿದ್ದಾರೆ. ಕಾರ್ಯಾಚರಣೆ ತಡೆಯಲು ಯತ್ನಿಸಿದ ಪರಿಸರ ಜಾರಿ ಅಧಿಕಾರಿಗಳಿಗೆ ಬೆದರಿಕೆ ಪತ್ರ ಮತ್ತು ದೈಹಿಕ ಹಲ್ಲೆ ನಡೆಸಲಾಗಿದೆ.`
    },
    'trafficking': {
      en: `Following a raid at a commercial estate boarding house, seven individuals were rescued. Fake identification papers and forged labor contracts were seized. The syndicate operated with recruiters spanning neighboring states under false job promises.`,
      kn: `ವಾಣಿಜ್ಯ ಎಸ್ಟೇಟ್ ಬೋರ್ಡಿಂಗ್ ಹೌಸ್ ಮೇಲೆ ದಾಳಿ ನಡೆಸಿ ಏಳು ಜನರನ್ನು ರಕ್ಷಿಸಲಾಗಿದೆ. ನಕಲಿ ಗುರುತಿನ ಚೀಟಿಗಳು ಮತ್ತು ನಕಲಿ ಕಾರ್ಮಿಕ ಒಪ್ಪಂದಗಳನ್ನು ವಶಪಡಿಸಿಕೊಳ್ಳಲಾಗಿದೆ. ಉದ್ಯೋಗದ ಸುಳ್ಳು ಭರವಸೆ ನೀಡಿ ನೆರೆಯ ರಾಜ್ಯಗಳ ದಲ್ಲಾಳಿಗಳು ಈ ಜಾಲ ನಡೆಸುತ್ತಿದ್ದರು.`
    },
    'narcotics': {
      en: `Intercepted courier consignment containing 450 grams of MDMA pills and synthetic cannabis hidden in false bottom electronic boxes. Sourced from external logistics and intended for distribution during college music festivals. Phone chats suggest crypto payment methods.`,
      kn: `ಎಲೆಕ್ಟ್ರಾನಿಕ್ ಬಾಕ್ಸ್‌ಗಳ ಸುಳ್ಳು ತಳಭಾಗದಲ್ಲಿ ಬಚ್ಚಿಟ್ಟಿದ್ದ ೪೫೦ ಗ್ರಾಂ ಎಂಡಿಎಂಎ ಮಾತ್ರೆಗಳು ಮತ್ತು ಗಾಂಜಾವನ್ನು ಜಪ್ತಿ ಮಾಡಲಾಗಿದೆ. ಪಾರ್ಸೆಲ್ ಮೂಲಕ ಬಂದಿದ್ದ ಇದನ್ನು ಕಾಲೇಜು ಉತ್ಸವಗಳಲ್ಲಿ ವಿತರಿಸಲು ಯೋಜಿಸಲಾಗಿತ್ತು. ಫೋನ್ ಚಾಟ್‌ಗಳು ಕ್ರಿಪ್ಟೋ ಪಾವತಿಯನ್ನು ಸೂಚಿಸುತ್ತವೆ.`
    },
    'homicide': {
      en: `Body of local builder found in abandoned building. Medical examiner confirmed death by strangulation and blunt force trauma. Suspect tracked via license plate scanning and mobile cell tower logs showing proximity during critical hours. Rivalry over municipal contracts established as motive.`,
      kn: `ಸ್ಥಳೀಯ ಬಿಲ್ಡರ್ ಶವ ಕೈಬಿಟ್ಟ ಕಟ್ಟಡದಲ್ಲಿ ಪತ್ತೆಯಾಗಿದೆ. ಉಸಿರುಗಟ್ಟಿಸಿ ಕೊಲೆ ಮಾಡಲಾಗಿದೆ ಎಂದು ವೈದ್ಯಕೀಯ ಪರೀಕ್ಷಕರು ದೃಢಪಡಿಸಿದ್ದಾರೆ. ಪರವಾನಗಿ ಫಲಕ ಸ್ಕ್ಯಾನಿಂಗ್ ಮತ್ತು ಮೊಬೈಲ್ ಸೆಲ್ ಟವರ್ ಲಾಗ್‌ಗಳ ಮೂಲಕ ಶಂಕಿತರನ್ನು ಪತ್ತೆಹಚ್ಚಲಾಗಿದೆ. ಮುನಿಸಿಪಲ್ ಕಾಂಟ್ರಾಕ್ಟ್ ವೈಷಮ್ಯವೇ ಕೊಲೆಗೆ ಕಾರಣ.`
    }
  };

  const statusList: Case['status'][] = ['open', 'under_investigation', 'closed'];
  const status = index % 10 === 0 ? 'open' : (index % 3 === 0 ? 'closed' : 'under_investigation');

  const daysAgo = index * 3 + 2;
  const reportedDate = new Date();
  reportedDate.setDate(reportedDate.getDate() - daysAgo);
  const date_reported = reportedDate.toISOString().split('T')[0];

  return {
    id,
    fir_number,
    title: titles[crime_type].en + ` (${district})`,
    title_kn: titles[crime_type].kn + ` (${district})`,
    description: descriptions[crime_type].en,
    description_kn: descriptions[crime_type].kn,
    status,
    crime_type,
    date_reported,
    district,
    station,
    latitude: parseFloat(lat.toFixed(4)),
    longitude: parseFloat(lng.toFixed(4)),
    created_at: reportedDate.toISOString()
  };
});

// Seed Accused (30+ accused)
export const SEED_ACCUSED: Accused[] = [
  {
    id: 'acc_1',
    name: 'Karthik Gowda',
    alias: 'Kulla Karthik',
    age: 32,
    gender: 'Male',
    nationality: 'Indian',
    address: 'No 45, 3rd Cross, Kamakshipalya, Bengaluru',
    risk_score: 88,
    modus_operandi: 'Targets jewellery showrooms and high-value commercial properties at night. Uses specialized glass cutters and signal jammers to block alarm systems.',
    modus_operandi_kn: 'ರಾತ್ರಿ ಸಮಯದಲ್ಲಿ ಆಭರಣ ಮಳಿಗೆಗಳು ಮತ್ತು ವಾಣಿಜ್ಯ ಮಳಿಗೆಗಳನ್ನು ಗುರಿಯಾಗಿಸುತ್ತಾನೆ. ಅಲಾರಾಂ ವ್ಯವಸ್ಥೆಯನ್ನು ನಿರ್ಬಂಧಿಸಲು ಗ್ಲಾಸ್ ಕಟರ್ ಮತ್ತು ಸಿಗ್ನಲ್ ಜ್ಯಾಮರ್‌ಗಳನ್ನು ಬಳಸುತ್ತಾನೆ.',
    total_cases: 7,
    repeat_offender: true,
    photo_url: '/mock-avatars/acc_1.png',
    created_at: '2023-04-12T10:00:00Z'
  },
  {
    id: 'acc_2',
    name: 'Muniraju Swamy',
    alias: 'Muni',
    age: 41,
    gender: 'Male',
    nationality: 'Indian',
    address: 'Near Railway Gate, Devaraj Urs Colony, Davanagere',
    risk_score: 75,
    modus_operandi: 'Leads an organized sand mining mafia cartel. Leverages heavy equipment for extraction during river bed dry spells, intimidates checkpost guards.',
    modus_operandi_kn: 'ಅಕ್ರಮ ಮರಳು ಗಣಿಗಾರಿಕೆ ದಂಧೆಯ ನೇತೃತ್ವ ವಹಿಸುತ್ತಾನೆ. ನದಿ ಪಾತ್ರ ಒಣಗಿದಾಗ ಭಾರೀ ಯಂತ್ರೋಪಕರಣಗಳನ್ನು ಬಳಸಿ ಮರಳು ತೆಗೆದು ಚೆಕ್‌ಪೋಸ್ಟ್ ಗಾರ್ಡ್‌ಗಳಿಗೆ ಬೆದರಿಕೆ ಹಾಕುತ್ತಾನೆ.',
    total_cases: 5,
    repeat_offender: true,
    photo_url: '/mock-avatars/acc_2.png',
    created_at: '2022-11-20T08:15:00Z'
  },
  {
    id: 'acc_3',
    name: 'Sameer Ahmed',
    alias: 'Bytecode Sameer',
    age: 26,
    gender: 'Male',
    nationality: 'Indian',
    address: 'P&T Colony, RT Nagar, Bengaluru',
    risk_score: 92,
    modus_operandi: 'Deploys advanced social engineering phishing templates mimicking utility boards and electricity supply companies to compromise bank credentials.',
    modus_operandi_kn: 'ವಿದ್ಯುತ್ ಸರಬರಾಜು ಕಂಪನಿಗಳನ್ನು ಹೋಲುವ ನಕಲಿ ಮೆಸೇಜ್ ಕಳುಹಿಸಿ ಜನರನ್ನು ನಂಬಿಸಿ ಬ್ಯಾಂಕ್ ವಿವರಗಳನ್ನು ಪಡೆದು ಹಣ ವರ್ಗಾಯಿಸುತ್ತಾನೆ.',
    total_cases: 12,
    repeat_offender: true,
    photo_url: '/mock-avatars/acc_3.png',
    created_at: '2024-01-05T14:30:00Z'
  },
  {
    id: 'acc_4',
    name: 'Ranganath Shetty',
    alias: 'Golden Ranga',
    age: 53,
    gender: 'Male',
    nationality: 'Indian',
    address: 'Royal Enclave, Gokulam 3rd Stage, Mysuru',
    risk_score: 65,
    modus_operandi: 'Runs unregistered finance firms. Lures middle-class investors with promising high-yield interest payouts, then funnels deposits into real estate.',
    modus_operandi_kn: 'ನೋಂದಾಯಿಸದ ಹಣಕಾಸು ಸಂಸ್ಥೆಗಳನ್ನು ನಡೆಸುತ್ತಾನೆ. ಮಧ್ಯಮ ವರ್ಗದ ಹೂಡಿಕೆದಾರರಿಗೆ ಹೆಚ್ಚಿನ ಬಡ್ಡಿಯ ಆಮಿಷ ತೋರಿಸಿ ಹಣ ಪಡೆದು ರಿಯಲ್ ಎಸ್ಟೇಟ್‌ಗೆ ವರ್ಗಾಯಿಸುತ್ತಾನೆ.',
    total_cases: 3,
    repeat_offender: false,
    photo_url: '/mock-avatars/acc_4.png',
    created_at: '2024-06-18T11:22:00Z'
  },
  {
    id: 'acc_5',
    name: 'Anjali D’Souza',
    alias: 'Lady drug lord',
    age: 29,
    gender: 'Female',
    nationality: 'Indian',
    address: 'Flat 204, Kadri Hills View, Mangaluru',
    risk_score: 84,
    modus_operandi: 'Procures synthetic drugs (MDMA, LSD) from darknet vendors. Coordinates localized supply networks targeting college students via encrypted messengers.',
    modus_operandi_kn: 'ಡಾರ್ಕ್‌ನೆಟ್ ಮೂಲಕ ಎಂಡಿಎಂಎ, ಎಲ್‌ಎಸ್‌ಡಿ ಮಾದಕ ದ್ರವ್ಯಗಳನ್ನು ತರಿಸಿ ಎನ್‌ಕ್ರಿಪ್ಟ್ ಚಾಟ್ ಮೂಲಕ ಕಾಲೇಜು ವಿದ್ಯಾರ್ಥಿಗಳಿಗೆ ಮಾರಾಟ ಮಾಡುತ್ತಾಳೆ.',
    total_cases: 6,
    repeat_offender: true,
    photo_url: '/mock-avatars/acc_5.png',
    created_at: '2023-09-30T16:45:00Z'
  },
  {
    id: 'acc_6',
    name: 'Basavaraj Patil',
    alias: 'Kalla Basava',
    age: 38,
    gender: 'Male',
    nationality: 'Indian',
    address: 'Near Old Bus Stand, Kalaburagi',
    risk_score: 50,
    modus_operandi: 'Specializes in highway robbery and cattle theft using customized pickup trucks. Targets weak highway barriers and unguarded village outposts.',
    modus_operandi_kn: 'ಹೆದ್ದಾರಿ ದರೋಡೆ ಮತ್ತು ಜಾನುವಾರು ಕಳ್ಳತನದಲ್ಲಿ ಪರಿಣಿತಿ ಹೊಂದಿದ್ದಾನೆ. ಸಾರಿಗೆ ವಾಹನಗಳನ್ನು ಬಳಸಿ ಗ್ರಾಮದ ಹೊರವಲಯಗಳಲ್ಲಿ ಕಳ್ಳತನ ಮಾಡುತ್ತಾನೆ.',
    total_cases: 4,
    repeat_offender: true,
    photo_url: '/mock-avatars/acc_6.png',
    created_at: '2023-02-14T09:10:00Z'
  },
  {
    id: 'acc_7',
    name: 'Vikram Singh',
    alias: 'Vicky',
    age: 34,
    gender: 'Male',
    nationality: 'Indian',
    address: 'Bailhongal Cross Road, Belagavi',
    risk_score: 95,
    modus_operandi: 'Contract killings and weapon smuggling. Commands a gang that uses country-made pistols. Leverages local dispute rivalries to execute hits.',
    modus_operandi_kn: 'ಸುಪಾರಿ ಕೊಲೆಗಳು ಮತ್ತು ಶಸ್ತ್ರಾಸ್ತ್ರ ಕಳ್ಳಸಾಗಣೆ. ನಾಡಪಿಸ್ತೂಲು ಬಳಸುವ ಗ್ಯಾಂಗ್ ನಡೆಸುತ್ತಾನೆ. ಸ್ಥಳೀಯ ವೈಷಮ್ಯಗಳನ್ನು ಬಳಸಿಕೊಂಡು ಕೊಲೆ ಮಾಡುತ್ತಾನೆ.',
    total_cases: 9,
    repeat_offender: true,
    photo_url: '/mock-avatars/acc_7.png',
    created_at: '2021-08-27T21:05:00Z'
  },
  {
    id: 'acc_8',
    name: 'Manjunath Hegde',
    alias: 'Hegde Anna',
    age: 46,
    gender: 'Male',
    nationality: 'Indian',
    address: 'Shanti Nagar, Shivamogga',
    risk_score: 72,
    modus_operandi: 'Coordinates illegal timber logging and transport cartels. Forges forest range permits and bribes transport checkpost officers.',
    modus_operandi_kn: 'ಅರಣ್ಯ ಪ್ರದೇಶಗಳಲ್ಲಿ ಅಕ್ರಮ ಮರ ಕಟಾವು ಮತ್ತು ಸಾಗಾಣಿಕೆ ನಡೆಸುತ್ತಾನೆ. ಅರಣ್ಯ ಇಲಾಖೆಯ ನಕಲಿ ಪರ್ಮಿಟ್‌ಗಳನ್ನು ಸೃಷ್ಟಿಸುತ್ತಾನೆ.',
    total_cases: 6,
    repeat_offender: true,
    photo_url: '/mock-avatars/acc_8.png',
    created_at: '2022-05-15T07:40:00Z'
  },
  {
    id: 'acc_9',
    name: 'Sharanappa Pujari',
    alias: 'Siddapura Sharanu',
    age: 31,
    gender: 'Male',
    nationality: 'Indian',
    address: 'Siddapura Layout, Vijayapura',
    risk_score: 60,
    modus_operandi: 'Organizes illegal country liquor brewing dens and local gambling hubs in border districts. Uses network of informants to monitor police movement.',
    modus_operandi_kn: 'ಗಡಿ ಜಿಲ್ಲೆಗಳಲ್ಲಿ ಅಕ್ರಮ ಸಾರಾಯಿ ಮತ್ತು ಜೂಜಾಟದ ದಂಧೆ ನಡೆಸುತ್ತಾನೆ. ಪೊಲೀಸರ ಸಂಚಾರದ ಮೇಲೆ ಕಣ್ಣಿಡಲು ಮುಖಬರಗಳನ್ನು ಬಳಸುತ್ತಾನೆ.',
    total_cases: 3,
    repeat_offender: true,
    photo_url: '/mock-avatars/acc_9.png',
    created_at: '2023-10-10T12:00:00Z'
  },
  {
    id: 'acc_10',
    name: 'Nagaraj Naik',
    alias: 'Tumakuru Naga',
    age: 39,
    gender: 'Male',
    nationality: 'Indian',
    address: 'Batawadi Road, Tumakuru',
    risk_score: 78,
    modus_operandi: 'Real estate land grabbing through forged mutation records, threatening land owners with muscle power to sign sale deeds under duress.',
    modus_operandi_kn: 'ನಕಲಿ ಕಂದಾಯ ದಾಖಲೆಗಳ ಮೂಲಕ ಭೂಮಿ ಕಬಳಿಸುವುದು. ಜಮೀನು ಮಾಲೀಕರಿಗೆ ಬೆದರಿಕೆ ಹಾಕಿ ಒತ್ತಾಯಪೂರ್ವಕವಾಗಿ ಕ್ರಯಪತ್ರಕ್ಕೆ ಸಹಿ ಹಾಕಿಸಿಕೊಳ್ಳುತ್ತಾನೆ.',
    total_cases: 5,
    repeat_offender: true,
    photo_url: '/mock-avatars/acc_10.png',
    created_at: '2023-07-04T15:20:00Z'
  }
];

// Generate additional 20 accused to make a total of 30+
for (let i = 11; i <= 32; i++) {
  const district = DISTRICTS[i % DISTRICTS.length];
  const risk_score = 30 + Math.floor(Math.random() * 65);
  const gender = i % 10 === 0 ? 'Female' : 'Male';
  const name = i % 2 === 0 ? `Raghavendra ${DISTRICTS[i%10].split(' ')[0]}` : `Suresh Kumar ${i}`;
  
  SEED_ACCUSED.push({
    id: `acc_${i}`,
    name,
    alias: `Alias_${i}`,
    age: 22 + (i * 2) % 40,
    gender,
    nationality: 'Indian',
    address: `Street ${i}, Near Police Chowki, ${district}`,
    risk_score,
    modus_operandi: `Modus Operandi details for accused ${i}. Involved in ${i % 3 === 0 ? 'cyber theft' : 'local distribution networks'}.`,
    modus_operandi_kn: `ಆರೋಪಿ ${i} ಗೆ ಸಂಬಂಧಿಸಿದ ವಿವರಗಳು. ಇವರು ಅಕ್ರಮ ಚಟುವಟಿಕೆಗಳಲ್ಲಿ ತೊಡಗಿಸಿಕೊಂಡಿದ್ದಾರೆ.`,
    total_cases: 1 + (i % 6),
    repeat_offender: risk_score > 60,
    photo_url: `/mock-avatars/acc_${i}.png`,
    created_at: new Date(2023, i % 12, 1 + (i % 28)).toISOString()
  });
}

// Seed Victims (50+ victims)
export const SEED_VICTIMS: Victim[] = Array.from({ length: 55 }).map((_, index) => {
  const id = `vic_${index + 1}`;
  const case_id = `c_${(index % 55) + 1}`;
  const gender = index % 3 === 0 ? 'Female' : 'Male';
  const age = 20 + (index % 60);
  
  const names = [
    'Venkatesh Rao', 'Parvathi Devi', 'Girish M.', 'Savitha Gowda', 
    'Mohammad Ali', 'Sujatha R.', 'Anand Kumar', 'Prashant Patil', 
    'Nandini H.S.', 'Shashi Dhar', 'Lakshmi Narayana', 'Rekha Murthy',
    'Manjula Shastry', 'Vinod Nayak', 'Shantamma', 'Subramanya Bhat'
  ];
  const name = names[index % names.length] + ` ${index + 1}`;

  return {
    id,
    name,
    age,
    gender,
    address: `House No ${10 + index}, Ward No 4, Resident Area, Karnataka`,
    case_id,
    statement_summary: `Victim states that they were approached by suspects under false pretenses. They suffered severe financial and mental distress due to the offense. The incident took place during daytime / night hours unexpectedly.`,
    statement_summary_kn: `ಸಂತ್ರಸ್ತರು ನೀಡಿದ ಹೇಳಿಕೆ ಪ್ರಕಾರ, ಸುಳ್ಳು ಭರವಸೆಗಳನ್ನು ನೀಡಿ ಶಂಕಿತರು ತಮಗೆ ವಂಚಿಸಿದ್ದಾರೆ. ಇದರಿಂದ ಆರ್ಥಿಕ ಹಾಗೂ ಮಾನಸಿಕ ಸಂಕಷ್ಟ ಅನುಭವಿಸಿದ್ದಾರೆ.`,
    created_at: new Date().toISOString()
  };
});

// Seed Junction Table (case_accused)
export const SEED_CASE_ACCUSED: CaseAccused[] = [];
// Link accused elements to cases
// We will assign multiple cases to repeat offenders to show linkages
SEED_CASES.forEach((c, index) => {
  // Every case has at least one accused
  const accusedIndex = index % SEED_ACCUSED.length;
  SEED_CASE_ACCUSED.push({
    case_id: c.id,
    accused_id: SEED_ACCUSED[accusedIndex].id,
    role: index % 2 === 0 ? 'Primary Suspect' : 'Co-conspirator'
  });

  // Assign second accused to some cases for networking
  if (index % 3 === 0) {
    const secondAccusedIndex = (accusedIndex + 5) % SEED_ACCUSED.length;
    SEED_CASE_ACCUSED.push({
      case_id: c.id,
      accused_id: SEED_ACCUSED[secondAccusedIndex].id,
      role: 'Accomplice'
    });
  }
});

// Seed Relationships (accused to accused, accused to locations, cases, accounts)
export const SEED_RELATIONSHIPS: Relationship[] = [];
// Generate 3+ distinct criminal networks
// Network A: Cyber Phishing Syndicate (Bengaluru & Hubballi)
// Members: acc_3 (Sameer Ahmed), acc_11, acc_15, acc_21
const networkAMembers = ['acc_3', 'acc_11', 'acc_15', 'acc_21'];
networkAMembers.forEach((idA, i) => {
  networkAMembers.forEach((idB, j) => {
    if (i < j) {
      SEED_RELATIONSHIPS.push({
        id: `r_netA_${i}_${j}`,
        entity_a_id: idA,
        entity_a_type: 'accused',
        entity_b_id: idB,
        entity_b_type: 'accused',
        relationship_type: i === 0 ? 'gang leader' : 'associated with',
        strength: 8 - i
      });
    }
  });
});

// Network B: Organized Sand Smuggling (Davanagere & Shivamogga)
// Members: acc_2 (Muniraju Swamy), acc_8 (Manjunath Hegde), acc_12, acc_16
const networkBMembers = ['acc_2', 'acc_8', 'acc_12', 'acc_16'];
networkBMembers.forEach((idA, i) => {
  networkBMembers.forEach((idB, j) => {
    if (i < j) {
      SEED_RELATIONSHIPS.push({
        id: `r_netB_${i}_${j}`,
        entity_a_id: idA,
        entity_a_type: 'accused',
        entity_b_id: idB,
        entity_b_type: 'accused',
        relationship_type: 'accomplice',
        strength: 9 - i
      });
    }
  });
});

// Network C: Narcotics Syndicate (Mangaluru & Mysuru)
// Members: acc_5 (Anjali D’Souza), acc_4 (Ranganath Shetty), acc_13, acc_17, acc_25
const networkCMembers = ['acc_5', 'acc_4', 'acc_13', 'acc_17', 'acc_25'];
networkCMembers.forEach((idA, i) => {
  networkCMembers.forEach((idB, j) => {
    if (i < j) {
      SEED_RELATIONSHIPS.push({
        id: `r_netC_${i}_${j}`,
        entity_a_id: idA,
        entity_a_type: 'accused',
        entity_b_id: idB,
        entity_b_type: 'accused',
        relationship_type: 'associated with',
        strength: 7
      });
    }
  });
});

// Add some connections from Accused to Cases, Locations, and financial accounts
// Financial Account nodes will be simulated in the relationships
SEED_ACCUSED.slice(0, 10).forEach((acc, i) => {
  // Linked to home base location
  SEED_RELATIONSHIPS.push({
    id: `r_loc_${acc.id}`,
    entity_a_id: acc.id,
    entity_a_type: 'accused',
    entity_b_id: acc.address.includes('Bengaluru') ? 'loc_bengaluru' : 'loc_karnataka_dist',
    entity_b_type: 'location',
    relationship_type: 'active in',
    strength: 8
  });

  // Linked to primary bank account
  SEED_RELATIONSHIPS.push({
    id: `r_fin_${acc.id}`,
    entity_a_id: acc.id,
    entity_a_type: 'accused',
    entity_b_id: `bank_${acc.id.replace('acc_', 'acct_')}`,
    entity_b_type: 'financial',
    relationship_type: 'flagged transaction',
    strength: 9
  });
});

// Seed Financial Transactions (20+ transactions linked to accused)
export const SEED_TRANSACTIONS: Transaction[] = Array.from({ length: 25 }).map((_, index) => {
  const id = `tx_${index + 1}`;
  const accused = SEED_ACCUSED[index % 10]; // Distribute over top 10 accused
  const linkedCase = SEED_CASES[index % SEED_CASES.length];
  const amounts = [150000, 480000, 920000, 125000, 60000, 2400000, 75000, 1500000];
  const amount = amounts[index % amounts.length];
  const types: Transaction['transaction_type'][] = ['deposit', 'withdrawal', 'transfer'];
  const transaction_type = types[index % types.length];
  const flagged = amount > 300000; // Flag large transactions

  const daysAgo = index * 5 + 1;
  const txDate = new Date();
  txDate.setDate(txDate.getDate() - daysAgo);

  return {
    id,
    accused_id: accused.id,
    amount,
    transaction_type,
    flagged,
    linked_case_id: linkedCase.id,
    date: txDate.toISOString().split('T')[0],
    description: `Suspicious fund ${transaction_type} related to ${linkedCase.fir_number} investigation.`
  };
});

// Seed Crime Trends (6 months per district per crime type)
export const SEED_CRIME_TRENDS: CrimeTrend[] = [];
const CRIME_TYPES = ['theft', 'assault', 'cybercrime', 'financial fraud', 'organized crime', 'trafficking', 'narcotics', 'homicide'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];

let trendCounter = 1;
DISTRICTS.forEach(district => {
  CRIME_TYPES.forEach(crime_type => {
    MONTHS.forEach(month => {
      // Create baseline count based on crime type and district size
      let base = 5;
      if (district === 'Bengaluru Urban') base = 35;
      else if (district === 'Mysuru' || district === 'Hubballi') base = 18;

      const randomJitter = Math.floor(Math.sin(trendCounter) * 4) + Math.floor(Math.random() * 5);
      const count = Math.max(1, base + randomJitter);

      SEED_CRIME_TRENDS.push({
        id: `trend_${trendCounter++}`,
        district,
        crime_type,
        month,
        year: 2026,
        count
      });
    });
  });
});

// Seed Users
export const SEED_USERS: User[] = [
  {
    id: 'user_1',
    name: 'Inspector Praveen Kumar',
    email: 'praveen.ksp@karnataka.gov.in',
    role: 'investigator',
    district: 'Bengaluru Urban',
    station: 'Cubbon Park Police Station'
  },
  {
    id: 'user_2',
    name: 'Analyst Swathi Hegde',
    email: 'swathi.ksp@karnataka.gov.in',
    role: 'analyst',
    district: 'Bengaluru Urban',
    station: 'KSP HQ Cyber Division'
  },
  {
    id: 'user_3',
    name: 'Superintendent Rajesh Patil',
    email: 'rajesh.patil@karnataka.gov.in',
    role: 'supervisor',
    district: 'Mysuru',
    station: 'SP Office Mysuru District'
  },
  {
    id: 'user_4',
    name: 'Director General A. K. Singh',
    email: 'ak.singh@karnataka.gov.in',
    role: 'policymaker',
    district: 'Bengaluru Urban',
    station: 'KSP Police Headquarters'
  }
];

// Seed Conversations & Messages
export const SEED_CONVERSATIONS: Conversation[] = [
  {
    id: 'conv_1',
    user_id: 'user_1',
    title: 'Bengaluru Cyber Fraud Investigation',
    created_at: '2026-06-18T10:00:00Z',
    updated_at: '2026-06-18T10:15:00Z'
  }
];

export const SEED_MESSAGES: Message[] = [
  {
    id: 'msg_1',
    conversation_id: 'conv_1',
    role: 'user',
    content: 'Show me repeat offenders in Bengaluru Urban linked to cybercrime.',
    language: 'EN',
    citations: [],
    created_at: '2026-06-18T10:00:00Z'
  },
  {
    id: 'msg_2',
    conversation_id: 'conv_1',
    role: 'assistant',
    content: 'Based on KSP records, we have identified **Sameer Ahmed** (alias "Bytecode Sameer") as a high-risk repeat offender active in Bengaluru Urban under cybercrime categorization. He is currently linked to **CR No. 003/2025** and is suspected of managing a phishing network targeting senior citizens.',
    language: 'EN',
    citations: ['CR No. 003/2025'],
    created_at: '2026-06-18T10:01:00Z'
  }
];
