// ── Newsletter data ──────────────────────────────────────────────────────────
// To add a new newsletter:
//  1. Drop the page image(s) in public/images/newsletters/
//  2. Add an entry to `newsletters` below (newest first, next unused `id`)
//  3. Run `pnpm optimize:newsletters` to generate the responsive WebP
//     versions and update src/data/newsletterImages.json. Commit both.
//
// `images` lists the pages in reading order. Any number of pages works:
//   One page:     images: ['/images/newsletters/week2.jpg']
//   Many pages:   images: ['/images/newsletters/p1.jpg', '/images/newsletters/p2.jpg', ...]
// A page can also be an object to give it a custom label in the reader:
//   images: [{ src: '/images/newsletters/p1.jpg', label: 'Cover' }, ...]
// Otherwise pages are labelled "Page 1", "Page 2", ...
//
// `imagePosition` (optional) is the CSS object-position used to crop the
// cover thumbnail on the archive card, e.g. 'center top' or 'center 25%'.

export const archivedNewsletters = [
  {
    id: 1,
    title: 'NAMSSN Weekly Digest',
    week: 'Week 1',
    date: 'January 5, 2026',
    images: [
      '/images/newsletters/FRONT.png',
      '/images/newsletters/back.png',
    ],
    description: 'Latest happenings in NAMSSN UNILAG.',
  },
  {
    id: 2,
    title: 'NAMSSN Weekly Digest',
    week: 'Week 2',
    date: 'January 19, 2026',
    images: ['/images/newsletters/2.png'],
    description: 'Latest happenings in NAMSSN UNILAG.',
  },
  {
    id: 3,
    title: 'NAMSSN Weekly Digest',
    week: 'Week 3',
    date: 'February 2, 2026',
    images: ['/images/newsletters/3.jpg'],
    description: 'Latest happenings in NAMSSN UNILAG.',
  },
  {
    id: 4,
    title: 'NAMSSN Weekly Digest',
    week: 'Week 4',
    date: 'February 12, 2026',
    images: ['/images/newsletters/4.jpg'],
    description: 'Latest happenings in NAMSSN UNILAG.',
  },
  {
    id: 5,
    title: 'NAMSSN Weekly Digest',
    week: 'Week 5',
    date: 'February 16, 2026',
    images: ['/images/newsletters/5.jpg'],
    description: 'Latest happenings in NAMSSN UNILAG.',
  },
  {
    id: 6,
    title: 'NAMSSN Weekly Digest',
    week: 'Week 6',
    date: 'February 23, 2026',
    images: ['/images/newsletters/6.jpg'],
    description: 'Latest happenings in NAMSSN UNILAG.',
  },
  {
    id: 7,
    title: 'NAMSSN Weekly Digest',
    week: 'Week 7',
    date: 'March 3, 2026',
    images: ['/images/newsletters/7.jpg'],
    description: 'Latest happenings in NAMSSN UNILAG.',
  },
  {
    id: 8,
    title: 'NAMSSN Weekly Digest',
    week: 'Week 8',
    date: 'March 9, 2026',
    images: ['/images/newsletters/8.jpg'],
    description: 'Latest happenings in NAMSSN UNILAG.',
  },
]

export const newsletters = [
  {
    id: 7,
    title: 'Course Registration Deadlines Extended',
    week: 'Vol 3, No. 7',
    date: 'December 7, 2026',
    images: [
      '/images/newsletters/NAMSSN VOL 03, No. 07, Page 01(1080x1538.33)_DEC_07_2026_FRONT.png',
      '/images/newsletters/NAMSSN VOL 03, No. 07, Page 02(1080x1490)_DEC_07_2026_BACK.png',
    ],
    imagePosition: 'center 25%',
    description: 'UNILAG extends the deadlines for school fees payment, course registration and course editing, plus free CCTV and access control training from Hikvision x AI UniPod UNILAG, why being wrong helps you learn, Google’s Pillowfort AI game builder, and the Fun Corner.',
  },
  {
    id: 6,
    title: 'Show Your NAMSSN Pride!',
    week: 'Vol 3, No. 6',
    date: 'November 30, 2026',
    images: [
      '/images/newsletters/NAMSSN VOL 03, No. 06, Page 01(1080x1431.23) Monday 30 November 2026_Front_Page.png',
      '/images/newsletters/NAMSSN VOL 03, No. 06, Page 02(1080x1519) Monday 30 November 2026_Back_Page.png',
    ],
    imagePosition: 'center 25%',
    description: 'NAMSSN UNILAG merch is now available, plus the Airtel Africa Foundation Tech Scholarship 2026 (deadline December 7), how old fashion trends come back, active recall study tips, and the Fun Corner.',
  },
  {
    id: 5,
    title: 'Welcome to the Mathematics Family: 2026/2027 Freshers Screening Begins!',
    week: 'Vol 3, No. 5',
    date: 'November 23, 2026',
    images: [
      '/images/newsletters/NAMSSN VOL 03, No. 05, Page 01(1080x1350) Monday 23rd November 2026_Front_Page.png',
      '/images/newsletters/NAMSSN_VOL03_No05_Page02_2026-11-23.png',
    ],
    imagePosition: 'center 25%',
    description: 'This edition covers the start of UNILAG’s 2026/2027 freshers screening, Art of Technology Lagos 8.0, the story of who invented exams, mathematics outside the classroom, and the Fun Corner.',
  },
  {
    id: 4,
    title: 'Who Said Mathematicians Only Know How to Solve Problems?',
    week: 'Vol 3, No. 4',
    date: 'November 16, 2026',
    images: [
      '/images/newsletters/NAMSSN VOL 03, No. 04,  Page 01(1080x1450), Monday 16th Nov 2026.png.png',
      '/images/newsletters/NAMSSN VOL 03, No. 04,  Page 02(1080x1225), Monday 16th Nov 2026.png.png',
    ],
    imagePosition: 'center',
    description: 'This edition features TRIWAVE 2.0, the NNPC-SNEPCo National University Scholarship Award, a student survival guide, academic tips for the semester, and the Fun Corner.',
  },
  {
    id: 3,
    title: 'Beyond the Lecture Hall: Big Ideas, AI Access & Student Life',
    week: 'Vol 3, No. 3',
    date: 'November 9, 2026',
    images: [
      '/images/newsletters/NAMSSN VOL 03, No. 03, Page 01(1080x1350) November 9.png',
      '/images/newsletters/NAMSSN VOL 03, No. 03, Page 02(1080x1350)  November 9.png',
    ],
    imagePosition: 'center',
    description: 'This edition highlights the 470th Inaugural Lecture delivered by Prof. Hudson Akewe, the Google Gemini Pro offer for African students, and more stories, opportunities and lighter moments from the NAMSSN UNILAG community.',
  },
  {
    id: 2,
    title: 'New Beginnings: Screening, Admissions & What Comes Next',
    week: 'Vol 3, No. 2',
    date: 'November 2, 2026',
    images: [
      '/images/newsletters/NAMSSN VOL 03, No. 02, Page 01(1080x1569) - November 2nd.png',
      '/images/newsletters/NAMSSN VOL 03, No. 02, Page 02(1080x1569) - November 2nd.png',
    ],
    imagePosition: 'center',
    description: 'A guide to toxicology screening for newly admitted students, alongside important admission updates, student features and highlights from the NAMSSN UNILAG community.',
  },
  {
    id: 1,
    title: 'The Upper Echelon: NAMSSN UNILAG Welcomes a New Session!',
    week: 'Vol 3, No. 1',
    date: 'October 26, 2026',
    images: [
      '/images/newsletters/26_OCT_2026_FRONT.jpg',
      '/images/newsletters/26_OCT_2026_BACK.jpg',
    ],
    imagePosition: 'center 28%',
    description: 'A new session, fresh energy, and another opportunity to grow together! NAMSSN UNILAG unveils its executive team for the 2026/2027 session.',
  },
]
