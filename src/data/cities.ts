import type { CountryId, RegionId } from "./types";
import { cityPhotos, type Photo } from "./city-photos";

export const CITY_TAGS = ["beach", "nature", "history", "art", "food", "buzz", "calm"] as const;
export type CityTag = (typeof CITY_TAGS)[number];

export interface Place {
  name: string;
  tags: CityTag[];
  text: string;
  /** No entry fee for the place itself */
  free?: boolean;
  /** Key in cityPhotos */
  photo?: string;
}

export interface City {
  id: string;
  country: CountryId;
  region: RegionId;
  /** Matches `University.city`; omit to take the whole region */
  match?: RegExp;
  /** Leave these cities to their own page */
  not?: RegExp;
  name: Record<string, string>;
  tags: CityTag[];
  /** Two or three sentences that answer "what is it like to live there?" */
  lead: string;
  places: Place[];
  fun: string[];
  why: string[];
  hard: string[];
  parents: string[];
  around: string;
  weather: string;
  trips: string;
  guide: { label: string; url: string };
  /** region-costs key, when it is not the region itself */
  hero?: string;
}

const n = (en: string, ar: string, hi: string, ur: string, ru: string, zh: string, fr = en) => ({ en, ar, hi, ur, ru, zh, fr });

export const cities: City[] = [
  {
    id: "dubai", country: "AE", region: "dubai", hero: "Dubai Marina",
    name: n("Dubai", "دبي", "दुबई", "دبئی", "Дубай", "迪拜", "Dubaï"),
    tags: ["buzz", "beach", "food", "art"],
    lead: "Dubai is the Gulf's busiest student city: more than 50 campuses, people from almost everywhere, a clean metro and beaches you can use for free. It is also the most expensive city in the UAE for rent, so where you live matters as much as where you study.",
    places: [
      { name: "Burj Khalifa and the Dubai Fountain", photo: "Burj Khalifa", tags: ["buzz"], text: "The world's tallest building. The view from the top costs money, but the fountain show and the lake below it do not." },
      { name: "Old Dubai and the Creek", photo: "Dubai Creek", tags: ["history", "food"], free: true, text: "Cross the Creek on a wooden abra for a dirham or so, walk through the spice and gold souks, and eat well for very little." },
      { name: "Alserkal Avenue", photo: "Alserkal Avenue", tags: ["art"], free: true, text: "Old warehouses in Al Quoz turned into galleries, cafés, a cinema and studios. Most galleries are free, and design students practically live here." },
      { name: "Kite Beach", tags: ["beach"], free: true, text: "A free public beach with a running track, volleyball, food trucks and a clear view of the Burj Al Arab." },
      { name: "Museum of the Future", tags: ["art", "buzz"], text: "Exhibitions about space, health and climate inside the ring-shaped building on Sheikh Zayed Road. Book ahead at weekends." },
      { name: "Global Village", photo: "Global Village (Dubai)", tags: ["food", "buzz"], text: "A winter fair with pavilions, food and shows from dozens of countries. Open in the cooler months only." },
      { name: "Hatta", photo: "Hatta, United Arab Emirates", tags: ["nature"], text: "Mountains, a turquoise dam for kayaking and bike trails, about 90 minutes from the city." },
    ],
    fun: ["Free beaches at Kite Beach, JBR and Al Mamzar's public stretches", "Half-price metro, bus and tram with a student nol card", "Outdoor cinema, ice rinks and board-game cafés that run student nights", "Cheap and excellent food in Karama, Deira and Al Nahda"],
    why: ["The widest choice of universities, from Heriot-Watt and Birmingham to BITS Pilani and Murdoch", "Internships: many regional head offices are here", "You will meet people from your own country and from fifty others in the same week"],
    hard: ["Rent. A studio can cost more than your food, transport and phone together", "Summer is very hot from June to September, and life moves indoors", "Easy to overspend: set a weekly limit from day one"],
    parents: ["Low everyday crime: Dubai is among the ten best large cities on Numbeo's 2026 crime index", "Since September 2026, shared flats need a municipal permit under Dubai's shared housing law. Ask to see it before paying a deposit", "Most campuses sit in Academic City, Knowledge Park or Silicon Oasis, which are student areas with their own transport"],
    around: "The metro covers the main roads, and buses reach Academic City. Students aged 6 to 23 can get half-price travel with a personal nol card.",
    weather: "January days reach about 24°C and July days about 41°C. It rains on only a few days a year, mostly from December to March.",
    trips: "Hatta for mountains, Abu Dhabi for museums and Ras Al Khaimah for Jebel Jais. All are day trips.",
    guide: { label: "Visit Dubai", url: "https://www.visitdubai.com/en" },
  },
  {
    id: "abu-dhabi", country: "AE", region: "abu-dhabi", not: /al ain/i, hero: "Corniche Road",
    name: n("Abu Dhabi", "أبوظبي", "अबू धाबी", "ابوظہبی", "Абу-Даби", "阿布扎比"),
    tags: ["art", "beach", "calm"],
    lead: "The capital is calmer and greener than Dubai, with some of the region's strongest research universities and museums. It suits students who want serious study, sea air and less noise.",
    places: [
      { name: "Sheikh Zayed Grand Mosque", tags: ["history"], free: true, text: "One of the largest mosques in the world. Entry is free, but you need to book online and dress modestly." },
      { name: "Louvre Abu Dhabi", tags: ["art"], text: "Art from many civilisations under a dome that lets in a 'rain of light'. Look for student tickets." },
      { name: "Zayed National Museum", photo: "Zayed National Museum", tags: ["history", "art"], text: "The story of the UAE, in the Saadiyat Cultural District next to the Louvre." },
      { name: "The Corniche", photo: "Corniche Road", tags: ["beach"], free: true, text: "Eight kilometres of waterfront with cycle paths, parks and a clean public beach." },
      { name: "Yas Island", photo: "Yas Island", tags: ["buzz"], text: "Theme parks, concerts and the Formula 1 circuit, where you can cycle or run the track on community evenings." },
      { name: "Jubail Mangrove Park", photo: "Jubail Island", tags: ["nature"], text: "A boardwalk through mangroves full of birds and crabs. Go at high tide near sunset." },
    ],
    fun: ["Cycle or run on the Yas Marina Circuit on its open evenings", "Kayak through the mangroves in winter", "Free entry days and student prices at the museums", "Picnics on the Corniche with takeaway from Al Zahiyah"],
    why: ["Khalifa University, NYU Abu Dhabi, MBZUAI and Sorbonne Abu Dhabi are all here", "More fully funded places than any other emirate, especially for research degrees", "Less traffic and more space than Dubai"],
    hard: ["No metro yet, so you depend on buses and taxis", "Nightlife and student hangouts are fewer than in Dubai", "Some campuses are far from the centre"],
    parents: ["Low everyday crime: Abu Dhabi came first in the world on Numbeo's mid-2026 crime index", "Several universities offer housing on campus with supervision", "Good hospitals close to most campuses"],
    around: "Buses cover the island and the suburbs. Many students share taxis or use university shuttles.",
    weather: "Very like Dubai: mild and sunny from November to March, very hot and humid from June to September.",
    trips: "Al Ain's oases, Liwa's giant dunes, and Dubai in about 90 minutes by bus.",
    guide: { label: "Visit Abu Dhabi", url: "https://visitabudhabi.ae/en" },
  },
  {
    id: "al-ain", country: "AE", region: "abu-dhabi", match: /al ain/i, hero: "Jebel Hafeet",
    name: n("Al Ain", "العين", "अल ऐन", "العین", "Эль-Айн", "艾因"),
    tags: ["nature", "history", "calm"],
    lead: "The Garden City sits inland by the Omani border, with oases, a mountain road and the country's oldest university. It is quiet, family-friendly and noticeably cheaper than the coast.",
    places: [
      { name: "Al Ain Oasis", photo: "Al Ain Oasis", tags: ["nature", "history"], free: true, text: "Shaded paths under thousands of date palms, watered by ancient channels. Part of a UNESCO World Heritage Site." },
      { name: "Jebel Hafeet", photo: "Jebel Hafeet", tags: ["nature"], free: true, text: "A winding road climbs to more than 1,000 metres. Go for sunset, and stop at the hot springs at the bottom." },
      { name: "Al Jahili Fort", photo: "Al Jahili Fort", tags: ["history"], free: true, text: "A restored mud-brick fort with a small exhibition on the explorer Wilfred Thesiger." },
      { name: "Al Ain Zoo", photo: "Al Ain Zoo", tags: ["nature"], text: "A large zoo and conservation centre, best on cool evenings." },
    ],
    fun: ["Sunset drives up Jebel Hafeet", "Free walks in the oasis and the forts", "Cheap cafés around the university"],
    why: ["UAE University and Al Ain University are here", "Lower rent than Dubai or central Abu Dhabi", "A slower pace that helps you study"],
    hard: ["Fewer jobs and internships on the doorstep", "You will want a car, or friends who have one", "Quiet evenings"],
    parents: ["Small and green, with low crime", "Strong tradition of separate student housing for women at UAE University"],
    around: "Local buses run, but most people drive or use taxis. Intercity buses link Abu Dhabi and Dubai.",
    weather: "Drier than the coast, so summer heat feels less sticky. Winter nights are cool.",
    trips: "Buraimi in Oman is next door: bring your passport and check your visa first.",
    guide: { label: "Visit Abu Dhabi", url: "https://visitabudhabi.ae/en" },
  },
  {
    id: "sharjah", country: "AE", region: "sharjah", hero: "Sharjah",
    name: n("Sharjah", "الشارقة", "शारजाह", "شارجہ", "Шарджа", "沙迦"),
    tags: ["art", "history", "calm"],
    lead: "Sharjah is the UAE's cultural capital: museums, book fairs and University City, a whole district built for students. Rent is lower than in Dubai next door, and rules are more conservative.",
    places: [
      { name: "Museum of Islamic Civilization", photo: "Sharjah Museum of Islamic Civilization", tags: ["history", "art"], text: "More than 5,000 objects from across the Islamic world, in a former souk on the waterfront. Entry costs little." },
      { name: "Sharjah Art Museum and the Heart of Sharjah", photo: "Sharjah Art Museum", tags: ["art", "history"], free: true, text: "Restored old houses, courtyards and galleries, plus the Sharjah Biennial." },
      { name: "Al Noor Island", photo: "Al Noor Island", tags: ["nature"], text: "A small island garden with a butterfly house and light installations." },
      { name: "Mleiha", photo: "Mleiha Archaeological Centre", tags: ["nature", "history"], text: "Desert archaeology, fossils and stargazing an hour from the city." },
      { name: "Khor Fakkan", photo: "Khor Fakkan", tags: ["beach", "nature"], free: true, text: "Sharjah's town on the east coast, with a bay beach, hiking trails and a waterfall." },
    ],
    fun: ["Sharjah International Book Fair every autumn", "Free art shows and film screenings in the old town", "Al Majaz Waterfront's fountain and cheap eats", "Beach weekends in Khor Fakkan"],
    why: ["University City puts the American University of Sharjah and the University of Sharjah side by side", "Rent and food cost less than in Dubai", "A real student district, not just a campus"],
    hard: ["Traffic to Dubai at rush hour is heavy", "Alcohol is banned and dress is expected to be modest", "Fewer late-night options"],
    parents: ["Family-minded emirate with clear rules", "On-campus housing for women and men at the large universities", "Low everyday crime: among the five best cities on Numbeo's 2026 index"],
    around: "Buses link the city, and the E303 and E307 run to Dubai for about AED 12.",
    weather: "Same as Dubai: lovely from November to March, very hot in summer.",
    trips: "Khor Fakkan and Kalba on the east coast, Mleiha for the desert.",
    guide: { label: "Visit Sharjah", url: "https://www.visitsharjah.com/en" },
  },
  {
    id: "ajman", country: "AE", region: "ajman", hero: "Al Zorah",
    name: n("Ajman", "عجمان", "अजमान", "عجمان", "Аджман", "阿治曼"),
    tags: ["beach", "calm"],
    lead: "The smallest emirate is a beach town with one of the UAE's best-known private universities. It is a budget-friendly base if you study there, and a long commute if you don't.",
    places: [
      { name: "Ajman Corniche and beach", tags: ["beach"], free: true, text: "A wide public beach with cafés along it, busy with families on weekend evenings." },
      { name: "Al Zorah Nature Reserve", photo: "Al Zorah", tags: ["nature"], text: "Mangroves and lagoons with flamingos in winter. You can kayak through them." },
      { name: "Ajman Museum", photo: "Ajman Museum", tags: ["history"], text: "An 18th-century fort with displays about traditional life. Entry costs very little." },
    ],
    fun: ["Free beach evenings", "Kayaking at Al Zorah", "Cheap shawarma and karak along the Corniche"],
    why: ["Ajman University, Gulf Medical University and City University Ajman", "Some of the lowest rents near a UAE coast", "Everything is close"],
    hard: ["Few internships in the emirate itself", "Traffic towards Sharjah and Dubai", "Limited student nightlife"],
    parents: ["Small and quiet", "University hostels for women and men are available: visit before you sign"],
    around: "Taxis are cheap for short trips, and buses run to Sharjah and Dubai.",
    weather: "Coastal and humid in summer, mild and sunny in winter.",
    trips: "Dubai and Sharjah next door, Umm Al Quwain's mangroves to the north.",
    guide: { label: "u.ae: about Ajman", url: "https://u.ae/en/about-the-uae/the-seven-emirates/ajman" },
  },
  {
    id: "ras-al-khaimah", country: "AE", region: "ras-al-khaimah", hero: "Ras Al Khaimah",
    name: n("Ras Al Khaimah", "رأس الخيمة", "रास अल खैमाह", "راس الخیمہ", "Рас-эль-Хайма", "哈伊马角"),
    tags: ["nature", "beach", "calm"],
    lead: "RAK is the outdoors emirate: the country's highest mountain, long beaches and slower living. It has a respected medical university and several branch campuses with lower fees.",
    places: [
      { name: "Jebel Jais", photo: "Jebel Jais", tags: ["nature"], free: true, text: "The UAE's highest mountain, with viewpoints, hiking and a very long zipline. It is often 10°C cooler at the top." },
      { name: "Al Jazirah Al Hamra", photo: "Al Jazirah Al Hamra", tags: ["history"], free: true, text: "An abandoned pearling village of coral-stone houses, great for photographers." },
      { name: "Dhayah Fort", tags: ["history", "nature"], free: true, text: "A short climb to a hilltop fort with a view over palm groves and the sea." },
    ],
    fun: ["Free hiking trails on Jebel Jais", "Public beaches with no crowds", "Camping under the stars in winter"],
    why: ["RAK Medical and Health Sciences University and the American University of Ras Al Khaimah", "Lower rent and fees than Dubai", "Mountains and sea in one day"],
    hard: ["About an hour from Dubai's job market", "You need a car for the best parts", "Smaller student community"],
    parents: ["Low everyday crime: among the five best cities on Numbeo's mid-2026 index", "Quiet and community-minded"],
    around: "Mostly by car or taxi, with an intercity bus to Dubai.",
    weather: "Hot and humid at sea level in summer, but the mountain stays much cooler.",
    trips: "Musandam's fjords in Oman are close, if your visa allows it.",
    guide: { label: "Visit Ras Al Khaimah", url: "https://visitrasalkhaimah.com" },
  },
  {
    id: "fujairah", country: "AE", region: "fujairah", hero: "Snoopy Island",
    name: n("Fujairah", "الفجيرة", "फ़ुजैराह", "فجیرہ", "Фуджейра", "富查伊拉"),
    tags: ["beach", "nature", "calm"],
    lead: "The only emirate wholly on the Gulf of Oman, with mountains behind and coral in front. It is a small, relaxed place to study, with low costs.",
    places: [
      { name: "Fujairah Fort", photo: "Fujairah Fort", tags: ["history"], text: "A restored fort from the 16th century, on a hill above the old town." },
      { name: "Al Bidya Mosque", photo: "Al Badiyah Mosque", tags: ["history"], free: true, text: "Usually described as the oldest mosque still standing in the UAE: tiny, domed and beautiful." },
      { name: "Snoopy Island", photo: "Snoopy Island", tags: ["beach", "nature"], text: "Some of the UAE's best snorkelling, a short swim from the beach. Turtles are common." },
    ],
    fun: ["Snorkelling straight from the shore", "Wadi walks in winter, never when rain is forecast", "Friday fish market"],
    why: ["Fujairah University", "Low rent", "Sea and mountains at the end of the street"],
    hard: ["Few part-time jobs or internships", "90 minutes to Dubai", "Quiet evenings"],
    parents: ["Small, calm and family-friendly", "Flash floods happen in wadis: make sure your child follows weather alerts"],
    around: "By car or taxi. Buses cross the mountains to Dubai and Sharjah.",
    weather: "A little cooler and breezier than the west coast.",
    trips: "Khor Fakkan, Kalba's mangroves and Dibba.",
    guide: { label: "Fujairah Tourism", url: "https://fujairahtourism.ae" },
  },
  {
    id: "umm-al-quwain", country: "AE", region: "umm-al-quwain", hero: "Umm Al Quwain",
    name: n("Umm Al Quwain", "أم القيوين", "उम्म अल क्वैन", "ام القیوین", "Умм-эль-Кайвайн", "乌姆盖万"),
    tags: ["nature", "beach", "calm"],
    lead: "The least crowded emirate: mangroves, flamingos and low rent, half an hour from Sharjah on a good day. You come here for quiet, not for nightlife.",
    places: [
      { name: "The mangroves and islands", photo: "Umm Al Quwain", tags: ["nature"], free: true, text: "Shallow lagoons full of birds, turtles and rays. Rent a kayak and go early." },
      { name: "Umm Al Quwain Fort Museum", tags: ["history"], text: "The old ruler's fort, with finds from nearby ancient sites." },
      { name: "Kite Beach UAQ", tags: ["beach"], free: true, text: "Flat water and steady wind, a favourite for beginners in kitesurfing." },
    ],
    fun: ["Kayaking at sunrise", "Beach camping in winter", "Cheap seafood by the harbour"],
    why: ["Umm Al Quwain University and a University for the Creative Arts campus", "Some of the lowest rents in the country", "Nature on the doorstep"],
    hard: ["Very few student jobs", "You need transport for almost everything"],
    parents: ["Small and calm", "Close enough to Sharjah for hospitals and family visits"],
    around: "By car or taxi, with a few buses to Sharjah and Dubai.",
    weather: "Humid summers, and bright, mild winters.",
    trips: "Ras Al Khaimah's mountains and Sharjah's museums.",
    guide: { label: "u.ae: about Umm Al Quwain", url: "https://u.ae/en/about-the-uae/the-seven-emirates/umm-al-quwain" },
  },
  {
    id: "riyadh", country: "SA", region: "riyadh", hero: "Riyadh",
    name: n("Riyadh", "الرياض", "रियाद", "ریاض", "Эр-Рияд", "利雅得", "Riyad"),
    tags: ["buzz", "history", "food"],
    lead: "Riyadh is the Gulf's fastest-changing capital: a new metro, huge seasonal events and most of Saudi Arabia's head offices. It is the country's biggest student city, from King Saud University to small private colleges.",
    places: [
      { name: "Diriyah and At-Turaif", tags: ["history", "food"], text: "The mud-brick birthplace of the Saudi state and a UNESCO World Heritage Site, with restaurants around it." },
      { name: "Al Masmak Fortress", photo: "Masmak Fort", tags: ["history"], free: true, text: "The 1865 fort at the heart of old Riyadh, next to traditional souks." },
      { name: "National Museum of Saudi Arabia", photo: "National Museum of Saudi Arabia", tags: ["history", "art"], text: "From dinosaurs to the founding of the kingdom, in a park that is lovely in the evening." },
      { name: "Wadi Hanifah", photo: "Wadi Hanifa", tags: ["nature"], free: true, text: "A restored valley of lakes, palms and picnic spots along the edge of the city." },
      { name: "Kingdom Centre Sky Bridge", photo: "Kingdom Centre", tags: ["buzz"], text: "The 'bottle-opener' tower, with a walkway high above the city." },
      { name: "Edge of the World", tags: ["nature"], text: "Cliffs that drop to an endless plain, about 90 minutes away. Go with a guide and a 4x4." },
    ],
    fun: ["Riyadh Season: concerts, food and shows every winter", "Picnics in Wadi Hanifah", "Coffee culture: hundreds of independent cafés, many open past midnight", "Football: four big clubs play in or near the city"],
    why: ["King Saud, Alfaisal, Prince Sultan and Princess Nourah universities", "The best city in the country for internships and first jobs", "Fully funded places at public universities"],
    hard: ["Summers above 40°C and very dry", "A sprawling city where walking is hard outside a few districts", "Much of daily life at public universities is in Arabic"],
    parents: ["Women live, study, drive and work here freely, and there is a dedicated women's university with its own campus transport", "Separate housing for men and women", "Family sections and early closing are mostly things of the past, but dress stays modest"],
    around: "The Riyadh Metro and its connected buses opened in stages from December 2024 and now reach many districts and the airport.",
    weather: "Dry heat from May to September, and cool winters with nights that can drop below 10°C.",
    trips: "Edge of the World, the Red Sand dunes and Ushaiger heritage village.",
    guide: { label: "Visit Saudi: Riyadh", url: "https://www.visitsaudi.com/en/riyadh" },
  },
  {
    id: "jeddah", country: "SA", region: "makkah", match: /jeddah|thuwal|rabigh/i, hero: "Jeddah",
    name: n("Jeddah", "جدة", "जेद्दा", "جدہ", "Джидда", "吉达", "Djeddah"),
    tags: ["beach", "history", "food"],
    lead: "Jeddah is Saudi Arabia's relaxed Red Sea port: a long waterfront, a World Heritage old town and food from everywhere. KAUST, the country's flagship research university, is an hour north.",
    places: [
      { name: "Al-Balad", photo: "Al-Balad, Jeddah", tags: ["history", "food"], free: true, text: "The old town of coral-stone houses and carved wooden balconies. Best after sunset, when the lanes fill up." },
      { name: "Jeddah Corniche", photo: "Jeddah Corniche", tags: ["beach"], free: true, text: "Kilometres of waterfront with cycle lanes, sculptures, playgrounds and sea breeze." },
      { name: "King Fahd's Fountain", photo: "King Fahd's Fountain", tags: ["buzz"], free: true, text: "The tallest fountain of its kind in the world, lit up every evening." },
      { name: "Red Sea reefs", tags: ["beach", "nature"], text: "Some of the world's healthiest coral. Dive centres in Obhur offer student-friendly beginner courses." },
    ],
    fun: ["Evening walks on the Corniche", "Snorkelling and diving in Obhur", "Jeddah Season events", "Seafood you choose yourself at the central fish market"],
    why: ["King Abdulaziz University, Effat, Dar Al-Hekma and Batterjee Medical College, with KAUST nearby", "The most easy-going big city in the kingdom", "Close to Makkah for Umrah"],
    hard: ["Humidity all year", "Limited public transport", "Traffic, especially in Ramadan evenings and Hajj season"],
    parents: ["Two respected women's universities, Effat and Dar Al-Hekma", "Large international communities and schools", "Many embassies have consulates here"],
    around: "Ride-hailing apps are the norm. The Haramain high-speed train links Jeddah with Makkah and Madinah.",
    weather: "Warm all year. Winters are around 28°C by day, summers are hot and sticky.",
    trips: "Taif's cool mountains and roses, Makkah for Muslims, and Yanbu's beaches.",
    guide: { label: "Visit Saudi: Jeddah", url: "https://www.visitsaudi.com/en/jeddah" },
  },
  {
    id: "khobar-dammam", country: "SA", region: "eastern-province", match: /dammam|khobar|dhahran|jubail/i, hero: "Khobar",
    name: n("Khobar, Dhahran and Dammam", "الخبر والظهران والدمام", "अल खोबर, धहरान और दम्माम", "الخبر، ظہران اور دمام", "Эль-Хубар, Дахран и Даммам", "胡拜尔、宰赫兰与达曼", "Khobar, Dhahran et Dammam"),
    tags: ["beach", "art", "calm"],
    lead: "Three cities that grew into one, on the Gulf coast and at the centre of the energy industry. KFUPM, Saudi Arabia's highest-ranked university, is here, and Bahrain is across the bridge.",
    places: [
      { name: "Ithra (King Abdulaziz Center for World Culture)", photo: "King Abdulaziz Center for World Culture", tags: ["art"], text: "A striking cultural centre with a library, cinema, theatre and exhibitions. Many events are free." },
      { name: "Khobar Corniche", photo: "Khobar", tags: ["beach"], free: true, text: "Parks, running paths and cafés along the water." },
      { name: "Half Moon Bay", tags: ["beach", "nature"], free: true, text: "A sheltered bay where dunes meet the sea, popular for weekends." },
      { name: "Al-Ahsa Oasis", tags: ["nature", "history"], text: "One of the world's largest palm oases and a UNESCO World Heritage Site, about 90 minutes inland." },
    ],
    fun: ["Free films, talks and the library at Ithra", "Weekend trips to Bahrain, visa permitting", "Beach days at Half Moon Bay"],
    why: ["KFUPM and Imam Abdulrahman Bin Faisal University", "Aramco and its suppliers make this the best place for engineers", "Calmer and easier than Riyadh"],
    hard: ["You need a car or ride-hailing", "Hot and humid summers", "Smaller arts and music scene outside Ithra"],
    parents: ["Long-established international community", "KFUPM houses its students on campus", "Short drives to good hospitals"],
    around: "Ride-hailing and cars. Trains run from Dammam to Riyadh.",
    weather: "Humid summers, and mild winters that can feel chilly at night.",
    trips: "Al-Ahsa's caves and palms, and Bahrain over the King Fahd Causeway.",
    guide: { label: "Visit Saudi: Eastern Province", url: "https://www.visitsaudi.com/en/eastern-province" },
  },
  {
    id: "madinah", country: "SA", region: "madinah", hero: "Prophet's Mosque",
    name: n("Madinah", "المدينة المنورة", "मदीना", "مدینہ منورہ", "Медина", "麦地那", "Médine"),
    tags: ["history", "calm"],
    lead: "Madinah is the second-holiest city in Islam and home to a university with students from over 150 countries. Life is quiet and centred on the Prophet's Mosque.",
    places: [
      { name: "The Prophet's Mosque", photo: "Prophet's Mosque", tags: ["history"], free: true, text: "The heart of the city, with its green dome and courtyard umbrellas. Non-Muslims may visit the city but not the mosque itself." },
      { name: "Quba Mosque", photo: "Quba Mosque", tags: ["history"], free: true, text: "Remembered as the first mosque in Islam, linked to the centre by a pedestrian avenue." },
      { name: "Mount Uhud", photo: "Mount Uhud", tags: ["nature", "history"], free: true, text: "The site of a famous battle, and a good place for a morning walk." },
      { name: "Hejaz Railway Museum", photo: "Hejaz Railway Museum", tags: ["history"], text: "The old Ottoman station, with restored trains." },
    ],
    fun: ["Walking the Quba avenue in the evening", "Date farms and markets", "A weekend in AlUla, home to the tombs of Hegra"],
    why: ["The Islamic University of Madinah and Taibah University", "Scholarships that usually include housing and a monthly allowance", "A city built for walking to prayer"],
    hard: ["Few part-time jobs or company internships", "Little entertainment", "Very busy in Ramadan and Hajj season"],
    parents: ["Calm, conservative and used to young people from abroad", "The Islamic University's bachelor's scholarships are for men only: women should look at Taibah University"],
    around: "Buses, ride-hailing and the high-speed train to Makkah and Jeddah.",
    weather: "Very hot, dry summers and pleasant winters.",
    trips: "AlUla and Hegra, Yanbu's beaches, and Makkah for Muslims.",
    guide: { label: "Visit Saudi: Madinah", url: "https://www.visitsaudi.com/en/madinah" },
  },
  {
    id: "abha", country: "SA", region: "asir", hero: "Rijal Almaa",
    name: n("Abha", "أبها", "अबहा", "ابہا", "Абха", "艾卜哈"),
    tags: ["nature", "calm", "history"],
    lead: "Abha sits over 2,000 metres up in the green mountains of Asir. When the rest of the Gulf bakes, students here wear a jacket.",
    places: [
      { name: "Rijal Almaa", photo: "Rijal Almaa", tags: ["history"], text: "A village of tall stone houses with white quartz patterns, in a valley below the mountains." },
      { name: "Al Soudah", photo: "Jabal Sawda", tags: ["nature"], free: true, text: "One of the highest points in Saudi Arabia, with juniper forest, clouds and baboons." },
      { name: "Asir National Park", photo: "Asir National Park", tags: ["nature"], free: true, text: "Trails and viewpoints along the edge of the escarpment." },
    ],
    fun: ["Hiking in cool air all summer", "Painted houses and honey markets", "Art and coffee in Al-Muftaha village"],
    why: ["King Khalid University", "Low living costs", "The best summer weather in the Gulf"],
    hard: ["Far from big companies", "Little English in daily life", "Mountain roads and fog"],
    parents: ["Small, traditional and welcoming", "Flights connect to Riyadh and Jeddah every day"],
    around: "By car and ride-hailing.",
    weather: "Mild summers of around 30°C, cool winters, and rain in spring.",
    trips: "The coast at Jazan and the Farasan Islands.",
    guide: { label: "Visit Saudi: Aseer", url: "https://www.visitsaudi.com/en/aseer" },
  },
  {
    id: "doha", country: "QA", region: "qatar", hero: "Doha Corniche",
    name: n("Doha", "الدوحة", "दोहा", "دوحہ", "Доха", "多哈"),
    tags: ["art", "buzz", "beach", "food"],
    lead: "Doha packs a world-class campus district, great museums and a modern metro into a compact city. It feels smaller and calmer than Dubai, and students know each other across universities.",
    places: [
      { name: "Museum of Islamic Art", tags: ["art", "history"], text: "I. M. Pei's landmark on the water, with a park that has the best skyline view in town." },
      { name: "Souq Waqif", photo: "Souq Waqif", tags: ["food", "history"], free: true, text: "The old market, full of spices, falcons and restaurants, busiest after dark." },
      { name: "National Museum of Qatar", tags: ["history", "art"], text: "A building shaped like a desert rose, telling the country's story with film and sound." },
      { name: "Katara Cultural Village", photo: "Katara (cultural village)", tags: ["art", "beach"], free: true, text: "Theatres, galleries, a beach and festivals through the winter." },
      { name: "Education City", photo: "Education City", tags: ["art", "buzz"], free: true, text: "The university district is open to visitors: see the National Library, the mosque and the green Oxygen Park." },
      { name: "Khor Al Adaid (the Inland Sea)", photo: "Khor Al Adaid", tags: ["nature"], text: "Where dunes run into the sea, reachable only by 4x4 with an experienced driver." },
    ],
    fun: ["Free tram and walking trails around Education City", "Metro day passes that cost very little", "Beach and kayaking at Purple Island", "Football stadiums from the 2022 World Cup"],
    why: ["Georgetown, Northwestern, Cornell medicine, Carnegie Mellon and VCUarts in one district", "Generous scholarships at Qatar University, HBKU and the Doha Institute", "Compact: most things are 20 minutes away"],
    hard: ["A smaller job market than Dubai", "High rents in central areas", "Summer heat and humidity"],
    parents: ["Low everyday crime: Qatar is in the top three countries on Numbeo's 2026 lists", "Education City has supervised student housing", "Everything is close, including hospitals"],
    around: "The metro is clean and cheap, and free feeder buses and an Education City tram connect to it.",
    weather: "Warm winters and very hot, humid summers from June to September.",
    trips: "The Inland Sea, Al Zubarah fort and Purple Island.",
    guide: { label: "Visit Qatar", url: "https://visitqatar.com/intl-en" },
  },
  {
    id: "muscat", country: "OM", region: "muscat", hero: "Muttrah",
    name: n("Muscat", "مسقط", "मस्कट", "مسقط", "Маскат", "马斯喀特", "Mascate"),
    tags: ["beach", "nature", "history", "calm"],
    lead: "Muscat is long, white and low, squeezed between mountains and the sea. It is one of the friendliest and most affordable capitals in the Gulf, and outdoor life is on the doorstep.",
    places: [
      { name: "Sultan Qaboos Grand Mosque", tags: ["history"], free: true, text: "A masterpiece of modern Islamic architecture. Visitors who are not Muslim are welcome on weekday mornings." },
      { name: "Mutrah Corniche and Souq", photo: "Muttrah", tags: ["history", "food"], free: true, text: "Fishing boats, forts and one of Arabia's oldest markets, smelling of frankincense." },
      { name: "Royal Opera House Muscat", photo: "Royal Opera House Muscat", tags: ["art"], text: "World-class music and dance, with some very low ticket prices." },
      { name: "National Museum of Oman", photo: "National Museum (Oman)", tags: ["history", "art"], text: "Opposite Al Alam Palace, and the best introduction to the country." },
      { name: "Bimmah Sinkhole and Wadi Shab", tags: ["nature"], text: "Swim in emerald pools on a day trip along the coast. Wadi Shab needs a 45-minute walk." },
    ],
    fun: ["Free beaches at Qurum and Al Qantab", "Snorkelling with turtles at the Daymaniyat Islands", "Camping on beaches and in the mountains, which is allowed in most places", "Karak and grilled mishkak by the roadside"],
    why: ["Sultan Qaboos University and most of Oman's private colleges", "Lower fees and rent than the UAE or Qatar", "Kind, relaxed people"],
    hard: ["A long city that is hard without a car", "Fewer jobs for foreign graduates", "Quiet evenings"],
    parents: ["Low everyday crime, according to Numbeo", "Strong family culture", "Many colleges arrange buses and women's hostels"],
    around: "Mwasalat buses cover the main road, and taxis and apps do the rest.",
    weather: "Hot summers with sea breeze, and perfect days from November to March.",
    trips: "Nizwa, Jebel Akhdar, Wadi Shab and the Wahiba Sands.",
    guide: { label: "Experience Oman", url: "https://www.experienceoman.om" },
  },
  {
    id: "salalah", country: "OM", region: "dhofar", hero: "Khareef",
    name: n("Salalah", "صلالة", "सलालाह", "صلالہ", "Салала", "塞拉莱"),
    tags: ["nature", "beach", "calm"],
    lead: "In July and August the khareef monsoon turns Salalah's hills bright green while the rest of Arabia burns. The rest of the year it is a warm, quiet beach city with one main university.",
    places: [
      { name: "The khareef hills", photo: "Khareef", tags: ["nature"], free: true, text: "Waterfalls, mist and green meadows from late June to early September." },
      { name: "Al Baleed Archaeological Park", photo: "Al-Baleed Archaeological Park", tags: ["history"], text: "The ruins of a frankincense port, part of a UNESCO World Heritage Site." },
      { name: "Taqah and its castle", photo: "Taqah", tags: ["history", "beach"], text: "A fishing town with a small castle and long white beaches." },
      { name: "Mughsail Beach", tags: ["beach", "nature"], free: true, text: "A wide bay where blowholes shoot water into the air in monsoon season." },
    ],
    fun: ["Coconut stalls by the road", "Waterfall picnics in the khareef", "Empty beaches in winter"],
    why: ["Dhofar University", "Low costs", "A climate like nowhere else in the Gulf"],
    hard: ["Far from Muscat: about a thousand kilometres", "Very few internships", "Prices jump in the khareef season"],
    parents: ["Small, with low crime", "Direct flights to Muscat several times a day"],
    around: "By car and taxi.",
    weather: "About 30°C most of the year, and cooler, misty and wet in July and August.",
    trips: "The Empty Quarter, Wadi Darbat and the frankincense trees of Wadi Dawkah.",
    guide: { label: "Experience Oman", url: "https://www.experienceoman.om" },
  },
  {
    id: "nizwa", country: "OM", region: "dakhiliyah", hero: "Nizwa Fort",
    name: n("Nizwa", "نزوى", "निज़वा", "نزویٰ", "Низва", "尼兹瓦"),
    tags: ["history", "nature", "calm"],
    lead: "Oman's old inland capital has a famous fort, a Friday goat market and the mountains right behind it. The University of Nizwa makes it a real, if quiet, student town.",
    places: [
      { name: "Nizwa Fort and Souq", photo: "Nizwa Fort", tags: ["history", "food"], text: "Climb the great round tower, then buy dates, halwa and silver in the market below." },
      { name: "Jebel Akhdar", photo: "Jebel Akhdar (Oman)", tags: ["nature"], text: "Terraced villages, roses in spring and air 15°C cooler than the plain. You need a 4x4 to go up." },
      { name: "Misfat Al Abriyeen", photo: "Misfat al Abriyeen", tags: ["history", "nature"], free: true, text: "A stone village of palm gardens and water channels, perfect for a slow afternoon." },
      { name: "Bahla Fort", photo: "Bahla Fort", tags: ["history"], text: "A vast mud-brick fort and UNESCO World Heritage Site." },
      { name: "Jebel Shams", photo: "Jebel Shams", tags: ["nature"], free: true, text: "Oman's highest mountain, with a rim walk above the 'Grand Canyon of Arabia'." },
    ],
    fun: ["Friday goat auction", "Weekend hikes", "Camping at Jebel Shams"],
    why: ["The University of Nizwa", "Very low living costs", "Real Omani life"],
    hard: ["Little nightlife", "Few student jobs", "You need transport for the mountains"],
    parents: ["Traditional, with low crime", "Student hostels near the campus"],
    around: "By car or taxi, with buses to Muscat in about two hours.",
    weather: "Hot, dry summers and cool winter nights. Frost is possible on the mountains.",
    trips: "Jebel Akhdar, Jebel Shams, Bahla and Jabreen Castle.",
    guide: { label: "Experience Oman", url: "https://www.experienceoman.om" },
  },
  {
    id: "sohar", country: "OM", region: "north-batinah", hero: "Sohar",
    name: n("Sohar", "صحار", "सोहार", "صحار", "Сохар", "苏哈尔"),
    tags: ["beach", "calm"],
    lead: "Sohar is a working port city between Muscat and Dubai, known in legend as the home of Sindbad. For engineers and logistics students, the industry is right next to the university.",
    places: [
      { name: "Sohar Fort", photo: "Sohar", tags: ["history"], text: "A white fort by the sea with a small museum inside." },
      { name: "Sohar Corniche", tags: ["beach"], free: true, text: "A long, clean beach road for evening walks and football." },
    ],
    fun: ["Beach football", "Fresh fish at the harbour market", "Bus trips to Muscat or, visa permitting, the UAE"],
    why: ["Sohar University", "Internships in the port and free zone", "Low rent"],
    hard: ["Not much to do in the evening", "Humid summers"],
    parents: ["Quiet, family-oriented city", "University transport and women's hostels"],
    around: "By car and taxi. Buses run to Muscat.",
    weather: "Humid and hot in summer, very pleasant in winter.",
    trips: "Wadi Hibi, Muscat and the UAE's east coast.",
    guide: { label: "Experience Oman", url: "https://www.experienceoman.om" },
  },
  {
    id: "manama", country: "BH", region: "bahrain", hero: "Manama",
    name: n("Manama and Bahrain", "المنامة والبحرين", "मनामा और बहरीन", "منامہ اور بحرین", "Манама и Бахрейн", "麦纳麦与巴林", "Manama et Bahreïn"),
    tags: ["history", "food", "calm"],
    lead: "Bahrain is one small, easy-going island, so living 'in Manama' means living in the whole country. It is open, sociable and cheaper than Dubai or Doha, with good medical and finance courses.",
    places: [
      { name: "Bab Al Bahrain and Manama Souq", photo: "Bab Al Bahrain", tags: ["food", "history"], free: true, text: "The gateway to the old market: textiles, spices, gold and very good breakfasts." },
      { name: "Qal'at al-Bahrain", photo: "Qal'at al-Bahrain", tags: ["history"], free: true, text: "A seaside fort on 4,000 years of history, and a UNESCO World Heritage Site. Best at sunset." },
      { name: "Muharraq and the Pearling Path", photo: "Muharraq", tags: ["history", "art"], free: true, text: "Restored merchants' houses, tiny museums and cafés along a walking trail." },
      { name: "Bahrain National Museum", photo: "Bahrain National Museum", tags: ["history", "art"], text: "Burial mounds, pearls and modern art by the water." },
      { name: "Tree of Life", tags: ["nature"], free: true, text: "A 400-year-old tree standing alone in the desert. Nobody is quite sure how it survives." },
    ],
    fun: ["Block 338 for art and food", "Formula 1 weekend at Sakhir", "Boat trips to swim off Jarada island"],
    why: ["RCSI Medical University of Bahrain, the University of Bahrain and Arabian Gulf University", "A finance hub with a relaxed pace", "You can cross the country in 45 minutes"],
    hard: ["A small job market", "Public transport is limited to buses", "Weekend traffic from the causeway"],
    parents: ["Socially open and used to foreign students", "Low everyday crime on Numbeo's 2026 index", "English is spoken almost everywhere"],
    around: "Red buses cover the main routes, and ride-hailing is cheap because distances are short.",
    weather: "Humid summers above 38°C, and mild, breezy winters.",
    trips: "The Hawar Islands, and Khobar over the causeway if your visa allows it.",
    guide: { label: "Bahrain.com", url: "https://www.bahrain.com/en" },
  },
  {
    id: "kuwait-city", country: "KW", region: "kuwait", hero: "Kuwait City",
    name: n("Kuwait City", "مدينة الكويت", "कुवैत सिटी", "کویت سٹی", "Эль-Кувейт", "科威特城", "Koweït City"),
    tags: ["food", "buzz", "art"],
    lead: "Kuwait City is about people and food: diwaniyas, cafés and one of the Gulf's liveliest theatre and restaurant scenes. Almost everyone lives in the one metropolitan area, close to their university.",
    places: [
      { name: "Kuwait Towers", tags: ["buzz", "history"], text: "The country's symbol, with a viewing sphere above the Gulf." },
      { name: "Souq Al-Mubarakiya", photo: "Souq Al-Mubarakiya", tags: ["food", "history"], free: true, text: "The best place for grilled meat, tea and people-watching, in a market older than the oil age." },
      { name: "Sheikh Jaber Al-Ahmad Cultural Centre", photo: "Sheikh Jaber Al-Ahmad Cultural Centre", tags: ["art"], text: "An opera house and arts complex with concerts all winter." },
      { name: "Grand Mosque", photo: "Grand Mosque (Kuwait)", tags: ["history"], free: true, text: "Free guided tours show the hall and its enormous dome." },
      { name: "Al Shaheed Park", tags: ["nature", "art"], free: true, text: "The largest urban park in the country, with museums, a lake and running paths." },
      { name: "Failaka Island", photo: "Failaka Island", tags: ["history", "beach"], text: "A ferry trip to Greek ruins and abandoned villages." },
    ],
    fun: ["Free evenings in Al Shaheed Park", "Desert camping season from November to March", "Theatre: Kuwait has the Gulf's oldest stage tradition"],
    why: ["Kuwait University, the American University of Kuwait and GUST", "Strong student clubs and American-style campuses", "Tax-free salaries and high pay in some fields"],
    hard: ["Extreme summers: among the hottest cities on earth", "Alcohol is banned and nightlife means cafés", "Residency rules are strict for some nationalities"],
    parents: ["Family-centred culture", "Most students live with family, so check housing early if you come alone", "Good private hospitals"],
    around: "By car, taxi app and bus. Distances are short but traffic is heavy.",
    weather: "Dry heat that can pass 48°C in July, and chilly winters with nights below 10°C.",
    trips: "Failaka Island and the desert camps.",
    guide: { label: "Visit Kuwait", url: "https://www.visitkuwait.gov.kw" },
  },
];

export const cityById = (id: string) => cities.find((c) => c.id === id);
export const cityName = (c: City, lang: string) => c.name[lang] ?? c.name.en;
export const photoOf = (key?: string): Photo | undefined => (key ? cityPhotos[key] : undefined);
/** The city a university belongs to */
export function cityOf(u: { emirate: RegionId; city: string }): City | undefined {
  return cities.find((c) => c.region === u.emirate && (!c.match || c.match.test(u.city)) && (!c.not || !c.not.test(u.city)));
}
