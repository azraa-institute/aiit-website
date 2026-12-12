import type { ReactNode } from 'react';

/**
 * Small line-icon set for the webinar page's icon-chip cards (why attend /
 * who should attend / learning-track categories) -- 24x24, 1.5 stroke,
 * round joins, matched to RoadmapIcons.tsx's house style rather than
 * inventing a new one.
 */
const S = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

export type WebinarGlyphName =
  | 'compass'
  | 'lightbulb'
  | 'target'
  | 'clock'
  | 'chat'
  | 'briefcase'
  | 'person'
  | 'ai'
  | 'data'
  | 'cloud'
  | 'security'
  | 'emerging'
  | 'blockchain'
  | 'marketing'
  | 'business'
  | 'literacy'
  | 'spark';

const GLYPH: Record<WebinarGlyphName, ReactNode> = {
  compass: (
    <>
      <circle cx="12" cy="12" r="9" {...S} />
      <path d="m15.5 8.5-2 5-5 2 2-5z" {...S} />
    </>
  ),
  lightbulb: (
    <>
      <path d="M9 18h6M10 21h4" {...S} />
      <path d="M12 3a6 6 0 0 0-3.5 10.9c.6.45 1 1.15 1 1.9V16h5v-.2c0-.75.4-1.45 1-1.9A6 6 0 0 0 12 3Z" {...S} />
    </>
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="9" {...S} />
      <circle cx="12" cy="12" r="4.5" {...S} />
      <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" {...S} />
      <path d="M12 7v5l3.2 2" {...S} />
    </>
  ),
  chat: (
    <>
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8A2.5 2.5 0 0 1 17.5 16H9l-4 4v-4H6.5A2.5 2.5 0 0 1 4 13.5z" {...S} />
    </>
  ),
  briefcase: (
    <>
      <rect x="3" y="7" width="18" height="13" rx="2" {...S} />
      <path d="M9 7V5h6v2M3 13h18" {...S} />
    </>
  ),
  person: (
    <>
      <circle cx="12" cy="8" r="3.5" {...S} />
      <path d="M4.5 20c0-4 3.4-6.5 7.5-6.5s7.5 2.5 7.5 6.5" {...S} />
    </>
  ),
  ai: (
    <>
      <rect x="5" y="7" width="14" height="11" rx="2.5" {...S} />
      <path d="M9 11h.01M15 11h.01M9 15h6M12 7V4M9 4h6" {...S} />
    </>
  ),
  data: (
    <>
      <path d="M4 20V10M10 20V4M16 20v-7M20 20H4" {...S} />
    </>
  ),
  cloud: (
    <>
      <path d="M7 18a4 4 0 0 1-.5-7.97A5.5 5.5 0 0 1 17 9.1 4.5 4.5 0 0 1 16.5 18H7Z" {...S} />
    </>
  ),
  security: (
    <>
      <path d="M12 3 4 6v5c0 5 3.4 8 8 10 4.6-2 8-5 8-10V6z" {...S} />
      <path d="m9 11 2 2 4-4" {...S} />
    </>
  ),
  emerging: (
    <>
      <ellipse cx="12" cy="12" rx="9" ry="4" {...S} />
      <ellipse cx="12" cy="12" rx="4" ry="9" transform="rotate(45 12 12)" {...S} />
      <circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none" />
    </>
  ),
  blockchain: (
    <>
      <rect x="3" y="3" width="6" height="6" rx="1.3" {...S} />
      <rect x="15" y="3" width="6" height="6" rx="1.3" {...S} />
      <rect x="9" y="15" width="6" height="6" rx="1.3" {...S} />
      <path d="M9 6h6M6 9v4.5L11 16M18 9v4.5L13 16" {...S} />
    </>
  ),
  marketing: (
    <>
      <path d="M3 10v4h4l6 4V6l-6 4z" {...S} />
      <path d="M17 9.5a4 4 0 0 1 0 5" {...S} />
    </>
  ),
  business: (
    <>
      <path d="M4 20V11l5-3 5 3v9M14 20v-6l6-3v9" {...S} />
      <path d="M9 20v-4M4 20h16" {...S} />
    </>
  ),
  literacy: (
    <>
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H12v18H6.5A2.5 2.5 0 0 0 4 23.3" {...S} />
      <path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H12v18h5.5a2.5 2.5 0 0 1 2.5 2.3" {...S} />
    </>
  ),
  spark: (
    <>
      <path d="M12 3v5M12 16v5M3 12h5M16 12h5M6 6l3.5 3.5M14.5 14.5 18 18M18 6l-3.5 3.5M9.5 14.5 6 18" {...S} />
    </>
  ),
};

export function WebinarGlyph({ name }: { name: WebinarGlyphName }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
      {GLYPH[name]}
    </svg>
  );
}

/** Catalogue category slug -> icon, used by the "learning tracks" section.
    Unlisted/future categories fall back to a generic spark glyph rather
    than breaking. */
export const CATEGORY_ICON: Record<string, WebinarGlyphName> = {
  'artificial-intelligence-intelligent-systems': 'ai',
  'data-science-analytics': 'data',
  'cloud-computing-devops': 'cloud',
  'cybersecurity-networking': 'security',
  'emerging-advanced-computing': 'emerging',
  'blockchain-web3': 'blockchain',
  'digital-business-marketing': 'marketing',
  'technology-management-business': 'business',
  'foundation-digital-literacy': 'literacy',
};
