/* Device illustrations drawn in SVG — no network, so they work offline, in a
   static export and inside a published artifact. Swap for real photography by
   replacing this component's usage in Storefront.tsx. */
import type { Art } from '@/lib/types';

export default function ProductArt({ art, tone, className }: { art: Art; tone: string; className?: string }) {
  return (
    <svg viewBox="0 0 320 320" className={className} role="img" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id={`g-${art}-${tone.slice(1)}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={tone} />
          <stop offset="1" stopColor={shade(tone, -26)} />
        </linearGradient>
        <linearGradient id={`s-${art}-${tone.slice(1)}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0367BD" />
          <stop offset="1" stopColor="#09ADCC" />
        </linearGradient>
      </defs>
      {art === 'phone'  && <Phone  fill={`url(#g-${art}-${tone.slice(1)})`} screen={`url(#s-${art}-${tone.slice(1)})`} />}
      {art === 'laptop' && <Laptop fill={`url(#g-${art}-${tone.slice(1)})`} screen={`url(#s-${art}-${tone.slice(1)})`} tone={tone} />}
      {art === 'buds'   && <Buds   fill={`url(#g-${art}-${tone.slice(1)})`} tone={tone} />}
      {art === 'watch'  && <Watch  fill={`url(#g-${art}-${tone.slice(1)})`} screen={`url(#s-${art}-${tone.slice(1)})`} />}
      {art === 'tablet' && <Tablet fill={`url(#g-${art}-${tone.slice(1)})`} screen={`url(#s-${art}-${tone.slice(1)})`} />}
      {art === 'headphones' && <Cans fill={`url(#g-${art}-${tone.slice(1)})`} tone={tone} />}
    </svg>
  );
}

const Phone = ({ fill, screen }: { fill: string; screen: string }) => (
  <g>
    <rect x="108" y="48" width="104" height="212" rx="20" fill={fill} />
    <rect x="115" y="57" width="90" height="194" rx="14" fill={screen} opacity=".92" />
    <rect x="146" y="63" width="28" height="5" rx="2.5" fill="#000" opacity=".35" />
    <circle cx="196" cy="74" r="7" fill="#000" opacity=".22" />
  </g>
);

const Laptop = ({ fill, screen, tone }: { fill: string; screen: string; tone: string }) => (
  <g>
    <path d="M78 82h164a7 7 0 0 1 7 7v110H71V89a7 7 0 0 1 7-7z" fill={fill} />
    <rect x="85" y="92" width="150" height="100" rx="5" fill={screen} opacity=".9" />
    <path d="M52 206h216l12 22a6 6 0 0 1-5 9H45a6 6 0 0 1-5-9z" fill={shade(tone, -14)} />
    <rect x="132" y="216" width="56" height="6" rx="3" fill="#000" opacity=".22" />
  </g>
);

const Buds = ({ fill, tone }: { fill: string; tone: string }) => (
  <g>
    <rect x="96" y="132" width="128" height="86" rx="26" fill={fill} />
    <rect x="96" y="172" width="128" height="4" fill="#000" opacity=".12" />
    <g fill={shade(tone, -8)}>
      <path d="M124 74a22 22 0 0 1 22 22v24a16 16 0 0 1-32 0V96a22 22 0 0 1 10-22z" />
      <path d="M196 74a22 22 0 0 1 22 22v24a16 16 0 0 1-32 0V96a22 22 0 0 1 10-22z" />
    </g>
    <circle cx="130" cy="104" r="7" fill="#0367BD" />
    <circle cx="202" cy="104" r="7" fill="#09ADCC" />
  </g>
);

const Watch = ({ fill, screen }: { fill: string; screen: string }) => (
  <g>
    <rect x="132" y="42" width="56" height="70" rx="18" fill="#9AA3AF" opacity=".55" />
    <rect x="132" y="208" width="56" height="70" rx="18" fill="#9AA3AF" opacity=".55" />
    <rect x="106" y="98" width="108" height="124" rx="30" fill={fill} />
    <rect x="116" y="108" width="88" height="104" rx="23" fill={screen} opacity=".92" />
    <rect x="214" y="138" width="7" height="24" rx="3.5" fill="#000" opacity=".3" />
  </g>
);

const Tablet = ({ fill, screen }: { fill: string; screen: string }) => (
  <g>
    <rect x="84" y="46" width="152" height="228" rx="18" fill={fill} />
    <rect x="96" y="58" width="128" height="204" rx="10" fill={screen} opacity=".92" />
  </g>
);

const Cans = ({ fill, tone }: { fill: string; tone: string }) => (
  <g>
    <path d="M72 186v-34a88 88 0 0 1 176 0v34" fill="none" stroke={fill} strokeWidth="24" strokeLinecap="round" />
    <rect x="44" y="168" width="54" height="94" rx="25" fill={shade(tone, -12)} />
    <rect x="222" y="168" width="54" height="94" rx="25" fill={shade(tone, -12)} />
    <rect x="56" y="182" width="30" height="66" rx="15" fill="#0367BD" opacity=".55" />
    <rect x="234" y="182" width="30" height="66" rx="15" fill="#09ADCC" opacity=".55" />
  </g>
);

/* lighten (+) or darken (−) a hex colour by `amount` */
function shade(hex: string, amount: number) {
  const n = parseInt(hex.slice(1), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255]
    .map((v) => Math.max(0, Math.min(255, v + amount)));
  return `#${ch.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}
