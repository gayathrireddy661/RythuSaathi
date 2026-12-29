/**
 * Ask RythuSaathi AI Assistant
 * - Uses Gemini or OpenAI API if configured via environment variables.
 * - Provides a fully localized (EN/TE/KN/HI), context-aware rule-based fallback
 *   grounded in the SQLite scheme database.
 * - Never invents government benefits, deadlines, or URLs.
 */

const SIMPLE_TERMS = {
  dbt: {
    en: 'DBT (Direct Benefit Transfer) means the government sends money directly into your bank account without middlemen.',
    te: 'DBT (డైరెక్ట్ బెనిఫిట్ ట్రాన్స్‌ఫర్) అంటే మధ్యవర్తులు లేకుండా ప్రభుత్వ సహాయం నేరుగా మీ బ్యాంకు ఖాతాలో జమ అవ్వడం.',
    kn: 'DBT (ನೇರ ನಗದು ವರ್ಗಾವಣೆ) ಎಂದರೆ ಮಧ್ಯವರ್ತಿಗಳಿಲ್ಲದೆ ಸರ್ಕಾರಿ ಹಣ ನೇರವಾಗಿ ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ಖಾತೆಗೆ ಜಮಾ ಆಗುವುದು.',
    hi: 'DBT (प्रत्यक्ष लाभ अंतरण) का मतलब है कि सरकारी पैसा बिना किसी बिचौलिए के सीधे आपके बैंक खाते में आता है।',
  },
  ekyc: {
    en: 'e-KYC is a quick digital identity check using your Aadhaar and mobile OTP or fingerprint at a CSC centre.',
    te: 'e-KYC అంటే మీ ఆధార్ మరియు మొబైల్ OTP లేదా CSC కేంద్రంలో వేలిముద్ర ద్వారా గుర్తింపును ధృవీకరించుకోవడం.',
    kn: 'e-KYC ಎಂದರೆ ನಿಮ್ಮ ಆಧಾರ್ ಮತ್ತು ಮೊಬೈಲ್ OTP ಅಥವಾ CSC ಕೇಂದ್ರದಲ್ಲಿ ಬೆರಳಚ್ಚು ಮೂಲಕ ಗುರುತು ದೃಢೀಕರಿಸುವುದು.',
    hi: 'e-KYC का मतलब है आपके आधार और मोबाइल OTP या CSC केंद्र पर फिंगरप्रिंट से पहचान सत्यापित करना।',
  },
  msp: {
    en: 'MSP (Minimum Support Price) is the minimum price assured by the government for certain notified crops.',
    te: 'MSP (కనీస మద్దతు ధర) అంటే ప్రభుత్వం కొన్ని పంటలకు హామీ ఇచ్చే కనీస కొనుగోలు ధర.',
    kn: 'MSP (ಕನಿಷ್ಠ ಬೆಂಬಲ ಬೆಲೆ) ಎಂದರೆ ಕೆಲವು ಬೆಳೆಗಳಿಗೆ ಸರ್ಕಾರ ಖಾತರಿ ನೀಡುವ ಕನಿಷ್ಠ ಬೆಲೆ.',
    hi: 'MSP (न्यूनतम समर्थन मूल्य) वह न्यूनतम कीमत है जो सरकार कुछ फसलों के लिए तय करती है।',
  },
  fpo: {
    en: 'FPO (Farmer Producer Organisation) is a registered group of farmers who work together to buy inputs and sell crops.',
    te: 'FPO (రైతు ఉత్పత్తిదారుల సంఘం) అంటే రైతులు కలిసి విత్తనాలు కొనుగోలు చేసి పంటలను విక్రయించే నమోదిత గ్రూప్.',
    kn: 'FPO (ರೈತ ಉತ್ಪಾದಕರ ಸಂಸ್ಥೆ) ಎಂದರೆ ರೈತರು ಒಟ್ಟಾಗಿ ಕೃಷಿ ಪರಿಕರಗಳನ್ನು ಖರೀದಿಸಿ ಬೆಳೆ ಮಾರಾಟ ಮಾಡುವ ನೋಂದಾಯಿತ ಗುಂಪು.',
    hi: 'FPO (किसान उत्पादक संगठन) किसानों का एक पंजीकृत समूह है जो मिलकर खरीद और बिक्री करते हैं।',
  },
  csc: {
    en: 'CSC (Common Service Centre) is a local government-approved digital help centre in villages and towns where you can apply for schemes.',
    te: 'CSC (కామన్ సర్వీస్ సెంటర్) అంటే గ్రామాల్లో మరియు పట్టణాల్లో ప్రభుత్వ పథకాలకు దరఖాస్తు చేసే డిజిటల్ సహాయ కేంద్రం.',
    kn: 'CSC (ಸಾಮಾನ್ಯ ಸೇವಾ ಕೇಂದ್ರ) ಎಂದರೆ ಸರ್ಕಾರಿ ಯೋಜನೆಗಳಿಗೆ ಅರ್ಜಿ ಸಲ್ಲಿಸಬಹುದಾದ ಸ್ಥಳೀಯ ಡಿಜಿಟಲ್ ಸಹಾಯ ಕೇಂದ್ರ.',
    hi: 'CSC (सामान्य सेवा केंद्र) गांवों और कस्बों में स्थित सरकारी डिजिटल सहायता केंद्र है जहाँ से योजनाओं के लिए आवेदन किया जाता है।',
  },
  kharif: {
    en: 'Kharif is the monsoon cropping season (roughly June to October), e.g., paddy, cotton, maize.',
    te: 'ఖరీఫ్ అంటే వర్షాకాల పంట కాలం (జూన్ నుండి అక్టోబర్ వరకు), ఉదా: వరి, పత్తి, మొక్కజొన్న.',
    kn: 'ಖರೀಫ್ ಎಂದರೆ ಮಳೆಗಾಲದ ಬೆಳೆ ಋತು (ಜೂನ್ ನಿಂದ ಅಕ್ಟೋಬರ್), ಉದಾ: ಭತ್ತ, ಹತ್ತಿ, ಮೆಕ್ಕೆಜೋಳ.',
    hi: 'खरीफ मानसून फसल का मौसम है (जून से अक्टूबर), जैसे धान, कपास, मक्का।',
  },
  rabi: {
    en: 'Rabi is the winter cropping season (roughly October to March), e.g., wheat, gram, mustard.',
    te: 'రబీ అంటే శీతాకాల పంట కాలం (అక్టోబర్ నుండి మార్చి వరకు), ఉదా: గోధుమ, శనగలు, ఆవాలు.',
    kn: 'ರಬಿ ಎಂದರೆ ಚಳಿಗಾಲದ ಬೆಳೆ ಋತು (ಅಕ್ಟೋಬರ್ ನಿಂದ ಮಾರ್ಚ್), ಉದಾ: ಗೋಧಿ, ಕಡಲೆ, ಸಾಸಿವೆ.',
    hi: 'रबी सर्दियों की फसल का मौसम है (अक्टूबर से मार्च), जैसे गेहूं, चना, सरसों।',
  },
};

const DOC_NAMES = {
  aadhaar: { en: 'Aadhaar Card', te: 'ఆధార్ కార్డు', kn: 'ಆಧಾರ್ ಕಾರ್ಡ್', hi: 'आधार कार्ड' },
  land_records: { en: 'Land Ownership / Tenancy Record', te: 'భూమి యాజమాన్య / కౌలు పత్రాలు', kn: 'ಭೂ ಮಾಲೀಕತ್ವ / ಗೇಣಿ ದಾಖಲೆ', hi: 'भूमि स्वामित्व / बटाई रिकॉर्ड' },
  bank_passbook: { en: 'Bank Passbook (Active Account)', te: 'బ్యాంక్ పాస్‌బుక్ (యాక్టివ్ ఖాతా)', kn: 'ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್ (ಸಕ್ರಿಯ ಖಾತೆ)', hi: 'बैंक पासबुक (सक्रिय खाता)' },
  mobile_number: { en: 'Active Mobile Number', te: 'యాక్టివ్ మొబైల్ నంబర్', kn: 'ಸಕ್ರಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ', hi: 'सक्रिय मोबाइल नंबर' },
  photo: { en: 'Passport-size Photograph', te: 'పాస్‌పోర్ట్ సైజు ఫోటో', kn: 'ಪಾಸ್‌ಪೋರ್ಟ್ ಗಾತ್ರದ ಭಾವಚಿತ್ರ', hi: 'पासपोर्ट साइज फोटो' },
  sowing_cert: { en: 'Sowing Certificate', te: 'విత్తిన పంట ధృవీకరణ పత్రం', kn: 'ಬಿತ್ತನೆ ಪ್ರಮಾಣಪತ್ರ', hi: 'बुवाई प्रमाण पत्र' },
  caste_cert: { en: 'Caste / Income Certificate', te: 'కుల / ఆదాయ ధృవీకరణ పత్రం', kn: 'ಜಾತಿ / ಆದಾಯ ಪ್ರಮಾಣಪತ್ರ', hi: 'जाति / आय प्रमाण पत्र' },
};

const GENERIC_STEPS = {
  1: { en: 'Understand the scheme benefits and rules.', te: 'పథకం ప్రయోజనాలు మరియు నిబంధనలను అర్థం చేసుకోండి.', kn: 'ಯೋಜನೆಯ ಪ್ರಯೋಜನಗಳು ಮತ್ತು ನಿಯಮಗಳನ್ನು ಅರ್ಥಮಾಡಿಕೊಳ್ಳಿ.', hi: 'योजना के लाभ और नियमों को समझें।' },
  2: { en: 'Check your eligibility for your district.', te: 'మీ జిల్లాకు సంబంధించిన అర్హతను తనిఖీ చేయండి.', kn: 'ನಿಮ್ಮ ಜಿಲ್ಲೆಗೆ ಅರ್ಹತೆಯನ್ನು ಪರಿಶೀಲಿಸಿ.', hi: 'अपने जिले के लिए पात्रता जांचें।' },
  3: { en: 'Prepare required documents (Aadhaar, passbook, land records).', te: 'అవసరమైన పత్రాలు (ఆధార్, పాస్‌బుక్, భూ రికార్డులు) సిద్ధం చేయండి.', kn: 'ಅಗತ್ಯ ದಾಖಲೆಗಳನ್ನು (ಆಧಾರ್, ಪಾಸ್‌ಬುಕ್, ಭೂ ದಾಖಲೆ) ಸಿದ್ಧಪಡಿಸಿ.', hi: 'आवश्यक दस्तावेज़ (आधार, पासबुक, भूमि रिकॉर्ड) तैयार करें।' },
  4: { en: 'Visit the official .gov.in portal, bank, or nearest CSC.', te: 'అధికారిక .gov.in పోర్టల్, బ్యాంక్ లేదా సమీప CSC కి వెళ్లండి.', kn: 'ಅಧಿಕೃತ .gov.in ಪೋರ್ಟಲ್, ಬ್ಯಾಂಕ್ ಅಥವಾ ಸಮೀಪದ CSC ಗೆ ಭೇಟಿ ನೀಡಿ.', hi: 'आधिकारिक .gov.in पोर्टल, बैंक या नजदीकी CSC पर जाएं।' },
  5: { en: 'Submit the application accurately and keep the receipt.', te: 'దరఖాస్తును సరిగ్గా సమర్పించి రసీదును భద్రపరచండి.', kn: 'ಅರ್ಜಿಯನ್ನು ಸರಿಯಾಗಿ ಸಲ್ಲಿಸಿ ರಸೀದಿಯನ್ನು ಉಳಿಸಿ.', hi: 'आवेदन सही से जमा करें और रसीद सुरक्षित रखें।' },
  6: { en: 'Track status through the official channel.', te: 'అధికారిక పోర్టల్ ద్వారా దరఖాస్తు స్థితిని తనిఖీ చేయండి.', kn: 'ಅಧಿಕೃತ ಪೋರ್ಟಲ್ ಮೂಲಕ ಸ್ಥಿತಿಯನ್ನು ಪರಿಶೀಲಿಸಿ.', hi: 'आधिकारिक चैनल से आवेदन की स्थिति ट्रैक करें।' },
};

const LANG_COPY = {
  en: {
    intro: 'Here is what I found from verified RythuSaathi scheme records:',
    benefitsLabel: 'Benefits',
    docsLabel: 'Key Documents Required',
    stepsLabel: 'How to Apply',
    eligLabel: 'Basic Eligibility Indicators',
    eligTip: 'Tip: Open the **Eligibility** page to compare your full farm profile against all schemes.',
    officialLabel: 'Official source',
    lastVerified: 'Last verified',
    verifyNote: 'Note: Final eligibility and approval always depend on official government verification.',
    stateIntro: (st) => `Central Government schemes currently available for farmers in **${st}**:`,
    stateNote: '*Note: State-specific schemes may also be offered by your state agriculture department.*',
    commonDocs: `Common documents typically requested across Indian agricultural schemes:\n• Aadhaar card (keep handy for official portal — do NOT enter real Aadhaar numbers in this prototype)\n• Bank passbook / active bank account details\n• Land ownership or tenancy records\n• Passport-size photograph\n• Active mobile number\n• Applicable caste/income certificate\n\nOpen the **Documents** page to track your readiness per scheme.`,
    eligHelp: `To check which schemes may match your farm profile, please open the **Eligibility** page.\n\nIt groups schemes into:\n• Potentially Eligible\n• More Information Required\n• Not Eligible`,
    fallbackHelp: 'I can help explain government schemes (PM-KISAN, PMFBY, Kisan Credit Card, PMKSY, Soil Health Card, PM-KUSUM, e-NAM, AIF), required documents, eligibility basics, and how to apply. Try asking: "What is PM-KISAN?", "Which documents do I need for crop insurance?", or "What schemes are available in Telangana?"',
    glossTitle: 'Simple Explanation',
  },
  te: {
    intro: 'ధృవీకరించబడిన రైతుసాథి పథక రికార్డుల ఆధారంగా సమాచారం ఇది:',
    benefitsLabel: 'ప్రయోజనాలు',
    docsLabel: 'అవసరమైన ముఖ్య పత్రాలు',
    stepsLabel: 'దరఖాస్తు విధానం',
    eligLabel: 'ప్రాథమిక అర్హత అంశాలు',
    eligTip: 'సూచన: మీ పూర్తి పొలం వివరాలతో తనిఖీ చేయడానికి **అర్హత** పేజీని తెరవండి.',
    officialLabel: 'అధికారిక మూలం',
    lastVerified: 'చివరిగా తనిఖీ చేసినది',
    verifyNote: 'గమనిక: తుది అర్హత మరియు ఆమోదం ఎల్లప్పుడూ ప్రభుత్వ అధికారిక పరిశీలనపై ఆధారపడి ఉంటుంది.',
    stateIntro: (st) => `**${st}** రైతులకు ప్రస్తుతం అందుబాటులో ఉన్న కేంద్ర ప్రభుత్వ పథకాలు:`,
    stateNote: '*గమనిక: రాష్ట్ర ప్రభుత్వ పథకాలను మీ రాష్ట్ర వ్యవసాయ పోర్టల్‌లో కూడా తనిఖీ చేయండి.*',
    commonDocs: `భారత వ్యవసాయ పథకాలకు సాధారణంగా అడిగే పత్రాలు:\n• ఆధార్ కార్డు (ఈ ప్రోటోటైప్‌లో నిజమైన నంబర్ నమోదు చేయవద్దు)\n• బ్యాంక్ పాస్‌బుక్ / యాక్టివ్ ఖాతా వివరాలు\n• భూమి యాజమాన్య లేదా కౌలు పత్రాలు\n• పాస్‌పోర్ట్ సైజు ఫోటో\n• యాక్టివ్ మొబైల్ నంబర్\n• వర్తించే కుల/ఆదాయ ధృవీకరణ పత్రం\n\n**పత్రాలు** పేజీని తెరిచి చెక్‌లిస్ట్‌ను ఉపయోగించండి.`,
    eligHelp: `మీ పొలానికి ఏ పథకాలు సరిపోతాయో తెలుసుకోవడానికి **అర్హత** పేజీని తెరవండి.\n\nఅది పథకాలను ఇలా చూపిస్తుంది:\n• అర్హత ఉండవచ్చు\n• మరింత సమాచారం అవసరం\n• అర్హత లేదు`,
    fallbackHelp: 'నేను ప్రభుత్వ పథకాల (PM-KISAN, PMFBY, కిసాన్ క్రెడిట్ కార్డ్, PMKSY, సాయిల్ హెల్త్ కార్డ్, PM-KUSUM, e-NAM), అవసరమైన పత్రాలు మరియు దరఖాస్తు విధానాన్ని సులభంగా వివరించగలను. ఉదాహరణకు: "PM-KISAN అంటే ఏమిటి?" లేదా "పంట బీమాకు ఏ పత్రాలు కావాలి?" అని అడగండి.',
    glossTitle: 'సులభమైన వివరణ',
  },
  kn: {
    intro: 'ಪರಿಶೀಲಿಸಿದ ರೈತುಸಾಥಿ ಯೋಜನೆ ದಾಖಲೆಗಳಿಂದ ಸಿಕ್ಕ ಮಾಹಿತಿ ಇಲ್ಲಿದೆ:',
    benefitsLabel: 'ಪ್ರಯೋಜನಗಳು',
    docsLabel: 'ಅಗತ್ಯವಿರುವ ಪ್ರಮುಖ ದಾಖಲೆಗಳು',
    stepsLabel: 'ಅರ್ಜಿ ಸಲ್ಲಿಸುವ ವಿಧಾನ',
    eligLabel: 'ಮೂಲಭೂತ ಅರ್ಹತೆ ಅಂಶಗಳು',
    eligTip: 'ಸಲಹೆ: ನಿಮ್ಮ ಸಂಪೂರ್ಣ ವಿವರಗಳೊಂದಿಗೆ ಪರಿಶೀಲಿಸಲು **ಅರ್ಹತೆ** ಪುಟವನ್ನು ತೆರೆಯಿರಿ.',
    officialLabel: 'ಅಧಿಕೃತ ಮೂಲ',
    lastVerified: 'ಕೊನೆಯದಾಗಿ ಪರಿಶೀಲಿಸಿದ ದಿನಾಂಕ',
    verifyNote: 'ಗಮನಿಸಿ: ಅಂತಿಮ ಅರ್ಹತೆ ಮತ್ತು ಅನುಮೋದನೆಯು ಯಾವಾಗಲೂ ಅಧಿಕೃತ ಸರ್ಕಾರಿ ಪರಿಶೀಲನೆಗೆ ಒಳಪಟ್ಟಿರುತ್ತದೆ.',
    stateIntro: (st) => `**${st}** ರೈತರಿಗೆ ಪ್ರಸ್ತುತ ಲಭ್ಯವಿರುವ ಕೇಂದ್ರ ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು:`,
    stateNote: '*ಗಮನಿಸಿ: ರಾಜ್ಯ ಮಟ್ಟದ ಯೋಜನೆಗಳಿಗಾಗಿ ನಿಮ್ಮ ರಾಜ್ಯ ಕೃಷಿ ಇಲಾಖೆ ಪೋರ್ಟಲ್ ಪರಿಶೀಲಿಸಿ.*',
    commonDocs: `ಭಾರತೀಯ ಕೃಷಿ ಯೋಜನೆಗಳಿಗೆ ಸಾಮಾನ್ಯವಾಗಿ ಕೇಳುವ ದಾಖಲೆಗಳು:\n• ಆಧಾರ್ ಕಾರ್ಡ್ (ಈ ಮಾದರಿ ಆ್ಯಪ್‌ನಲ್ಲಿ ನಿಜವಾದ ಸಂಖ್ಯೆ ನಮೂದಿಸಬೇಡಿ)\n• ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್ / ಸಕ್ರಿಯ ಖಾತೆ ವಿವರಗಳು\n• ಭೂ ಮಾಲೀಕತ್ವ ಅಥವಾ ಗೇಣಿ ದಾಖಲೆಗಳು\n• ಪಾಸ್‌ಪೋರ್ಟ್ ಗಾತ್ರದ ಭಾವಚಿತ್ರ\n• ಸಕ್ರಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ\n• ಅನ್ವಯಿಸುವ ಜಾತಿ/ಆದಾಯ ಪ್ರಮಾಣಪತ್ರ\n\n**ದಾಖಲೆಗಳು** ಪುಟದಲ್ಲಿ ನಿಮ್ಮ ಸಿದ್ಧತೆಯನ್ನು ಗುರುತಿಸಿ.`,
    eligHelp: `ನಿಮ್ಮ ಜಮೀನಿಗೆ ಯಾವ ಯೋಜನೆಗಳು ಹೊಂದುತ್ತವೆ ಎಂದು ಪರಿಶೀಲಿಸಲು **ಅರ್ಹತೆ** ಪುಟವನ್ನು ತೆರೆಯಿರಿ.\n\nಇದು ಯೋಜನೆಗಳನ್ನು ಹೀಗೆ ತೋರಿಸುತ್ತದೆ:\n• ಅರ್ಹರಾಗಿರಬಹುದು\n• ಹೆಚ್ಚಿನ ಮಾಹಿತಿ ಅಗತ್ಯ\n• ಅರ್ಹರಲ್ಲ`,
    fallbackHelp: 'ನಾನು ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು (PM-KISAN, PMFBY, ಕಿಸಾನ್ ಕ್ರೆಡಿಟ್ ಕಾರ್ಡ್, PMKSY, ಮಣ್ಣು ಆರೋಗ್ಯ ಕಾರ್ಡ್, PM-KUSUM, e-NAM), ಅಗತ್ಯ ದಾಖಲೆಗಳು ಮತ್ತು ಅರ್ಜಿ ಸಲ್ಲಿಸುವ ವಿಧಾನವನ್ನು ಸರಳವಾಗಿ ವಿವರಿಸಬಲ್ಲೆ.',
    glossTitle: 'ಸರಳ ವಿವರಣೆ',
  },
  hi: {
    intro: 'सत्यापित रायथुसाथी योजना रिकॉर्ड के आधार पर जानकारी यहाँ है:',
    benefitsLabel: 'लाभ',
    docsLabel: 'आवश्यक प्रमुख दस्तावेज़',
    stepsLabel: 'आवेदन कैसे करें',
    eligLabel: 'बुनियादी पात्रता संकेत',
    eligTip: 'सुझाव: अपनी पूरी प्रोफ़ाइल से तुलना करने के लिए **पात्रता** पेज खोलें।',
    officialLabel: 'आधिकारिक स्रोत',
    lastVerified: 'अंतिम सत्यापन',
    verifyNote: 'नोट: अंतिम पात्रता और स्वीकृति हमेशा आधिकारिक सरकारी सत्यापन पर निर्भर करती है।',
    stateIntro: (st) => `**${st}** के किसानों के लिए वर्तमान में उपलब्ध केंद्र सरकार की योजनाएं:`,
    stateNote: '*नोट: राज्य की विशेष योजनाओं के लिए अपने राज्य कृषि पोर्टल को भी देखें।*',
    commonDocs: `भारतीय कृषि योजनाओं में आमतौर पर मांगे जाने वाले दस्तावेज़:\n• आधार कार्ड (इस प्रोटोटाइप में वास्तविक नंबर दर्ज न करें)\n• बैंक पासबुक / सक्रिय खाता विवरण\n• भूमि स्वामित्व या बटाई रिकॉर्ड\n• पासपोर्ट साइज फोटो\n• सक्रिय मोबाइल नंबर\n• लागू होने पर जाति/आय प्रमाण पत्र\n\nतैयारी ट्रैक करने के लिए **दस्तावेज़** पेज खोलें।`,
    eligHelp: `यह जांचने के लिए कि कौन सी योजनाएं आपके खेत से मेल खाती हैं, कृपया **पात्रता** पेज खोलें।\n\nयह योजनाओं को इनमें बांटता है:\n• संभावित रूप से पात्र\n• अधिक जानकारी आवश्यक\n• पात्र नहीं`,
    fallbackHelp: 'मैं आपको सरकारी योजनाओं (PM-KISAN, PMFBY, किसान क्रेडिट कार्ड, PMKSY, मृदा स्वास्थ्य कार्ड, PM-KUSUM, e-NAM), आवश्यक दस्तावेज़ों और आवेदन प्रक्रिया को सरल भाषा में समझा सकता हूँ।',
    glossTitle: 'सरल व्याख्या',
  },
};

function getLocalizedSchemeField(scheme, field, lang) {
  if (!lang || lang === 'en') return scheme[field];
  try {
    const loc =
      typeof scheme.localized_json === 'string'
        ? JSON.parse(scheme.localized_json || '{}')
        : scheme.localized_json || {};
    return loc[lang]?.[field] || scheme[field];
  } catch {
    return scheme[field];
  }
}

function findMatchingSchemes(queryLower, schemes) {
  const keywordMap = {
    'pm-kisan': ['pm-kisan', 'pmkisan', 'pm kisan', 'kisan samman', '6000', '2000', 'income support', 'పిఎం-కిసాన్', 'పీఎం కిసాన్', 'పీఎం-కిసాన్', 'ಪಿಎಂ ಕಿಸಾನ್', 'ಪಿಎಂ-ಕಿಸಾನ್', 'पीएम किसान', 'पीएम-किसान'],
    pmfby: ['pmfby', 'fasal bima', 'crop insurance', 'insurance', 'bima', 'పంట బీమా', 'బీమా', 'ಬೆಳೆ ವಿಮೆ', 'ವಿಮೆ', 'फसल बीमा', 'बीमा'],
    kcc: ['kcc', 'kisan credit', 'credit card', 'loan', 'crop loan', 'రుణం', 'క్రెడిట్ కార్డ్', 'కిసాన్ క్రెడిట్', 'ಕ್ರೆಡಿಟ್ ಕಾರ್ಡ್', 'ಕಿಸಾನ್ ಕ್ರೆಡಿಟ್', 'ಕೃಷಿ ಸಾಲ', 'किसान क्रेडिट', 'ऋण', 'लोन'],
    pmksy: ['pmksy', 'sinchai', 'irrigation', 'drip', 'sprinkler', 'water', 'నీటిపారుదల', 'డ్రిప్', 'ನೀರಾವರಿ', 'सिंचाई', 'ड्रिप'],
    'soil-health-card': ['soil', 'soil health', 'shc', 'fertilizer', 'testing', 'మట్టి', 'నేల', 'ಮಣ್ಣು', 'मृदा', 'मिट्टी'],
    'pm-kusum': ['kusum', 'pm-kusum', 'solar', 'pump', 'solar pump', 'సోలార్', 'సౌర', 'కుసుమ్', 'ಸೌರ', 'ಕುಸುಮ್', 'सोलर', 'सौर', 'कुसुम'],
    'e-nam': ['enam', 'e-nam', 'mandi', 'market', 'sell crop', 'మార్కెట్', 'ಮಾರುಕಟ್ಟೆ', 'मंडी'],
    aif: ['aif', 'infrastructure', 'warehouse', 'cold storage', 'agri infra', 'గోదాము', 'कोल्ड स्टोरेज'],
  };

  const matched = [];
  for (const scheme of schemes) {
    const keys = keywordMap[scheme.slug] || [scheme.slug, scheme.short_name.toLowerCase()];
    if (keys.some((k) => queryLower.includes(k)) || queryLower.includes(scheme.name.toLowerCase())) {
      matched.push(scheme);
    }
  }
  return matched;
}

function buildRuleBasedReply(message, language, schemes, farmer) {
  const lang = ['en', 'te', 'kn', 'hi'].includes(language) ? language : 'en';
  const q = String(message || '').toLowerCase();

  let effectiveLang = lang;
  if (q.includes('in telugu') || q.includes('telugu lo')) effectiveLang = 'te';
  else if (q.includes('in kannada')) effectiveLang = 'kn';
  else if (q.includes('in hindi')) effectiveLang = 'hi';
  else if (q.includes('in english')) effectiveLang = 'en';

  const copy = LANG_COPY[effectiveLang];
  const sources = [];

  // Glossary terms
  for (const [term, explanations] of Object.entries(SIMPLE_TERMS)) {
    if (
      q.includes(`what is ${term}`) ||
      q.includes(`${term} mean`) ||
      q.includes(`explain ${term}`) ||
      q.includes(`${term} అంటే`) ||
      q.includes(`${term} ಎಂದರೇನು`) ||
      q.includes(`${term} क्या`) ||
      (q.split(/\s+/).includes(term) && (q.includes('mean') || q.includes('meaning')))
    ) {
      return {
        reply: `**${copy.glossTitle} (${term.toUpperCase()}):**\n${explanations[effectiveLang] || explanations.en}\n\n${copy.verifyNote}`,
        sources: [{ title: 'myScheme Official Portal', url: 'https://www.myscheme.gov.in/' }],
        provider: 'rule-based',
      };
    }
  }

  const matchedSchemes = findMatchingSchemes(q, schemes);
  const asksDocs =
    q.includes('document') || q.includes('papers') || q.includes('aadhaar') || q.includes('required') ||
    q.includes('పత్రాలు') || q.includes('కావాలి') || q.includes('ದಾಖಲೆ') || q.includes('दस्तावेज़') || q.includes('कागज');
  const asksApply =
    q.includes('apply') || q.includes('how to') || q.includes('register') || q.includes('process') ||
    q.includes('దరఖాస్తు') || q.includes('ఎలా') || q.includes('ಅರ್ಜಿ') || q.includes('ಹೇಗೆ') || q.includes('आवेदन') || q.includes('कैसे');
  const asksEligibility =
    q.includes('eligib') || q.includes('qualify') || q.includes('can i get') || q.includes('am i') ||
    q.includes('అర్హత') || q.includes('ಅರ್ಹತೆ') || q.includes('पात्र');
  const asksState =
    q.includes('telangana') || q.includes('తెలంగాణ') || q.includes('तेलंगाना') ||
    q.includes('andhra') || q.includes('karnataka') || q.includes('కర్ణాటక') || q.includes('ಕರ್ನಾಟಕ') ||
    q.includes('maharashtra') || q.includes('state') || q.includes('available in') ||
    q.includes('ఉన్న పథకాలు') || q.includes('ಲಭ್ಯವಿರುವ ಯೋಜನೆ') || q.includes('उपलब्ध योजना');

  if (matchedSchemes.length > 0) {
    const scheme = matchedSchemes[0];
    const sName = getLocalizedSchemeField(scheme, 'name', effectiveLang);
    const sSummary = getLocalizedSchemeField(scheme, 'simple_summary', effectiveLang);
    const sBenefits = getLocalizedSchemeField(scheme, 'benefits', effectiveLang);
    sources.push({
      title: `${scheme.short_name} – ${scheme.source_name}`,
      url: scheme.official_url,
    });

    const parts = [`${copy.intro}\n\n**${sName}**`];
    parts.push(`${sSummary}`);
    parts.push(`**${copy.benefitsLabel}:** ${sBenefits}`);

    if (asksDocs || (!asksApply && !asksEligibility)) {
      const docs = (scheme.required_documents || [])
        .slice(0, 6)
        .map((d) => `• ${DOC_NAMES[d.doc_key]?.[effectiveLang] || d.doc_name}`)
        .join('\n');
      if (docs) parts.push(`**${copy.docsLabel}:**\n${docs}`);
    }

    if (asksApply) {
      const steps = (scheme.application_steps || [])
        .map((st) => {
          const text = effectiveLang === 'en' ? `${st.title}: ${st.description}` : GENERIC_STEPS[st.step_number]?.[effectiveLang] || `${st.title}: ${st.description}`;
          return `${st.step_number}. ${text}`;
        })
        .join('\n');
      if (steps) parts.push(`**${copy.stepsLabel}:**\n${steps}`);
    }

    if (asksEligibility) {
      parts.push(copy.eligTip);
    }

    parts.push(`**${copy.officialLabel}:** ${scheme.official_url} (${copy.lastVerified}: ${scheme.last_verified_date})`);
    parts.push(copy.verifyNote);

    return {
      reply: parts.join('\n\n'),
      sources,
      provider: 'rule-based',
    };
  }

  if (asksState || q.includes('schemes available') || q.includes('list schemes')) {
    const stateName =
      q.includes('telangana') || q.includes('తెలంగాణ') || q.includes('तेलंगाना')
        ? 'Telangana'
        : q.includes('andhra')
        ? 'Andhra Pradesh'
        : q.includes('karnataka') || q.includes('కర్ణాటక') || q.includes('ಕರ್ನಾಟಕ')
        ? 'Karnataka'
        : q.includes('maharashtra')
        ? 'Maharashtra'
        : farmer?.state || 'India';

    const applicable = schemes.filter(
      (s) => s.states_applicable === 'ALL' || s.states_applicable.toLowerCase().includes(stateName.toLowerCase())
    );

    const listText = applicable
      .map((s) => `• **${s.short_name}** — ${getLocalizedSchemeField(s, 'simple_summary', effectiveLang)}`)
      .join('\n');

    for (const s of applicable.slice(0, 4)) {
      sources.push({ title: s.short_name, url: s.official_url });
    }

    return {
      reply: `${copy.intro}\n\n${copy.stateIntro(stateName)}\n\n${listText}\n\n${copy.stateNote}\n\n${copy.verifyNote}`,
      sources,
      provider: 'rule-based',
    };
  }

  if (asksDocs) {
    return {
      reply: `${copy.intro}\n\n${copy.commonDocs}\n\n${copy.verifyNote}`,
      sources: [{ title: 'myScheme Official Portal', url: 'https://www.myscheme.gov.in/' }],
      provider: 'rule-based',
    };
  }

  if (asksEligibility) {
    return {
      reply: `${copy.intro}\n\n${copy.eligHelp}\n\n${copy.verifyNote}`,
      sources: [{ title: 'PM-KISAN Official Portal', url: 'https://pmkisan.gov.in/' }],
      provider: 'rule-based',
    };
  }

  return {
    reply: `${copy.fallbackHelp}\n\n${copy.verifyNote}`,
    sources: [
      { title: 'PM-KISAN', url: 'https://pmkisan.gov.in/' },
      { title: 'PMFBY', url: 'https://pmfby.gov.in/' },
      { title: 'myScheme', url: 'https://www.myscheme.gov.in/' },
    ],
    provider: 'rule-based',
  };
}

async function callGeminiAPI(apiKey, prompt) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.3, maxOutputTokens: 600 },
    }),
  });
  if (!res.ok) {
    throw new Error(`Gemini API failed with status ${res.status}`);
  }
  const data = await res.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text || null;
}

async function callOpenAIAPI(apiKey, systemPrompt, userMessage) {
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage },
      ],
      temperature: 0.3,
      max_tokens: 600,
    }),
  });
  if (!res.ok) {
    throw new Error(`OpenAI API failed with status ${res.status}`);
  }
  const data = await res.json();
  return data?.choices?.[0]?.message?.content || null;
}

export async function askRythuSaathi({ message, language = 'en', schemes = [], farmer = null }) {
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  const openaiKey = process.env.OPENAI_API_KEY?.trim();

  if (geminiKey || openaiKey) {
    const schemeContext = schemes
      .map(
        (s) =>
          `- ${s.name} (${s.short_name}): ${s.simple_summary} Benefits: ${s.benefits} Official URL: ${s.official_url} (Verified: ${s.last_verified_date})`
      )
      .join('\n');

    const farmerContext = farmer
      ? `Farmer Profile: State=${farmer.state}, District=${farmer.district}, Land=${farmer.land_size_acres} acres, Farming=${farmer.farming_type}, Category=${farmer.farmer_category}`
      : 'Farmer Profile: Guest user';

    const langNames = { en: 'English', te: 'Telugu (తెలుగు)', kn: 'Kannada (ಕನ್ನಡ)', hi: 'Hindi (हिन्दी)' };
    const systemPrompt = `You are Ask RythuSaathi, a friendly government agricultural scheme assistant for Indian farmers.
CRITICAL LANGUAGE RULE: You MUST respond completely in ${langNames[language] || 'English'} using its native script (unless the user explicitly requests another language in the message).
STRICT ACCURACY RULES:
1. Only use the verified scheme facts below. Never invent benefit amounts, deadlines, eligibility rules, or URLs.
2. Always remind the farmer in ${langNames[language] || 'English'} that final eligibility depends on official government verification.
3. Explain complicated terms simply.
4. Include relevant official URLs from the list below.

${farmerContext}

Verified Scheme Database:
${schemeContext}`;

    try {
      const replyText = geminiKey
        ? await callGeminiAPI(geminiKey, `${systemPrompt}\n\nFarmer question: ${message}`)
        : await callOpenAIAPI(openaiKey, systemPrompt, message);

      if (replyText) {
        const matched = findMatchingSchemes(String(message).toLowerCase(), schemes);
        const sources = matched.length
          ? matched.map((s) => ({ title: `${s.short_name} Official Portal`, url: s.official_url }))
          : [{ title: 'myScheme Official Portal', url: 'https://www.myscheme.gov.in/' }];
        return {
          reply: replyText.trim(),
          sources,
          provider: geminiKey ? 'gemini' : 'openai',
        };
      }
    } catch (err) {
      console.warn('LLM API failed, falling back to rule-based engine:', err.message);
    }
  }

  return buildRuleBasedReply(message, language, schemes, farmer);
}
