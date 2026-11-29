// backend/src/services/newsletter.service.ts

import crypto from 'crypto';
import type { InscriptionNewsletterInput } from '../schemas/newsletter.schema';

const { MAILCHIMP_API_KEY, MAILCHIMP_AUDIENCE_ID, MAILCHIMP_SERVER_PREFIX } = process.env;

export type StatutInscription =
  | 'subscribed'              // nouveau contact, inscrit directement
  | 'already_subscribed'      // déjà inscrit, rien à faire
  | 'confirmation_required';  // pending (ancien désabonné ou confirmation non faite)


// Mailchimp identifie un contact par le MD5 de son email en minuscules
const hashEmail = (email: string) =>
  crypto.createHash('md5').update(email.toLowerCase()).digest('hex');

export class NewsletterError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
  }
}

const mailchimpFetch = (url: string, init: RequestInit = {}) =>
  fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Basic ${Buffer.from(`anystring:${MAILCHIMP_API_KEY}`).toString('base64')}`,
    },
  });

export const inscrireNewsletter = async ({ email, source }: InscriptionNewsletterInput) => {
  if (!MAILCHIMP_API_KEY || !MAILCHIMP_AUDIENCE_ID || !MAILCHIMP_SERVER_PREFIX) {
    throw new NewsletterError('Newsletter non configurée', 500);
  }

  const url = `https://${MAILCHIMP_SERVER_PREFIX}.api.mailchimp.com/3.0/lists/${MAILCHIMP_AUDIENCE_ID}/members/${hashEmail(email)}`;

  // 1. Le contact existe-t-il déjà ?
  const existing = await mailchimpFetch(url);

  if (existing.ok) {
    const member = await existing.json();

    if (member.status === 'subscribed') {
      return { statut: 'already_subscribed' as const };
    }

    // unsubscribed ou pending : on (re)déclenche l'email de confirmation
    // (Mailchimp interdit de remettre un désabonné en "subscribed" via l'API)
    if (member.status === 'unsubscribed' || member.status === 'pending') {
      await upsert(url, { email_address: email, status: 'pending' });
      return { statut: 'confirmation_required' as const };
    }

    // cleaned, archived... : cas non gérables automatiquement
    throw new NewsletterError(
      'Cette adresse ne peut pas être réinscrite automatiquement. Contactez-nous.',
      409
    );
  }

  if (existing.status !== 404) {
    throw new NewsletterError('Inscription impossible pour le moment', 502);
  }

  // 2. Nouveau contact : inscription directe
  await upsert(url, {
    email_address: email,
    status_if_new: 'subscribed',
    tags: [
      ...(source ? [`source:${source}`] : []),
      `consentement:${new Date().toISOString().slice(0, 10)}`,
    ],
  });

  return { statut: 'subscribed' as const };
};

const upsert = async (url: string, body: Record<string, unknown>) => {
  const response = await mailchimpFetch(url, { method: 'PUT', body: JSON.stringify(body) });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    const detail: string = data?.detail ?? '';

    if (detail.includes('permanently deleted') || detail.includes('cannot be re-imported')) {
      throw new NewsletterError(
        'Cette adresse ne peut pas être réinscrite automatiquement. Contactez-nous.',
        409
      );
    }

    console.error('Mailchimp error', data);
    throw new NewsletterError('Inscription impossible pour le moment', 502);
  }
};