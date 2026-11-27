import { google } from "googleapis";
import { prisma } from "../lib/prisma";

export async function fetchRecentTransactions(userId: string) {

  const account = await prisma.account.findFirst({
    where: { userId, provider: "google" },
  });

  if (!account || !account.access_token) {
    throw new Error("No Google account linked or missing access token");
  }

  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET
  );

  oauth2Client.setCredentials({
    access_token: account.access_token,
    refresh_token: account.refresh_token,
  });

  const gmail = google.gmail({ version: "v1", auth: oauth2Client });

  const twoYearsAgo = new Date();
  twoYearsAgo.setFullYear(twoYearsAgo.getFullYear() - 2);
  const afterDate = twoYearsAgo.toISOString().split('T')[0].replace(/-/g, '/');

  const query = `subject:(receipt OR order OR invoice OR payment OR transaction OR flight OR booking OR Delivered OR Cancelled OR Your Order) after:${afterDate}`;

  const response = await gmail.users.messages.list({
    userId: "me",
    q: query,
    maxResults: 100,
  });

  const messages = response.data.messages || [];
  const emailContents = [];

  for (const message of messages) {
    if (!message.id) continue;

    const existing = await prisma.transaction.findUnique({
      where: { emailId: message.id },
    });

    if (existing) continue;

    const msgDetail = await gmail.users.messages.get({
      userId: "me",
      id: message.id,
      format: "full",
    });

    const payload = msgDetail.data.payload;
    let body = "";

    if (payload?.parts) {
      const part = payload.parts.find(p => p.mimeType === "text/plain" || p.mimeType === "text/html");
      if (part?.body?.data) {
        body = Buffer.from(part.body.data, "base64").toString("utf-8");
      }
    } else if (payload?.body?.data) {
      body = Buffer.from(payload.body.data, "base64").toString("utf-8");
    }

    if (body) {
      emailContents.push({
        id: message.id,
        body,
        date: msgDetail.data.internalDate ? new Date(parseInt(msgDetail.data.internalDate)) : new Date()
      });
    }
  }

  return emailContents;
}
