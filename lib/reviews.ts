export type Review = { quote: string; name: string; context: string; initial: string };

// DEMO. Replace with real, permissioned customer reviews before launch —
// invented testimonials presented as genuine are a legal and trust problem.
export const reviews: Review[] = [
  { quote: 'Asked a lot of questions before buying and never once felt rushed. The laptop arrived the next day.',
    name: 'Wanjiru M.', context: 'Bought a CreatorBook 15', initial: 'W' },
  { quote: 'Prices were clear from the start — no surprises at the end. That is rarer than it should be.',
    name: 'Brian O.', context: 'Bought a Nova X Pro', initial: 'B' },
  { quote: 'Ordered over WhatsApp on a Saturday and had it by Monday. Simple, and they kept me updated.',
    name: 'Fatuma A.', context: 'Bought Pulse Wireless Buds', initial: 'F' },
];
