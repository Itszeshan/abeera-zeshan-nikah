/* ==========================================================================
   Abeera & Zeshan — Nikkah invitation config
   Edit only this file. Everything on the page is rendered from it.
   Lines marked  ⚠ PLACEHOLDER  must be replaced with real details.
   ========================================================================== */
window.INVITE = {
  title: "The Nikkah of Abeera & Zeshan",
  timezone: "Asia/Karachi",

  // Thursday, 7 January 2027, 6:00 PM (Pakistan time)
  dateISO: "2027-01-07T18:00:00+05:00",
  durationHours: 3,                    // Add-to-Calendar end time: 9:00 PM

  bride: { name: "Abeera", rel: "Daughter of", parents: "Mr. & Mrs. Sheikh Naveed Elahi" },
  groom: { name: "Zeshan", rel: "Son of",      parents: "Mr. & Mrs. Malik Iqbal Ahmed", hostParents: "Mr. Malik Iqbal Ahmed (Late) & Mrs. Malik Iqbal Ahmed" },

  cover: { poster: "media/poster.jpg", mp4: "media/cover.mp4", webm: "media/cover.webm", hint: "TAP TO OPEN" },

  invitation: {
    eyebrow: "You are invited to\nthe Nikkah ceremony of",
    dear: "Dear Friends and Family",
    message: "Together with our families, we joyfully invite you to witness our Nikkah and to bless us with your duas."
  },

  // "A Blessed Beginning" — wording above/below the painted couple portrait
  beginning: {
    lead: "With the blessings of Allah (SWT), we joyfully invite you to celebrate the blessed occasion of our Nikkah.",
    note: "Two families, one prayer: that this union is filled with sakinah, mawaddah and rahmah."
  },

  // Nikkah-day programme, 6:00 PM to 9:00 PM (Pakistan time).
  // icon: lantern | rings | dua | dinner | farewell   ·   key: true highlights that stop.
  events: [
    { time: "6:00 PM", title: "Guest Arrival",        note: "Welcome on the lawn",              icon: "lantern" },
    { time: "6:30 PM", title: "Nikkah Ceremony",      note: "The Nikkah is solemnised",         icon: "rings", key: true },
    { time: "7:15 PM", title: "Dua & Mubarakbad",     note: "Prayers and congratulations",      icon: "dua" },
    { time: "8:00 PM", title: "Dinner",               note: "Dinner is served",                 icon: "dinner" },
    { time: "9:00 PM", title: "Farewell",             note: "With love, until we meet again",   icon: "farewell" }
  ],

  // "Your presence is our present" — no-gifts note + nikkah dua
  presence: {
    lead: "Your prayers and presence are the greatest gift we could ask for. Kindly, no gifts.",
    duas: "Pray that our home is filled with sakinah, mawaddah and rahmah.",
    presence: "Being there with us on this blessed day means more than anything.",
    duaArabic: "بَارَكَ اللّٰهُ لَكُمَا وَبَارَكَ عَلَيْكُمَا وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ",
    duaTranslit: "Barakallahu lakuma wa baraka ‘alaykuma wa jama‘a baynakuma fi khayr",
    duaEnglish: "May Allah bless you both, shower His blessings upon you, and unite you in goodness."
  },

  // Thin framed line under the hero (Ar-Rum 30:21, opening words)
  ayahLine: "وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا",
  // Photo card
  ayahCard: { arabic: "وَخَلَقْنَاكُمْ أَزْوَاجًا", english: "And We created you in pairs", ref: "Surah An-Naba (78:8)" },

  // Venue. mapQuery drives the embedded map and the "Open in Maps" button.
  // ⚠ Exact pin NOT confirmed — this is a Google Maps search for the venue name.
  //   To pin it exactly, open the place in Google Maps, copy its share link into mapUrl below.
  venue: {
    name: "Chaudhry Naveed Farmhouse",
    address: "Near Valencia Town, Lahore",
    mapQuery: "Chaudhry Naveed Farmhouse Valencia Town Lahore",
    mapUrl: ""
  },

  // Dress code section (between "Your presence is our present" and Hosts & Contact)
  dressCode: {
    eyebrow: "A little note on attire",
    title: "Dress Code",
    intro: "You are warmly welcome to wear any pastel colour you love — soft, beautiful & festive!",
    avoid: [
      "No Red — reserved exclusively for our bride Abeera.",
      "No White / Ivory — out of respect for the bride.",
      "No Black — let’s keep the evening soft & joyful."
    ],
    paletteLead: "You will look stunning in:",
    // chip colour, and the text colour on top of it
    colours: [
      { name: "Blush Pink",  hex: "#f4c9d0", ink: "#4a2028" },
      { name: "Dusty Rose",  hex: "#e3b5b8", ink: "#45222a" },
      { name: "Peach",       hex: "#f7d2bb", ink: "#4a2a18" },
      { name: "Butter",      hex: "#f6e7a8", ink: "#3f3510" },
      { name: "Mint",        hex: "#c6e8d4", ink: "#1d3a2a" },
      { name: "Sage",        hex: "#cbd5b7", ink: "#2a3320" },
      { name: "Powder Blue", hex: "#c8dcef", ink: "#17303f" },
      { name: "Lavender",    hex: "#d9cdee", ink: "#2f2240" },
      { name: "Lilac",       hex: "#e3cfe6", ink: "#3a2240" }
    ]
  },

  // ⚠ PLACEHOLDER contacts — numbers are dummy. Tap-to-call and WhatsApp use these.
  contacts: [
    { name: "Mohib Elahi", phone: "+92 300 0000000" },
    { name: "Abdullah Elahi",   phone: "+92 301 0000000" }
  ],

  closing: {
    heading: "Thank You",
    note: "Thank you for your presence and your duas. May Allah bless you, and bless this union with love, mercy and barakah, Ameen.",
    signoff: "With love and gratitude,",
    families: "The families of Sheikh Naveed Elahi & Malik Iqbal Ahmed"
  },

  // Background music — starts when the envelope is opened; the round button (top right) plays/pauses it.
  // Asma ul Husna recitation, from naataudio.com (provided by Zeshan)
  // Re-encoded to 128 kbps with a soft fade-in. Set src: "" to remove music.
  audio: { src: "media/asma-ul-husna.mp3", playOnOpen: true, volume: 0.45 }
};
