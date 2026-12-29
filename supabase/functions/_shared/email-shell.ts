// The look every newsletter email shares (D169, D322): the issues and the "confirm your address"
// email. It follows the sign-in code email (supabase/templates/code.html): tables and inline
// styles only, since Gmail and Outlook strip <style>. No images besides the logo, no open or
// click tracking. Free of Deno and network calls so packages/bot's vitest can check it.

export interface Sender {
  legalName: string;
  /** Printed in every email once site.config.json has one. */
  mailingAddress: string;
  contactEmail: string;
}

export interface Built {
  subject: string;
  text: string;
  html: string;
}

export const escape = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const signature = (sender: Sender) =>
  [sender.legalName, sender.mailingAddress, sender.contactEmail].filter((s) => s.trim());

/** title is plain text; body and footer are HTML the caller has already escaped. */
export function emailShell(title: string, body: string, footer: string, sender: Sender): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>${escape(title)}</title>
</head>
<body style="margin:0; padding:0; background-color:#e8f2ee;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#e8f2ee;">
  <tr>
    <td align="center" style="padding:32px 16px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px; background-color:#ffffff; border-radius:16px; overflow:hidden; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color:#1c2024;">
        <tr>
          <td style="background-color:#14705a; padding:24px 28px;">
            <table role="presentation" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td style="vertical-align:middle; padding-right:12px;">
                  <img src="https://app.remitbridgelabs.org/apple-touch-icon.png" width="36" height="36" alt="" style="display:block; border:0; border-radius:9px;">
                </td>
                <td style="vertical-align:middle; font-size:18px; font-weight:700; color:#ffffff; letter-spacing:-0.2px;">RemitBridge</td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td style="padding:32px 28px 16px;">
            <p style="margin:0 0 20px; font-size:22px; line-height:28px; font-weight:700; letter-spacing:-0.3px;">${escape(title)}</p>
${body}
          </td>
        </tr>
        <tr>
          <td style="border-top:1px solid #e4e7eb; padding:18px 28px 22px; font-size:12px; line-height:18px; color:#5b6470;">
            ${footer}<br><br>
            ${signature(sender).map(escape).join('<br>')}
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
</body>
</html>`;
}
