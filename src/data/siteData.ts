export const COMPANY_INFO = {
  name: 'Caritas Safety Products Private Limited',
  shortName: 'Caritas Safety',
  tagline: 'Leading Latex Surgical and Examination Gloves Manufacturer',
  brochureIntro:
    'We are a specialised manufacturer of high-quality latex surgical and examination gloves, available in both powdered and powder-free variants. Our purpose is simple: to deliver reliable hand protection that lets healthcare professionals work with confidence and keeps patients safe. Every glove we make carries that responsibility.',
  registeredAddress:
    '520, Sun Avenue One, Near Sun Prima, Ambawadi, Ahmedabad - 380006, Gujarat, India',
  factoryAddress:
    'S.R.NO. 1047, 1048, Opp. Mahalaxmi Industries, Untva – Rajpur Road, Village-Untva, Ta-Kadi, Di-Mehsana, Pin – 382715 / 384440, Gujarat, India',
  email: 'info@caritassafety.com',
  phones: [
    { label: 'Phone 1', number: '+91 98989 99929', raw: '919898999929' },
    { label: 'Factory Unit', number: '+91 88665 99612', raw: '918866599612' },
  ],
  whatsappNumber: '919898999929',
  gstNumber: '24AALCC3341C1Z5',
  udyamNumber: 'UDYAM-GJ-01-0328322',
  cinNumber: 'Lorem ipsum (Enter CIN Number)',
  incorporationDate: '25 September 2023',
  commencementDate: 'March 2025',
  annualCapacity: '100 Million',
  googleMapsUrl:
    'https://maps.google.com/maps/search/Caritas%20Safety%20Products%20Pvt%20Ltd/@23.32666778564453,72.37417602539062,17z',
  googleMapsEmbedUrl:
    'https://www.google.com/maps?q=23.32666778564453,72.37417602539062&z=15&output=embed',
};

/** opens a WhatsApp chat with us, with the first message already written */
export const WHATSAPP_QUOTE_URL = `https://wa.me/${COMPANY_INFO.whatsappNumber}?text=${encodeURIComponent(
  'Hello Caritas Safety Products Team, I would like to request a quote for latex surgical / examination gloves.'
)}`;

export const WHAT_SETS_US_APART = [
  {
    title: 'Built for Healthcare',
    desc: 'Our gloves are designed around the needs of the people who depend on them most: surgeons, clinicians and care teams. Each pair supports their work and protects lives.',
  },
  {
    title: 'Modern Manufacturing, Consistent Results',
    desc: 'Our facility combines contemporary infrastructure with advanced production technology, ensuring uniform quality, efficient output and dependable performance in every batch.',
  },
  {
    title: 'A Complete Range for Every Requirement',
    desc: 'Surgical and examination gloves in multiple sizes, in powdered and powder-free options, serve hospitals, clinics, laboratories and the wider medical industry.',
  },
  {
    title: 'Quality at Every Stage',
    desc: 'Quality control is built into every step of our process, from raw material selection to final product inspection, so that what reaches you meets the standard we promise.',
  },
  {
    title: 'Certified to Recognised Standards',
    desc: 'We are committed to meeting applicable quality and regulatory requirements, supported by relevant certifications and licences, including ISO, CDSCO and ISI.',
  },
  {
    title: 'Capacity You Can Count On',
    desc: 'Our strong production capabilities are designed for bulk requirements and a steady, dependable supply, so your stock never runs short when it matters.',
  },
  {
    title: 'Partnerships Built on Reliability',
    desc: 'We build long-term relationships through consistent product quality, competitive pricing, timely deliveries and responsive customer service.',
  },
];

export const VISION_AND_DIRECTION = {
  globalVision:
    'We aim to grow our presence across domestic and international markets, becoming a trusted name in medical-grade hand protection.',
  continuousImprovement:
    'We keep investing in technology, process optimisation and manufacturing excellence, because better gloves mean better protection and greater satisfaction for our customers.',
};

// Exact 6 machine-driven stages from 8 Pages Brochure Content.pdf (Pages 3–5)
export const BROCHURE_MANUFACTURING_STAGES = [
  {
    step: '01',
    title: 'Production Line & Auto Stripping',
    tagline: 'Where precision takes shape.',
    detail:
      'Our automated production line forms each glove with uniform thickness and strength. Auto stripping then removes the finished gloves from their formers gently and consistently, protecting the material from stress or damage.',
    image: '/images/machine-1.jpeg',
    placeholderText: '',
  },
  {
    step: '02',
    title: 'Tumbling Area',
    tagline: 'Where gloves are conditioned.',
    detail:
      'Gloves are tumbled in a controlled environment to refine their finish and condition, so that each pair is soft, clean and ready for the next stage.',
    image: '/images/machine-2.jpeg',
    placeholderText: '',
  },
  {
    step: '03',
    title: 'Auto Quality Check Machine',
    tagline: 'Where every glove is verified.',
    detail:
      'Automated inspection examines gloves for defects with a speed and accuracy that manual checking cannot sustain. Only gloves that meet our standard move forward.',
    image: '/images/machine-3.jpeg',
    placeholderText: '',
  },
  {
    step: '04',
    title: 'Auto Walleting Machine',
    tagline: 'Where order begins.',
    detail:
      'Approved gloves are paired and placed into inner wallets by machine. Automation keeps handling minimal, packing uniform and every pair correctly presented.',
    image: '/images/machine-4.jpeg',
    placeholderText: '',
  },
  {
    step: '05',
    title: 'Outer Walleting Machine',
    tagline: 'Where protection is sealed in.',
    detail:
      'The outer wallet adds a second layer of protection and clear presentation, keeping the gloves safe through storage, transport and use.',
    image: '/images/machine-5.jpeg',
    placeholderText: '',
  },
  {
    step: '06',
    title: 'Final Stage Sterility',
    tagline: 'Where trust is completed.',
    detail:
      'The final stage ensures gloves reach the user sterile and ready for clinical use, completing the journey from production to protection.',
    image: '/images/machine-6.jpeg',
    placeholderText: '',
  },
];

// Structure plan 7-step process labels mapped honestly (missing raw material / compounding photos marked clearly)
export const SEVEN_STEP_PROCESS = [
  {
    step: '01',
    title: 'Raw Material Sourcing',
    shortDesc: 'Raw material selection for natural rubber latex.',
    detail:
      'Quality control is built into every step of our process, starting from raw material selection to ensure consistent quality. Incoming latex and chemicals are checked before they are released to production.',
    image: null,
    placeholderText: 'Yaha Raw Material Sourcing ki image aani chahiye',
  },
  {
    step: '02',
    title: 'Compounding',
    shortDesc: 'Latex is blended in-house to a controlled recipe.',
    detail:
      'Natural rubber latex is compounded in-house with carefully selected, skin-safe chemicals in measured concentrations. The compound is matured and filtered before dipping, so every batch starts from the same consistent base.',
    image: null,
    placeholderText: 'Yaha Compounding ki image aani chahiye',
  },
  {
    step: '03',
    title: 'Dipping (Production Line & Auto Stripping)',
    shortDesc: 'Where precision takes shape.',
    detail:
      'Our automated production line forms each glove with uniform thickness and strength. Auto stripping then removes the finished gloves from their formers gently and consistently, protecting the material from stress or damage.',
    image: '/images/machine-1.jpeg',
    placeholderText: '',
  },
  {
    step: '04',
    title: 'Curing & Vulcanization (Tumbling Area)',
    shortDesc: 'Where gloves are conditioned.',
    detail:
      'Gloves are tumbled in a controlled environment to refine their finish and condition, so that each pair is soft, clean and ready for the next stage.',
    image: '/images/machine-2.jpeg',
    placeholderText: '',
  },
  {
    step: '05',
    title: 'Quality Inspection (Auto Quality Check)',
    shortDesc: 'Where every glove is verified.',
    detail:
      'Automated inspection examines gloves for defects with a speed and accuracy that manual checking cannot sustain. Only gloves that meet our standard move forward.',
    image: '/images/machine-3.jpeg',
    placeholderText: '',
  },
  {
    step: '06',
    title: 'Sterilization (ETO)',
    shortDesc: 'Where trust is completed.',
    detail:
      'The final stage ensures gloves reach the user sterile and ready for clinical use, completing the journey from production to protection.',
    image: '/images/machine-6.jpeg',
    placeholderText: '',
  },
  {
    step: '07',
    title: 'Packaging (Inner & Outer Walleting)',
    shortDesc: 'Where order begins & protection is sealed in.',
    detail:
      'Approved gloves are paired and placed into inner wallets by machine, followed by outer wallet sealing for a second layer of protection through storage, transport and use.',
    image: '/images/machine-4.jpeg',
    placeholderText: '',
  },
];

export const DIRECTORS = [
  {
    name: 'Minaxiben Vishnubhai Agrawal',
    role: 'Director',
    location: 'Gujarat, India',
    bio: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
    imageLabel: 'Yaha Director Minaxiben Agrawal ki photo aani chahiye',
  },
  {
    name: 'Rishitkumar Sureshbhai Shah',
    role: 'Director',
    location: 'Gujarat, India',
    bio: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.',
    imageLabel: 'Yaha Director Rishitkumar Shah ki photo aani chahiye',
  },
];

export const CERTIFICATIONS = [
  {
    id: 'iso-13485',
    title: 'ISO 13485:2016',
    subtitle: 'Quality Management Systems for Medical Devices',
    certNumber: 'MDQMS/25M05518',
    issuer: 'MQA Certification Services (UKAF-CB-011)',
    issuedDate: '05 November 2025',
    validUntil: '04 November 2028',
    scope:
      'Manufacture & Dispatch of Latex surgical gloves Powder and powder free, Latex examination gloves Powder, Latex examination gloves Powder free and Nitrile Examination gloves Powder free.',
    about:
      'ISO 13485 is the international quality standard made especially for medical devices. It shows that our whole process, from raw material checks to dispatch, follows written and audited procedures. The certificate covers the manufacture and dispatch of our latex surgical and examination gloves. It is issued by MQA Certification Services and checked through regular audits. For buyers, it means every glove comes from a controlled and traceable system.',
    pdfUrl: '/docs/ISO-13485.pdf',
  },
  {
    id: 'bis',
    title: 'BIS Licence (ISI)',
    subtitle: 'IS 13422 : 2024 — Single-use Sterile Rubber Surgical Gloves',
    certNumber: 'CM/L-7200308910',
    issuer: 'Bureau of Indian Standards (Ahmedabad Branch)',
    issuedDate: '08 October 2026',
    validUntil: '02 December 2031',
    scope:
      'Single-use Sterile Rubber Surgical Gloves — Specification (First Revision) IS 13422 : 2024.',
    about:
      'The BIS licence lets us mark our sterile surgical gloves with the ISI mark. It confirms that the gloves meet the Indian Standard IS 13422 : 2024 for single-use sterile rubber surgical gloves. BIS tests cover size, strength, freedom from holes and sterility. The licence is issued by the Bureau of Indian Standards, Ahmedabad Branch. Hospitals and government buyers in India can trust the ISI mark as proof of quality.',
    pdfUrl: '/docs/BIS-Renewal.pdf',
  },
  {
    id: 'md5',
    title: 'CDSCO Form MD-5',
    subtitle: 'Licence to Manufacture Class A or Class B Medical Device',
    certNumber: 'MFG/MD/2025/000582',
    issuer: 'State Licensing Authority, Gandhinagar',
    issuedDate: '30 August 2025',
    validUntil: 'Subject to Medical Devices Rules, 2017',
    scope:
      'Surgical Latex Gloves Powdered & Powdered free (Brand Name: carisafe) — Class B, Sterile & Non-Sterile, Shelf life: 4 years.',
    about:
      'Form MD-5 is the licence from CDSCO that allows us to manufacture medical devices in India. It covers our Carisafe surgical latex gloves, powdered and powder-free, as a Class B device, sterile and non-sterile. The licence is granted by the State Licensing Authority, Gandhinagar, under the Medical Devices Rules, 2017. It also confirms a shelf life of 4 years. Without this licence a company cannot legally make or sell these gloves.',
    pdfUrl: '/docs/MD5-License.pdf',
  },
  {
    id: 'iso-9001',
    title: 'ISO 9001:2015',
    subtitle: 'Quality Management System',
    certNumber: 'QMS/25M06565',
    issuer: 'MQA Certification Services (UKAF-CB-011)',
    issuedDate: '26 December 2025',
    validUntil: '25 December 2028',
    scope:
      'Manufacture & Dispatch of Latex surgical gloves Powder and powder free, Latex examination gloves Powder, Latex examination gloves Powder free and Nitrile Examination gloves Powder free.',
    about:
      'ISO 9001 is the world’s most widely used standard for quality management. It shows that we plan our work, measure results and keep improving how we make and deliver gloves. The certificate covers the manufacture and dispatch of our latex surgical and examination gloves. It is issued by MQA Certification Services. Together with ISO 13485, it gives customers confidence in consistent quality and service.',
    pdfUrl: '/docs/ISO-9001.pdf',
  },
  {
    id: 'msc',
    title: 'Market Standing Certificate',
    subtitle: 'CDSCO Medical Device & Diagnostic Division',
    certNumber: 'MSC/MD/2025/000994',
    issuer: 'Directorate General of Health Services, Govt. of India',
    issuedDate: '07 November 2025',
    validUntil: '1 Year from Issuance / Licence Validity',
    scope:
      'Covers Surgical Latex Gloves (carisafe), Latex Examination Gloves (Carisafe, Onsafe), and Nitrile Examination Gloves Powder free (onsafe, carisafe).',
    about:
      'The Market Standing Certificate is issued by CDSCO, under the Directorate General of Health Services, Government of India. It confirms that our licensed products are made and supplied in the market as approved. It covers Carisafe surgical latex gloves and Carisafe and Onsafe examination gloves. Buyers often ask for it in hospital and government tenders. It is proof that our gloves are an approved product in the Indian market.',
    pdfUrl: '/docs/Market-Standing-Certificate.pdf',
  },
  {
    id: 'nsic',
    title: 'NSIC Certificate',
    subtitle: 'Government Purchase Enlistment Certificate',
    certNumber: 'NSIC/GP/AHM/2026/0058620',
    issuer: 'The National Small Industries Corporation Limited, Ahmedabad (A Government of India Enterprise)',
    issuedDate: '21 December 2026',
    validUntil: '20 December 2028',
    scope:
      'Latex surgical gloves Powdered and Powder free, Latex examination gloves Powdered and Powder free, and Nitrile examination gloves Powder free.',
    about:
      'The NSIC certificate is issued by The National Small Industries Corporation Limited, a Government of India Enterprise. It registers us as a small enterprise that can take part in the Central Government Store Purchase Programme, under the Single Point Registration Scheme. It covers our latex surgical gloves, latex examination gloves and nitrile examination gloves.',
  },
];

export const PRODUCT_CATEGORIES = [
  {
    id: 'surgical',
    name: 'Sterile Latex Surgical Gloves',
    brand: 'Carisafe',
    badge: 'Powdered & Powder-Free • Sterile',
    image: '/renders/glove-surgical.webp',
    shortDesc:
      'Anatomically shaped sterile latex surgical gloves designed for surgeons, clinicians, and care teams in powdered and powder-free options.',
    description:
      'Sterile surgical gloves are single-use, anatomically shaped natural rubber latex gloves designed to provide a sterile barrier and tactile sensitivity during surgical procedures. Available in powdered (absorbable corn starch powder) and powder-free variants.',
    options: ['Powdered (Natural rubber latex with absorbable corn starch)', 'Powder-Free (Natural rubber latex)'],
    sizes: ['5.5', '6.0', '6.5', '7.0', '7.5', '8.0', '8.5', '9.0'],
    features: [
      'Anatomic shape with beaded cuff for a secure, fatigue-free fit',
      'Textured outer surface: micro-textured fingers, reduced-texture palm',
      'Sterilised by Ethylene Oxide (EO) or Gamma irradiation',
      'Shelf life: 4 years (Storage: Room Temperature)',
      'Dual inner & outer wallet sterile packaging',
    ],
  },
  {
    id: 'examination',
    name: 'Non-Sterile Latex Examination Gloves',
    brand: 'Carisafe / Onsafe',
    badge: 'General Hospital & Personal Use',
    image: '/renders/glove-exam.webp',
    shortDesc:
      'Latex examination gloves in multiple sizes, in powdered and powder-free options, for hospitals, clinics, and laboratories.',
    description:
      'Latex examination gloves designed to reduce the risk of contamination of health-care workers hands with blood and other body fluids across hospitals, clinics, and laboratories. Available in powdered and powder-free variants.',
    options: ['Powdered (Natural rubber latex, Corn starch, Calcium Carbonate)', 'Powder-Free (Natural rubber latex)'],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    features: [
      'Ambidextrous shape with beaded cuff, 240 mm length',
      'Available in powdered and powder-free (chlorinated, textured) options',
      'For hospitals, clinics, laboratories and medical industry',
      'Shelf life: 4 years (CDSCO Market Standing)',
      'Consistent quality through automated inspection',
    ],
  },
  {
    id: 'specialty',
    name: 'Specialty Gloves',
    brand: 'Carisafe / Onsafe',
    badge: 'Textured • Extra-Long • High-Sensitivity',
    image: '/renders/glove-long.webp',
    shortDesc:
      'Purpose-built latex gloves for procedures that ask for more grip, more reach or a finer sense of touch.',
    description:
      'Some procedures need more than a standard glove. Our specialty range adapts the same sterile latex construction for specific clinical demands: textured surfaces for a secure wet grip, extended cuffs that protect the forearm, and thinner films for delicate, high-precision work.',
    options: ['Textured Gloves', 'Extra-Long Gloves', 'High-Sensitivity Gloves'],
    sizes: ['5.5', '6.0', '6.5', '7.0', '7.5', '8.0', '8.5', '9.0'],
    features: [
      'Micro-rough textured surface for a confident grip on wet instruments',
      'Elbow-length 400 mm and 480 mm cuffs for forearm protection',
      'Polymer-coated, anti-tack finish for fine, precise work',
      'Sterile, freedom from holes to AQL 0.65',
    ],
  },
];

/* Nitrile gloves: every value here comes from the client (product table and home page, filled in with the page editor) */
export const NITRILE_PRODUCT: (typeof PRODUCT_CATEGORIES)[number] = {
  id: 'specialty', // the "Powder-free Nitrile Examination Gloves" tab points here
  name: 'Powder-Free Nitrile Examination Gloves',
  brand: 'Carisafe',
  badge: 'Powder-Free',
  image: '/images/nitrile-gloves.webp',
  shortDesc: 'Powder-free nitrile examination gloves with a comfortable fit, flexibility and reliable protection.',
  description:
    'Powder-Free Nitrile Examination Gloves offer a comfortable fit, flexibility and reliable protection. Made from synthetic nitrile rubber. Suitable for medical examinations, healthcare facilities, laboratories and various professional applications. The powder-free design supports clean handling and reduces powder-related contamination.',
  options: ['Powder-Free (Synthetic nitrile rubber)'],
  sizes: ['XS', 'S', 'M', 'L', 'XL'],
  features: ['Colour: Dark Blue', 'Length: 240 mm', 'Thickness: 0.08 – 0.11 mm', 'Packing: 100 pcs × 20 boxes = 2,000 pcs per carton'],
};

export const SPECIALTY_TYPES = [
  {
    title: 'Textured Gloves',
    desc: 'Brown, powder-free sterile gloves with a micro-rough textured palm and fingers, a thumb-ball anatomic shape and a heavier film for a firm grip in orthopaedic and other demanding procedures.',
    image: '/renders/glove-textured.webp',
    specs: [
      ['Colour', 'Brown'],
      ['Surface', 'Micro-rough textured (palm & fingers)'],
      ['Inner Surface', 'Polymer coated, chlorinated & siliconized'],
      ['Sizes', '5.5 – 9.0'],
      ['Length', '270 – 285 mm'],
      ['Thickness', 'Finger 0.28 · Palm 0.26 · Cuff 0.21 mm'],
      ['Packing', '4 boxes × 50 pairs = 200 pairs / carton'],
    ] as [string, string][],
  },
  {
    title: 'Extra-Long Gloves',
    desc: 'Powdered sterile latex gloves with elbow-length cuffs (400 mm and 480 mm) that protect the forearm in gynaecological, obstetric and other procedures where reach matters.',
    image: '/renders/glove-long.webp',
    specs: [
      ['Colour', 'Creamy White'],
      ['Surface', 'Textured, powdered inside'],
      ['Sizes', '6.5 · 7.5 · 8.5'],
      ['Length', '400 mm / 480 mm'],
      ['Thickness', 'Finger 0.19 · Palm 0.18 · Cuff 0.14 mm'],
      ['Packing (400 mm)', '5 boxes × 50 pairs = 250 pairs / carton'],
      ['Packing (480 mm)', '4 boxes × 25 or 50 pairs = 100 / 200 pairs / carton'],
    ] as [string, string][],
  },
  {
    title: 'High-Sensitivity Gloves',
    desc: 'Light-brown, powder-free sterile gloves with an anti-tack polymer-treated surface, made for neurosurgery and other delicate work where precise touch and control matter most.',
    image: '/renders/glove-sensitive.webp',
    specs: [
      ['Colour', 'Light Brown'],
      ['Surface', 'Textured (anti-tack polymer treated)'],
      ['Inner Surface', 'Polymer coated'],
      ['Sizes', '5.5 – 9.0'],
      ['Length', '270 – 285 mm'],
      ['Thickness', 'Finger 0.18 · Palm 0.17 · Cuff 0.14 mm'],
      ['Packing', '8 boxes × 50 pairs = 400 pairs / carton'],
    ] as [string, string][],
  },
];

/* Technical data — Non-Sterile Latex Examination Gloves */
export const EXAM_SPEC = {
  title: 'Non-Sterile Latex Examination Gloves',
  description: [
    ['Material', 'Natural Rubber Latex'],
    ['Colour', 'Creamy White (powdered) / White to Pale Yellow (powder-free)'],
    ['Shape', 'Ambidextrous'],
    ['Cuff', 'Beaded'],
    ['External Surface', 'Smooth (powdered) / Textured (powder-free)'],
    ['Internal Surface', 'Powdered / Chlorinated'],
    ['Length', '240 mm'],
    ['Shelf Life', '4 Years'],
  ] as [string, string][],
  dimensions: [
    { size: 'XS', palm: '70 ± 10', weightP: '4.0 – 4.5', weightPF: '5.0 – 5.5' },
    { size: 'S', palm: '80 ± 10', weightP: '4.5 – 5.0', weightPF: '5.5 – 6.0' },
    { size: 'M', palm: '95 ± 10', weightP: '5.0 – 5.5', weightPF: '6.0 – 6.5' },
    { size: 'L', palm: '110 ± 10', weightP: '5.5 – 6.0', weightPF: '6.5 – 7.0' },
    { size: 'XL', palm: '120 ± 10', weightP: '6.0 – 6.5', weightPF: '7.0 – 7.5' },
  ],
  thickness: [
    { location: 'Finger — smooth / textured', value: '0.08 / 0.11' },
    { location: 'Palm — smooth / textured', value: '0.08 / 0.11' },
  ],
  safety: [
    ['Freedom from Holes', 'Inspection Level 1, AQL 1.5'],
    ['Visual Major Defects', 'Inspection Level 1, AQL 1.5'],
    ['Visual Minor Defects', 'Inspection Level 1, AQL 2.5'],
    ['Protein Content', '< 200 µg/dm² (powdered) · < 50 µg/dm² (powder-free)'],
    ['Powder Amount', '< 10 mg/dm² (powdered) · < 2 mg/dm² (powder-free)'],
  ] as [string, string][],
  packaging: ['Powdered: 20 boxes × 100 pcs = 2,000 pcs per carton', 'Powder-free: 10 boxes × 100 pcs = 1,000 pcs per carton'],
};

/* Technical data — Sterile Latex Surgical Gloves (Powdered). Values as supplied for our product range. */
export const SURGICAL_SPEC = {
  title: 'Powdered Sterile Latex Surgical Gloves',
  description: [
    ['Material', 'Natural Rubber Latex'],
    ['Colour', 'Creamy White'],
    ['Shape', 'Anatomic'],
    ['Cuff', 'Beaded'],
    ['External Surface', 'Textured (micro-textured fingers, reduced-texture palm)'],
    ['Internal Surface', 'Powdered'],
    ['Sterilization', 'Ethylene Oxide (EO) / Gamma'],
    ['Shelf Life', '4 Years'],
  ],
  dimensions: [
    { size: '5.5', length: '270', palm: '74 – 75', weight: '15.5 – 16.0' },
    { size: '6.0', length: '280', palm: '81 – 82', weight: '16.5 – 17.0' },
    { size: '6.5', length: '280', palm: '84 – 85', weight: '18.0 – 18.5' },
    { size: '7.0', length: '280', palm: '91 – 92', weight: '19.8 – 20.4' },
    { size: '7.5', length: '285', palm: '98 – 99', weight: '21.0 – 21.5' },
    { size: '8.0', length: '285', palm: '103 – 104', weight: '22.0 – 22.5' },
    { size: '8.5', length: '285', palm: '108 – 109', weight: '23.0 – 23.5' },
    { size: '9.0', length: '285', palm: '113 – 114', weight: '24.5 – 25.0' },
  ],
  thickness: [
    { location: 'Finger (13 ± 3 mm from finger tip)', value: '0.19' },
    { location: 'Palm (centre of the palm)', value: '0.17' },
    { location: 'Cuff (25 ± 5 mm from cuff edge)', value: '0.14' },
  ],
  physical: [
    { name: 'Tensile Strength (MPa)', before: '27 min', after: '22 min' },
    { name: 'Ultimate Elongation (%)', before: '900 min', after: '860 min' },
    { name: 'Stress @ 500% Elongation (MPa)', before: '3.0 max', after: 'N/A' },
    { name: 'Force @ Break (N)', before: '12 min', after: '11 min' },
  ],
  safety: [
    ['Freedom from Holes', 'Inspection Level 1, AQL 0.65'],
    ['Visual Major Defects', 'Inspection Level 1, AQL 1.5'],
    ['Visual Minor Defects', 'Inspection Level 1, AQL 2.5'],
    ['Protein Content', '< 150 µg/dm²'],
    ['Powder Amount', '< 15 mg/dm²'],
  ],
  packaging: ['8 boxes × 50 pairs = 400 pairs per carton', '20 boxes × 25 pairs = 500 pairs per carton'],
};

export const STORAGE_INSTRUCTIONS = [
  'Store in a cool, dry and dust-free place. Recommended temperature: 5 °C – 35 °C.',
  'Keep cartons and boxes unopened until the gloves are needed.',
  'Avoid direct light, heat and excessive humidity.',
  'Keep away from ozone sources such as UV lamps, fluorescent lights, photocopiers, X-ray units, electric motors and electrosurgical equipment.',
];

export const DONNING_STEPS = [
  'Peel open the outer pouch from the corner and take out the inner wallet.',
  'Open the wallet to see the “Left” and “Right” compartments. Touch only the 1-inch margin.',
  'Pinch the folded cuff of the first glove with the other hand, touching only its inside surface.',
  'Slide the hand in, fingers pointing down, and pull the glove up to the wrist.',
  'With the gloved hand, slip four fingers under the cuff of the second glove and pull it on.',
  'Adjust both gloves for a comfortable fit.',
];

export const REMOVAL_STEPS = [
  'Hold the first glove at the wrist and peel it off, turning it inside out.',
  'Hold the removed glove in the gloved hand.',
  'Slide bare fingers inside the cuff of the second glove without touching its outside.',
  'Peel it off inside out so it wraps the first glove, then dispose of both.',
];

export const SAFETY_NOTES = [
  'Single use only. Do not re-sterilize or reuse.',
  'Do not use if the package is damaged or wet.',
  'Inspect gloves for defects before use.',
  'Contains natural rubber latex, which may cause allergic reactions in sensitive people. Latex-sensitive users should consult a physician.',
  'Powdered gloves: wipe off powder with a sterile wet sponge or cloth after donning.',
  'Gloves do not protect against electric shock.',
  'Dispose of gloves and packaging as per bio-medical waste rules.',
];

export const WHO_WE_SERVE = [
  {
    title: 'Hospitals & Clinics',
    desc: 'Sterile surgical gloves for operating theatres and examination gloves for wards, OPDs and emergency care.',
  },
  {
    title: 'Dental Practices',
    desc: 'Comfortable, well-fitting gloves with the touch sensitivity that precise dental work needs.',
  },
  {
    title: 'Laboratories',
    desc: 'Reliable barrier protection for sample handling, diagnostics and research work.',
  },
  {
    title: 'Veterinary Services',
    desc: 'Surgical and examination gloves for animal surgery, treatment and everyday clinic use.',
  },
  {
    title: 'Medical Distributors',
    desc: 'Bulk supply in standard carton packing, with steady availability for tenders and distribution networks.',
  },
];

export const WHY_CHOOSE_US = [
  { title: 'ISO 13485 certified', desc: 'A quality management system built for medical devices.' },
  { title: 'BIS approved', desc: 'Licensed under IS 13422 : 2024 for sterile surgical gloves.' },
  { title: 'High strength and elasticity', desc: 'Tensile strength of 27 MPa min. and elongation of 900% min.' },
  { title: 'Comfortable fit', desc: 'Anatomic shape and beaded cuff, in eight sizes from 5.5 to 9.0.' },
  { title: 'ETO sterilized', desc: 'Sterile, sealed in inner and outer wallets until use.' },
  { title: 'Strict quality checks', desc: 'Freedom from holes tested to AQL 0.65 on every batch.' },
];

export const COMPANY_STORY = [
  'Caritas Safety Products Private Limited was incorporated on 25 September 2023 with one focus: medical-grade hand protection made in India. After building and commissioning an automated plant at Untva, Mehsana (Gujarat), the company began commercial manufacturing in March 2025.',
  'Today the plant has a production capacity of 100 million gloves a year. We produce sterile latex surgical gloves and latex examination gloves under our brands Carisafe and Onsafe, backed by ISO 13485, ISO 9001, BIS and CDSCO approvals.',
];

export const MISSION =
  'To manufacture safe, comfortable and consistent medical gloves, and to deliver them reliably to every healthcare professional who depends on them.';

export const VALUES = [
  { title: 'Quality', desc: 'Every glove is made and checked to the same standard, batch after batch.' },
  { title: 'Safety', desc: 'Protecting patients and the people who care for them comes first.' },
  { title: 'Reliability', desc: 'Steady supply and on-time delivery our partners can plan around.' },
  { title: 'Customer Care', desc: 'Clear communication and quick support from enquiry to delivery.' },
];

export const PRODUCT_DETAILS_TABLE = [
  {
    type: 'Sterile Latex Surgical Gloves (Powdered)',
    sizes: '5.5 – 9.0',
    length: '270 – 285 mm',
    thickness: '0.14 – 0.19 mm',
    colour: 'Creamy White',
    packing: '50 pairs × 8 boxes / 25 pairs × 20 boxes per carton',
  },
  {
    type: 'Sterile Latex Surgical Gloves (Powder-Free)',
    sizes: '5.5 – 9.0',
    length: '270 – 285 mm',
    thickness: '0.14 – 0.19 mm',
    colour: 'Creamy White',
    packing: '50 pairs × 8 boxes / 25 pairs × 20 boxes per carton',
  },
  {
    type: 'Non-Sterile Latex Examination Gloves (Powdered)',
    sizes: 'XS – XL',
    length: '240 mm',
    thickness: '0.08 – 0.11 mm',
    colour: 'Creamy White',
    packing: '100 pcs × 20 boxes = 2,000 pcs per carton',
  },
  {
    type: 'Non-Sterile Latex Examination Gloves (Powder-Free)',
    sizes: 'XS – XL',
    length: '240 mm',
    thickness: '0.08 – 0.11 mm',
    colour: 'White to Pale Yellow',
    packing: '100 pcs × 10 boxes = 1,000 pcs per carton',
  },
  {
    type: 'Specialty — Textured Gloves',
    sizes: '5.5 – 9.0',
    length: '270 – 285 mm',
    thickness: '0.21 – 0.28 mm',
    colour: 'Brown',
    packing: '50 pairs × 4 boxes = 200 pairs per carton',
  },
  {
    type: 'Specialty — Extra-Long Gloves',
    sizes: '6.5 / 7.5 / 8.5',
    length: '400 mm / 480 mm',
    thickness: '0.14 – 0.19 mm',
    colour: 'Creamy White',
    packing: '250 pairs (400 mm) / 100–200 pairs (480 mm) per carton',
  },
  {
    type: 'Specialty — High-Sensitivity Gloves',
    sizes: '5.5 – 9.0',
    length: '270 – 285 mm',
    thickness: '0.14 – 0.18 mm',
    colour: 'Light Brown',
    packing: '50 pairs × 8 boxes = 400 pairs per carton',
  },
];
