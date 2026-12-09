import { nationallyLicensed } from "./countries-gcc";
import type { University } from "./types";

export type Outlook = "strong" | "check" | "caution";

/**
 * Recognition logic, grounded in official sources (checked 30 Nov 2026):
 * - CAA FAQ: a degree is MoHESR-recognised when the programme is accredited AND the institution is licensed.
 *   A free-zone institution that has not sought MoHESR licensure does not have degrees recognised by MoHESR;
 *   its graduates use MoHESR's "qualifications issued outside the UAE" route instead.
 * - Home-country authorities evaluate case by case; none grants automatic equivalence to UAE degrees,
 *   but federal licensure is the strongest evidence of institutional status.
 */
export function recognitionOutlook(u: University, iso: string): { status: Outlook } {
  if (nationallyLicensed(u)) return { status: "strong" };
  if (iso === "AE") return { status: "caution" };
  return { status: "check" };
}

type L10n = { en: string; [k: string]: string };

export interface CountryRecognition {
  iso: string;
  authority: L10n;
  process: L10n;
  points: { en: string[]; [k: string]: string[] };
  url: string;
  extraUrls?: string[];
}

export const recognitionRules: CountryRecognition[] = [
  {
    iso: "AE",
    authority: {
      en: "UAE Ministry of Higher Education and Scientific Research (MoHESR) — Commission for Academic Accreditation (CAA)",
      ar: "وزارة التعليم العالي والبحث العلمي — هيئة الاعتماد الأكاديمي",
    },
    process: {
      en: "Check the institution is MoHESR-licensed and the exact programme is CAA-accredited, then use MoHESR's qualification recognition service.",
      ar: "تأكّد أن المؤسسة مرخّصة من الوزارة وأن البرنامج نفسه معتمد من هيئة الاعتماد الأكاديمي، ثم استخدم خدمة معادلة المؤهلات لدى الوزارة.",
    },
    points: {
      en: [
        "A degree is federally recognised when the programme is accredited and the institution is licensed by MoHESR.",
        "A free-zone campus without MoHESR licensure does not have MoHESR-recognised degrees; graduates use the 'qualifications issued outside the UAE' route instead.",
        "This matters most for UAE government and semi-government jobs, and for some professional licences.",
        "Degrees earned before an institution became licensed are not retroactively recognised.",
      ],
      ar: [
        "تُعترف الشهادة اتحادياً عندما يكون البرنامج معتمداً والمؤسسة مرخّصة من الوزارة.",
        "شهادات الفروع في المناطق الحرة غير المرخّصة من الوزارة لا تُعترف تلقائياً؛ يتّبع الخريجون مسار معادلة الشهادات الصادرة خارج الدولة.",
        "يهمّ هذا خصوصاً للوظائف الحكومية وشبه الحكومية في الإمارات وبعض التراخيص المهنية.",
        "الشهادات الصادرة قبل ترخيص المؤسسة لا يُعترف بها بأثر رجعي.",
      ],
    },
    url: "https://caa.ae/Pages/FAQs.aspx",
    extraUrls: ["https://caa.ae/Pages/Institutes/All.aspx", "https://caa.ae/Pages/Programs/All.aspx"],
  },
  {
    iso: "IN",
    authority: {
      en: "University Grants Commission (UGC) and Association of Indian Universities (AIU)",
      hi: "विश्वविद्यालय अनुदान आयोग (UGC) और भारतीय विश्वविद्यालय संघ (AIU)",
    },
    process: {
      en: "Apply for equivalence under UGC's 2025 foreign-qualification equivalence framework (AIU equivalence where applicable).",
      hi: "UGC के 2025 विदेशी योग्यता समतुल्यता ढांचे के तहत आवेदन करें (जहाँ लागू हो, AIU समतुल्यता)।",
    },
    points: {
      en: [
        "AIU lists the UAE campuses of Indian universities such as Manipal, BITS Pilani and Amity — the degree is awarded by the Indian parent university.",
        "For UK, Australian and other branch campuses, equivalence depends on the awarding (parent) university and the programme.",
        "Ask the university for its UGC/AIU recognition letter before you pay a deposit.",
        "Professional fields (medicine, law, engineering for some jobs) may need the relevant Indian council's approval.",
      ],
      hi: [
        "AIU मणिपाल, BITS पिलानी और एमिटी जैसे भारतीय विश्वविद्यालयों के UAE कैंपस सूचीबद्ध करता है — डिग्री भारतीय मूल विश्वविद्यालय देता है।",
        "UK, ऑस्ट्रेलियाई और अन्य शाखा कैंपस के लिए समतुल्यता डिग्री देने वाले मूल विश्वविद्यालय और कोर्स पर निर्भर करती है।",
        "जमा राशि देने से पहले विश्वविद्यालय से UGC/AIU मान्यता पत्र माँगें।",
        "चिकित्सा, कानून जैसे पेशेवर क्षेत्रों में संबंधित भारतीय परिषद की मंज़ूरी चाहिए हो सकती है।",
      ],
    },
    url: "https://www.ugc.gov.in/equivalence",
    extraUrls: ["https://www.ugc.gov.in/FHEI"],
  },
  {
    iso: "PK",
    authority: { en: "Higher Education Commission (HEC) Pakistan", ur: "ہائر ایجوکیشن کمیشن (HEC) پاکستان" },
    process: {
      en: "Apply online at eservices.hec.gov.pk → Equivalence Services → Foreign Degree Recognition/Equivalence.",
      ur: "eservices.hec.gov.pk پر آن لائن درخواست دیں ← Equivalence Services ← Foreign Degree Recognition/Equivalence۔",
    },
    points: {
      en: [
        "HEC reviews the actual awarding institution and degree — a local UAE licence alone does not guarantee equivalence.",
        "A MoHESR-licensed university gives you the strongest supporting evidence.",
        "HEC has a policy covering online and blended degrees from foreign institutions — check it if you study online.",
        "Engineering, medical and nursing degrees also need the relevant Pakistani council's registration.",
      ],
      ur: [
        "HEC اصل ڈگری دینے والے ادارے اور ڈگری کا جائزہ لیتا ہے — صرف مقامی UAE لائسنس برابری کی ضمانت نہیں۔",
        "وزارت (MoHESR) سے لائسنس یافتہ یونیورسٹی سب سے مضبوط ثبوت فراہم کرتی ہے۔",
        "آن لائن اور ملی جلی ڈگریوں کے لیے HEC کی الگ پالیسی ہے — آن لائن پڑھنے سے پہلے دیکھ لیں۔",
        "انجینئرنگ، میڈیکل اور نرسنگ ڈگریوں کے لیے متعلقہ پاکستانی کونسل میں رجسٹریشن بھی ضروری ہے۔",
      ],
    },
    url: "https://www.hec.gov.pk/english/services/students/DES/Pages/Procedure/Procedure-foreign.aspx",
  },
  {
    iso: "EG",
    authority: { en: "Supreme Council of Universities (SCU) — Degree Equivalency", ar: "المجلس الأعلى للجامعات — الإدارة العامة لمعادلة الدرجات العلمية" },
    process: {
      en: "Register on the SCU electronic equivalency system, submit documents and pay the fee.",
      ar: "سجّل في نظام المعادلة الإلكتروني للمجلس، وقدّم المستندات وادفع الرسوم.",
    },
    points: {
      en: [
        "SCU is the sole Egyptian authority for equating bachelor's, master's, PhD and postgraduate diplomas.",
        "For branch campuses you must prove the branch is recognised in its host country (the UAE) — MoHESR licensure is the clearest proof.",
        "There is no automatic equivalence: each case is assessed individually.",
      ],
      ar: [
        "المجلس الأعلى للجامعات هو الجهة الوحيدة في مصر لمعادلة البكالوريوس والماجستير والدكتوراه والدبلومات العليا.",
        "لفروع الجامعات يجب إثبات اعتراف دولة الفرع (الإمارات) به — وترخيص الوزارة الاتحادية أوضح دليل.",
        "لا توجد معادلة تلقائية: تُدرس كل حالة على حدة.",
      ],
    },
    url: "https://scu.eg/en/administrations/general-administration-for-academic-degree-equivalency/",
  },
  {
    iso: "JO",
    authority: { en: "Ministry of Higher Education — Recognition & Certificates Equivalency Directorate", ar: "وزارة التعليم العالي والبحث العلمي — مديرية الاعتراف ومعادلة الشهادات" },
    process: {
      en: "Check the institution in the Ministry's recognised list, then submit an electronic equivalency request.",
      ar: "تحقّق من الجامعة في قائمة الجامعات المعترف بها لدى الوزارة، ثم قدّم طلب المعادلة إلكترونياً.",
    },
    points: {
      en: [
        "Jordan requires the institution itself to be recognised by its Ministry — check the list before enrolling.",
        "For traditional programmes, actual residence in the country of study is required.",
        "Fully online degrees can only be equated in humanities fields.",
      ],
      ar: [
        "يشترط الأردن أن تكون المؤسسة نفسها معترفاً بها من الوزارة — راجع القائمة قبل التسجيل.",
        "في البرامج التقليدية تُشترط الإقامة الفعلية في بلد الدراسة.",
        "الشهادات عن بُعد بالكامل تُعادل في تخصصات العلوم الإنسانية فقط.",
      ],
    },
    url: "https://rce.mohe.gov.jo/en/RecognizedUniversities",
  },
  {
    iso: "SY",
    authority: { en: "Ministry of Higher Education — Directorate of Certificate Equivalency", ar: "وزارة التعليم العالي والبحث العلمي — إدارة تعادل الشهادات" },
    process: {
      en: "Submit an equivalency inquiry/application to the Directorate in the relevant category (engineering, medical, postgraduate, etc.).",
      ar: "قدّم استفساراً أو طلب معادلة إلى إدارة تعادل الشهادات ضمن الفئة المناسبة (هندسية، طبية، دراسات عليا…).",
    },
    points: {
      en: [
        "Official Syrian guidance does not publish a specific rule for UAE free-zone campuses — ask before enrolling.",
        "Choosing a MoHESR-licensed university is the safest route.",
        "Keep certified transcripts and proof of on-campus attendance.",
      ],
      ar: [
        "لا تنشر الجهات السورية قاعدة خاصة بفروع المناطق الحرة في الإمارات — استفسر قبل التسجيل.",
        "اختيار جامعة مرخّصة من الوزارة الاتحادية هو الطريق الأكثر أماناً.",
        "احتفظ بكشوف الدرجات المصدّقة وما يثبت الحضور في الحرم الجامعي.",
      ],
    },
    url: "https://mohe.gov.sy/ar/services/inquiry",
  },
  {
    iso: "RU",
    authority: { en: "National Information Centre (NIC) — Rosobrnadzor", ru: "Национальный информационный центр (ГИЦ) — Рособрнадзор" },
    process: {
      en: "Submit the online questionnaire and document set to NIC for recognition of foreign education.",
      ru: "Заполните онлайн-анкету и подайте пакет документов в ГИЦ для признания иностранного образования.",
    },
    points: {
      en: [
        "Recognition is a document review — no UAE degree is recognised automatically.",
        "Russian university branches in the UAE (e.g. Plekhanov Dubai) award the Russian parent university's diploma.",
        "Get a written NIC decision before relying on an online or part-time degree.",
      ],
      ru: [
        "Признание — это экспертиза документов; дипломы ОАЭ не признаются автоматически.",
        "Филиалы российских вузов в ОАЭ (например, РЭУ им. Плеханова в Дубае) выдают диплом головного российского вуза.",
        "Для онлайн- или заочного обучения получите письменное решение ГИЦ заранее.",
      ],
    },
    url: "https://nic.gov.ru/en/proc/nic",
  },
  {
    iso: "KZ",
    authority: { en: "Ministry of Science and Higher Education — National Center for Higher Education Development (ENIC-Kazakhstan)", ru: "Министерство науки и высшего образования — Национальный центр развития высшего образования (ENIC-Kazakhstan)" },
    process: {
      en: "Apply for recognition of a foreign diploma via the National Center (public service on gov.kz).",
      ru: "Подайте заявление на признание иностранного диплома через Национальный центр (госуслуга на gov.kz).",
    },
    points: {
      en: [
        "The outcome depends on the level, issuing country, agreements and the institution's legal status.",
        "Disclose whether the UAE campus is MoHESR-licensed or free-zone only.",
        "Get a written decision before relying on online or part-time study.",
      ],
      ru: [
        "Результат зависит от уровня, страны выдачи, соглашений и правового статуса вуза.",
        "Укажите, лицензирован ли кампус в ОАЭ министерством (MoHESR) или только свободной зоной.",
        "Для онлайн- или заочного обучения получите письменное решение заранее.",
      ],
    },
    url: "https://www.gov.kz/situations/146/intro?lang=en",
    extraUrls: ["https://www.enic-kazakhstan.edu.kz/"],
  },
  {
    iso: "CN",
    authority: { en: "Chinese Service Center for Scholarly Exchange (CSCSE), Ministry of Education", zh: "教育部留学服务中心（CSCSE）" },
    process: {
      en: "Register on the CSCSE service hall, upload documents and pay CNY 360 for credential verification.",
      zh: "在留服中心网上服务大厅注册，上传材料并缴纳360元进行学历学位认证。",
    },
    points: {
      en: [
        "KHDA states that Chinese students at Dubai branch campuses have their degrees verified by CSCSE.",
        "CSCSE does not certify cross-border remote (online) degrees — study on campus.",
        "CSCSE checks the institution's legality, quality assurance and your actual study record.",
      ],
      zh: [
        "迪拜知识与人力发展局（KHDA）表示，在迪拜分校就读的中国学生，其学位由留服中心认证。",
        "留服中心不认证跨境远程（网络）学位——请选择线下就读。",
        "留服中心会核查院校合法性、质量保障及你的实际学习经历。",
      ],
    },
    url: "https://www.cscse.cn/encscse/accreditation_and_evaluation/464893/index.html",
  },
  {
    iso: "PH",
    authority: { en: "Commission on Higher Education (CHED) — International Affairs Service" },
    process: { en: "Contact CHED's International Affairs Service for foreign-credential assessment and comparability." },
    points: {
      en: [
        "CHED assesses foreign credentials case by case — there is no automatic UAE equivalence.",
        "MoHESR licensure is the strongest evidence of the institution's status.",
        "Regulated professions (nursing, engineering) also go through the PRC.",
      ],
    },
    url: "https://legacy.ched.gov.ph/official-organization-structure/international-affairs-service/",
  },
  {
    iso: "NG",
    authority: { en: "Federal Ministry of Education — Evaluation and Accreditation (with NUC)" },
    process: { en: "Apply on the Evaluation and Authentication System (essverify.education.gov.ng), incl. for NYSC." },
    points: {
      en: [
        "The foreign programme must be approved/accredited by the relevant authority where the institution operates.",
        "Transcripts are verified directly with the university.",
        "Keep your UAE residence visa and student ID as proof of study for NYSC.",
      ],
    },
    url: "https://essverify.education.gov.ng/",
  },
  {
    iso: "FR",
    authority: { en: "ENIC-NARIC France (France Éducation international)", fr: "Centre ENIC-NARIC France (France Éducation international)" },
    process: {
      en: "Apply online for an attestation of comparability (one diploma per file).",
      fr: "Déposez en ligne une demande d'attestation de comparabilité (un diplôme par dossier).",
    },
    points: {
      en: [
        "ENIC-NARIC examines the institution's status in the country of award.",
        "French institutions in the UAE (Sorbonne Abu Dhabi, Paris 2 Assas Dubai, ESCP, SKEMA, EM Normandie) usually award French diplomas directly.",
        "No automatic comparability for free-zone campuses — each case is assessed.",
      ],
      fr: [
        "ENIC-NARIC examine le statut de l'établissement dans le pays de délivrance.",
        "Les établissements français aux Émirats (Sorbonne Abu Dhabi, Paris 2 Assas Dubaï, ESCP, SKEMA, EM Normandie) délivrent généralement directement le diplôme français.",
        "Pas de comparabilité automatique pour les campus de zone franche : chaque dossier est examiné.",
      ],
    },
    url: "https://france-education-international.fr/article/les-procedures-devaluation-des-diplomes-au-centre-enic-naric-france",
  },
  {
    iso: "BD",
    authority: { en: "University Grants Commission of Bangladesh (UGC)" },
    process: { en: "Apply to UGC Bangladesh for equivalence of a foreign degree." },
    points: {
      en: [
        "Equivalence is assessed case by case on the awarding institution and programme.",
        "A MoHESR-licensed university gives you the strongest evidence.",
        "Keep certified transcripts and proof of attendance.",
      ],
    },
    url: "https://www.ugc.gov.bd/",
  },
];

export const ruleFor = (iso: string) => recognitionRules.find((r) => r.iso === iso);

export function pick(l: L10n, lang: string) {
  return l[lang] ?? l.en;
}
export function pickList(l: { en: string[]; [k: string]: string[] }, lang: string) {
  return l[lang] ?? l.en;
}
