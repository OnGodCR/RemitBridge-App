// The email that asks someone to confirm their address (D322).
import { emailShell, escape, signature, type Built, type Sender } from '../_shared/email-shell.ts';

export function confirmEmail(sender: Sender, confirmUrl: string): Built {
  const subject = 'Confirm your RemitBridge newsletter';
  const ask = 'This address was entered on our website to get the RemitBridge newsletter. Confirm it and you’ll get an email now and then about new countries, price changes and new guides.';
  const ignore = 'Not you? You can ignore this email. We only add addresses that are confirmed.';
  const expires = 'The link works for 7 days.';

  const text = `${ask}\n\nConfirm here:\n${confirmUrl}\n\n${expires}\n\n--\n${ignore}\n\n${signature(sender).join('\n')}\n`;
  const p = 'style="margin:0 0 16px; font-size:16px; line-height:24px;"';
  const body = `<p ${p}>${escape(ask)}</p>
<p style="margin:24px 0;"><a href="${escape(confirmUrl)}" style="display:inline-block; background-color:#14705a; color:#ffffff; font-size:16px; font-weight:700; text-decoration:none; border-radius:999px; padding:13px 24px;">Confirm my address</a></p>
<p ${p}>${escape(expires)}</p>`;
  return { subject, text, html: emailShell(subject, body, escape(ignore), sender) };
}
