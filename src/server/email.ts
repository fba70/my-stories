import Nylas, { NylasApiError } from "nylas";
import { env } from "@/server/env";

// Sends from the mailbox of the Nylas grant (NYLAS_GRANT_ID).
const nylas = env.NYLAS_API_KEY
  ? new Nylas({ apiKey: env.NYLAS_API_KEY, apiUri: env.NYLAS_API_URI, timeout: 30 })
  : null;

type SendEmailInput = { to: string; subject: string; text: string; html?: string };

export async function sendEmail({ to, subject, text, html }: SendEmailInput) {
  if (!nylas || !env.NYLAS_GRANT_ID) {
    if (env.NODE_ENV === "production") {
      throw new Error("NYLAS_API_KEY / NYLAS_GRANT_ID are not set");
    }
    console.info(`[email:dev] to=${to} subject="${subject}"\n${text}`);
    return;
  }

  try {
    await nylas.messages.send({
      identifier: env.NYLAS_GRANT_ID,
      requestBody: {
        to: [{ email: to }],
        subject,
        body: html ?? textToHtml(text),
      },
    });
  } catch (err) {
    if (err instanceof NylasApiError) {
      throw new Error(
        `Email send failed: ${err.statusCode} ${err.message} (requestId=${err.requestId})`,
      );
    }
    throw err;
  }
}

function textToHtml(text: string) {
  const escaped = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  return `<p>${escaped.replace(/\n/g, "<br>")}</p>`;
}
