/** Cost assumptions used by the calculator, grounded in official sources below. */
export const costDefaults = {
  /** Months of rent/living per academic year */
  housingMonths: 11,
  /**
   * Student residence visa + Emirates ID + medical test, AED per year (indicative).
   * ICP lists AED 320 in base fees; Dubai GDRFA AED 200 + AED 500 in-country fee;
   * universities typically charge ~AED 2,000 to process (e.g. AUD 2025–26), plus medical & EID.
   */
  visaAED: 3000,
  /** Student health insurance, AED per year. AUD mandatory plan AED 3,200; RAKMHSU estimate AED 2,400. */
  insuranceAED: 2800,
  sources: [
    "https://icp.gov.ae/en/services-details/?serviceid=64afe3c1035448005bd52e64",
    "https://alsaada.gdrfad.gov.ae/en/services/7fd676b8-b81c-11ed-5210-4cd98f768936",
    "https://www.aud.edu/university-overview/administrative-offices/office-of-finance/tuition-and-fees/",
    "https://www.rakmhsu.ac.ae/fees",
  ],
};

/** Verified facts shown across the site (keep short; each has an official source). */
export const keyFacts = {
  postStudyStayDays: {
    value: 180,
    source: "https://icp.gov.ae/en/services-details/?serviceid=64afe3c1035448005bd52e64",
  },
  goldenVisaTopGraduates: {
    years: 10,
    source: "https://u.ae/en/information-and-services/visa-and-emirates-id/residence-visas/golden-visa",
  },
  safestCities: {
    // As quoted by the UAE Government portal (Numbeo)
    ranks: { "abu-dhabi": 1, ajman: 2, "ras-al-khaimah": 3, sharjah: 4, dubai: 5 } as Record<string, number>,
    source:
      "https://u.ae/en/information-and-services/justice-safety-and-the-law/Justice/justice-safety-and-we-the-uae-2031-vision",
  },
  dubaiIntlTarget: { pct: 50, year: 2033, source: "https://web.khda.gov.ae/en/About-Us/Education33" },
  dubaiIndianShare: {
    pct: 43.5,
    source:
      "https://web.khda.gov.ae/getattachment/8e3fd4b0-ec19-447e-8da1-f5f8614f5862/HE_landscape_infographic_2025-26_EN.pdf.aspx",
  },
  dubaiStudentTransport: { monthlyAllZonesAED: 175, discountPct: 50, source: "https://www.rta.ae/wps/portal/rta/ae/public-transport/Nol-Fares" },
  abuDhabiStudentTransport: { yearlyAED: 500, source: "https://admobility.gov.ae/en/pb-bus-service/hafilat-personalized-passes" },
  sharjahMonthlyTransportAED: { value: 225, source: "https://www.srta.gov.ae/en-us/Transport-Sector/Sayer-Card.html" },
  partTimeWork: { source: "https://www.mohre.gov.ae/en/services/part-time-work-permit-2022" },
  studentVisa: {
    source: "https://u.ae/en/information-and-services/visa-and-emirates-id/Types-of-visas/residence-visa-for-studying-in-the-uae",
  },
};
