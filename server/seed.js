import crypto from 'node:crypto';
import { queryOne, runSql, saveDb } from './db.js';

export function hashPassword(password) {
  return crypto.createHash('sha256').update(`rythusaathi:${password}`).digest('hex');
}

const SCHEMES_DATA = [
  {
    slug: 'pm-kisan',
    name: 'PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)',
    short_name: 'PM-KISAN',
    category: 'Income Support',
    ministry: 'Ministry of Agriculture & Farmers Welfare',
    level: 'central',
    states_applicable: 'ALL',
    description:
      'PM-KISAN is a Central Sector Scheme providing income support to eligible landholding farmer families across India to help meet agricultural and domestic expenses.',
    simple_summary:
      'Direct income support of ₹6,000 per year sent to eligible landholding farmer families in three equal installments of ₹2,000.',
    benefits:
      '₹6,000 per year paid directly into the Aadhaar-seeded bank account in three installments of ₹2,000 every four months via Direct Benefit Transfer (DBT).',
    official_url: 'https://pmkisan.gov.in/',
    source_name: 'PM-KISAN Official Portal (Govt. of India)',
    last_verified_date: '2026-01-15',
    is_verified: 1,
    is_recently_added: 0,
    demo_note: '',
    icon: 'Banknote',
    accent_color: 'emerald',
    localized: {
      te: {
        name: 'పీఎం-కిసాన్ (ప్రధాన మంత్రి కిసాన్ సమ్మాన్ నిధి)',
        simple_summary:
          'అర్హులైన భూమి కలిగిన రైతు కుటుంబాలకు సంవత్సరానికి ₹6,000 నేరుగా బ్యాంకు ఖాతాలో మూడు విడతలుగా (₹2,000 చొప్పున) అందిస్తారు.',
        benefits:
          'ప్రతి నాలుగు నెలలకు ఒకసారి ₹2,000 చొప్పున సంవత్సరానికి ₹6,000 DBT ద్వారా బ్యాంకు ఖాతాలో జమ అవుతుంది.',
      },
      kn: {
        name: 'ಪಿಎಂ-ಕಿಸಾನ್ (ಪ್ರಧಾನ ಮಂತ್ರಿ ಕಿಸಾನ್ ಸಮ್ಮಾನ್ ನಿಧಿ)',
        simple_summary:
          'ಅರ್ಹ ಭೂಮಾಲೀಕ ರೈತ ಕುಟುಂಬಗಳಿಗೆ ವರ್ಷಕ್ಕೆ ₹6,000 ಅನ್ನು ಮೂರು ಸಮಾನ ಕಂತುಗಳಲ್ಲಿ (₹2,000) ನೇರವಾಗಿ ಬ್ಯಾಂಕ್ ಖಾತೆಗೆ ಜಮಾ ಮಾಡಲಾಗುತ್ತದೆ.',
        benefits:
          'ಪ್ರತಿ ನಾಲ್ಕು ತಿಂಗಳಿಗೊಮ್ಮೆ ₹2,000 ರಂತೆ ವರ್ಷಕ್ಕೆ ₹6,000 ನೇರ ನಗದು ವರ್ಗಾವಣೆ (DBT).',
      },
      hi: {
        name: 'पीएम-किसान (प्रधानमंत्री किसान सम्मान निधि)',
        simple_summary:
          'पात्र भूमिधारक किसान परिवारों को प्रति वर्ष ₹6,000 की सीधी सहायता तीन किस्तों (₹2,000 प्रत्येक) में दी जाती है।',
        benefits:
          'डीबीटी (DBT) के माध्यम से हर चार महीने में ₹2,000 की तीन समान किस्तों में कुल ₹6,000 प्रति वर्ष।',
      },
    },
    criteria: [
      {
        field: 'owns_land',
        operator: 'eq',
        value: 'yes',
        description: 'Farmer family must hold cultivable agricultural land as per state/UT land records.',
        is_mandatory: 1,
        verification_note: 'Verify land record entries (Pattadar passbook / Pahani / RTC / Khatauni).',
      },
      {
        field: 'has_bank_account',
        operator: 'eq',
        value: 'yes',
        description: 'Active Aadhaar-seeded bank account for Direct Benefit Transfer (DBT).',
        is_mandatory: 1,
        verification_note: 'Bank account should be active and seeded with Aadhaar.',
      },
      {
        field: 'verification',
        operator: 'info',
        value: 'ekyc',
        description: 'e-KYC completion and exclusion category check.',
        is_mandatory: 0,
        verification_note:
          'Certain institutional landholders, taxpayers, and higher-income categories are excluded as per official guidelines.',
      },
    ],
    documents: [
      { doc_key: 'aadhaar', doc_name: 'Aadhaar Card', description: 'Required for identity verification and e-KYC on the official portal.', is_mandatory: 1 },
      { doc_key: 'land_records', doc_name: 'Land Ownership Records', description: 'State land records (e.g., Pattadar Passbook, Pahani, RTC, or Khatauni).', is_mandatory: 1 },
      { doc_key: 'bank_passbook', doc_name: 'Bank Passbook (Active Account)', description: 'For receiving DBT installments directly in your bank account.', is_mandatory: 1 },
      { doc_key: 'mobile_number', doc_name: 'Active Mobile Number', description: 'Linked with Aadhaar for OTP-based e-KYC and status alerts.', is_mandatory: 1 },
    ],
    steps: [
      { step_number: 1, title: 'Understand the scheme', description: 'Review PM-KISAN benefits and exclusion rules on the official portal.' },
      { step_number: 2, title: 'Check eligibility', description: 'Ensure your family holds cultivable land and is not in an excluded category.' },
      { step_number: 3, title: 'Prepare required documents', description: 'Keep Aadhaar, land records, active bank passbook, and linked mobile ready.' },
      { step_number: 4, title: 'Visit official portal or CSC', description: 'Open pmkisan.gov.in (New Farmer Registration) or visit your nearest CSC / Village Agriculture Officer.' },
      { step_number: 5, title: 'Complete registration & e-KYC', description: 'Submit details through the official channel and complete Aadhaar e-KYC.' },
      { step_number: 6, title: 'Track application status', description: 'Use "Know Your Status" on pmkisan.gov.in to monitor verification and installments.' },
    ],
  },
  {
    slug: 'pmfby',
    name: 'Pradhan Mantri Fasal Bima Yojana (PMFBY)',
    short_name: 'PMFBY',
    category: 'Crop Insurance',
    ministry: 'Ministry of Agriculture & Farmers Welfare',
    level: 'central',
    states_applicable: 'ALL',
    description:
      'PMFBY provides affordable crop insurance coverage to farmers against non-preventable natural risks from pre-sowing to post-harvest losses for notified crops.',
    simple_summary:
      'Low-cost government crop insurance that protects farmers from crop loss caused by droughts, floods, cyclones, pests, or hailstorms.',
    benefits:
      'Maximum farmer premium share is capped at 2% for Kharif crops, 1.5% for Rabi crops, and 5% for annual commercial/horticultural crops (balance subsidized by government), as per official guidelines.',
    official_url: 'https://pmfby.gov.in/',
    source_name: 'PMFBY Official Portal (Govt. of India)',
    last_verified_date: '2026-01-15',
    is_verified: 1,
    is_recently_added: 0,
    demo_note: '',
    icon: 'ShieldCheck',
    accent_color: 'blue',
    localized: {
      te: {
        name: 'ప్రధాన మంత్రి ఫసల్ బీమా యోజన (PMFBY)',
        simple_summary:
          'వరదలు, కరువు, తుఫాన్లు లేదా తెగుళ్ల వల్ల పంట నష్టం జరిగితే రైతులను రక్షించే తక్కువ ప్రీమియం పంట బీమా పథకం.',
        benefits:
          'రైతు చెల్లించే గరిష్ట ప్రీమియం: ఖరీఫ్ పంటలకు 2%, రబీ పంటలకు 1.5%, వాణిజ్య/ఉద్యాన పంటలకు 5%. మిగిలినది ప్రభుత్వ సబ్సిడీ.',
      },
      kn: {
        name: 'ಪ್ರಧಾನ ಮಂತ್ರಿ ಫಸಲ್ ಬಿಮಾ ಯೋಜನೆ (PMFBY)',
        simple_summary:
          'ಬರ, ಪ್ರವಾಹ, ಚಂಡಮಾರುತ ಅಥವಾ ಕೀಟಗಳಿಂದ ಬೆಳೆ ಹಾನಿಯಾದಾಗ ರೈತರಿಗೆ ರಕ್ಷಣೆ ನೀಡುವ ಕಡಿಮೆ ಪ್ರೀಮಿಯಂ ಬೆಳೆ ವಿಮೆ ಯೋಜನೆ.',
        benefits:
          'ರೈತರು ಪಾವತಿಸಬೇಕಾದ ಗರಿಷ್ಠ ಪ್ರೀಮಿಯಂ: ಖರೀಫ್ ಬೆಳೆಗಳಿಗೆ 2%, ರಬಿ ಬೆಳೆಗಳಿಗೆ 1.5%, ವಾಣಿಜ್ಯ/ತೋಟಗಾರಿಕೆ ಬೆಳೆಗಳಿಗೆ 5%.',
      },
      hi: {
        name: 'प्रधानमंत्री फसल बीमा योजना (PMFBY)',
        simple_summary:
          'सूखा, बाढ़, ओलावृष्टि या कीटों से फसल नुकसान होने पर किसानों को सुरक्षा देने वाली कम प्रीमियम वाली फसल बीमा योजना।',
        benefits:
          'किसान द्वारा देय अधिकतम प्रीमियम: खरीफ फसलों के लिए 2%, रबी के लिए 1.5% और वाणिज्यिक/बागवानी फसलों के लिए 5%।',
      },
    },
    criteria: [
      {
        field: 'farming_type',
        operator: 'in',
        value: 'Food Crops,Commercial Crops,Horticulture,Mixed Farming,Pulses & Oilseeds',
        description: 'Farmer must cultivate a crop notified by the State Government in that district/area.',
        is_mandatory: 0,
        verification_note: 'Check your district notified crop list and enrollment window on pmfby.gov.in.',
      },
      {
        field: 'has_bank_account',
        operator: 'eq',
        value: 'yes',
        description: 'Active bank account is required for premium payment and claim settlement.',
        is_mandatory: 1,
        verification_note: 'Claim payouts are credited directly to the farmer bank account.',
      },
      {
        field: 'verification',
        operator: 'info',
        value: 'tenant',
        description: 'Both landowner and eligible tenant/sharecropper farmers can participate where supported by state rules.',
        is_mandatory: 0,
        verification_note: 'Tenant farmers may need a tenancy/land possession certificate.',
      },
    ],
    documents: [
      { doc_key: 'aadhaar', doc_name: 'Aadhaar Card', description: 'Identity proof required for farmer enrollment.', is_mandatory: 1 },
      { doc_key: 'land_records', doc_name: 'Land Ownership / Tenancy Record', description: 'Record of Rights, Pattadar Passbook, or valid tenancy agreement.', is_mandatory: 1 },
      { doc_key: 'bank_passbook', doc_name: 'Bank Passbook', description: 'Account copy for claim disbursement.', is_mandatory: 1 },
      { doc_key: 'sowing_cert', doc_name: 'Sowing Certificate (if applicable)', description: 'Issued by village revenue/agriculture official confirming crop sown.', is_mandatory: 0 },
      { doc_key: 'photo', doc_name: 'Passport-size Photograph', description: 'Recent photograph if applying offline through bank/CSC.', is_mandatory: 0 },
    ],
    steps: [
      { step_number: 1, title: 'Understand the scheme', description: 'Check crop insurance coverage, risks covered, and farmer premium share.' },
      { step_number: 2, title: 'Check eligibility', description: 'Verify if your crop and village/mandal are notified for the current season.' },
      { step_number: 3, title: 'Prepare required documents', description: 'Gather Aadhaar, land/tenancy record, bank passbook, and sowing details.' },
      { step_number: 4, title: 'Visit PMFBY portal, bank, or CSC', description: 'Apply through pmfby.gov.in, your bank branch, insurance agent, or nearest CSC.' },
      { step_number: 5, title: 'Complete application & pay premium', description: 'Submit crop area details and receive your official policy receipt before the seasonal cutoff date.' },
      { step_number: 6, title: 'Track status & report loss', description: 'Check policy status on pmfby.gov.in or the Crop Insurance App; report localized losses promptly.' },
    ],
  },
  {
    slug: 'kcc',
    name: 'Kisan Credit Card (KCC)',
    short_name: 'Kisan Credit Card',
    category: 'Credit & Loans',
    ministry: 'Ministry of Agriculture & Farmers Welfare / RBI',
    level: 'central',
    states_applicable: 'ALL',
    description:
      'The Kisan Credit Card scheme helps farmers access timely and affordable short-term credit for crop cultivation, post-harvest expenses, household needs, and allied activities like dairy and fisheries.',
    simple_summary:
      'Easy, low-interest bank credit card for farmers to buy seeds, fertilizers, and meet farming needs without falling into high-interest debt.',
    benefits:
      'Provides revolving short-term credit limits through banks/cooperatives for cultivation and allied activities, with government interest subvention benefits as per prevailing official RBI/GoI guidelines.',
    official_url: 'https://www.myscheme.gov.in/schemes/kcc',
    source_name: 'myScheme / Govt. of India Official Portal',
    last_verified_date: '2026-01-15',
    is_verified: 1,
    is_recently_added: 0,
    demo_note: '',
    icon: 'CreditCard',
    accent_color: 'amber',
    localized: {
      te: {
        name: 'కిసాన్ క్రెడిట్ కార్డ్ (KCC)',
        simple_summary:
          'విత్తనాలు, ఎరువులు మరియు వ్యవసాయ అవసరాల కోసం బ్యాంకుల ద్వారా తక్కువ వడ్డీతో సులభమైన స్వల్పకాలిక రుణం పొందే పథకం.',
        benefits:
          'పంట సాగు, పశుపోషణ మరియు మత్స్య రంగాలకు బ్యాంకుల ద్వారా తక్కువ వడ్డీ రుణ పరిమితి (ప్రభుత్వ వడ్డీ రాయితీ నిబంధనల ప్రకారం).',
      },
      kn: {
        name: 'ಕಿಸಾನ್ ಕ್ರೆಡಿಟ್ ಕಾರ್ಡ್ (KCC)',
        simple_summary:
          'ಬೀಜಗಳು, ರಸಗೊಬ್ಬರಗಳು ಮತ್ತು ಕೃಷಿ ಅಗತ್ಯಗಳಿಗಾಗಿ ಬ್ಯಾಂಕುಗಳ ಮೂಲಕ ಕಡಿಮೆ ಬಡ್ಡಿಯಲ್ಲಿ ಸುಲಭವಾಗಿ ಸಾಲ ಪಡೆಯುವ ಯೋಜನೆ.',
        benefits:
          'ಬೆಳೆ ಬೆಳೆಯಲು ಮತ್ತು ಪಶುಸಂಗೋಪನೆ/ಮೀನುಗಾರಿಕೆಗೆ ಸರ್ಕಾರಿ ಬಡ್ಡಿ ಸಬ್ಸಿಡಿ ನಿಯಮಗಳ ಪ್ರಕಾರ ಅಲ್ಪಾವಧಿ ಸಾಲ ಸೌಲಭ್ಯ.',
      },
      hi: {
        name: 'किसान क्रेडिट कार्ड (KCC)',
        simple_summary:
          'बीज, खाद और खेती की जरूरतों के लिए बैंकों से कम ब्याज दर पर आसान अल्पकालिक ऋण प्राप्त करने की योजना।',
        benefits:
          'खेती, पशुपालन और मत्स्य पालन के लिए प्रचलित सरकारी ब्याज सहायता नियमों के अनुसार बैंक से कार्यशील पूंजी ऋण।',
      },
    },
    criteria: [
      {
        field: 'farmer_category',
        operator: 'in',
        value: 'individual,group',
        description: 'Individual farmers, joint borrowers, tenant farmers, oral lessees, and SHGs/JLGs are eligible to apply.',
        is_mandatory: 1,
        verification_note: 'Final credit limit and sanction depend on the participating bank branch.',
      },
      {
        field: 'has_bank_account',
        operator: 'eq',
        value: 'yes',
        description: 'Active savings bank account with a participating commercial, RRB, or cooperative bank.',
        is_mandatory: 1,
        verification_note: 'You can also apply at a bank branch where you wish to open a KCC account.',
      },
    ],
    documents: [
      { doc_key: 'aadhaar', doc_name: 'Aadhaar Card / ID Proof', description: 'Identity and address proof accepted by the bank.', is_mandatory: 1 },
      { doc_key: 'land_records', doc_name: 'Land Records / Lease Proof', description: 'Ownership records or tenancy proof indicating cultivated area.', is_mandatory: 1 },
      { doc_key: 'photo', doc_name: 'Passport-size Photographs', description: 'Recent photographs (usually 2 copies) for bank KYC.', is_mandatory: 1 },
      { doc_key: 'bank_passbook', doc_name: 'Bank Passbook', description: 'Existing bank account passbook if applying at your current bank.', is_mandatory: 0 },
    ],
    steps: [
      { step_number: 1, title: 'Understand the scheme', description: 'Learn how KCC credit limits, repayment timelines, and interest subvention work.' },
      { step_number: 2, title: 'Check eligibility', description: 'Confirm your farming category (owner, tenant, dairy, fisheries, or group).' },
      { step_number: 3, title: 'Prepare required documents', description: 'Keep ID proof, land/tenancy proof, and passport photographs ready.' },
      { step_number: 4, title: 'Visit bank branch or CSC', description: 'Visit your nearest bank/cooperative society or check myscheme.gov.in for guidance.' },
      { step_number: 5, title: 'Submit KCC application form', description: 'Fill the simplified KCC form with your cropping pattern and land details.' },
      { step_number: 6, title: 'Track approval & receive card', description: 'Follow up with the bank branch for sanction status and card issuance.' },
    ],
  },
  {
    slug: 'pmksy',
    name: 'Pradhan Mantri Krishi Sinchai Yojana (PMKSY)',
    short_name: 'PMKSY',
    category: 'Irrigation & Water',
    ministry: 'Ministry of Agriculture & Farmers Welfare / Jal Shakti',
    level: 'central',
    states_applicable: 'ALL',
    description:
      'PMKSY focuses on expanding cultivable area under assured irrigation and improving on-farm water use efficiency through micro-irrigation technologies like drip and sprinkler systems ("Per Drop More Crop").',
    simple_summary:
      'Government subsidy support to install drip and sprinkler irrigation systems so farmers can save water and grow better crops.',
    benefits:
      'Financial assistance/subsidy for adopting drip and sprinkler micro-irrigation systems, helping reduce water wastage and improve crop yield (exact subsidy percentage depends on state guidelines and farmer category).',
    official_url: 'https://pmksy.gov.in/',
    source_name: 'PMKSY Official Portal (Govt. of India)',
    last_verified_date: '2026-01-15',
    is_verified: 1,
    is_recently_added: 0,
    demo_note: '',
    icon: 'Droplets',
    accent_color: 'cyan',
    localized: {
      te: {
        name: 'ప్రధాన మంత్రి కృషి సించాయి యోజన (PMKSY)',
        simple_summary:
          'నీటిని ఆదా చేసి అధిక దిగుబడి సాధించేందుకు డ్రిప్ మరియు స్ప్రింక్లర్ నీటిపారుదల వ్యవస్థలకు ప్రభుత్వ రాయితీ పథకం.',
        benefits:
          'సూక్ష్మ నీటిపారుదల (డ్రిప్/స్ప్రింక్లర్) పరికరాల ఏర్పాటుకు ఆర్థిక సహాయం/సబ్సిడీ (రాష్ట్ర నిబంధనల ప్రకారం).',
      },
      kn: {
        name: 'ಪ್ರಧಾನ ಮಂತ್ರಿ ಕೃಷಿ ಸಿಂಚಾಯಿ ಯೋಜನೆ (PMKSY)',
        simple_summary:
          'ನೀರನ್ನು ಉಳಿಸಿ ಉತ್ತಮ ಇಳುವರಿ ಪಡೆಯಲು ಡ್ರಿಪ್ ಮತ್ತು ಸ್ಪ್ರಿಂಕ್ಲರ್ ನೀರಾವರಿ ವ್ಯವಸ್ಥೆಗಳಿಗೆ ಸರ್ಕಾರಿ ಸಬ್ಸಿಡಿ ಯೋಜನೆ.',
        benefits:
          'ಸೂಕ್ಷ್ಮ ನೀರಾವರಿ (ಹನಿ/ತುಂತುರು) ವ್ಯವಸ್ಥೆ ಅಳವಡಿಕೆಗೆ ಹಣಕಾಸಿನ ನೆರವು/ಸಬ್ಸಿಡಿ (ರಾಜ್ಯ ಮಾರ್ಗಸೂಚಿಗಳ ಪ್ರಕಾರ).',
      },
      hi: {
        name: 'प्रधानमंत्री कृषि सिंचाई योजना (PMKSY)',
        simple_summary:
          'पानी बचाने और बेहतर उपज पाने के लिए ड्रिप और स्प्रिंकलर सिंचाई प्रणाली लगाने पर सरकारी सब्सिडी योजना।',
        benefits:
          'सूक्ष्म सिंचाई (ड्रिप/स्प्रिंकलर) अपनाने के लिए वित्तीय सहायता/सब्सिडी (राज्य के नियमों और श्रेणी के अनुसार)।',
      },
    },
    criteria: [
      {
        field: 'owns_land',
        operator: 'eq',
        value: 'yes',
        description: 'Applicant should have cultivable land with a reliable water source.',
        is_mandatory: 1,
        verification_note: 'Verify state-specific water source and landholding eligibility.',
      },
      {
        field: 'land_size_acres',
        operator: 'gt',
        value: '0',
        description: 'Valid agricultural land area recorded in official documents.',
        is_mandatory: 1,
        verification_note: 'Small and marginal farmers may receive higher subsidy percentages in many states.',
      },
    ],
    documents: [
      { doc_key: 'aadhaar', doc_name: 'Aadhaar Card', description: 'Identity verification for beneficiary registration.', is_mandatory: 1 },
      { doc_key: 'land_records', doc_name: 'Land Ownership Record', description: 'Land record indicating survey number and area.', is_mandatory: 1 },
      { doc_key: 'bank_passbook', doc_name: 'Bank Passbook', description: 'For direct benefit transfer of approved subsidy.', is_mandatory: 1 },
      { doc_key: 'caste_cert', doc_name: 'Caste Certificate (if applicable)', description: 'May be required for SC/ST category subsidy rates.', is_mandatory: 0 },
      { doc_key: 'photo', doc_name: 'Passport-size Photograph', description: 'Recent photograph for application file.', is_mandatory: 0 },
    ],
    steps: [
      { step_number: 1, title: 'Understand the scheme', description: 'Explore drip and sprinkler options suitable for your crops and soil.' },
      { step_number: 2, title: 'Check eligibility', description: 'Confirm state micro-irrigation guidelines and subsidy percentages.' },
      { step_number: 3, title: 'Prepare required documents', description: 'Keep Aadhaar, land records, bank passbook, and applicable certificates ready.' },
      { step_number: 4, title: 'Visit PMKSY / State Horticulture portal', description: 'Apply through pmksy.gov.in or your state micro-irrigation / agriculture office.' },
      { step_number: 5, title: 'Field verification & installation', description: 'Complete departmental inspection and install approved equipment.' },
      { step_number: 6, title: 'Track subsidy disbursement', description: 'Monitor approval and DBT payment through the official state/PMKSY channel.' },
    ],
  },
  {
    slug: 'soil-health-card',
    name: 'Soil Health Card Scheme',
    short_name: 'Soil Health Card',
    category: 'Soil & Advisory',
    ministry: 'Ministry of Agriculture & Farmers Welfare',
    level: 'central',
    states_applicable: 'ALL',
    description:
      'The Soil Health Card Scheme helps farmers assess soil nutrient status through periodic soil testing and provides crop-wise fertilizer recommendations to improve soil fertility and reduce input costs.',
    simple_summary:
      'Get your farm soil tested to receive a Soil Health Card telling you the right fertilizers and nutrients your crops actually need.',
    benefits:
      'Provides a detailed soil health report covering key nutrients (N, P, K, pH, micronutrients) along with tailored crop-wise fertilizer and soil amendment advice.',
    official_url: 'https://soilhealth.dac.gov.in/',
    source_name: 'Soil Health Card Official Portal (Govt. of India)',
    last_verified_date: '2026-01-15',
    is_verified: 1,
    is_recently_added: 1,
    demo_note: '',
    icon: 'TestTube2',
    accent_color: 'lime',
    localized: {
      te: {
        name: 'సాయిల్ హెల్త్ కార్డ్ పథకం (Soil Health Card)',
        simple_summary:
          'మీ పొలం మట్టిని పరీక్షించి, ఏ పంటకు ఎంత ఎరువు మరియు పోషకాలు అవసరమో తెలియజేసే ఆరోగ్య కార్డును పొందే పథకం.',
        benefits:
          'మట్టి పోషకాల నివేదిక మరియు పంటల వారీగా సరైన ఎరువుల సూచనలు, తద్వారా ఖర్చు తగ్గి దిగుబడి పెరుగుతుంది.',
      },
      kn: {
        name: 'ಮಣ್ಣು ಆರೋಗ್ಯ ಕಾರ್ಡ್ ಯೋಜನೆ (Soil Health Card)',
        simple_summary:
          'ನಿಮ್ಮ ಜಮೀನಿನ ಮಣ್ಣನ್ನು ಪರೀಕ್ಷಿಸಿ, ಬೆಳೆಗಳಿಗೆ ಬೇಕಾದ ಸರಿಯಾದ ಪೋಷಕಾಂಶ ಮತ್ತು ಗೊಬ್ಬರದ ಸಲಹೆ ನೀಡುವ ಕಾರ್ಡ್ ಯೋಜನೆ.',
        benefits:
          'ಮಣ್ಣಿನ ಪೋಷಕಾಂಶ ವರದಿ ಮತ್ತು ಬೆಳೆವಾರು ಗೊಬ್ಬರ ಬಳಕೆಯ ವೈಜ್ಞಾನಿಕ ಶಿಫಾರಸು.',
      },
      hi: {
        name: 'मृदा स्वास्थ्य कार्ड योजना (Soil Health Card)',
        simple_summary:
          'अपने खेत की मिट्टी की जांच कराएं और जानें कि आपकी फसल के लिए कौन सी खाद और पोषक तत्व सही मात्रा में चाहिए।',
        benefits:
          'मिट्टी के पोषक तत्वों की रिपोर्ट और फसल के अनुसार संतुलित उर्वरक सलाह, जिससे लागत घटती है।',
      },
    },
    criteria: [
      {
        field: 'farmer_category',
        operator: 'in',
        value: 'individual,group',
        description: 'Open to farmers cultivating agricultural land across participating states and districts.',
        is_mandatory: 0,
        verification_note: 'Contact your nearest Soil Testing Laboratory (STL) or Krishi Vigyan Kendra (KVK).',
      },
    ],
    documents: [
      { doc_key: 'aadhaar', doc_name: 'Aadhaar Card / ID Proof', description: 'For farmer record identification at the testing centre.', is_mandatory: 0 },
      { doc_key: 'land_records', doc_name: 'Basic Land / Survey Details', description: 'Survey number and village name to tag the soil sample.', is_mandatory: 1 },
      { doc_key: 'mobile_number', doc_name: 'Mobile Number', description: 'To receive soil testing status and download your card.', is_mandatory: 1 },
    ],
    steps: [
      { step_number: 1, title: 'Understand the scheme', description: 'Learn how soil testing helps reduce unnecessary fertilizer spending.' },
      { step_number: 2, title: 'Check eligibility', description: 'All farmers can request soil testing through local agriculture offices.' },
      { step_number: 3, title: 'Collect soil sample', description: 'Take soil samples as guided by your Village Agriculture Officer or KVK.' },
      { step_number: 4, title: 'Submit at Soil Testing Lab', description: 'Visit the nearest soil testing lab or check soilhealth.dac.gov.in.' },
      { step_number: 5, title: 'Receive analysis & recommendations', description: 'Wait for lab testing and crop-wise nutrient advisory generation.' },
      { step_number: 6, title: 'Download or view card', description: 'Print/download your Soil Health Card online from soilhealth.dac.gov.in.' },
    ],
  },
  {
    slug: 'pm-kusum',
    name: 'PM-KUSUM (Solar Pumps & Solar Power)',
    short_name: 'PM-KUSUM',
    category: 'Renewable Energy',
    ministry: 'Ministry of New and Renewable Energy (MNRE)',
    level: 'central',
    states_applicable: 'ALL',
    description:
      'PM-KUSUM promotes clean solar energy in agriculture by supporting standalone solar agriculture pumps, solarizing existing grid-connected pumps, and setting up decentralized solar power plants on barren/fallow land.',
    simple_summary:
      'Subsidy support for installing solar-powered irrigation pumps and solar plants on farmland to cut diesel and electricity costs.',
    benefits:
      'Government financial support toward installation of standalone solar agriculture pumps and solarization of existing pumps (subsidy sharing involves Central and State governments as per official MNRE guidelines).',
    official_url: 'https://pmkusum.mnre.gov.in/',
    source_name: 'MNRE PM-KUSUM Official Portal (Govt. of India)',
    last_verified_date: '2026-01-15',
    is_verified: 1,
    is_recently_added: 1,
    demo_note: '',
    icon: 'Sun',
    accent_color: 'orange',
    localized: {
      te: {
        name: 'పీఎం-కుసుమ్ (PM-KUSUM సౌర పంపులు)',
        simple_summary:
          'డీజిల్ మరియు కరెంట్ ఖర్చులను తగ్గించేందుకు వ్యవసాయ సౌర పంపుల ఏర్పాటుకు ప్రభుత్వ సబ్సిడీ అందించే పథకం.',
        benefits:
          'సౌర వ్యవసాయ పంపులు మరియు పంప్ సోలారైజేషన్ కోసం కేంద్ర మరియు రాష్ట్ర ప్రభుత్వాల ఆర్థిక సహాయం (MNRE నిబంధనల ప్రకారం).',
      },
      kn: {
        name: 'ಪಿಎಂ-ಕುಸುಮ್ (PM-KUSUM ಸೌರ ಪಂಪ್‌ಗಳು)',
        simple_summary:
          'ಡೀಸೆಲ್ ಮತ್ತು ವಿದ್ಯುತ್ ವೆಚ್ಚವನ್ನು ಕಡಿಮೆ ಮಾಡಲು ಕೃಷಿ ಸೌರ ಪಂಪ್‌ಗಳ ಸ್ಥಾಪನೆಗೆ ಸರ್ಕಾರಿ ಸಬ್ಸಿಡಿ ನೀಡುವ ಯೋಜನೆ.',
        benefits:
          'ಸ್ವತಂತ್ರ ಸೌರ ಕೃಷಿ ಪಂಪ್‌ಗಳು ಮತ್ತು ಸೌರಶಕ್ತಿ ಘಟಕಗಳಿಗೆ ಕೇಂದ್ರ ಹಾಗೂ ರಾಜ್ಯ ಸರ್ಕಾರಗಳ ಆರ್ಥಿಕ ನೆರವು.',
      },
      hi: {
        name: 'पीएम-कुसुम (सौर पंप और सौर ऊर्जा योजना)',
        simple_summary:
          'डीजल और बिजली खर्च कम करने के लिए खेतों में सोलर पंप और सौर ऊर्जा संयंत्र लगाने पर सरकारी सब्सिडी।',
        benefits:
          'स्टैंडअलोन सोलर कृषि पंप और मौजूदा पंपों के सोलराइजेशन के लिए केंद्र व राज्य सरकार की वित्तीय सहायता।',
      },
    },
    criteria: [
      {
        field: 'owns_land',
        operator: 'eq',
        value: 'yes',
        description: 'Individual farmers, farmer groups, cooperatives, panchayats, or FPOs with eligible agricultural land.',
        is_mandatory: 1,
        verification_note: 'Check your state nodal agency notification for open tender/application windows.',
      },
      {
        field: 'has_bank_account',
        operator: 'eq',
        value: 'yes',
        description: 'Active bank account for beneficiary contribution and official transactions.',
        is_mandatory: 1,
        verification_note: 'Loan assistance options may also be available through participating banks.',
      },
    ],
    documents: [
      { doc_key: 'aadhaar', doc_name: 'Aadhaar Card', description: 'Identity proof of the farmer or authorized group representative.', is_mandatory: 1 },
      { doc_key: 'land_records', doc_name: 'Land Ownership / Jamabandi Copy', description: 'Proof of agricultural land where solar pump/plant will be installed.', is_mandatory: 1 },
      { doc_key: 'bank_passbook', doc_name: 'Bank Passbook', description: 'Active bank account details.', is_mandatory: 1 },
      { doc_key: 'photo', doc_name: 'Passport-size Photograph', description: 'Recent photograph of the applicant.', is_mandatory: 1 },
      { doc_key: 'mobile_number', doc_name: 'Mobile Number', description: 'For official updates and site verification calls.', is_mandatory: 1 },
    ],
    steps: [
      { step_number: 1, title: 'Understand the scheme', description: 'Review Component A, B, and C options on pmkusum.mnre.gov.in.' },
      { step_number: 2, title: 'Check eligibility', description: 'Verify whether your state nodal agency currently has an active application window.' },
      { step_number: 3, title: 'Prepare required documents', description: 'Keep Aadhaar, land records, bank passbook, and photograph ready.' },
      { step_number: 4, title: 'Visit official MNRE / State portal', description: 'Use ONLY the official links listed on pmkusum.mnre.gov.in (beware of fake websites).' },
      { step_number: 5, title: 'Submit application & beneficiary share', description: 'Complete registration through the authorized state implementing agency.' },
      { step_number: 6, title: 'Track installation & inspection', description: 'Follow official updates for vendor installation and commissioning.' },
    ],
  },
  {
    slug: 'e-nam',
    name: 'e-NAM (National Agriculture Market)',
    short_name: 'e-NAM',
    category: 'Market & Selling',
    ministry: 'Ministry of Agriculture & Farmers Welfare',
    level: 'central',
    states_applicable: 'ALL',
    description:
      'e-NAM is a pan-India electronic trading portal that networks existing APMC mandis to create a unified national market for agricultural commodities, enabling transparent price discovery.',
    simple_summary:
      'Sell your crops online across integrated APMC mandis for transparent bidding and direct bank payments.',
    benefits:
      'Access to broader buyers across connected mandis, transparent online auction price discovery, quality assaying support, and online payment directly to the bank account.',
    official_url: 'https://enam.gov.in/',
    source_name: 'e-NAM Official Portal (Govt. of India)',
    last_verified_date: '2026-01-15',
    is_verified: 1,
    is_recently_added: 0,
    demo_note: '',
    icon: 'Store',
    accent_color: 'teal',
    localized: {
      te: {
        name: 'ఈ-నామ్ (జాతీయ వ్యవసాయ మార్కెట్)',
        simple_summary:
          'మీ పంటలను ఆన్‌లైన్‌లో అనుసంధానించబడిన మార్కెట్లలో పారదర్శక ధరలకు విక్రయించేందుకు ప్రభుత్వ పోర్టల్.',
        benefits:
          'ఎక్కువ కొనుగోలుదారులు, పారదర్శక ఆన్‌లైన్ వేలం మరియు నేరుగా బ్యాంకు ఖాతాలో చెల్లింపులు.',
      },
      kn: {
        name: 'ಇ-ನಾಮ್ (ರಾಷ್ಟ್ರೀಯ ಕೃಷಿ ಮಾರುಕಟ್ಟೆ)',
        simple_summary:
          'ನಿಮ್ಮ ಬೆಳೆಗಳನ್ನು ಆನ್‌ಲೈನ್‌ನಲ್ಲಿ ಜೋಡಿಸಲಾದ ಎಪಿಎಂಸಿ ಮಂಡಿಗಳಲ್ಲಿ ಪಾರದರ್ಶಕ ಬೆಲೆಗೆ ಮಾರಾಟ ಮಾಡುವ ವೇದಿಕೆ.',
        benefits:
          'ಹೆಚ್ಚಿನ ಖರೀದಿದಾರರ ಸಂಪರ್ಕ, ಪಾರದರ್ಶಕ ಹರಾಜು ಮತ್ತು ನೇರ ಬ್ಯಾಂಕ್ ಪಾವತಿ.',
      },
      hi: {
        name: 'ई-नाम (राष्ट्रीय कृषि बाजार)',
        simple_summary:
          'पारदर्शी कीमतों और सीधे भुगतान के लिए अपनी फसल को जुड़े हुए एपीएमसी मंडियों में ऑनलाइन बेचने का मंच।',
        benefits:
          'व्यापक खरीदारों तक पहुंच, पारदर्शी ऑनलाइन नीलामी और सीधे बैंक खाते में भुगतान।',
      },
    },
    criteria: [
      {
        field: 'has_bank_account',
        operator: 'eq',
        value: 'yes',
        description: 'Active bank account required for online settlement of crop sales.',
        is_mandatory: 1,
        verification_note: 'Ensure your nearest mandi is integrated with e-NAM.',
      },
    ],
    documents: [
      { doc_key: 'aadhaar', doc_name: 'Aadhaar Card / ID Proof', description: 'For farmer portal registration.', is_mandatory: 1 },
      { doc_key: 'bank_passbook', doc_name: 'Bank Passbook', description: 'Required for direct online sale payment.', is_mandatory: 1 },
      { doc_key: 'mobile_number', doc_name: 'Mobile Number', description: 'For OTP verification and bid alerts.', is_mandatory: 1 },
    ],
    steps: [
      { step_number: 1, title: 'Understand the scheme', description: 'Check if your nearby APMC mandi is connected to e-NAM.' },
      { step_number: 2, title: 'Check eligibility', description: 'Any farmer wishing to sell at an integrated mandi can register.' },
      { step_number: 3, title: 'Prepare required documents', description: 'Keep ID proof, bank passbook, and active mobile number ready.' },
      { step_number: 4, title: 'Register online or at mandi', description: 'Visit enam.gov.in or the e-NAM helpdesk at your local mandi.' },
      { step_number: 5, title: 'Bring produce for quality assaying', description: 'Submit crop lot details and participate in transparent online bidding.' },
      { step_number: 6, title: 'Receive payment directly', description: 'Track sale invoice and direct bank payment on the portal/app.' },
    ],
  },
  {
    slug: 'aif',
    name: 'Agriculture Infrastructure Fund (AIF)',
    short_name: 'Agri Infra Fund',
    category: 'Infrastructure',
    ministry: 'Ministry of Agriculture & Farmers Welfare',
    level: 'central',
    states_applicable: 'ALL',
    description:
      'AIF is a medium-to-long-term debt financing facility for investment in viable post-harvest management infrastructure and community farming assets such as warehouses, cold storage, and sorting units.',
    simple_summary:
      'Interest-subsidized loan support for building warehouses, cold storage, grading units, and farm infrastructure (ideal for FPOs, cooperatives, and agri-entrepreneurs).',
    benefits:
      'Offers interest subvention and credit guarantee support on eligible loans for post-harvest infrastructure projects, subject to official AIF guidelines.',
    official_url: 'https://agriinfra.dac.gov.in/',
    source_name: 'AIF Official Portal (Govt. of India)',
    last_verified_date: '2026-01-15',
    is_verified: 1,
    is_recently_added: 1,
    demo_note: '',
    icon: 'Warehouse',
    accent_color: 'indigo',
    localized: {
      te: {
        name: 'వ్యవసాయ మౌలిక సదుపాయాల నిధి (AIF)',
        simple_summary:
          'గోదాములు, కోల్డ్ స్టోరేజ్ మరియు ప్రాసెసింగ్ యూనిట్లు నిర్మించేందుకు వడ్డీ రాయితీ రుణ సహాయం (FPOలు మరియు రైతు గ్రూపులకు అనుకూలం).',
        benefits:
          'పోస్ట్-హార్వెస్ట్ మౌలిక సదుపాయాల ప్రాజెక్టులపై వడ్డీ రాయితీ మరియు క్రెడిట్ గ్యారెంటీ సహాయం.',
      },
      kn: {
        name: 'ಕೃಷಿ ಮೂಲಸೌಕರ್ಯ ನಿಧಿ (AIF)',
        simple_summary:
          'ಗೋದಾಮುಗಳು, ಕೋಲ್ಡ್ ಸ್ಟೋರೇಜ್ ಮತ್ತು ಸಂಸ್ಕರಣಾ ಘಟಕಗಳನ್ನು ನಿರ್ಮಿಸಲು ಬಡ್ಡಿ ಸಹಾಯಧನ ಸಾಲ ಯೋಜನೆ.',
        benefits:
          'ಕೊಯ್ಲೋತ್ತರ ಮೂಲಸೌಕರ್ಯ ಯೋಜನೆಗಳಿಗೆ ಬಡ್ಡಿ ಸಬ್ಸಿಡಿ ಮತ್ತು ಸಾಲ ಖಾತರಿ ಬೆಂಬಲ.',
      },
      hi: {
        name: 'कृषि अवसंरचना कोष (AIF)',
        simple_summary:
          'गोदाम, कोल्ड स्टोरेज और प्रसंस्करण इकाइयां बनाने के लिए ब्याज छूट वाले ऋण की सरकारी सुविधा।',
        benefits:
          'फसल कटाई के बाद के बुनियादी ढांचे के लिए ब्याज सहायता और क्रेडिट गारंटी समर्थन।',
      },
    },
    criteria: [
      {
        field: 'farmer_category',
        operator: 'in',
        value: 'group,individual',
        description: 'Open to FPOs, cooperatives, PACS, SHGs, agri-entrepreneurs, and eligible individual farmers.',
        is_mandatory: 0,
        verification_note: 'Best suited for group/FPO or post-harvest business infrastructure projects with a Detailed Project Report (DPR).',
      },
    ],
    documents: [
      { doc_key: 'aadhaar', doc_name: 'Aadhaar / Entity Registration Proof', description: 'Individual ID or FPO/Cooperative registration certificate.', is_mandatory: 1 },
      { doc_key: 'bank_passbook', doc_name: 'Bank Account Details', description: 'Active account for project financing.', is_mandatory: 1 },
      { doc_key: 'land_records', doc_name: 'Land / Lease Agreement for Project', description: 'Proof of site where infrastructure will be built.', is_mandatory: 1 },
    ],
    steps: [
      { step_number: 1, title: 'Understand the scheme', description: 'Check eligible post-harvest projects on agriinfra.dac.gov.in.' },
      { step_number: 2, title: 'Check eligibility', description: 'Confirm whether applying as an FPO, cooperative, SHG, or individual.' },
      { step_number: 3, title: 'Prepare DPR & documents', description: 'Prepare your project report, cost estimate, and land/registration proof.' },
      { step_number: 4, title: 'Apply on AIF portal', description: 'Submit beneficiary registration and application at agriinfra.dac.gov.in.' },
      { step_number: 5, title: 'Bank appraisal & sanction', description: 'Select your lending institution for appraisal and sanction.' },
      { step_number: 6, title: 'Track disbursement', description: 'Monitor project approval and interest subvention status online.' },
    ],
  },
];

const DEMO_NOTIFICATIONS = [
  {
    title: 'Sample Reminder: Keep e-KYC Updated for PM-KISAN',
    message:
      'Demonstration notification: Farmers enrolled in PM-KISAN are encouraged to periodically verify e-KYC and Aadhaar-seeding status only on the official pmkisan.gov.in portal.',
    type: 'reminder',
    state: 'ALL',
    is_demo: 1,
    localized: {
      te: {
        title: 'నమూనా గమనిక: PM-KISAN కోసం e-KYC అప్‌డేట్ చేసుకోండి',
        message: 'డెమో నోటిఫికేషన్: మీ e-KYC స్థితిని అధికారిక pmkisan.gov.in పోర్టల్‌లో మాత్రమే తనిఖీ చేయండి.',
      },
      kn: {
        title: 'ಮಾದರಿ ಜ್ಞಾಪನೆ: PM-KISAN ಗಾಗಿ e-KYC ಪರಿಶೀಲಿಸಿ',
        message: 'ಡೆಮೊ ಅಧಿಸೂಚನೆ: ಅಧಿಕೃತ pmkisan.gov.in ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಮಾತ್ರ ನಿಮ್ಮ e-KYC ಸ್ಥಿತಿಯನ್ನು ಪರಿಶೀಲಿಸಿ.',
      },
      hi: {
        title: 'नमूना अनुस्मारक: PM-KISAN के लिए e-KYC अपडेट रखें',
        message: 'डेमो सूचना: अपनी e-KYC स्थिति केवल आधिकारिक pmkisan.gov.in पोर्टल पर ही जांचें।',
      },
    },
  },
  {
    title: 'Sample Alert: Check PMFBY Seasonal Enrollment Dates',
    message:
      'Demonstration notification: Crop insurance enrollment windows vary by state and season (Kharif/Rabi). Check the exact cutoff date for your district on pmfby.gov.in.',
    type: 'deadline',
    state: 'ALL',
    is_demo: 1,
    localized: {
      te: {
        title: 'నమూనా హెచ్చరిక: PMFBY సీజనల్ గడువు తేదీలు',
        message: 'డెమో నోటిఫికేషన్: మీ జిల్లా పంట బీమా చివరి తేదీని pmfby.gov.in లో తనిఖీ చేయండి.',
      },
    },
  },
  {
    title: 'Recently Added: Soil Health Card & PM-KUSUM Guides',
    message:
      'Demonstration notification: RythuSaathi now includes simplified guides, required document checklists, and official source links for Soil Health Card and PM-KUSUM.',
    type: 'new_scheme',
    state: 'ALL',
    is_demo: 1,
    localized: {
      te: {
        title: 'కొత్తగా జోడించబడింది: సాయిల్ హెల్త్ కార్డ్ & PM-KUSUM',
        message: 'డెమో నోటిఫికేషన్: ఇప్పుడు సాయిల్ హెల్త్ కార్డ్ మరియు PM-KUSUM పూర్తి గైడ్‌లు అందుబాటులో ఉన్నాయి.',
      },
    },
  },
  {
    title: 'Safety Notice: Use Only Official Government Portals',
    message:
      'Demonstration announcement: Never share your OTP, Aadhaar number, or bank PIN with unknown callers or unofficial websites. Verify URLs ending in .gov.in or .nic.in.',
    type: 'announcement',
    state: 'ALL',
    is_demo: 1,
    localized: {
      hi: {
        title: 'सुरक्षा सूचना: केवल आधिकारिक सरकारी पोर्टल का उपयोग करें',
        message: 'डेमो घोषणा: किसी भी अनजान व्यक्ति को OTP या बैंक विवरण न दें।',
      },
    },
  },
];

export function seedDatabase() {
  const existingSchemes = queryOne('SELECT COUNT(*) as count FROM schemes');
  if (!existingSchemes || existingSchemes.count === 0) {
    for (const s of SCHEMES_DATA) {
      const res = runSql(
        `INSERT INTO schemes (
          slug, name, short_name, category, ministry, level, states_applicable,
          description, simple_summary, benefits, official_url, source_name,
          last_verified_date, is_verified, is_recently_added, demo_note,
          icon, accent_color, localized_json
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          s.slug,
          s.name,
          s.short_name,
          s.category,
          s.ministry,
          s.level,
          s.states_applicable,
          s.description,
          s.simple_summary,
          s.benefits,
          s.official_url,
          s.source_name,
          s.last_verified_date,
          s.is_verified,
          s.is_recently_added,
          s.demo_note || '',
          s.icon,
          s.accent_color,
          JSON.stringify(s.localized || {}),
        ],
        false
      );

      const schemeId = res.lastInsertRowid;

      for (const c of s.criteria || []) {
        runSql(
          `INSERT INTO eligibility_criteria (scheme_id, field, operator, value, description, is_mandatory, verification_note)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [schemeId, c.field, c.operator, c.value, c.description, c.is_mandatory, c.verification_note || ''],
          false
        );
      }

      for (const d of s.documents || []) {
        runSql(
          `INSERT INTO required_documents (scheme_id, doc_key, doc_name, description, is_mandatory, localized_json)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [schemeId, d.doc_key, d.doc_name, d.description, d.is_mandatory, JSON.stringify(d.localized || {})],
          false
        );
      }

      for (const st of s.steps || []) {
        runSql(
          `INSERT INTO application_steps (scheme_id, step_number, title, description, localized_json)
           VALUES (?, ?, ?, ?, ?)`,
          [schemeId, st.step_number, st.title, st.description, JSON.stringify(st.localized || {})],
          false
        );
      }
    }
  }

  const existingNotifs = queryOne('SELECT COUNT(*) as count FROM notifications');
  if (!existingNotifs || existingNotifs.count === 0) {
    for (const n of DEMO_NOTIFICATIONS) {
      runSql(
        `INSERT INTO notifications (title, message, type, state, is_demo, localized_json)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [n.title, n.message, n.type, n.state, n.is_demo, JSON.stringify(n.localized || {})],
        false
      );
    }
  }

  const existingDemoFarmer = queryOne('SELECT id FROM farmers WHERE mobile = ?', ['9876543210']);
  if (!existingDemoFarmer) {
    const f1 = runSql(
      `INSERT INTO farmers (name, mobile, password_hash, state, district, village, land_size_acres, farming_type, farmer_category, owns_land, has_bank_account, preferred_language, is_demo)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
      [
        'Ramesh Reddy',
        '9876543210',
        hashPassword('demo123'),
        'Telangana',
        'Nalgonda',
        'Miryalaguda',
        3.5,
        'Food Crops',
        'individual',
        'yes',
        'yes',
        'en',
      ],
      false
    );

    // Pre-save two sample schemes for the demo farmer so dashboard feels alive immediately
    const pmKisan = queryOne('SELECT id FROM schemes WHERE slug = ?', ['pm-kisan']);
    const pmfby = queryOne('SELECT id FROM schemes WHERE slug = ?', ['pmfby']);
    if (pmKisan && f1.lastInsertRowid) {
      runSql(
        `INSERT OR IGNORE INTO saved_schemes (farmer_id, scheme_id, status, checklist_json)
         VALUES (?, ?, ?, ?)`,
        [f1.lastInsertRowid, pmKisan.id, 'in_progress', JSON.stringify({ aadhaar: true, land_records: true, bank_passbook: false, mobile_number: true })],
        false
      );
    }
    if (pmfby && f1.lastInsertRowid) {
      runSql(
        `INSERT OR IGNORE INTO saved_schemes (farmer_id, scheme_id, status, checklist_json)
         VALUES (?, ?, ?, ?)`,
        [f1.lastInsertRowid, pmfby.id, 'saved', JSON.stringify({ aadhaar: true, bank_passbook: true })],
        false
      );
    }
  }

  saveDb();
}
