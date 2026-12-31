// The newsletter email (D169), as text and as HTML, kept free of Deno and network calls so
// packages/bot's vitest can check it. The issue is written as plain text: a blank line starts a
// paragraph, and web addresses become links.
import { emailShell, escape, signature, type Built, type Sender } from '../_shared/email-shell.ts';

export interface Issue {
  subject: string;
  body: string;
}

/** Paragraphs: split on blank lines, trimmed, empty ones dropped. */
export function paragraphs(body: string): string[] {
  return body
    .replace(/\r\n?/g, '\n')
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

const URL_RE = /\bhttps:\/\/[^\s<>"]+[^\s<>".,;:!?)]/g;

/** One paragraph as HTML: escaped, line breaks kept, https addresses linked. */
function paragraphHtml(p: string): string {
  let out = '';
  let last = 0;
  for (const m of p.matchAll(URL_RE)) {
    out += escape(p.slice(last, m.index));
    const url = escape(m[0]);
    out += `<a href="${url}" style="color:#14705a;">${url}</a>`;
    last = m.index! + m[0].length;
  }
  out += escape(p.slice(last));
  return out.replace(/\n/g, '<br>');
}

export function buildEmail(issue: Issue, sender: Sender, unsubscribeUrl: string): Built {
  const paras = paragraphs(issue.body);
  const why = 'You get this because you signed up for the RemitBridge newsletter, in the app or on our website.';
  const inApp = '. If you signed up in the app, you can also turn it off there under Account, Newsletter.';

  const text = `${paras.join('\n\n')}\n\n--\n${why}\nUnsubscribe in one tap${inApp}\n${unsubscribeUrl}\n\n${signature(sender).join('\n')}\n`;

  const body = paras
    .map((p) => `<p style="margin:0 0 16px; font-size:16px; line-height:24px;">${paragraphHtml(p)}</p>`)
    .join('\n');
  const footer = `${escape(why)} <a href="${escape(unsubscribeUrl)}" style="color:#14705a;">Unsubscribe</a>${escape(inApp)}`;
  const html = emailShell(issue.subject, body, footer, sender);

  return { subject: issue.subject, text, html };
}
