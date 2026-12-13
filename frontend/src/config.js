// Shop details shown around the site. Edit these to match your business.

export const SHOP = {
  name: 'KD Pocket Zone',
  email: '[your-email@example.com]',
  facebook: 'https://facebook.com/[your-page]',
  // Optional trust badges on the home page. Leave as null to hide them.
  rating: null, // e.g. '4.9' once you have real Facebook reviews
  ordersShipped: null, // e.g. '1,200' once you've shipped that many
};

export const PAYMENT_METHODS = ['GCash', 'Bank transfer', 'Cash on delivery'];

// Shown on the "order placed" page. Replace with your real payment details.
export const PAYMENT_INSTRUCTIONS =
  'Send your payment to [GCash 09XX XXX XXXX — Your Name] and reply to our email with a screenshot. ' +
  'We pack your order as soon as payment is confirmed.';

// Optional weekly market note on the home page. Leave as null to hide it. Example:
// export const WEEKLY_BRIEF = {
//   date: 'Dec 20',
//   readTime: '2 min read',
//   title: 'What moved this week in sealed and singles',
//   tags: ['3 movers', '1 restock'],
// };
export const WEEKLY_BRIEF = null;

export const FAQ = [
  {
    q: 'Are your cards and packs authentic?',
    a: 'Yes. Sealed product comes from [your distributor], and every single is checked and photographed before it is listed.',
  },
  {
    q: 'How do you set prices?',
    a: 'We check recent sales every week and price close to market — the badge on each card shows how we compare.',
  },
  {
    q: 'How do I pay and how fast do you ship?',
    a: 'GCash, bank transfer or cash on delivery. Orders paid before [cut-off time] ship the same day.',
  },
  {
    q: 'Do you buy cards?',
    a: 'Yes — send a list or photos and we will make a cash or store-credit offer.',
  },
];
