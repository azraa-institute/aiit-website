import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import type { PublicWebinar } from '@aiit/shared';
import { Button } from '@/components/primitives/Button';
import { TextField, SelectField } from '@/components/common/Field';
import { Turnstile } from '@/components/common/Turnstile';
import { apiFetch } from '@/lib/api';
import { cn } from '@/lib/cn';
import './webinar-register-form.css';

/**
 * The one webinar-registration form, rendered wherever a registrant needs
 * it -- the compact header slot on `/webinar`, the full-detail slot further
 * down that same page, and the dedicated `/webinar/register` page every
 * "Reserve my seat" CTA now points at. Each mounted instance owns its own
 * state and its own Turnstile widget (safe to render more than once per
 * page -- the script loads once, `turnstile.render` is called again per
 * container).
 */
export function WebinarRegisterForm({
  webinar,
  variant = 'full',
  className,
}: {
  webinar: PublicWebinar;
  variant?: 'compact' | 'full';
  className?: string;
}) {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [region, setRegion] = useState('');
  const [persona, setPersona] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string>();

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(undefined);
    setSubmitting(true);
    try {
      await apiFetch('/webinar-registrations', {
        method: 'POST',
        body: JSON.stringify({
          webinarSlug: webinar.slug,
          name,
          email,
          whatsapp,
          region,
          persona,
          turnstileToken,
        }),
      });
      navigate('/webinar/thank-you');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not register you. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  const canSubmit =
    name.trim().length > 0 &&
    email.trim().length > 0 &&
    whatsapp.trim().length > 0 &&
    region.length > 0 &&
    persona.length > 0 &&
    turnstileToken.length > 0;

  return (
    <form
      className={cn('webinar-register-form', variant === 'compact' && 'webinar-register-form--compact', className)}
      onSubmit={onSubmit}
    >
      <p className="webinar-register-form__kicker">
        {variant === 'compact' ? 'Reserve your free seat' : 'Register for the free webinar'}
      </p>
      {webinar.seatsLimited && <p className="webinar-register-form__seats-note">Seats are limited.</p>}
      {error ? (
        <p className="auth__alert" role="alert">
          {error}
        </p>
      ) : null}
      <TextField
        label="Full name"
        name="name"
        required
        autoComplete="name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <TextField
        label="Email address"
        name="email"
        type="email"
        required
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <TextField
        label="WhatsApp number"
        name="whatsapp"
        required
        hint="For the joining link"
        value={whatsapp}
        onChange={(e) => setWhatsapp(e.target.value)}
      />
      <SelectField
        label="Where are you joining from?"
        name="region"
        options={[
          { value: '', label: 'Select a region' },
          { value: 'west-africa', label: 'West Africa' },
          { value: 'east-africa', label: 'East Africa' },
          { value: 'southern-africa', label: 'Southern Africa' },
          { value: 'south-asia', label: 'South Asia' },
          { value: 'southeast-asia', label: 'Southeast Asia' },
          { value: 'other', label: 'Elsewhere' },
        ]}
        required
        value={region}
        onChange={(e) => setRegion(e.target.value)}
      />
      <SelectField
        label="What describes you best?"
        name="persona"
        options={[
          { value: '', label: 'Select one' },
          { value: 'student', label: 'Student or recent graduate' },
          { value: 'professional', label: 'Working professional' },
          { value: 'career-changer', label: 'Career-changer' },
          { value: 'enthusiast', label: 'Technology enthusiast' },
          { value: 'partner', label: 'Organisation or partner' },
        ]}
        required
        value={persona}
        onChange={(e) => setPersona(e.target.value)}
      />
      <Turnstile onVerify={setTurnstileToken} />
      <Button as="button" type="submit" size="lg" fullWidth arrow loading={submitting} disabled={!canSubmit}>
        Register for the free webinar
      </Button>
    </form>
  );
}
