/**
 * Student-loan routes by home country. Facts only, from the linked pages (checked 23 December 2026).
 * `gulf`: yes = open to study abroad including the Gulf · ask = lender decides case by case · no = does not cover it.
 */
export interface Lender {
  name: string;
  amount?: string;
  terms: string;
  gulf: "yes" | "ask" | "no";
  url: string;
}
export interface LoanCountry {
  iso: string;
  summary: string;
  lenders: Lender[];
  docs?: string[];
}
export const loans: LoanCountry[] = [
  {
    iso: "IN",
    summary: "India has the widest choice. Public banks are usually cheapest but want security for larger loans. Private lenders are faster and lend more without security, at higher rates.",
    lenders: [
      { name: "State Bank of India: Global Ed-Vantage", amount: "Up to ₹50 lakh without collateral for selected universities; more with security", terms: "Repay over up to 15 years. Ask whether your Gulf university is on SBI's list.", gulf: "ask", url: "https://sbi.bank.in/web/personal-banking/loans/education-loans/global-ed-vantage-scheme" },
      { name: "Bank of Baroda: Baroda Scholar", amount: "Up to ₹150 lakh for study abroad", terms: "No collateral up to ₹40 lakh for listed premier institutes. Rate is the bank's lending rate plus a margin (from +1.75%).", gulf: "yes", url: "https://bankofbaroda.bank.in/faqs/loans-and-advances" },
      { name: "Avanse and HDFC Credila", amount: "Set case by case, often the full cost", terms: "Can lend without collateral based on grades, course and a co-applicant's income. Usually dearer than public banks.", gulf: "ask", url: "https://www.avanse.com/blog/study-abroad-with-education-loans-without-collateral" },
      { name: "Vidya Lakshmi portal", terms: "The government-backed portal where one form reaches several banks. PM-Vidyalaxmi support is for study inside India only.", gulf: "ask", url: "https://www.vidyalakshmi.co.in" },
    ],
  },
  {
    iso: "PK",
    summary: "The state-backed Student Loan Scheme is for study in Pakistan. For study abroad, families mostly use bank education or personal finance with a co-signer.",
    lenders: [
      { name: "HBL, Bank Alfalah, Meezan Bank and Askari Bank", terms: "Offer education or personal finance that some families use for study abroad. Expect to need a co-signer with steady income. Rates are high, so compare the total cost.", gulf: "ask", url: "https://sadapay.pk/blogs/student-loans-in-pakistan" },
      { name: "Meezan Bank: foreign exchange for study abroad", terms: "Not a loan. A legal way to send tuition and living money abroad.", gulf: "yes", url: "https://www.meezanbank.com/foreign-exchange-facilities/" },
      { name: "Student Loan Scheme (National Bank and partners)", terms: "Interest-free, but only for study in Pakistan.", gulf: "no", url: "https://www.sbp.org.pk" },
    ],
  },
  {
    iso: "BD",
    summary: "Several private banks lend for study abroad, usually to a parent or guardian with regular income. You also need a bank 'student file' to send fees overseas.",
    lenders: [
      { name: "BRAC Bank: Agami", amount: "Up to 130% of the tuition fee, at most BDT 40 lakh", terms: "Loans up to BDT 5 lakh may not need a guarantor. The bank also opens the student file.", gulf: "yes", url: "https://www.bracbank.com/en/product/agami-personal-loan" },
      { name: "Jamuna Bank: Education loan", amount: "BDT 1–20 lakh for study abroad", terms: "Repay within 5 years.", gulf: "yes", url: "https://jamunabankbd.com/education-loan/" },
      { name: "Prime Bank: Student file", terms: "Handles fee payments abroad. Student and guardian must both be present to open it.", gulf: "yes", url: "https://www.primebank.com.bd/conventional/student-file" },
    ],
  },
  {
    iso: "EG",
    summary: "Egyptian banks sell education loans, but most are for fees in Egypt. Ask your branch in writing whether a foreign university is accepted.",
    lenders: [
      { name: "Egyptian Gulf Bank", amount: "Up to EGP 1 million (2022 figure)", terms: "Repay over 6 to 96 months. Confirm today's limit and rate.", gulf: "ask", url: "https://al-fanarmedia.org/ar/2022/08/قرض-التعليم-آلية-مصرفية-لتمويل-المس/" },
      { name: "Banque Misr, CIB and QNB", terms: "Salary-based education loans, normally cheaper if your salary is paid into the bank.", gulf: "ask", url: "https://www.bankygate.com/4628" },
    ],
  },
  {
    iso: "JO",
    summary: "Jordan Islamic Bank can finance universities outside its approved network. Interest-free instalment plans are for Jordanian universities.",
    lenders: [
      { name: "Jordan Islamic Bank: Iqraa", amount: "Up to 100% of the fees", terms: "Fixed profit rate, up to 84 months. Total debt payments may not pass 50% of income.", gulf: "ask", url: "https://www.jordanislamicbank.com/en/iqraa" },
      { name: "Housing Bank: University instalments", amount: "Up to JOD 10,000", terms: "0% interest over up to 3 years. The student must have finished the first semester. Ask which universities take part.", gulf: "ask", url: "https://hbtf.com/en/university-fees-installment" },
      { name: "Microfund: Taaleemi", amount: "JOD 250–10,000", terms: "9.6% to 15.6% a year, up to 60 months.", gulf: "ask", url: "https://www.microfund.org.jo" },
    ],
  },
  {
    iso: "CN",
    summary: "Large state banks have a dedicated study-abroad loan (留学贷款). They normally ask for an admission letter, a visa and security or a guarantor.",
    lenders: [
      { name: "Bank of China 个人留学贷款", amount: "Up to CNY 300,000 per loan, one loan each academic year", terms: "Up to 7 years. Property, deposits or a guarantor as security; some borrowers qualify on credit alone.", gulf: "yes", url: "https://www.boc.cn/pbservice/pb2/200907/t20090723_784900.html" },
      { name: "ICBC 个人留学贷款", amount: "Up to CNY 2 million if drawn down, depending on security", terms: "Usually up to 3 years, 10 at most. Conditions differ by branch.", gulf: "yes", url: "https://www.icbc.com.cn/qinghai/column/1438058477108215852.html" },
    ],
  },
  {
    iso: "KZ",
    summary: "The state-guaranteed student loan is for universities in Kazakhstan. For study abroad you would need an ordinary bank loan, and rates are high.",
    lenders: [
      { name: "State-guaranteed education loan (Financial Center, Nurbank)", terms: "No collateral needed, but only for study in Kazakhstan.", gulf: "no", url: "https://egov.kz/cms/en/articles/obrazov_v_credit_rk" },
      { name: "Ordinary bank loans", terms: "Advertised rates of roughly 19–28% a year in July 2026. Compare the total you would repay.", gulf: "ask", url: "https://finance.kz/kredity/na-obrazovanie" },
    ],
  },
  {
    iso: "PH",
    summary: "Government student grants and loans cover schools in the Philippines. Families paying for study abroad mostly use member loans or personal loans.",
    lenders: [
      { name: "Pag-IBIG Multi-Purpose Loan", amount: "Up to 80% of your Pag-IBIG savings", terms: "For members, including Filipinos working overseas. Tuition is an accepted use.", gulf: "yes", url: "https://www.pagibigfund.gov.ph" },
      { name: "LANDBANK I-STUDY", amount: "Up to PHP 150,000 per student (at launch)", terms: "For parents and guardians, for schools recognised in the Philippines.", gulf: "no", url: "https://www.landbank.com" },
    ],
  },
  {
    iso: "NG",
    summary: "Most Nigerian bank school-fee loans are short, a few months to a year, so they suit a deposit more than a whole degree. The federal student loan covers public institutions in Nigeria only.",
    lenders: [
      { name: "Access Bank: Advance for School Fees", amount: "Up to NGN 5 million", terms: "Up to 6 months to repay. You need a salary account and an admission letter.", gulf: "ask", url: "https://www.legit.ng/business-economy/money/1513851-nigerian-banks-offering-parents-school-fees-loans-kids" },
      { name: "FCMB education advisory loan", terms: "Covers the UK, USA, Canada, Australia and Ireland. The Gulf is not on the list.", gulf: "no", url: "https://nairametrics.com/2023/05/03/best-educational-loans-firms-for-nigerian-students-in-2023/" },
      { name: "Federal student loan (NELFUND)", terms: "Only for government-owned institutions in Nigeria.", gulf: "no", url: "https://nelf.gov.ng" },
    ],
  },
  {
    iso: "FR",
    summary: "The state-guaranteed loan needs enrolment at a French institution, so it fits a French school's Gulf campus better than a local university. Ask the school and the bank first.",
    lenders: [
      { name: "Prêt étudiant garanti par l'État", amount: "Up to €20,000 in total", terms: "Under 28, French or EEA national, enrolled at a French institution. No parent guarantor or income test. Repayment can wait until after your studies.", gulf: "ask", url: "https://www.service-public.gouv.fr/particuliers/vosdroits/F986" },
    ],
  },
  {
    iso: "AE",
    summary: "If your family lives in the UAE, local banks lend against a parent's salary. Many also split card payments for fees into 0% instalments.",
    lenders: [
      { name: "Emirates NBD: Scholar Plus", amount: "Up to 125% of the course fee", terms: "Minimum salary AED 5,000, transferred to the bank. Parents must be Emirati or hold UAE residency.", gulf: "yes", url: "https://www.emiratesnbd.com/en/loans/personal-loans/scholar-plus-education-loan" },
      { name: "ADCB: University finance", terms: "For Emiratis and expatriates, salaried or self-employed.", gulf: "yes", url: "https://www.adcb.com/en/islamic/personal/finances/personal-finance/university-finance" },
      { name: "ADIB: Education finance", terms: "Sharia-compliant. The first instalment can come after 7 months.", gulf: "yes", url: "https://www.adib.ae/personal/finance/education-finance" },
    ],
  },
];
/** Countries where we found no lender we could verify */
export const loansNone = ["RU", "SY"];
/** Popular international lenders that do not help with the Gulf */
export const loanMyths = [{ name: "MPOWER Financing", note: "Only for eligible schools in the USA and Canada.", url: "https://mpowerfinancing.com/borrow" }];
