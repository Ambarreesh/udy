/*
  Bharat Brahmee — site content.
  Everything a visitor reads lives here, shaped like future CMS collections
  (see SRS-Optimized.md §4). The chapters are the author's manuscript;
  replace the remaining PLACEHOLDER values before launch.
*/

export const site = {
  title: 'Bharat Brahmee',
  // "Bhārata Brāhmī" written in the Brahmi script (Unicode block U+11000).
  brahmi: '\u{1102A}\u{11038}\u{1102D}\u{11022} \u{11029}\u{11046}\u{1102D}\u{11038}\u{11033}\u{11046}\u{1102B}\u{1103B}',
  author: 'Meenakshi',
  tagline: 'My life. My experiences. My thoughts. My words to the world.',
  storeUrl: 'https://www.manickambooks.com', // where "Buy the print edition" goes
  email: 'hello@manickambooks.com', // PLACEHOLDER
  contactEndpoint: '', // e.g. a Formspree / CMS endpoint. Empty = open the reader's email app.
  social: [
    { label: 'Instagram', href: '#' }, // PLACEHOLDER links
    { label: 'YouTube', href: '#' },
    { label: 'Facebook', href: '#' },
  ],
};

export const publication = [
  ['Publisher', 'Manickam Books'],
  ['First published', '2026'],
  ['Language', 'English, with Sanskrit prayers and Tamil meanings'],
  ['Formats', 'Paperback, and free to read online'],
  ['Chapters', 'Five, from a childhood prayer to Aham Brahmasmi'],
  ['ISBN', 'To be announced'],
];

/* Words and phrases from the book, for the scrolling strip under the hero. */
export const motifs = ['Asato Ma Sadgamaya', 'Jagan Matha', 'Maha Prapanjam', 'Pancha Bhootha', 'Pranayama', 'Seven days of worship', 'Aham Brahmasmi'];

/* ------------------------------------------------------------------ */
/* Chapters: the author's manuscript, one chapter per page.            */
/* Body blocks:                                                        */
/*   'text'                    paragraph                               */
/*   { h }                     section heading                         */
/*   { verse: [lines] }        a prayer or mantra, set as verse        */
/*   { ul | ol: [items], lang} list; an item may be [term, text]       */
/*   { q }                     pull quote                              */
/*   { call }                  a proclamation, set large               */
/*   { note }                  a small note                            */
/* ------------------------------------------------------------------ */

export const chapters = [
  {
    id: 'prayer',
    number: 1,
    theme: 'Prayer',
    title: 'My Childhood Prayer',
    subtitle: 'A Prayer for Life',
    summary: 'Asato Ma Sadgamaya, with its meaning in English and Tamil, and why it became a lifelong prayer.',
    body: [
      { verse: ['Om Asato Ma Sadgamaya,', 'Tamaso Ma Jyotirgamaya,', 'Mrityor Ma Amritam Gamaya.', 'Om Shanti, Shanti, Shantihi.'] },
      { h: 'English Meaning' },
      { ul: ['Lead me from untruth to truth.', 'Lead me from darkness to light.', 'Lead me from death to immortality.', 'May peace be everywhere.'] },
      { h: 'தமிழ் பொருள்', lang: 'ta' },
      { lang: 'ta', ul: [
        'பொய்யிலிருந்து உண்மையை நோக்கி என்னை வழிநடத்துவாயாக.',
        'இருளிலிருந்து ஒளியை நோக்கி என்னை வழிநடத்துவாயாக.',
        'மரணத்திலிருந்து மரணமில்லாப் பெருநிலையை நோக்கி என்னை வழிநடத்துவாயாக.',
        'எங்கும் அமைதி நிலவட்டும்.',
      ] },
      { h: 'My Childhood Prayer' },
      'This beautiful childhood prayer has become a lifelong prayer for me. It teaches me to follow the truth, seek knowledge and live peacefully.',
      { call: 'Bharat Matha Ki Jai Ho!' },
    ],
  },
  {
    id: 'jagan-matha',
    number: 2,
    theme: 'Creation',
    title: 'Jai Jagan Matha',
    subtitle: 'The Creation of Three Worlds',
    summary: 'The Divine Mother, the heaven, earth and underworld, and the Trinity of Brahma, Vishnu and Shiva.',
    body: [
      'Jagan Matha represents the Divine Mother. According to Hindu mythology, the universe is described through three worlds. Each world has its own meaning and importance.',
      { h: '1. Swarga Lokam – Heaven World' },
      'Swarga Lokam represents the heavenly world. It reminds us of love, kindness, peace and divine blessings.',
      'It is connected with mythology, culture and religious beliefs such as Hinduism, Islam, Christianity, Sikhism, Buddhism and Jainism.',
      { h: '2. Bhoolokam – Earth World' },
      'Bhoolokam is the world where we live. It includes humans, animals, birds, trees, mountains, rivers and forests.',
      'It teaches us the importance of Karma (Actions). Good actions bring good results. We must respect nature and all living beings.',
      { h: '3. Pathala Lokam – Underworld' },
      'Pathala Lokam represents the mysterious world beneath the Earth in Hindu mythology.',
      'It reminds us of the hidden secrets and mysteries of creation.',
      { h: 'The Divine Trinity' },
      { ul: [['Brahma – Creation', 'Creates the universe.'], ['Vishnu – Protection', 'Protects and preserves the universe.'], ['Shiva – Transformation', 'Represents change and transformation.']] },
      { q: 'Together, they represent the continuous cycle of creation, protection and transformation.' },
    ],
  },
  {
    id: 'celestial',
    number: 3,
    theme: 'The Cosmos',
    title: 'Worship of Celestial Bodies',
    subtitle: 'Connecting with Maha Prapanjam',
    summary: 'The Sun, Moon and planets, what each is traditionally linked with, and the calm of the Moon at night.',
    body: [
      'The Sun, Moon, planets and stars are called celestial bodies. They are part of the vast universe, known as Maha Prapanjam.',
      'Looking at the sky reminds us of the beauty of the universe and our connection with nature.',
      { h: 'Celestial Bodies and Their Connections' },
      { ul: [
        ['Sun (Surya)', 'Associated with the heart and eyes.'],
        ['Moon (Chandra)', 'Associated with the mind and brain.'],
        ['Mars (Mangala)', 'Associated with blood and muscles.'],
        ['Mercury (Budha)', 'Associated with skin and lungs.'],
        ['Jupiter (Guru)', 'Associated with knowledge, prosperity and guidance.'],
        ['Venus (Shukra)', 'Associated with kidneys and the reproductive system.'],
        ['Saturn (Shani)', 'Associated with bones, joints and teeth.'],
      ] },
      { note: 'These are traditional astrological associations, not scientific medical facts.' },
      { h: 'Sun, Moon and Venus' },
      'The Sun represents energy and light. The Moon represents peace and emotions. Venus represents love, beauty and harmony.',
      'Together, they remind us of the beauty and wonder of Maha Prapanjam.',
      { h: 'The Moon and Me' },
      'The Moon gives me a feeling of peace and happiness. Watching it during the night makes my mind calm.',
      { q: 'A Cool Mind is a Divine Mind.' },
      'Just like the Moon shines peacefully in the dark sky, we should keep our minds calm and positive.',
      { h: 'Night Worship and Sacred Bracelet' },
      'Night worship gives us time to pray and connect with ourselves. Wearing a sacred bracelet reminds us of faith, devotion and discipline.',
      'Everything in this universe is connected in its own beautiful way.',
    ],
  },
  {
    id: 'naturopathy',
    number: 4,
    theme: 'Naturopathy',
    title: 'Naturopathy',
    subtitle: 'Worship of Pancha Bhootha',
    summary: 'The five elements, simple habits for good health, and yoga, pranayama and meditation.',
    body: [
      'Naturopathy focuses on natural ways of living and maintaining good health.',
      'According to traditional Indian philosophy, nature is made up of five basic elements called Pancha Bhootha.',
      { h: 'Arogya Raksha Panchatantra' },
      'The five elements are:',
      { ol: [['Space (Akasha)', 'The space around us.'], ['Air (Vayu)', 'The air we breathe.'], ['Fire (Agni)', 'Heat and energy.'], ['Water (Jala)', 'Essential for life.'], ['Earth (Prithvi)', 'The land that supports us.']] },
      'These elements remind us to respect nature and maintain balance in life.',
      { h: 'Simple Habits for Good Health' },
      { ul: [
        ['Eat Proper Food', 'Follow a balanced diet.'],
        ['Drink Water', 'Drink sufficient water every day.'],
        ['Exercise Daily', 'Keep your body active.'],
        ['Fasting', 'Follow it carefully according to your health.'],
        ['Pray Twice a Day', 'Develop peace and devotion.'],
      ] },
      { h: 'Yoga and Meditation' },
      'Yoga and meditation help us maintain a healthy body and peaceful mind.',
      { h: 'Pranayama – Breathing Exercise' },
      'Pranayama teaches us to control our breathing and relax our minds.',
      { h: 'Asanas – Yoga Poses' },
      'Yoga poses improve flexibility, balance and body strength.',
      { h: 'Healthy and Happy Life' },
      'Good food, exercise, prayer, yoga and meditation help us maintain a balanced lifestyle.',
      { call: 'Healthy Body, Peaceful Mind and Happy Life!' },
    ],
  },
  {
    id: 'seven-days',
    number: 5,
    theme: 'Worship',
    title: 'Seven Days of Worship',
    subtitle: 'Worship of Gods and Goddesses',
    summary: 'A god or goddess for each day of the week, and the Upanishad teaching Aham Brahmasmi.',
    body: [
      'Each day of the week is connected with the worship of different Gods and Goddesses. These prayers remind us of faith, devotion and gratitude.',
      { h: 'Monday – Lord Shiva' },
      'Monday is dedicated to Lord Shiva. White represents purity and peace. We pray for wisdom, strength and happiness.',
      { h: 'Tuesday – Lord Karthikeya and Lord Hanuman' },
      'We pray to Lord Murugan and Lord Hanuman for courage, strength, confidence and protection.',
      { h: 'Wednesday – Lord Buddha and Lord Ganesha' },
      'Lord Buddha teaches us peace and wisdom. Lord Ganesha removes obstacles and blesses us with knowledge and success.',
      { h: 'Thursday – Lord Dakshinamurthy (Guru Bhagavan)' },
      'We pray to Guru Bhagavan for education, knowledge, wisdom and proper guidance.',
      { h: 'Friday – Divine Mother (Jagan Matha)' },
      'We worship the Divine Mother for love, courage, happiness, peace and prosperity.',
      { h: 'Saturday – Lord Govindan (Vishnu)' },
      'We pray to Lord Vishnu for protection, patience, peace and prosperity.',
      { h: 'Sunday – Lord Surya Narayan' },
      'We worship the Sun God for good health, positive energy, strength and a bright future.',
      { h: 'Aham Brahmasmi – I Am the Divine' },
      'Brahma is associated with the creation of the universe.',
      'Aham Brahmasmi is an ancient spiritual teaching from the Upanishads.',
      'It means “I Am Brahman.”',
      'It teaches us that the individual soul (Atman) and Universal Consciousness (Brahman) are one.',
      'Everything in this universe is connected. We are all part of the same universal existence.',
      'It reminds us to understand ourselves, respect others and recognise the divine connection within all life.',
      { call: 'The individual soul and universal consciousness are one.' },
      { call: 'Aham Brahmasmi', big: true },
    ],
  },
];

/* Seven days of worship: the home page's sideways-scrolling week (from chapter 5).
   `abbr` is the large day mark on each card; `tone` is its colour. */
export const journey = [
  { era: 'Monday', abbr: 'Mon', title: 'Lord Shiva', text: 'White represents purity and peace. We pray for wisdom, strength and happiness.', tone: 'ivory' },
  { era: 'Tuesday', abbr: 'Tue', title: 'Lord Karthikeya and Lord Hanuman', text: 'For courage, strength, confidence and protection.', tone: 'maroon' },
  { era: 'Wednesday', abbr: 'Wed', title: 'Lord Buddha and Lord Ganesha', text: 'Peace and wisdom; obstacles removed, knowledge and success.', tone: 'brown' },
  { era: 'Thursday', abbr: 'Thu', title: 'Lord Dakshinamurthy', text: 'Guru Bhagavan, for education, knowledge, wisdom and proper guidance.', tone: 'gold' },
  { era: 'Friday', abbr: 'Fri', title: 'The Divine Mother', text: 'Jagan Matha, for love, courage, happiness, peace and prosperity.', tone: 'maroon' },
  { era: 'Saturday', abbr: 'Sat', title: 'Lord Govindan', text: 'Vishnu, for protection, patience, peace and prosperity.', tone: 'ivory' },
  { era: 'Sunday', abbr: 'Sun', title: 'Lord Surya Narayan', text: 'The Sun God, for good health, positive energy, strength and a bright future.', tone: 'gold' },
];

/* My Words to the World: lines quoted from the chapters. */
export const words = {
  feature: 'Everything in this universe is connected. We are all part of the same universal existence.',
  featureFrom: 'seven-days',
  more: [
    { text: 'Lead me from darkness to light.', from: 'prayer' },
    { text: 'Good actions bring good results. We must respect nature and all living beings.', from: 'jagan-matha' },
    { text: 'A Cool Mind is a Divine Mind.', from: 'celestial' },
    { text: 'Everything in this universe is connected in its own beautiful way.', from: 'celestial' },
    { text: 'Healthy Body, Peaceful Mind and Happy Life!', from: 'naturopathy' },
    { text: 'The individual soul and universal consciousness are one.', from: 'seven-days' },
  ],
};

/* PLACEHOLDER bio, drawn from the book: replace with the author's own. */
export const author = {
  name: 'Meenakshi',
  bio: [
    'For Meenakshi, a prayer learnt in childhood, Asato Ma Sadgamaya, became a prayer for life: a reminder to follow the truth, seek knowledge and live peacefully.',
    'Bharat Brahmee gathers the beliefs and daily practices behind that life, from the creation of the three worlds and the night sky to naturopathy, yoga and a prayer for every day of the week, so that readers of any age can share them.',
  ],
  interests: ['Prayer', 'Yoga', 'Meditation', 'Pranayama', 'Naturopathy', 'Indian mythology', 'The Upanishads'],
};

/* helpers */
export const chapterById = (id) => chapters.find((c) => c.id === id);
export const blockText = (b) => {
  if (typeof b === 'string') return b;
  const items = b.verse || b.ul || b.ol;
  if (items) return items.map((i) => (Array.isArray(i) ? i.join(' ') : i)).join(' ');
  return b.h || b.q || b.call || b.note || '';
};
export const wordCount = (c) => c.body.reduce((n, b) => n + blockText(b).split(/\s+/).filter(Boolean).length, 0);
export const readMinutes = (c) => Math.max(1, Math.round(wordCount(c) / 220));
export const chapterLabel = (c) => (c.number ? `Chapter ${c.number}` : c.theme);
