// ── Site-wide announcements ──────────────────────────────────────────────────
// Set active: false to hide an announcement without deleting it.

export const siteAnnouncements = [
  {
    id: 7,
    message: 'NAMSSN merch is in stock! T-shirts are ₦8,000 (M, L, XL, XXL) and caps are ₦4,000. Get yours today.',
    type: 'info',
    href: '/merchandise',
    linkText: 'Order Now',
    active: true,
  },
  {
    id: 6,
    message: "🏃 Dean's Games Jersey — Get your name & number on the back. ₦12,000. Limited stock!",
    type: 'info',
    href: '/deans-games/jersey',
    linkText: 'Order Now',
    active: false,
  },
  {
    id: 5,
    message: '👕 Decagon 5.0 T-Shirt — Limited edition preorder. ₦7,000. Grand Finale is June 6th!',
    type: 'info',
    href: '/decagon?tab=merch',
    linkText: 'Order Now',
    active: false,
  },
  {
    id: 4,
    message: '🏆 Decagon 5.0 — Quarter Final done! Results are live. Next: Semi Final.',
    type: 'info',
    href: '/decagon',
    linkText: 'View Leaderboard',
    active: false,
  },
  {
    id: 3,
    message: '🌙 Eid Mubarak to all our Muslim faithfuls! Wishing you peace, joy, and blessings.',
    type: 'info',
    href: '/eid',
    linkText: 'View Celebration',
    active: false,
  },
  {
    id: 2,
    message: '🥧 Happy Pi Day! The NAMSSN Academic Team presents: Five Integrals Converging to π',
    type: 'info',
    href: '/celebration/pi-day',
    linkText: 'Read & Download',
    active: false,
  },
  {
    id: 1,
    message: '⚠️ UNILAG ASUU has commenced an indefinite strike over unpaid January & February 2026 salaries.',
    type: 'warning',
    href: 'https://www.nasowsunilag.com/events/newss/unilag-lecturers-begin-indefinite-strike-over-amputated-january-february-salaries',
    linkText: 'Read Full Update',
    active: false,
  },
]
