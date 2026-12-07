/*
  Bharat Brahmee — site content.
  Everything a visitor reads lives here, shaped like future CMS collections
  (see SRS-Optimized.md §4). The chapters follow the author's book, page by page
  ("Bharat Brahmee (4).pdf"). Replace the remaining PLACEHOLDER values before launch.
*/

export const site = {
  title: 'Bharat Brahmee',
  // "Bhārata Brāhmī" written in the Brahmi script (Unicode block U+11000).
  brahmi: '\u{1102A}\u{11038}\u{1102D}\u{11022} \u{11029}\u{11046}\u{1102D}\u{11038}\u{11033}\u{11046}\u{1102B}\u{1103B}',
  author: 'Meenakshi',
  tagline: 'My life. My experiences. My thoughts. My words to the world.',
  storeUrl: 'https://www.manickambooks.com', // where "Buy the print edition" goes
  email: 'meenakshi08@gmail.com',
  // The contact form sends through FormSubmit to the email above; no account or key needed.
  // The first message sends an "Activate form" email to that inbox: click it once.
  // If the service can't be reached, visitors are offered their own email app instead.
  contactEndpoint: 'https://formsubmit.co/ajax/meenakshi08@gmail.com',
  social: [
    { label: 'Instagram', href: '#' }, // PLACEHOLDER links
    { label: 'YouTube', href: '#' },
    { label: 'Facebook', href: '#' },
  ],
  cover: 'assets/img/cover.jpg',
  emblem: 'assets/book/emblem.png',
};

export const publication = [
  ['Publisher', 'Manickam Books'],
  ['First published', '2026'],
  ['Language', 'English, with prayers in Sanskrit and Tamil'],
  ['Formats', 'Paperback, and free to read online'],
  ['Chapters', 'Sixteen, from a childhood prayer to Cool Mind Is Divine'],
  ['ISBN', 'To be announced'],
];

/* Words and phrases from the book, for the scrolling strip under the hero. */
export const motifs = ['Asato Ma Sadgamaya', 'Jai Jagan Matha', 'Maha Prapanjam', 'Panchabhoothas', 'Love yourself first', 'Seven days of worship', 'Shivjee', 'Cool mind is divine'];

/* Photographs from the book, with their pixel sizes so pages can be laid out before they load. */
const P = (name, w, h, alt) => ({ src: `assets/book/${name}.jpg`, w, h, alt });
const photo = {
  prayerIdol: P('prayer-idol', 480, 507, 'An idol of the Goddess in a pink silk saree, between two pots of greenery'),
  jaganMatha: P('jagan-matha', 484, 641, 'An idol of the Divine Mother seated on a lion, lit by oil lamps in a temple'),
  morningFlame: P('morning-flame', 434, 579, 'An oil lamp held up against the dark morning sky, its flame burning high'),
  morningLamp: P('morning-lamp', 401, 512, 'A lit clay lamp against the night sky'),
  morningHandLamp: P('morning-hand-lamp', 252, 380, 'A hand with a bead bracelet holding up a clay lamp'),
  morningThanks: P('morning-thanks', 480, 480, 'A thumbs-up against the morning sky and the moon'),
  naturoShrine: P('naturopathy-shrine', 413, 548, 'A shrine with a painted deity, surrounded by potted plants'),
  naturoPortrait: P('naturopathy-portrait', 461, 839, 'A woman in an orange and green saree on a tea estate at sunrise'),
  madras: P('madras-university', 486, 640, 'A collage: a portrait, the Madras University building, and a woman in a cream saree'),
  guru: P('with-my-guru', 480, 640, 'A collage of a student with her guru'),
  monday: P('monday', 853, 1280, 'A woman in a white and red saree, smiling and holding a bowl of white flowers'),
  tuesday: P('tuesday', 714, 960, 'A woman in an orange saree on a beach, in front of a temple tower with birds in the sky'),
  tuesdayPots: P('tuesday-pots', 384, 512, 'Painted pots and kolam decorations on the floor'),
  tuesdayHanuman: P('tuesday-hanuman', 528, 413, 'A painting of Hanuman beside a mountain temple'),
  tuesdayAltar: P('tuesday-altar', 286, 640, 'Small idols and bowls arranged beneath a betel plant'),
  wedFamily: P('wednesday-family', 480, 525, 'A woman in an orange saree standing behind two elderly men in white, seated outdoors'),
  wedGir: P('wednesday-gir', 496, 1224, 'A woman in a green saree holding yellow flowers in a forest, with a lion and a Gir National Park sign behind'),
  thursday: P('thursday', 725, 961, 'A woman in an orange shawl before snow mountains and a temple, under the words Har Har Mahadev'),
  thursdayGuru: P('thursday-guru', 168, 181, 'An old black and white portrait of a man'),
  friday: P('friday', 741, 1400, 'A woman in a purple saree on a forest path before a carved stone temple'),
  saturday: P('saturday', 710, 1400, 'A woman in a blue saree beside a statue of Krishna playing the flute, by a river with cows'),
  sunday: P('sunday', 836, 1400, 'A woman in a maroon saree holding sunflowers on a ship deck at sunset'),
  pigeons: P('creations-pigeons', 512, 381, 'Pigeons feeding on a terrace painted green'),
  ants: P('creations-ants', 432, 620, 'Ants gathered around food on a white ledge'),
  house: P('creations-house', 398, 512, 'A painting of a colourful round hut'),
  mosque: P('creations-mosque', 401, 350, 'A painting of a mosque under a crescent moon, with two painted stones'),
  notebook: P('creations-notebook', 458, 512, 'A hand-painted notebook cover with a village scene'),
  kalash: P('creations-kalash', 480, 640, 'A decorated coconut kalash on a brass plate with small lamps'),
  singapore: P('memories-singapore', 406, 609, 'A woman in a green and grey saree at the Merlion in Singapore'),
  selfie: P('memories-selfie', 627, 607, 'Two women smiling for a selfie in front of a white and green building'),
  friend: P('memories-friend', 684, 598, 'A woman and an elderly man standing outside a yellow building'),
  shivjeeVishnu: P('shivjee-vishnu', 600, 800, 'Dolls dressed in silk before a painting of Vishnu, with a card signed Shivjee'),
  shivjeePot: P('shivjee-pot', 497, 787, 'A hand-painted clay pot on a brass plate of marigolds'),
  shivjeeHat: P('shivjee-hat', 458, 380, 'A hand-painted decorative cone in white, yellow and pink'),
  shivjeeOffering: P('shivjee-offering', 730, 551, 'A plate of food offered on a red cloth, with crows, pigeons and a cow nearby'),
  coolMind: P('cool-mind', 488, 1128, 'A woman in a pink silk saree holding flowers before a full moon and a starry sky'),
};
export { photo as photos };

/* ------------------------------------------------------------------ */
/* Chapters: one per page of the book (the page crediting the project  */
/* team is left out). `toc: false` keeps a page out of the contents.   */
/* Body blocks:                                                        */
/*   'text'                     paragraph                              */
/*   { h }                      section heading                        */
/*   { verse: [lines], lang }   a prayer or mantra, centred            */
/*   { meaning: [lines] }       its English meaning, centred italic    */
/*   { ul | ol: [items] }       list; an item may be [term, text]      */
/*   { affirm: [lines] }        short affirmations, set in capitals    */
/*   { q }                      pull quote                             */
/*   { call }                   a proclamation, set large              */
/*   { sign: [lines] }          the author's sign-off                  */
/*   { caption: [lines], lang } the book's own photo captions          */
/*   { img: photo, full }       one photograph (full = fill the page)  */
/*   { row: [photos] }          photographs side by side               */
/* ------------------------------------------------------------------ */

const day = (n, id, dayName, deity, summary, body) => ({
  id, number: n, group: 'Seven Days of Worship', theme: 'Worship', title: dayName, subtitle: deity, banner: true, summary, body,
});

export const chapters = [
  {
    id: 'prayer',
    number: 1,
    theme: 'Prayer',
    title: 'My Childhood Prayer',
    summary: 'Asato Ma Sadgamaya, with its meaning in English and Tamil.',
    body: [
      { img: photo.prayerIdol },
      { verse: ['Om Asato Ma Sadgamaya,', 'Tamaso Ma Jyotirgamaya,', 'Mrityor Ma Amritam Gamaya.', 'Om Shanti, Shanti, Shantihi.'] },
      { meaning: ['Lead me from untruth to truth.', 'Lead me from darkness to light.', 'Lead me from death to immortality.', 'May there be peace, peace and peace everywhere.'] },
      { lang: 'ta', verse: [
        'அசத்தியத்திலிருந்து சத்தியத்தை நோக்கி என்னை வழிநடத்துவாயாக.',
        'இருளிலிருந்து ஒளியை நோக்கி என்னை வழிநடத்துவாயாக.',
        'மரணத்திலிருந்து மரணமில்லாப் பெருநிலையை நோக்கி என்னை வழிநடத்துவாயாக.',
        'எங்கும் அமைதி, அமைதி, அமைதி நிலவட்டும்.',
      ] },
    ],
  },
  {
    id: 'jagan-matha',
    number: 2,
    theme: 'Creation',
    title: 'Creation of Three Worlds',
    subtitle: 'Jai Jagan Matha',
    summary: 'The Divine Mother, the three worlds, worship of the Sun, and the Trinity.',
    body: [
      { img: photo.jaganMatha },
      'Jagan Matha represents the Divine Mother, the source of all creation. According to Hindu mythology, the universe is described through three worlds, each with its own meaning and importance.',
      { h: '1. Swarga Lokam – Heaven World' },
      'Swarga Lokam represents the heavenly world, reminding us of peace, kindness, love and divine blessings. It is connected with spiritual beliefs and religious traditions.',
      { h: '2. Bhoolokam – Earth World' },
      'Bhoolokam is the world where we live, including humans, animals, birds, trees, rivers and mountains. It teaches us the importance of Karma (actions), respecting nature and all living beings.',
      { h: '3. Pathala Lokam – Underworld' },
      'Pathala Lokam represents the mysterious world beneath the Earth in Hindu mythology. It reflects the hidden mysteries of creation.',
      { h: 'Worship of the Sun' },
      'The Sun is worshipped as the source of light, energy and life. Surya Bhagavan gives us warmth and supports all living beings. Sun worship teaches us gratitude towards nature and the importance of life.',
      { ul: [['Brahma – Creation', 'Creates the universe.'], ['Vishnu – Protection', 'Preserves and protects the universe.'], ['Shiva – Transformation', 'Represents change and transformation.']] },
      'Together, they represent the continuous cycle of creation, protection and transformation.',
    ],
  },
  {
    id: 'celestial',
    number: 3,
    theme: 'The Cosmos',
    title: 'Worship of Celestial Bodies',
    summary: 'The Sun, Moon and planets and what each is connected with, and a morning of worship.',
    body: [
      { h: 'Connecting with Maha Prapanjam' },
      'Looking at the sky reminds us of the beauty of the universe and our connection with nature.',
      { h: 'Celestial Bodies and Their Connections' },
      { ul: [
        ['Sun (Surya)', 'Connected with the heart and eyes.'],
        ['Moon (Chandra)', 'Connected with the mind and brain.'],
        ['Mars (Mangala)', 'Connected with blood and muscles.'],
        ['Mercury (Budha)', 'Connected with skin and lungs.'],
        ['Jupiter (Guru)', 'Connected with knowledge, prosperity and guidance.'],
        ['Venus (Shukra)', 'Connected with kidneys and the reproductive system.'],
        ['Saturn (Shani)', 'Connected with bones, joints and teeth.'],
      ] },
      { h: 'Worship of Celestial Bodies in the Morning' },
      { img: photo.morningFlame },
      { caption: ['Connected and Contacted...with Mahaprapanzam', '24.11.2026 Morning Sky'] },
      { row: [photo.morningLamp, photo.morningHandLamp, photo.morningThanks] },
      { caption: ['THANKS SOMESHVARA.'] },
    ],
  },
  {
    id: 'naturopathy',
    number: 4,
    theme: 'Naturopathy',
    title: 'Naturopathy',
    summary: 'The five elements, simple habits for good health, and yoga and meditation.',
    body: [
      { row: [photo.naturoShrine, photo.naturoPortrait] },
      { h: 'Worship of Panchabhoothas' },
      'Naturopathy focuses on natural ways of living and maintaining good health.',
      'The five elements are:',
      { ol: [['Sun (Surya)', 'The source of light, heat and energy.'], ['Air (Vayu)', 'The air we breathe.'], ['Space (Akasha)', 'The space that surrounds us.'], ['Earth (Prithvi)', 'The land that supports all life.'], ['Water (Jala)', 'Essential for the existence of life.']] },
      'These elements remind us to respect nature and maintain balance in life.',
      { h: 'Simple Habits for Good Health' },
      'Eat Proper Food, Drink Water, Exercise Daily, Fasting, Pray Twice a Day.',
      { h: 'Yoga and Meditation' },
      { ul: ['Pranayama – Breathing Exercise', 'Asanas – Yoga Poses'] },
      'Yoga poses improve flexibility, balance and body strength.',
      { call: 'Healthy Body, Peaceful Mind and Happy Life!' },
    ],
  },
  {
    id: 'beauty',
    number: 5,
    theme: 'Wellness',
    title: 'Beauty, Wellness and Personality Development',
    summary: 'Wellness, natural body care and reflexology, and eight rules for a strong personality.',
    body: [
      'In my book, I defined wellness, personality development, fashionable wear according to climate, skin care and body care with natural oil, and treatment of reflexology.',
      { q: 'The love of beauty is taste. The creation of beauty is art.' },
      'The creators may be women or men. They should respect each other and join together to develop our country to their advanced level without losing our heritage.',
      { call: 'Love yourself first.' },
      'Because that is who you will be spending the rest of your life with.',
      { affirm: ['Stand up yourself.', 'Stay active.', 'Smile more.', 'Accept constructive criticism.', 'Don’t let stress win.', 'Stay fresh and happy every single day.', 'Be a strong personality and role model of your family.'] },
      'Life is beautiful. Let’s enjoy, let’s protect our environment. Let us protect our Bhoomadevi every time. I thank my family members and my guru to encourage me writing this book.',
      { sign: ['Bharat Brahmee', 'Namaskar!!!'] },
    ],
  },
  {
    id: 'university',
    number: 6,
    theme: 'Memories',
    title: 'Madras University Student',
    subtitle: 'With My Guru',
    summary: 'Student days at Madras University, and the guru.',
    body: [
      { img: photo.madras },
      { caption: ['Madras University Student'] },
      { img: photo.guru },
      { caption: ['Obedient...Student.Kalaivadhani', 'With My Guru'] },
    ],
  },
  day(7, 'monday', 'Monday', 'Shiva', 'Aham Brahmisi: I am Bharat Brahmee.', [
    { verse: ['Aham Brahmisi'] },
    { lang: 'ta', verse: ['அஹம் ப்ரஹ்மாஸ்மி'] },
    { meaning: ['I am Bharat Brahmee'] },
    { img: photo.monday, full: true },
  ]),
  day(8, 'tuesday', 'Tuesday', 'Karthikeyan & Hanumanji', 'A prayer to Lord Shanmuga, the great commander of the divine army.', [
    { verse: ['Ashwath Vajaya Vidmahe Maha Senaya Dheemahi Tanno Shanmuga Prachodayat'] },
    { lang: 'ta', verse: ['அஷ்வத் வஜாய வித்மஹே மஹா சேனாய தீமஹி தன்னோ ஷண்முக ப்ரசோதயாத்'] },
    { meaning: ['We meditate upon Lord Shanmuga, the great commander of the divine army. May He inspire and guide our intellect.'] },
    { img: photo.tuesday, full: true },
    { row: [photo.tuesdayPots, photo.tuesdayHanuman, photo.tuesdayAltar] },
  ]),
  day(9, 'wednesday', 'Wednesday', 'Ganeshji & Buddha', 'Taking refuge in the Buddha, the Dharma and the Sangha; and the Solar Super Heroes.', [
    { verse: ['Buddham Saranam Gacchami, Dhammam Saranam Gacchami, Sangham Saranam Gacchami.'] },
    { lang: 'ta', verse: ['புத்தம் சரணம் கச்சாமி, தம்மம் சரணம் கச்சாமி, சங்கம் சரணம் கச்சாமி'] },
    { meaning: ['I take refuge in the Buddha, the Dharma (His teachings), and the Sangha (the community of monks)'] },
    { img: photo.wedFamily },
    { caption: ['My Power Bank...Module....Appa...Chithappa', 'SOLAR SUPER HEROS'] },
    { img: photo.wedGir, full: true },
    { lang: 'ta', caption: ['சக்தி இல்லையெனில் சிவனும் இல்லை'] },
    { meaning: ['Without Shakti (Divine Energy), even Lord Shiva cannot manifest or perform creation.'] },
  ]),
  day(10, 'thursday', 'Thursday', 'Dakshinamurthy', 'Guru Brahma, Guru Vishnu: a prayer to the Guru.', [
    { verse: ['Guru Brahma Guru Vishnu Guru Devo Maheshwara Guru Sakshat Para Brahma Tasmai Shri Gurave Namah.'] },
    { lang: 'ta', verse: ['குரு பிரம்மா, குரு விஷ்ணு, குரு தேவோ மகேஸ்வரா, குரு சாக்ஷாத் பரபிரம்மா, தஸ்மை ஸ்ரீ குரவே நமஹ'] },
    { meaning: ['The Guru represents Brahma, Vishnu and Shiva. The Guru is the Supreme Reality. I bow to the Guru'] },
    { img: photo.thursday, full: true },
    { img: photo.thursdayGuru, small: true },
  ]),
  day(11, 'friday', 'Friday', 'Goddess Mahasakthi', 'A prayer to the Divine Mother, the power of will and the power of action.', [
    { verse: ['Oooommmm....Maha sakthiye....Namaooommm. Oooommmitcha. Sakthiye....Nama Oooommmm....Oooommmm kriya sakthiye....Nama Oooommmm'] },
    { lang: 'ta', verse: ['ஓம் மஹாசக்தியே நம ஓம், ஓம் இச்சா சக்தியே நம ஓம், ஓம் கிரியா சக்தியே நம ஓம்.'] },
    { meaning: ['I bow to the Supreme Divine Mother, the power of will and the power of action'] },
    { img: photo.friday, full: true },
  ]),
  day(12, 'saturday', 'Saturday', 'Govindha & Krishna', 'Hare Rama, Hare Krishna: a prayer for peace, devotion and liberation.', [
    { verse: ['Hara Rama Hara Rama Hare Hare...Hare Krishna Hare Krishna Krishna Krishna Hare Hare'] },
    { lang: 'ta', verse: ['ஹரே ராம ஹரே ராம, ராம ராம ஹரே ஹரே; ஹரே கிருஷ்ண ஹரே கிருஷ்ண, கிருஷ்ண கிருஷ்ண ஹரே ஹரே'] },
    { meaning: ['O Lord Rama and Lord Krishna, we seek Your divine grace and protection. May Your names bring peace, devotion and liberation'] },
    { img: photo.saturday, full: true },
  ]),
  day(13, 'sunday', 'Sunday', 'Guru Bhagavan', 'Surrendering to the Guru, the divine spiritual teacher.', [
    { verse: ['Om Gurave Sharanam, Guruve Sharanam, Guru Bhagavan Sharanam'] },
    { lang: 'ta', verse: ['ஓம் குரவே சரணம், குருவே சரணம், குரு பகவான் சரணம்'] },
    { meaning: ['I surrender to the Guru, the divine spiritual teacher, and seek the Guru’s guidance and blessings'] },
    { img: photo.sunday, full: true },
  ]),
  {
    id: 'creations',
    number: 14,
    theme: 'Creations',
    title: 'Love All the Creations of Universe',
    subtitle: 'My Creations',
    summary: 'Birds and ants fed on the terrace, and paintings and crafts.',
    body: [
      { row: [photo.pigeons, photo.ants] },
      { caption: ['Love all the Creations of Universe'] },
      { row: [photo.house, photo.mosque] },
      { row: [photo.notebook, photo.kalash] },
      { caption: ['My Creations'] },
    ],
  },
  {
    id: 'moments',
    toc: false,
    theme: 'Memories',
    title: '',
    summary: '',
    body: [
      { row: [photo.singapore, photo.selfie] },
      { img: photo.friend },
    ],
  },
  {
    id: 'shivjee',
    number: 15,
    theme: 'Creations',
    title: 'Shivjee Brand of Me',
    summary: 'Painted pots, dolls and offerings from the Shivjee brand.',
    body: [
      { row: [photo.shivjeeVishnu, photo.shivjeePot] },
      { row: [photo.shivjeeHat, photo.shivjeeOffering] },
    ],
  },
  {
    id: 'cool-mind',
    number: 16,
    theme: 'Closing',
    title: 'Coooool Mind Is… Divine',
    summary: 'The last page of the book.',
    plain: true, // the page is its own title, as in the book
    body: [
      { call: 'Coooool Mind Is........Divine' },
      { img: photo.coolMind, fill: true },
    ],
  },
];

/* Seven days of worship: the home page's sideways-scrolling week (chapters 7 to 13). */
export const journey = [
  { era: 'Monday', abbr: 'Mon', title: 'Shiva', text: 'Aham Brahmisi. I am Bharat Brahmee.', img: photo.monday, chapter: 'monday' },
  { era: 'Tuesday', abbr: 'Tue', title: 'Karthikeyan & Hanumanji', text: 'We meditate upon Lord Shanmuga, the great commander of the divine army.', img: photo.tuesday, chapter: 'tuesday' },
  { era: 'Wednesday', abbr: 'Wed', title: 'Ganeshji & Buddha', text: 'I take refuge in the Buddha, the Dharma and the Sangha.', img: photo.wedGir, chapter: 'wednesday' },
  { era: 'Thursday', abbr: 'Thu', title: 'Dakshinamurthy', text: 'The Guru represents Brahma, Vishnu and Shiva. I bow to the Guru.', img: photo.thursday, chapter: 'thursday' },
  { era: 'Friday', abbr: 'Fri', title: 'Goddess Mahasakthi', text: 'I bow to the Supreme Divine Mother, the power of will and the power of action.', img: photo.friday, chapter: 'friday' },
  { era: 'Saturday', abbr: 'Sat', title: 'Govindha & Krishna', text: 'May Your names bring peace, devotion and liberation.', img: photo.saturday, chapter: 'saturday' },
  { era: 'Sunday', abbr: 'Sun', title: 'Guru Bhagavan', text: 'I surrender to the Guru, and seek the Guru’s guidance and blessings.', img: photo.sunday, chapter: 'sunday' },
];

/* My Words to the World: lines quoted from the book. */
export const words = {
  feature: 'The love of beauty is taste. The creation of beauty is art.',
  featureFrom: 'beauty',
  more: [
    { text: 'Lead me from darkness to light.', from: 'prayer' },
    { text: 'Love yourself first. Because that is who you will be spending the rest of your life with.', from: 'beauty' },
    { text: 'Healthy Body, Peaceful Mind and Happy Life!', from: 'naturopathy' },
    { text: 'Without Shakti (Divine Energy), even Lord Shiva cannot manifest or perform creation.', from: 'wednesday' },
    { text: 'Let us protect our Bhoomadevi every time.', from: 'beauty' },
    { text: 'Coooool mind is........divine', from: 'cool-mind' },
  ],
};

/* PLACEHOLDER bio, drawn from the book: replace with the author's own. */
export const author = {
  name: 'Meenakshi',
  portrait: photo.monday,
  bio: [
    'Meenakshi studied at Madras University, and thanks family members and a guru for the encouragement to write this book.',
    'Bharat Brahmee brings together a childhood prayer, the worship of each day of the week, naturopathy, and beauty, wellness and personality development, with photographs and the paintings and crafts of the Shivjee brand.',
  ],
  interests: ['Prayer', 'Naturopathy', 'Yoga', 'Reflexology', 'Beauty and wellness', 'Painting', 'Crafts'],
};

/* helpers */
export const tocChapters = chapters.filter((c) => c.toc !== false);
export const chapterById = (id) => chapters.find((c) => c.id === id);
export const blockText = (b) => {
  if (typeof b === 'string') return b;
  const items = b.verse || b.meaning || b.ul || b.ol || b.affirm || b.caption || b.sign;
  if (items) return items.map((i) => (Array.isArray(i) ? i.join(' ') : i)).join(' ');
  return b.h || b.q || b.call || '';
};
export const wordCount = (c) => c.body.reduce((n, b) => n + blockText(b).split(/\s+/).filter(Boolean).length, 0);
export const readMinutes = (c) => Math.max(1, Math.round(wordCount(c) / 220));
export const chapterLabel = (c) => (c.number ? `Chapter ${c.number}` : c.theme);
