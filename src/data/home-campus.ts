/** Home-campus facts for branch campuses, from the home university's own pages (Dec 2026). `fee` is the international or full rate as published. */
export interface HomeCampus { city: string; fee?: string; url: string; move?: string[] }
export const homeCampus: Record<string, HomeCampus> = {
 "afg-college-with-the-university-of-aberdeen": {
  "city": "Aberdeen, UK",
  "fee": "£24,800 a year for many degrees (2026/27)",
  "url": "https://www.abdn.ac.uk/media/site/students/documents/UG--Full-time-Tuition-Fees-2026-27.pdf"
 },
 "al-rayyan-international-university-college": {
  "city": "Derby, UK",
  "fee": "£17,500 a year, undergraduate (2026/27)",
  "url": "https://www.derby.ac.uk/study/fees-finance/international/"
 },
 "barzan-university-college": {
  "city": "Melbourne, Australia",
  "url": "https://www.swinburne.edu.au/courses/fees/fees-for-international-students/"
 },
 "bits-pilani-dubai": {
  "city": "Pilani, India",
  "fee": "₹291,500 a semester (2026-27 entry)",
  "url": "https://admissions.bits-pilani.ac.in/FD/FD_fee.html"
 },
 "british-university-of-bahrain": {
  "city": "Salford, UK",
  "fee": "£16,920 to £22,140 a year, depending on course (2027-28)",
  "url": "https://www.salford.ac.uk/international/fees-and-funding"
 },
 "city-university-qatar": {
  "city": "Northern Ireland, UK",
  "url": "https://www.ulster.ac.uk/student/fees/tuition-fees/international/tuition-fees-202627-international-and-eu-excluding-roi"
 },
 "carnegie-mellon-university-in-qatar": {
  "city": "Pittsburgh, USA",
  "fee": "US$67,020 a year (2025-26)",
  "url": "https://www.cmu.edu/sfs/tuition/undergraduate/2526.html",
  "move": [
   "Nearly half of students spend a semester abroad, most of them in Pittsburgh.",
   "https://www.qatar.cmu.edu/life-at-cmuq/see-the-world/"
  ]
 },
 "curtin-university-dubai": {
  "city": "Perth, Australia",
  "url": "https://www.curtin.edu.au/students/essentials/fees/understanding-your-fees/tuition-fees/",
  "move": [
   "Students can transfer to Curtin's other campuses, including Perth.",
   "https://curtindubai.ac.ae/university-apply"
  ]
 },
 "de-montfort-university-dubai": {
  "city": "Leicester, UK",
  "fee": "£17,600 to £18,600 a year for some faculties",
  "url": "https://www.dmu.ac.uk/study/fees-funding/international-tuition-fees.aspx",
  "move": [
   "You can transfer to Leicester. You then pay Leicester's tuition fee.",
   "https://www.dmu.ac.uk/dubai/study-at-dmu-dubai/campus-transfers.aspx"
  ]
 },
 "escp-dubai": {
  "city": "Paris, France",
  "url": "https://escp.eu/programmes/bachelor-in-management-BSc"
 },
 "georgetown-university-in-qatar": {
  "city": "Washington, DC, USA",
  "fee": "US$74,520 a year (2026-27)",
  "url": "https://www.georgetown.edu/news/announcing-fall-2026-spring-2027-tuition-rates-2/",
  "move": [
   "You can study abroad, including at the main campus in Washington, DC.",
   "https://www.qatar.georgetown.edu/academics/experiential-learning/study-abroad/"
  ]
 },
 "heriot-watt-university-dubai": {
  "city": "Edinburgh, UK",
  "url": "https://www.hw.ac.uk/study/fees-and-funding/tuition-fees/undergraduate-tuition-fees",
  "move": [
   "\"Go Global\" lets you move between campuses if your degree runs there and you pass your exams.",
   "https://www.hw.ac.uk/students/manage-your-studies/go-global"
  ]
 },
 "iim-ahmedabad-dubai": {
  "city": "Ahmedabad, India",
  "fee": "US$50,000 for the two-year PGP for overseas-quota students (2026-28)",
  "url": "https://www.iima.ac.in/sites/default/files/2026-09/AdmissionProcedure_SNQ_PGP_1009_2026.pdf"
 },
 "iit-delhi-abu-dhabi": {
  "city": "New Delhi, India",
  "url": "https://academics.iitd.ac.in/circulars/"
 },
 "insead-abu-dhabi": {
  "city": "Fontainebleau, France",
  "fee": "€112,603 for the MBA (August 2027 intake)",
  "url": "https://www.insead.edu/master-programmes/master-business-administration/financing"
 },
 "istituto-marangoni-dubai": {
  "city": "Milan, Italy",
  "fee": "€25,800 a year for non-EU students on Fashion Design, plus €4,000 enrolment",
  "url": "https://www.istitutomarangoni.com/en/fashion-courses/bachelor-degrees/fashion-design/fashion-design"
 },
 "les-roches-abu-dhabi": {
  "city": "Crans-Montana, Switzerland",
  "url": "https://lesroches.edu/apply/tuition-fees/"
 },
 "manipal-dubai": {
  "city": "Manipal, India",
  "fee": "US$60,800 for the whole BTech Computer Science, NRI and foreign students (2026)",
  "url": "https://www.manipal.edu/academics/programs/btech-computer-science-and-engineering-mit-manipal"
 },
 "middlesex-university-dubai": {
  "city": "London, UK",
  "fee": "£18,300 a year for most undergraduate degrees",
  "url": "https://www.mdx.ac.uk/international/course-fees-and-costs-for-international-students/",
  "move": [
   "You can transfer to London during your degree. The degree is the same UK degree.",
   "https://www.mdx.ac.ae/eduvision"
  ]
 },
 "murdoch-university-dubai": {
  "city": "Perth, Australia",
  "url": "https://www.murdoch.edu.au/study/fees/course-fees",
  "move": [
   "You can start in Dubai and transfer to the home campus in Perth.",
   "https://www.murdochuniversitydubai.com/explore/transfer-perth/"
  ]
 },
 "northwestern-university-in-qatar": {
  "city": "Evanston, USA",
  "fee": "US$23,934 a quarter, full time (2026-27)",
  "url": "https://www.northwestern.edu/sfs/tuition/undergraduate/",
  "move": [
   "A competitive exchange lets eligible Communication students study at Evanston.",
   "https://my.qatar.northwestern.edu/academic-resources/experiential/exchange.html"
  ]
 },
 "nyu-abu-dhabi": {
  "city": "New York, USA",
  "url": "https://www.nyu.edu/students/student-information-and-resources/bills-payments-and-refunds/tuition-and-fees.html",
  "move": [
   "Up to two semesters at NYU's other sites, including New York.",
   "https://nyuad.nyu.edu/en/academics/undergraduate/global-education/semester-abroad.html"
  ]
 },
 "oryx-university": {
  "city": "Liverpool, UK",
  "url": "http://www.ljmu.ac.uk/international/thinking-of-applying/tuition-fees"
 },
 "qatar-finance-and-business-academy": {
  "city": "Newcastle, UK",
  "fee": "£19,850 to £21,500 a year, undergraduate",
  "url": "https://www.northumbria.ac.uk/study-at-northumbria/fees-funding/"
 },
 "rcsi-medical-university-of-bahrain": {
  "city": "Dublin, Ireland",
  "fee": "€62,000 a year for Medicine, non-EU (2026/27)",
  "url": "https://www.rcsi.com/dublin/undergraduate/medicine/fees-and-funding",
  "move": [
   "Graduates receive degrees from RCSI Bahrain and the National University of Ireland.",
   "https://www.rcsi.com/bahrain/undergraduate/medicine"
  ]
 },
 "rit-dubai": {
  "city": "Rochester, New York, USA",
  "fee": "US$26,948 a semester for 12 to 18 credits",
  "url": "https://www.rit.edu/admissions/tuition-and-fees",
  "move": [
   "Study abroad for up to two semesters, or transfer fully to the main campus.",
   "https://www.rit.edu/dubai/transfer-and-study-abroad"
  ]
 },
 "sorbonne-abu-dhabi": {
  "city": "Paris, France",
  "url": "https://www.sorbonne-universite.fr/en/education/study-sorbonne-university/enrolment-procedures-and-tuition-fees",
  "move": [
   "Degrees are awarded by Sorbonne University in Paris.",
   "https://www.sorbonne.ae/programme/bachelor-in-history-concentration-international-relations"
  ]
 },
 "sp-jain-dubai": {
  "city": "Sydney, Australia",
  "url": "https://www.spjain.edu.au/programs/undergraduate/bachelor-of-data-science/fees",
  "move": [
   "Some programmes run across Dubai, Singapore and Sydney.",
   "https://www.spjain.org/mba-info-sessions"
  ]
 },
 "symbiosis-dubai": {
  "city": "Pune, India",
  "fee": "₹615,000 for year one of the Global BBA (2026-27)",
  "url": "https://scmspune.ac.in/global-bba-fees-structure"
 },
 "szabist-dubai": {
  "city": "Karachi, Pakistan",
  "url": "https://szabist.edu.pk/fee-structure/"
 },
 "texas-a-m-university-at-qatar": {
  "city": "College Station, Texas, USA",
  "url": "https://tuition.tamu.edu/"
 },
 "uca-uaq": {
  "city": "Farnham, UK",
  "fee": "£19,800 for year one of a three-year degree (2027/28)",
  "url": "https://www.uca.ac.uk/study-at-uca/fees-finance/undergraduate/"
 },
 "ue-germany-dubai": {
  "city": "Germany",
  "fee": "From €6,662 a year, bachelor's",
  "url": "https://www.ue-germany.com/study-with-us/fees-and-finance"
 },
 "university-of-birmingham-dubai": {
  "city": "Birmingham, UK",
  "url": "https://www.birmingham.ac.uk/study/international/fees",
  "move": [
   "No permanent transfers, but most undergraduates can apply for an exchange year in the UK.",
   "https://www.birmingham.ac.uk/dubai/study/apply/faqs"
  ]
 },
 "university-of-bradford-dubai": {
  "city": "Bradford, UK",
  "fee": "£16,500 to £17,312 a year",
  "url": "https://www.bradford.ac.uk/money/fees/undergraduate-international-students-including-eu-students"
 },
 "university-of-manchester-dubai": {
  "city": "Manchester, UK",
  "fee": "£36,000 for the Global Part-Time MBA",
  "url": "https://www.alliancembs.manchester.ac.uk/study/mba/global-part-time-mba/",
  "move": [
   "Workshops run in Manchester, Dubai and other centres on the same MBA.",
   "https://www.alliancembs.manchester.ac.uk/study/mba/global-part-time-mba/"
  ]
 },
 "university-of-strathclyde-bahrain": {
  "city": "Glasgow, UK",
  "url": "https://www.strath.ac.uk/media/1newwebsite/documents/tuitionfees/UG_Fees_2026-2027_Entry_v0.8.pdf"
 },
 "university-of-wollongong-in-dubai": {
  "city": "Wollongong, Australia",
  "fee": "From A$17,136 to A$17,832 a session for some bachelor's degrees (2026)",
  "url": "https://documents.uow.edu.au/content/groups/public/@web/@gov/documents/doc/uow273695.pdf",
  "move": [
   "UOWD has a \"Transfer to Australia\" route.",
   "https://www.uowdubai.ac.ae/sitemap"
  ]
 },
 "ukm-qatar": {
  "city": "Bangi, Malaysia",
  "url": "https://www.ukm.my/portal/"
 },
 "vcuarts-qatar": {
  "city": "Richmond, Virginia, USA",
  "fee": "US$41,127 a year tuition and fees, out of state (2026-27)",
  "url": "https://admissions.vcu.edu/cost-aid/tuition-fees/",
  "move": [
   "Spend a semester or a year at the home campus in Richmond.",
   "https://qatar.vcu.edu/student-life-and-experience-at-vcuarts-qatar/experience-life-at-vcuarts-qatar/"
  ]
 },
 "weill-cornell-medicine-qatar": {
  "city": "New York, USA",
  "fee": "US$73,294 a year for the MD (2026-27)",
  "url": "https://teach.weill.cornell.edu/student-services/financial-services/tuition-fees-program/md-program"
 }
};
