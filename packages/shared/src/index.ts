/**
 * Shared between apps/web and apps/api. Type-only by design: apps/api runs as
 * a compiled Node process, so a runtime export here without a build step
 * would ship a broken `require()` of a .ts file. Add a build step before this
 * package ever exports real values (e.g. a Zod schema helper in Phase 1).
 */

/** Shape returned by the API's health endpoints. */
export interface HealthStatus {
  status: 'ok' | 'error';
  service: string;
}

export * from './api';
export * from './auth';
export * from './catalogue';
export * from './enrollment';
export * from './assignment';
export * from './practice';
export * from './certificate';
export * from './notification';
export * from './geo';
export * from './live-class';
export * from './admin';
export * from './instructor';
export * from './support';
export * from './affiliate';
export * from './payment';
export * from './quill';
export * from './blog';
export * from './webinar';
export * from './intern';
