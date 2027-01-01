import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import type { PublicWebinar } from '@aiit/shared';
import { Layout } from '@/components/layout/Layout';
import { PageBanner } from '@/components/layout/PageBanner';
import { Seo, organizationLd } from '@/lib/Seo';
import { useScrollReveal } from '@/lib/useScrollReveal';
import { useApiFetch } from '@/lib/useApiFetch';
import { LIVE_EVENTS, WEBINAR_ROADMAP, WEBINAR_WHY_ATTEND } from '@/data/webinars';
import { CATALOGUE_CATEGORIES } from '@/data/catalogueCategories';
import { Section, SectionHeading } from '@/components/primitives/Section';
import { Plate } from '@/components/primitives/Plate';
import { Countdown } from '@/components/common/Countdown';
import { Button } from '@/components/primitives/Button';
import { WebinarRegisterForm } from '@/components/common/WebinarRegisterForm';
import { WebinarGlyph, CATEGORY_ICON } from './WebinarPageIcons';
import { useCourseList } from './CoursesPage.data';
import { assetUrl } from '@/lib/assetUrl';
import { cn } from '@/lib/cn';
import './webinar-page.css';

const KIND_LABEL: Record<string, string> = {
  webinar: 'Webinar',
  workshop: 'Workshop',
  masterclass: 'Masterclass',
  'info-session': 'Info session',
  event: 'Event',
};

/** The compact facts strip under the hero intro -- Section D/H's fuller event-details list pulls from the exact same `w` fields, never a second hardcoded copy. */
function MetaRow({ w }: { w: PublicWebinar }) {
  return (
    <ul className="webinar-page__meta-row" role="list">
      <li>Free live webinar</li>
      <li>{w.durationLabel}</li>
      <li>{w.language}</li>
      <li>Online · {w.platform}</li>
      <li>{w.scheduleNote}</li>
    </ul>
  );
}

export default function WebinarPage() {
  const state = useApiFetch<PublicWebinar[]>('/webinars');
  // Learning tracks below are grouped live from the real course catalogue
  // (the same `/courses` the Courses page itself reads) rather than a
  // hand-kept copy, so a new or removed course always reflects here too.
  const courseList = useCourseList();
  const learningTracks = useMemo(() => {
    if (courseList.status !== 'ready') return [];
    const byCategory = new Map<string, { slug: string; name: string; courses: { title: string; slug: string }[] }>();
    for (const c of courseList.courses) {
      const key = c.catalogueCategorySlug;
      if (!byCategory.has(key)) byCategory.set(key, { slug: key, name: c.catalogueCategoryName, courses: [] });
      byCategory.get(key)!.courses.push({ title: c.title, slug: c.slug });
    }
    return CATALOGUE_CATEGORIES.map((cat) => byCategory.get(cat.slug)).filter(
      (t): t is NonNullable<typeof t> => !!t && t.courses.length > 0,
    );
  }, [courseList]);
  useScrollReveal([state.status, learningTracks.length]);

  if (state.status === 'loading') {
    return (
      <Layout>
        <Seo title="Live at AIIT" path="/webinar" />
        <p className="webinar-page__loading">Loading…</p>
      </Layout>
    );
  }
  if (state.status === 'error') {
    return (
      <Layout>
        <Seo title="Live at AIIT" path="/webinar" />
        <PageBanner
          eyebrow="Live at AIIT"
          title="Couldn't load this page"
          intro="Something went wrong reaching our servers. Please try again in a moment."
        />
        <div className="container container--wide webinar-page__error-actions">
          <Button as="button" variant="secondary" onClick={() => state.reload()}>
            Try again
          </Button>
        </div>
      </Layout>
    );
  }
  if (state.data.length === 0) {
    return (
      <Layout>
        <Seo title="Live at AIIT" path="/webinar" />
        <PageBanner
          eyebrow="Live at AIIT"
          title="Nothing scheduled right now"
          intro="Check back soon, or explore the courses these sessions lead into in the meantime."
        />
      </Layout>
    );
  }
  const w = state.data.find((x) => x.featured) ?? state.data[0];

  return (
    <Layout>
      <Seo
        title="Live at AIIT"
        description={w.summary}
        path="/webinar"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'Event',
          name: w.title,
          description: w.summary,
          eventAttendanceMode: 'https://schema.org/OnlineEventAttendanceMode',
          eventStatus: 'https://schema.org/EventScheduled',
          organizer: organizationLd(),
          ...(w.startsAt ? { startDate: w.startsAt } : {}),
        }}
      />

      {/* B — Title and introduction */}
      <PageBanner
        eyebrow={w.kicker}
        title={w.title}
        intro={w.summary}
        titleWidth="wide"
        className="webinar-page__banner"
      />
      <Section tone="paper" size="tight" className="webinar-page__meta-section">
        <div className="container container--wide">
          <MetaRow w={w} />
        </div>
      </Section>

      {/* Header registration form -- visible with no scrolling, so a visitor
          never has to hunt for it. A full-width horizontal band, the same
          treatment the homepage's newsletter band uses, rather than a
          narrow floating card -- text on one side, the form on the other.
          Every "Reserve my seat" CTA further down the page now sends
          visitors to the dedicated /webinar/register page instead of
          scrolling back up to this one. */}
      <Section tone="ink" size="tight" className="webinar-page__hero-form-section">
        <div className="container container--wide webinar-page__hero-form-wrap">
          <div className="webinar-page__hero-form-text">
            <h2>Reserve your seat before it fills up.</h2>
            <p>Takes less than a minute. We&apos;ll email your joining details as soon as they&apos;re ready.</p>
          </div>
          <WebinarRegisterForm webinar={w} variant="compact" />
        </div>
      </Section>

      {/* Roadmap — beginner to global tech opportunities */}
      <Section tone="paper" size="tight" className="webinar-page__roadmap-section">
        <div className="container container--wide">
          <SectionHeading
            align="start"
            title="Your roadmap from beginner to global tech opportunities"
            intro="The tech industry is creating opportunities across the globe. Choosing the right field, knowing where to begin, and turning your skills into a real career can feel overwhelming — this is where your journey starts."
          />
          <ol className="webinar-page__roadmap-list">
            {WEBINAR_ROADMAP.map((step, i) => (
              <li key={step.title} data-reveal>
                <span className="index-num">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      {/* C — Full-width, independent video */}
      <Section tone="paper" size="tight" className="webinar-page__video-section">
        <div className="container container--wide">
          <p className="webinar-page__video-eyebrow">AIIT Academy &middot; Webinar preview</p>
          <div className="webinar-page__video-frame" data-reveal>
            {w.videoUrl ? (
              <video
                className="webinar-page__video"
                src={w.videoUrl}
                poster={w.videoThumbnail ? assetUrl(w.videoThumbnail) : undefined}
                controls
                preload="metadata"
                playsInline
                aria-label={`${w.title}: webinar introduction video`}
              />
            ) : (
              <div className="webinar-page__video-placeholder" role="img" aria-label="Webinar introduction video coming soon">
                <span>Webinar introduction coming soon.</span>
              </div>
            )}
          </div>
          <p className="webinar-page__video-caption">
            Get a preview of the fields, skills and opportunities covered in this live session.
          </p>
        </div>
      </Section>

      {/* D — Primary registration CTA */}
      <Section tone="paper" size="tight" hairline className="webinar-page__cta-section">
        <div className="container container--wide">
          <div className="webinar-page__cta-primary" data-reveal>
            <Button as="link" to="/webinar/register" variant="primary" size="lg" arrow>
              Yes! Reserve my free seat
            </Button>
            <p className="webinar-page__cta-reassurance">Free to attend · Online · Beginner-friendly</p>
          </div>
        </div>
      </Section>

      {/* E — The three technology fields */}
      <Section tone="paper" size="default" hairline>
        <div className="container container--wide">
          <SectionHeading
            align="start"
            title="Three high-demand technology fields. One live session."
            intro="Understand the fundamentals, explore real-world applications, and discover where each field can take you."
          />
          <div className="webinar-page__agenda-grid">
            {w.agenda.map((a, i) => (
              <div key={a.title} data-reveal>
                <span className="index-num">{String(i + 1).padStart(2, '0')}</span>
                <h3>{a.title}</h3>
                <ul>
                  {a.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <Button as="link" to="/webinar/register" variant="secondary" arrow>
            Register for this session
          </Button>
        </div>
      </Section>

      {/* Explore all AIIT Academy technology learning paths — grouped live
          from the real course catalogue (see learningTracks above), so every
          course a learner can actually enroll in shows up here, grouped the
          same way the Courses page itself groups them. */}
      {learningTracks.length > 0 && (
        <Section tone="ivory" size="default" hairline>
          <div className="container container--wide">
            <SectionHeading
              align="start"
              title="Explore all these technology learning paths at AIIT Academy"
              intro="One academy. Multiple technology pathways. Your next move starts with choosing the skills you want to build."
            />
            <div className="webinar-page__tracks-grid">
              {learningTracks.map((track) => (
                <div key={track.slug} className="webinar-page__track" data-reveal>
                  <div className="webinar-page__track-head">
                    <span className="webinar-page__track-icon">
                      <WebinarGlyph name={CATEGORY_ICON[track.slug] ?? 'spark'} />
                    </span>
                    <h3>{track.name}</h3>
                    <span className="webinar-page__track-count">{track.courses.length}</span>
                  </div>
                  <ul role="list">
                    {track.courses.map((c) => (
                      <li key={c.slug}>
                        <Link to={`/courses/${c.slug}`}>{c.title}</Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <p className="webinar-page__paths-note">
              Not sure which field to choose? That&apos;s exactly why you should attend the free webinar. Explore your
              options, ask questions and get guidance on the programme that best fits your interests and goals.
            </p>
            <Button as="link" to="/webinar/register" variant="secondary" arrow>
              Claim my free webinar seat now
            </Button>
          </div>
        </Section>
      )}

      {/* F — Who should attend */}
      <Section tone="ivory" size="default" hairline>
        <div className="container container--wide">
          <SectionHeading align="start" title="Who should attend" />
          <ul className="webinar-page__fact-cards" role="list">
            {w.audience.map((a) => (
              <li key={a} data-reveal>
                <span className="webinar-page__fact-icon">
                  <WebinarGlyph name="person" />
                </span>
                <span>{a}</span>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      {/* G — What attendees will gain */}
      <Section tone="paper" size="default" hairline>
        <div className="container container--wide">
          <SectionHeading align="start" title="What you'll gain from attending" />
          <ul className="webinar-page__fact-cards" role="list">
            {WEBINAR_WHY_ATTEND.map((a) => (
              <li key={a.text} data-reveal>
                <span className="webinar-page__fact-icon">
                  <WebinarGlyph name={a.icon} />
                </span>
                <span>{a.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      {/* H — Event details, flyer, and final CTA */}
      <Section tone="ink" size="lg">
        <div className="container container--wide">
          <div className="webinar-page__register" data-reveal>
            <div className="webinar-page__register-text">
              <h2>Stop guessing. Start exploring your options.</h2>
              <p>
                Your technology journey doesn&apos;t have to begin with confusion. Take 60–90 minutes to explore your
                options and identify a practical next step. Your first step costs nothing — make it count.
              </p>

              <dl className="webinar-page__facts">
                <div>
                  <dt>Format</dt>
                  <dd>Online live webinar</dd>
                </div>
                <div>
                  <dt>Platform</dt>
                  <dd>{w.platform}</dd>
                </div>
                <div>
                  <dt>Duration</dt>
                  <dd>{w.durationLabel}</dd>
                </div>
                <div>
                  <dt>Language</dt>
                  <dd>{w.language}</dd>
                </div>
                <div>
                  <dt>Cost</dt>
                  <dd>Completely free</dd>
                </div>
                <div>
                  <dt>Date and time</dt>
                  <dd>{w.scheduleNote}</dd>
                </div>
              </dl>

              <div className="webinar-page__countdown">
                <Countdown startsAt={w.startsAt} fallback="Date to be announced" />
              </div>

              <div className="webinar-page__flyer">
                <p className="webinar-page__flyer-label">Event flyer</p>
                <Plate
                  source={w.image}
                  seed={`webinar-page-flyer-${w.id}`}
                  motif="signal"
                  tone="ink"
                  fit="natural"
                  alt=""
                />
              </div>
            </div>

            <WebinarRegisterForm webinar={w} variant="full" className="webinar-page__form" />
          </div>
        </div>
      </Section>

      {/* More live at AIIT */}
      <Section tone="paper" size="default" hairline>
        <div className="container container--wide">
          <h2 className="webinar-page__events-title">More live at AIIT</h2>
          <ul className="webinar-page__events" role="list">
            {LIVE_EVENTS.map((e) => (
              <li key={e.id} data-reveal>
                <div className="webinar-page__event-kind">{KIND_LABEL[e.kind]}</div>
                <div className="webinar-page__event-body">
                  <h3>{e.title}</h3>
                  <p>{e.summary}</p>
                  <span className="webinar-page__event-meta">
                    {e.scheduleNote}
                    {e.speaker && ` · ${e.speaker}`}
                  </span>
                </div>
                <div className="webinar-page__event-action">
                  <span className={cn('tag', e.registrationOpen ? 'tag--accent' : '')}>
                    {e.registrationOpen ? 'Registration open' : 'Announced to members first'}
                  </span>
                  {e.registrationOpen && (
                    <Button as="link" to="/webinar/register" variant="link">
                      Register
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </Section>
    </Layout>
  );
}
