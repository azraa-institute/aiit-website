import type { LiveEvent } from './types';
import type { WebinarGlyphName } from '@/pages/WebinarPageIcons';

/** Student WhatsApp group invite link, shown after webinar registration (WebinarThankYouPage). */
export const WEBINAR_WHATSAPP_GROUP_URL = 'https://chat.whatsapp.com/FLUnMx43GZBGyHY7TGcf1r?s=cl&p=a&iam=2';

/** "Why attend this free webinar" — verbatim bullets from aiit.network. Generic copy, not specific to any one webinar, so it stays static rather than living on the DB-driven Webinar entity (see apps/api's Webinar model / GET /webinars). */
export const WEBINAR_WHY_ATTEND: { text: string; icon: WebinarGlyphName }[] = [
  { text: 'An introduction to technology career pathways', icon: 'compass' },
  { text: 'A clearer understanding of different technology fields', icon: 'lightbulb' },
  { text: 'Guidance on choosing an AIIT Academy programme', icon: 'target' },
  { text: 'Information about programme duration, fees and learning support', icon: 'clock' },
  { text: 'An opportunity to ask questions directly to the AIIT team', icon: 'chat' },
  { text: 'Guidance on available internship and higher-education pathways', icon: 'briefcase' },
];

/** "Your roadmap from beginner to global tech opportunities" — generic to the AIIT Academy journey, not any one
    webinar, so it stays static alongside WEBINAR_WHY_ATTEND rather than living on the DB-driven Webinar entity. */
export const WEBINAR_ROADMAP = [
  { title: 'Attend our 100% free webinar', body: "Explore technology fields and identify a path that interests you." },
  { title: 'Enroll in your chosen programme', body: 'Select a suitable AIIT Academy course and begin your training.' },
  { title: 'Learn in-demand tech skills', body: 'Build practical knowledge through structured learning.' },
  { title: 'Earn your certificate', body: 'Complete your programme and earn a certificate in your chosen field.' },
  { title: 'Build your portfolio', body: 'Develop projects that demonstrate your skills.' },
  {
    title: 'Pursue internship abroad & higher-education opportunities',
    body: 'Access guidance on internship facilitation and higher-education pathways, subject to eligibility and availability.',
  },
  { title: 'Work towards a global tech career', body: 'Prepare to pursue opportunities with local and international companies.' },
];

/** The wider "Live at AIIT" rail — currently just the one webinar on the real site. */
export const LIVE_EVENTS: LiveEvent[] = [
  {
    id: 'evt-modern-it',
    slug: 'mastering-modern-information-technology',
    kind: 'webinar',
    title: 'Mastering Modern Information Technology',
    summary: 'AI, cyber security and blockchain explained in one practical session, live, with Q&A.',
    startsAt: null,
    scheduleNote: 'To be announced',
    speaker: 'AIIT Academy',
    registrationOpen: true,
    registrationUrl: '/webinar/register',
    image: '/assets/webinar/aiit-free-webinar.webp',
  },
];
