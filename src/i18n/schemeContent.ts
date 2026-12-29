import type { Language } from '../types';

export const CATEGORY_LABELS: Record<string, Record<Language, string>> = {
  All: { en: 'All', te: 'అన్నీ', kn: 'ಎಲ್ಲಾ', hi: 'सभी' },
  'Income Support': {
    en: 'Income Support',
    te: 'ఆదాయ సహాయం',
    kn: 'ಆದಾಯ ಬೆಂಬಲ',
    hi: 'आय सहायता',
  },
  'Crop Insurance': {
    en: 'Crop Insurance',
    te: 'పంట బీమా',
    kn: 'ಬೆಳೆ ವಿಮೆ',
    hi: 'फसल बीमा',
  },
  'Credit & Loans': {
    en: 'Credit & Loans',
    te: 'రుణాలు & క్రెడిట్',
    kn: 'ಸಾಲ ಮತ್ತು ಕ್ರೆಡಿಟ್',
    hi: 'ऋण एवं क्रेडिट',
  },
  'Irrigation & Water': {
    en: 'Irrigation & Water',
    te: 'నీటిపారుదల & నీరు',
    kn: 'ನೀರಾವರಿ ಮತ್ತು ನೀರು',
    hi: 'सिंचाई एवं जल',
  },
  'Soil & Advisory': {
    en: 'Soil & Advisory',
    te: 'మట్టి & సలహాలు',
    kn: 'ಮಣ್ಣು ಮತ್ತು ಸಲಹೆ',
    hi: 'मृदा एवं सलाह',
  },
  'Renewable Energy': {
    en: 'Renewable Energy',
    te: 'పునరుత్పాదక శక్తి',
    kn: 'ನವೀಕರಿಸಬಹುದಾದ ಶಕ್ತಿ',
    hi: 'नवीकरणीय ऊर्जा',
  },
  'Market & Selling': {
    en: 'Market & Selling',
    te: 'మార్కెట్ & విక్రయం',
    kn: 'ಮಾರುಕಟ್ಟೆ ಮತ್ತು ಮಾರಾಟ',
    hi: 'बाजार एवं बिक्री',
  },
  Infrastructure: {
    en: 'Infrastructure',
    te: 'మౌలిక సదుపాయాలు',
    kn: 'ಮೂಲಸೌಕರ್ಯ',
    hi: 'बुनियादी ढांचा',
  },
};

export const FARMING_TYPE_LABELS: Record<string, Record<Language, string>> = {
  'Food Crops': {
    en: 'Food Crops',
    te: 'ఆహార పంటలు',
    kn: 'ಆಹಾರ ಬೆಳೆಗಳು',
    hi: 'खाद्य फसलें',
  },
  'Commercial Crops': {
    en: 'Commercial Crops',
    te: 'వాణిజ్య పంటలు',
    kn: 'ವಾಣಿಜ್ಯ ಬೆಳೆಗಳು',
    hi: 'वाणिज्यिक फसलें',
  },
  Horticulture: {
    en: 'Horticulture',
    te: 'ఉద్యానవన పంటలు',
    kn: 'ತೋಟಗಾರಿಕೆ',
    hi: 'बागवानी',
  },
  'Pulses & Oilseeds': {
    en: 'Pulses & Oilseeds',
    te: 'పప్పులు & నూనెగింజలు',
    kn: 'ಬೇಳೆಕಾಳುಗಳು ಮತ್ತು ಎಣ್ಣೆಕಾಳುಗಳು',
    hi: 'दालें और तिलहन',
  },
  'Mixed Farming': {
    en: 'Mixed Farming',
    te: 'మిశ్రమ వ్యవసాయం',
    kn: 'ಮಿಶ್ರ ಕೃಷಿ',
    hi: 'मिश्रित खेती',
  },
  'Dairy & Livestock': {
    en: 'Dairy & Livestock',
    te: 'పాడి & పశుపోషణ',
    kn: 'ಹೈನುಗಾರಿಕೆ ಮತ್ತು ಪಶುಸಂಗೋಪನೆ',
    hi: 'डेयरी एवं पशुपालन',
  },
  Fisheries: {
    en: 'Fisheries',
    te: 'మత్స్య రంగం',
    kn: 'ಮೀನುಗಾರಿಕೆ',
    hi: 'मत्स्य पालन',
  },
};

export const DOC_LABELS: Record<
  string,
  Record<Language, { name: string; desc: string }>
> = {
  aadhaar: {
    en: {
      name: 'Aadhaar Card / ID Proof',
      desc: 'Required for identity verification and e-KYC on the official portal.',
    },
    te: {
      name: 'ఆధార్ కార్డు / గుర్తింపు కార్డు',
      desc: 'అధికారిక పోర్టల్‌లో గుర్తింపు ధృవీకరణ మరియు e-KYC కోసం అవసరం.',
    },
    kn: {
      name: 'ಆಧಾರ್ ಕಾರ್ಡ್ / ಗುರುತಿನ ಚೀಟಿ',
      desc: 'ಅಧಿಕೃತ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಗುರುತಿನ ಪರಿಶೀಲನೆ ಮತ್ತು e-KYC ಗಾಗಿ ಅಗತ್ಯ.',
    },
    hi: {
      name: 'आधार कार्ड / पहचान पत्र',
      desc: 'आधिकारिक पोर्टल पर पहचान सत्यापन और ई-केवाईसी के लिए आवश्यक।',
    },
  },
  land_records: {
    en: {
      name: 'Land Ownership / Tenancy Record',
      desc: 'State land records such as Pattadar Passbook, Pahani, RTC, or Khatauni.',
    },
    te: {
      name: 'భూమి యాజమాన్య / కౌలు పత్రాలు',
      desc: 'రాష్ట్ర భూ రికార్డులు (పట్టాదార్ పాస్‌బుక్, పహాణి, RTC లేదా ఖతౌనీ).',
    },
    kn: {
      name: 'ಭೂ ಮಾಲೀಕತ್ವ / ಗೇಣಿ ದಾಖಲೆ',
      desc: 'ರಾಜ್ಯ ಭೂ ದಾಖಲೆಗಳು (ಪಹಣಿ, RTC, ಪಟ್ಟಾದಾರ್ ಪಾಸ್‌ಬುಕ್).',
    },
    hi: {
      name: 'भूमि स्वामित्व / बटाई रिकॉर्ड',
      desc: 'राज्य भूमि रिकॉर्ड जैसे खतौनी, खसरा, पट्टादार पासबुक या RTC।',
    },
  },
  bank_passbook: {
    en: {
      name: 'Bank Passbook (Active Account)',
      desc: 'For receiving Direct Benefit Transfer (DBT) or subsidy amounts directly.',
    },
    te: {
      name: 'బ్యాంక్ పాస్‌బుక్ (యాక్టివ్ ఖాతా)',
      desc: 'DBT లేదా సబ్సిడీ మొత్తాన్ని నేరుగా బ్యాంకు ఖాతాలో పొందడానికి.',
    },
    kn: {
      name: 'ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್ (ಸಕ್ರಿಯ ಖಾತೆ)',
      desc: 'DBT ಅಥವಾ ಸಬ್ಸಿಡಿ ಮೊತ್ತವನ್ನು ನೇರವಾಗಿ ಬ್ಯಾಂಕ್ ಖಾತೆಗೆ ಪಡೆಯಲು.',
    },
    hi: {
      name: 'बैंक पासबुक (सक्रिय खाता)',
      desc: 'सीधे बैंक खाते में डीबीटी (DBT) या सब्सिडी राशि प्राप्त करने के लिए।',
    },
  },
  mobile_number: {
    en: {
      name: 'Active Mobile Number',
      desc: 'Linked with Aadhaar/bank for OTP verification and status alerts.',
    },
    te: {
      name: 'యాక్టివ్ మొబైల్ నంబర్',
      desc: 'OTP ధృవీకరణ మరియు దరఖాస్తు స్థితి సందేశాల కోసం.',
    },
    kn: {
      name: 'ಸಕ್ರಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ',
      desc: 'OTP ಪರಿಶೀಲನೆ ಮತ್ತು ಅರ್ಜಿ ಸ್ಥಿತಿ ಸಂದೇಶಗಳಿಗಾಗಿ.',
    },
    hi: {
      name: 'सक्रिय मोबाइल नंबर',
      desc: 'ओटीपी सत्यापन और आवेदन स्थिति संदेशों के लिए।',
    },
  },
  photo: {
    en: {
      name: 'Passport-size Photograph',
      desc: 'Recent photograph required for bank KYC or offline application.',
    },
    te: {
      name: 'పాస్‌పోర్ట్ సైజు ఫోటో',
      desc: 'బ్యాంక్ KYC లేదా ఆఫ్‌లైన్ దరఖాస్తు కోసం ఇటీవలి ఫోటో.',
    },
    kn: {
      name: 'ಪಾಸ್‌ಪೋರ್ಟ್ ಗಾತ್ರದ ಭಾವಚಿತ್ರ',
      desc: 'ಬ್ಯಾಂಕ್ KYC ಅಥವಾ ಆಫ್‌ಲೈನ್ ಅರ್ಜಿಗಾಗಿ ಇತ್ತೀಚಿನ ಭಾವಚಿತ್ರ.',
    },
    hi: {
      name: 'पासपोर्ट साइज फोटो',
      desc: 'बैंक केवाईसी या ऑफ़लाइन आवेदन के लिए हालिया फोटो।',
    },
  },
  sowing_cert: {
    en: {
      name: 'Sowing Certificate (if applicable)',
      desc: 'Issued by village revenue/agriculture official confirming crop sown.',
    },
    te: {
      name: 'విత్తిన పంట ధృవీకరణ పత్రం (వర్తిస్తే)',
      desc: 'వేసిన పంటను నిర్ధారిస్తూ గ్రామ వ్యవసాయ/రెవెన్యూ అధికారి జారీ చేసేది.',
    },
    kn: {
      name: 'ಬಿತ್ತನೆ ಪ್ರಮಾಣಪತ್ರ (ಅನ್ವಯಿಸಿದರೆ)',
      desc: 'ಬೆಳೆದ ಬೆಳೆಯನ್ನು ದೃಢೀಕರಿಸುವ ಗ್ರಾಮ ಕೃಷಿ/ಕಂದಾಯ ಅಧಿಕಾರಿ ಪತ್ರ.',
    },
    hi: {
      name: 'बुवाई प्रमाण पत्र (यदि लागू हो)',
      desc: 'बोई गई फसल की पुष्टि करने वाला ग्राम कृषि/राजस्व अधिकारी का प्रमाण पत्र।',
    },
  },
  caste_cert: {
    en: {
      name: 'Caste / Income Certificate (if applicable)',
      desc: 'May be required for category-specific subsidy rates.',
    },
    te: {
      name: 'కుల / ఆదాయ ధృవీకరణ పత్రం (వర్తిస్తే)',
      desc: 'వర్గాల వారీ సబ్సిడీ రేట్లను పొందడానికి అవసరం కావచ్చు.',
    },
    kn: {
      name: 'ಜಾತಿ / ಆದಾಯ ಪ್ರಮಾಣಪತ್ರ (ಅನ್ವಯಿಸಿದರೆ)',
      desc: 'ವಿಶೇಷ ವರ್ಗದ ಸಬ್ಸಿಡಿ ದರಗಳಿಗೆ ಅಗತ್ಯವಿರಬಹುದು.',
    },
    hi: {
      name: 'जाति / आय प्रमाण पत्र (यदि लागू हो)',
      desc: 'श्रेणी-विशेष सब्सिडी दरों के लिए आवश्यक हो सकता है।',
    },
  },
};

export const GENERIC_STEP_TITLES: Record<number, Record<Language, string>> = {
  1: {
    en: 'Understand the scheme',
    te: 'పథకాన్ని అర్థం చేసుకోండి',
    kn: 'ಯೋಜನೆಯನ್ನು ಅರ್ಥಮಾಡಿಕೊಳ್ಳಿ',
    hi: 'योजना को समझें',
  },
  2: {
    en: 'Check eligibility',
    te: 'అర్హతను తనిఖీ చేయండి',
    kn: 'ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಿ',
    hi: 'पात्रता जांचें',
  },
  3: {
    en: 'Prepare required documents',
    te: 'అవసరమైన పత్రాలు సిద్ధం చేయండి',
    kn: 'ಅಗತ್ಯ ದಾಖಲೆಗಳನ್ನು ಸಿದ್ಧಪಡಿಸಿ',
    hi: 'आवश्यक दस्तावेज़ तैयार करें',
  },
  4: {
    en: 'Visit official portal or CSC',
    te: 'అధికారిక పోర్టల్ లేదా CSC కి వెళ్లండి',
    kn: 'ಅಧಿಕೃತ ಪೋರ್ಟಲ್ ಅಥವಾ CSC ಗೆ ಭೇಟಿ ನೀಡಿ',
    hi: 'आधिकारिक पोर्टल या CSC पर जाएं',
  },
  5: {
    en: 'Complete the application',
    te: 'దరఖాస్తును పూర్తి చేయండి',
    kn: 'ಅರ್ಜಿಯನ್ನು ಪೂರ್ಣಗೊಳಿಸಿ',
    hi: 'आवेदन पूरा करें',
  },
  6: {
    en: 'Track application status',
    te: 'దరఖాస్తు స్థితిని ట్రాక్ చేయండి',
    kn: 'ಅರ್ಜಿ ಸ್ಥಿತಿಯನ್ನು ಟ್ರ್ಯಾಕ್ ಮಾಡಿ',
    hi: 'आवेदन की स्थिति ट्रैक करें',
  },
};

export const GENERIC_STEP_DESCS: Record<number, Record<Language, string>> = {
  1: {
    en: 'Review scheme benefits, rules, and official guidelines carefully.',
    te: 'పథకం ప్రయోజనాలు, నియమాలు మరియు అధికారిక మార్గదర్శకాలను జాగ్రత్తగా చదవండి.',
    kn: 'ಯೋಜನೆಯ ಪ್ರಯೋಜನಗಳು ಮತ್ತು ಅಧಿಕೃತ ಮಾರ್ಗಸೂಚಿಗಳನ್ನು ಎಚ್ಚರಿಕೆಯಿಂದ ಓದಿ.',
    hi: 'योजना के लाभ, नियम और आधिकारिक दिशानिर्देश ध्यान से पढ़ें।',
  },
  2: {
    en: 'Confirm you meet the basic eligibility criteria for your district and category.',
    te: 'మీ జిల్లా మరియు వర్గానికి సంబంధించిన ప్రాథమిక అర్హత నిబంధనలను నిర్ధారించుకోండి.',
    kn: 'ನಿಮ್ಮ ಜಿಲ್ಲೆ ಮತ್ತು ವರ್ಗಕ್ಕೆ ಮೂಲಭೂತ ಅರ್ಹತೆಯನ್ನು ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.',
    hi: 'अपने जिले और श्रेणी के लिए बुनियादी पात्रता की पुष्टि करें।',
  },
  3: {
    en: 'Keep Aadhaar, bank passbook, land records, and active mobile number ready.',
    te: 'ఆధార్, బ్యాంక్ పాస్‌బుక్, భూ రికార్డులు మరియు మొబైల్ నంబర్ సిద్ధంగా ఉంచండి.',
    kn: 'ಆಧಾರ್, ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್, ಭೂ ದಾಖಲೆ ಮತ್ತು ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯನ್ನು ಸಿದ್ಧವಾಗಿಡಿ.',
    hi: 'आधार, बैंक पासबुक, भूमि रिकॉर्ड और सक्रिय मोबाइल नंबर तैयार रखें।',
  },
  4: {
    en: 'Apply safely only through the official .gov.in website, bank branch, or nearest CSC.',
    te: 'అధికారిక .gov.in వెబ్‌సైట్, బ్యాంక్ శాఖ లేదా సమీప CSC ద్వారా మాత్రమే దరఖాస్తు చేయండి.',
    kn: 'ಅಧಿಕೃತ .gov.in ವೆಬ್‌ಸೈಟ್, ಬ್ಯಾಂಕ್ ಶಾಖೆ ಅಥವಾ ಸಮೀಪದ CSC ಮೂಲಕ ಮಾತ್ರ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ.',
    hi: 'केवल आधिकारिक .gov.in वेबसाइट, बैंक शाखा या नजदीकी CSC के माध्यम से ही आवेदन करें।',
  },
  5: {
    en: 'Submit your form accurately, complete e-KYC if required, and save your receipt.',
    te: 'ఫారమ్‌ను సరిగ్గా సమర్పించి, అవసరమైతే e-KYC పూర్తి చేసి, రసీదును భద్రపరచండి.',
    kn: 'ಫಾರ್ಮ್ ಅನ್ನು ಸರಿಯಾಗಿ ಸಲ್ಲಿಸಿ, ಅಗತ್ಯವಿದ್ದರೆ e-KYC ಪೂರ್ಣಗೊಳಿಸಿ ರಸೀದಿಯನ್ನು ಉಳಿಸಿ.',
    hi: 'फॉर्म सही से जमा करें, आवश्यक होने पर ई-केवाईसी पूरा करें और रसीद सुरक्षित रखें।',
  },
  6: {
    en: 'Monitor verification, approval, or payment updates on the official channel.',
    te: 'అధికారిక పోర్టల్ లేదా కార్యాలయం ద్వారా ఆమోదం మరియు చెల్లింపు స్థితిని తనిఖీ చేయండి.',
    kn: 'ಅಧಿಕೃತ ಪೋರ್ಟಲ್ ಮೂಲಕ ಅನುಮೋದನೆ ಮತ್ತು ಪಾವತಿ ಸ್ಥಿತಿಯನ್ನು ಗಮನಿಸಿ.',
    hi: 'आधिकारिक चैनल पर सत्यापन, स्वीकृति और भुगतान की स्थिति देखते रहें।',
  },
};

export const NOTIF_TYPE_LABELS: Record<string, Record<Language, string>> = {
  new_scheme: { en: 'New Scheme', te: 'కొత్త పథకం', kn: 'ಹೊಸ ಯೋಜನೆ', hi: 'नई योजना' },
  deadline: { en: 'Deadline Reminder', te: 'గడువు హెచ్చరిక', kn: 'ಕೊನೆಯ ದಿನಾಂಕ', hi: 'अंतिम तिथि अनुस्मारक' },
  announcement: { en: 'Announcement', te: 'ప్రకటన', kn: 'ಪ್ರಕಟಣೆ', hi: 'घोषणा' },
  reminder: { en: 'Action Reminder', te: 'గుర్తుచేయడం', kn: 'ಜ್ಞಾಪನೆ', hi: 'अनुस्मारक' },
};
