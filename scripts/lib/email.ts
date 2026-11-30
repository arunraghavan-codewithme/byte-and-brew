import nodemailer from 'nodemailer'
import type { Issue } from '../../src/types'

export const SITE_URL = 'https://byte-and-brew.web.app'

// Connect to Gmail using the app password
export function createMailer() {
  const user = process.env.GMAIL_USER
  const pass = process.env.GMAIL_APP_PASSWORD
  if (!user || !pass) throw new Error('GMAIL_USER or GMAIL_APP_PASSWORD is missing')

  const transporter = nodemailer.createTransport({ service: 'gmail', auth: { user, pass } })

  return {
    async send(to: string, subject: string, html: string, text: string, unsubscribeUrl?: string) {
      await transporter.sendMail({
        from: `"Byte & Brew" <${user}>`,
        to,
        subject,
        html,
        text,
        // Lets email apps like Gmail show their own "Unsubscribe" button
        headers: unsubscribeUrl ? { 'List-Unsubscribe': `<${unsubscribeUrl}>` } : undefined,
      })
    },
  }
}

// Make text safe to put inside HTML (AI text could contain < or & characters)
const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const label = (text: string) =>
  `<p style="margin:0 0 8px;font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#A85E3A;font-weight:bold;">${text}</p>`

const button = (href: string, text: string) =>
  `<p style="margin:32px 0 0;text-align:center;"><a href="${href}" style="display:inline-block;background:#2B2420;color:#FBF7F0;text-decoration:none;padding:12px 24px;border-radius:999px;font-weight:bold;">${text}</a></p>`

// The shared email frame: cream background, white card, footer
// (emails use old-school tables and inline styles because email apps don't support modern CSS)
function layout(content: string, footer: string) {
  return `<!doctype html>
<html><body style="margin:0;padding:0;background:#FBF7F0;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FBF7F0;padding:32px 12px;">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border:1px solid #E1D5C1;border-radius:20px;">
<tr><td style="padding:24px 32px;border-bottom:1px solid #E1D5C1;font-family:Georgia,serif;font-size:24px;color:#2B2420;">☕ Byte &amp; Brew</td></tr>
<tr><td style="padding:32px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.6;color:#2B2420;">${content}</td></tr>
</table>
<p style="max-width:600px;margin:20px auto 0;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.6;color:#6B5F56;text-align:center;">${footer}</p>
</td></tr></table>
</body></html>`
}

function footerHtml(unsubscribeUrl: string) {
  return `You're receiving this because you subscribed at byte-and-brew.web.app.<br>
Summaries are written by AI from public news sources and link to the originals.<br>
<a href="${unsubscribeUrl}" style="color:#6B5F56;">Unsubscribe</a>`
}

// ---------- The weekly issue email ----------
export function renderIssueEmail(issue: Issue, unsubscribeUrl: string) {
  const webUrl = `${SITE_URL}/weekly/${issue.id}`
  const date = new Date(issue.publishedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

  const sections = issue.sections
    .map(
      (s) =>
        `<h2 style="font-family:Georgia,serif;font-size:22px;font-weight:normal;margin:28px 0 8px;">${esc(s.heading)}</h2>
<p style="margin:0;">${esc(s.body)}</p>`,
    )
    .join('')

  const quote = issue.quote
    ? `<p style="margin:28px 0;padding-left:16px;border-left:3px solid #A85E3A;font-family:Georgia,serif;font-style:italic;font-size:20px;line-height:1.4;">${esc(issue.quote)}</p>`
    : ''

  const takeaways = issue.takeaways.map((t) => `<li style="margin-bottom:6px;">${esc(t)}</li>`).join('')

  const sources = (issue.sources ?? [])
    .map(
      (s) =>
        `<li style="margin-bottom:8px;"><a href="${esc(s.url)}" style="color:#A85E3A;">${esc(s.title)}</a> <span style="color:#6B5F56;">· ${esc(s.source)}</span></li>`,
    )
    .join('')

  const content = `
${label(`Issue #${issue.number} · ${date}`)}
<h1 style="font-family:Georgia,serif;font-size:32px;line-height:1.2;font-weight:normal;margin:4px 0 12px;">${esc(issue.title)}</h1>
<p style="margin:0 0 24px;color:#6B5F56;font-size:18px;">${esc(issue.subtitle)}</p>
<p style="margin:0;">${esc(issue.intro)}</p>
${sections}
${quote}
<div style="background:#EFE3D0;border-radius:16px;padding:20px 24px;margin-top:28px;">
${label('Key takeaways')}
<ul style="margin:0;padding-left:20px;">${takeaways}</ul>
</div>
${sources ? `<div style="margin-top:28px;">${label('Stories in this issue')}<ul style="margin:0;padding-left:20px;font-size:15px;">${sources}</ul></div>` : ''}
${button(webUrl, 'Read on the website')}`

  // Plain-text version for email apps that don't show HTML
  const text = [
    `Byte & Brew · Issue #${issue.number}`,
    issue.title,
    issue.subtitle,
    '',
    issue.intro,
    '',
    ...issue.sections.flatMap((s) => [s.heading.toUpperCase(), s.body, '']),
    'KEY TAKEAWAYS',
    ...issue.takeaways.map((t) => `- ${t}`),
    '',
    `Read on the website: ${webUrl}`,
    `Unsubscribe: ${unsubscribeUrl}`,
  ].join('\n')

  return { subject: `☕ ${issue.title}`, html: layout(content, footerHtml(unsubscribeUrl)), text }
}

// ---------- The welcome email ----------
export function renderWelcomeEmail(unsubscribeUrl: string) {
  const content = `
${label('Welcome')}
<h1 style="font-family:Georgia,serif;font-size:32px;line-height:1.2;font-weight:normal;margin:4px 0 16px;">Thanks for subscribing ☕</h1>
<p style="margin:0 0 16px;">Every Sunday, you'll get one calm email with the week's biggest tech &amp; AI stories, summarised so you can read them over your morning coffee.</p>
<p style="margin:0 0 16px;">Between issues, fresh stories are added to the website three times a day, so drop by whenever you want a quick catch-up.</p>
<p style="margin:0;">See you on Sunday!</p>
${button(SITE_URL, "Read today's brew")}`

  const text = [
    'Thanks for subscribing to Byte & Brew!',
    '',
    "Every Sunday, you'll get one calm email with the week's biggest tech & AI stories.",
    'Between issues, fresh stories are added to the website three times a day.',
    '',
    `Read today's brew: ${SITE_URL}`,
    `Unsubscribe: ${unsubscribeUrl}`,
  ].join('\n')

  return { subject: '☕ Welcome to Byte & Brew', html: layout(content, footerHtml(unsubscribeUrl)), text }
}