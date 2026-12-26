import { escapeHtml } from "./security";

export interface SendContactEmailParams {
  apiKey?: string;
  fromAddress?: string;
  toEmail: string;
  senderName: string;
  senderEmail: string;
  topic: string;
  message: string;
}

export async function dispatchContactEmail(
  params: SendContactEmailParams,
): Promise<{ sent: boolean; errorNote: string | null }> {
  if (!params.apiKey) {
    return {
      sent: false,
      errorNote: "RESEND_API_KEY belum dikonfigurasi; pesan tersimpan aman di D1.",
    };
  }

  const safeName = escapeHtml(params.senderName);
  const safeEmail = escapeHtml(params.senderEmail);
  const safeTopic = escapeHtml(params.topic);
  const safeMessage = escapeHtml(params.message).replaceAll("\n", "<br />");

  const html = `
    <div style="font-family: Inter, -apple-system, sans-serif; color: #0F172A; line-height: 1.6; max-width: 600px;">
      <p style="font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; color: #64748B;">
        Pesan Baru Portofolio Personal
      </p>
      <h2 style="margin: 4px 0 16px;">[${safeTopic}] dari ${safeName}</h2>
      <p style="margin: 0 0 12px;"><strong>Email Pengirim:</strong> ${safeEmail}</p>
      <div style="padding: 16px; border-radius: 12px; background: #F8F8F6; border: 1px solid #E2E8F0;">
        ${safeMessage}
      </div>
    </div>
  `.trim();

  const text = [
    `Pesan Baru Portofolio Personal`,
    `Topik: ${params.topic}`,
    `Pengirim: ${params.senderName} <${params.senderEmail}>`,
    ``,
    params.message,
  ].join("\n");

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${params.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: params.fromAddress || "Portfolio Contact <onboarding@resend.dev>",
        to: [params.toEmail],
        reply_to: params.senderEmail,
        subject: `[Portofolio · ${params.topic}] Pesan dari ${params.senderName}`,
        html,
        text,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      return {
        sent: false,
        errorNote: `Email provider error (${res.status}): ${errText.slice(0, 240)}`,
      };
    }

    return { sent: true, errorNote: null };
  } catch (error) {
    return {
      sent: false,
      errorNote: error instanceof Error ? error.message : "Unknown email dispatch error",
    };
  }
}
