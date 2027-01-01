import type { PublicWebinar } from '@aiit/shared';
import { Layout } from '@/components/layout/Layout';
import { PageBanner } from '@/components/layout/PageBanner';
import { Seo } from '@/lib/Seo';
import { useApiFetch } from '@/lib/useApiFetch';
import { Section } from '@/components/primitives/Section';
import { Countdown } from '@/components/common/Countdown';
import { WebinarRegisterForm } from '@/components/common/WebinarRegisterForm';
import { Button } from '@/components/primitives/Button';
import './webinar-register-page.css';

/**
 * The single destination every "Reserve my seat" / "Register" CTA on
 * /webinar now points at, instead of scrolling back up to an in-page
 * anchor. Deliberately light -- no video, no roadmap, no flyer -- so it
 * loads fast for someone arriving straight from an ad and just wants to
 * fill the form.
 */
export default function WebinarRegisterPage() {
  const state = useApiFetch<PublicWebinar[]>('/webinars');

  if (state.status === 'loading') {
    return (
      <Layout>
        <Seo title="Register — Live at AIIT" path="/webinar/register" noindex />
        <p className="webinar-register-page__loading">Loading…</p>
      </Layout>
    );
  }
  if (state.status === 'error') {
    return (
      <Layout>
        <Seo title="Register — Live at AIIT" path="/webinar/register" noindex />
        <PageBanner
          eyebrow="Live at AIIT"
          title="Couldn't load this page"
          intro="Something went wrong reaching our servers. Please try again in a moment."
        />
        <div className="container container--wide webinar-register-page__error-actions">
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
        <Seo title="Register — Live at AIIT" path="/webinar/register" noindex />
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
      <Seo title={`Register — ${w.title}`} description={w.summary} path="/webinar/register" noindex />
      <PageBanner eyebrow={w.kicker} title={w.title} intro={w.summary} titleWidth="wide" />
      <Section tone="paper" size="default" className="webinar-register-page__section">
        <div className="container container--wide webinar-register-page__grid">
          <div className="webinar-register-page__facts">
            <dl className="webinar-register-page__facts-list">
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
            <div className="webinar-register-page__countdown">
              <Countdown startsAt={w.startsAt} fallback="Date to be announced" />
            </div>
            {w.seatsLimited && <p className="webinar-register-page__seats-note">Seats are limited.</p>}
          </div>
          <WebinarRegisterForm webinar={w} variant="full" />
        </div>
      </Section>
    </Layout>
  );
}
