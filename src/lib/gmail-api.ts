
export interface GmailHeader {
  name: string;
  value: string;
}

export interface GmailPart {
  partId?: string;
  mimeType?: string;
  filename?: string;
  body?: {
    data?: string;
    size?: number;
    attachmentId?: string;
  };
  headers?: GmailHeader[];
  parts?: GmailPart[];
}

export interface GmailMessage {
  id: string;
  threadId: string;
  labelIds?: string[];
  snippet?: string;
  internalDate?: string;
  payload?: GmailPart & {
    headers?: GmailHeader[];
  };
}

export interface GmailMessageList {
  messages?: Array<{
    id: string;
    threadId: string;
  }>;
  nextPageToken?: string;
  resultSizeEstimate?: number;
}

export interface GmailMessagesResponse {
  messages: GmailMessage[];
  nextPageToken?: string;
  resultSizeEstimate?: number;
}

export interface GmailProfile {
  emailAddress: string;
  messagesTotal: number;
  threadsTotal: number;
  historyId: string;
}

export interface GmailSendAttachment {
  name: string;
  type: string;
  dataUrl: string;
}

export interface SendGmailMessageOptions {
  to: string;
  cc?: string;
  bcc?: string;
  subject: string;
  message: string;
  attachments?: GmailSendAttachment[];
  threadId?: string;
}

const GMAIL_API =
  "https://gmail.googleapis.com/gmail/v1/users/me";

const sleep = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, ms));

async function gmailRequest<T>(
  accessToken: string,
  endpoint: string
): Promise<T> {
  if (!accessToken) {
    throw new Error(
      "Gmail access token missing. Please reconnect Gmail."
    );
  }

  const response = await fetch(`${GMAIL_API}${endpoint}`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/json",
    },
    cache: "no-store",
  });

  if (!response.ok) {
    const error = await response.json().catch(() => null);
    const message =
      error?.error?.message ||
      `Gmail API error: ${response.status}`;

    if (response.status === 401) {
      throw new Error(
        "Gmail session expired. Please reconnect Gmail."
      );
    }

    if (response.status === 403) {
      throw new Error(
        "Gmail permission denied. Please reconnect Gmail and allow Gmail sending permission."
      );
    }

    throw new Error(message);
  }

  return response.json() as Promise<T>;
}

async function retryRequest<T>(
  callback: () => Promise<T>,
  retries = 4
): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await callback();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message.toLowerCase()
          : "";

      const retryable =
        message.includes("too many concurrent requests") ||
        message.includes("rate limit") ||
        message.includes("429") ||
        message.includes("503") ||
        message.includes("500");

      if (!retryable || attempt >= retries) {
        throw error;
      }

      await sleep(
        Math.min(1000 * 2 ** attempt, 10000)
      );
    }
  }
}

async function mapWithConcurrency<T, R>(
  items: T[],
  limit: number,
  callback: (item: T) => Promise<R>
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let index = 0;

  async function worker() {
    while (true) {
      const current = index++;

      if (current >= items.length) return;

      results[current] = await retryRequest(() =>
        callback(items[current])
      );
    }
  }

  await Promise.all(
    Array.from(
      { length: Math.min(limit, items.length) },
      () => worker()
    )
  );

  return results;
}

/* --------------------------------
   SEND EMAIL HELPERS
--------------------------------- */

function encodeBase64(value: string): string {
  const bytes = new TextEncoder().encode(value);
  let binary = "";

  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(
      ...bytes.subarray(i, i + 0x8000)
    );
  }

  return btoa(binary);
}

function encodeBase64Url(value: string): string {
  return encodeBase64(value)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function wrapBase64(value: string): string {
  return value.match(/.{1,76}/g)?.join("\r\n") ?? "";
}

function encodeMimeHeader(value: string): string {
  if (/^[\x00-\x7F]*$/.test(value)) {
    return value.replace(/[\r\n]/g, " ");
  }

  return `=?UTF-8?B?${encodeBase64(value)}?=`;
}

function parseEmailAddresses(value?: string): string[] {
  if (!value?.trim()) return [];

  return value
    .split(/[;,]/)
    .map((email) => email.trim())
    .filter(Boolean);
}

function validateEmailAddresses(
  addresses: string[],
  fieldName: string
) {
  const invalid = addresses.filter(
    (email) =>
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  );

  if (invalid.length) {
    throw new Error(
      `Please enter a valid email address in ${fieldName}: ${invalid.join(", ")}`
    );
  }
}

function getAttachmentBase64(dataUrl: string): string {
  const commaIndex = dataUrl.indexOf(",");

  if (commaIndex === -1) {
    throw new Error("Invalid attachment data.");
  }

  return dataUrl.slice(commaIndex + 1);
}

function createMimeMessage(
  options: SendGmailMessageOptions
): string {
  const to = parseEmailAddresses(options.to);
  const cc = parseEmailAddresses(options.cc);
  const bcc = parseEmailAddresses(options.bcc);

  validateEmailAddresses(to, "To");
  validateEmailAddresses(cc, "Cc");
  validateEmailAddresses(bcc, "Bcc");

  if (!to.length) {
    throw new Error("Please enter at least one recipient.");
  }

  const attachments = options.attachments ?? [];

  const headers = [
    `To: ${to.join(", ")}`,
  ];

  if (cc.length) {
    headers.push(`Cc: ${cc.join(", ")}`);
  }

  if (bcc.length) {
    headers.push(`Bcc: ${bcc.join(", ")}`);
  }

  headers.push(
    `Subject: ${encodeMimeHeader(options.subject || "")}`,
    "MIME-Version: 1.0"
  );

  let mimeBody = "";

  if (!attachments.length) {
    headers.push(
      "Content-Type: text/plain; charset=UTF-8",
      "Content-Transfer-Encoding: base64"
    );

    mimeBody = wrapBase64(
      encodeBase64(options.message || "")
    );
  } else {
    const boundary = `gmail-boundary-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2)}`;

    headers.push(
      `Content-Type: multipart/mixed; boundary="${boundary}"`
    );

    mimeBody = [
      `--${boundary}`,
      "Content-Type: text/plain; charset=UTF-8",
      "Content-Transfer-Encoding: base64",
      "",
      wrapBase64(encodeBase64(options.message || "")),
    ].join("\r\n");

    for (const attachment of attachments) {
      if (!attachment.dataUrl) continue;

      const base64 = getAttachmentBase64(
        attachment.dataUrl
      );

      const safeFilename = attachment.name
        .replace(/[\r\n"]/g, "_");

      mimeBody += [
        "",
        `--${boundary}`,
        `Content-Type: ${attachment.type || "application/octet-stream"}; name="${safeFilename}"`,
        `Content-Disposition: attachment; filename="${safeFilename}"`,
        "Content-Transfer-Encoding: base64",
        "",
        wrapBase64(base64),
      ].join("\r\n");
    }

    mimeBody += `\r\n--${boundary}--`;
  }

  return `${headers.join("\r\n")}\r\n\r\n${mimeBody}`;
}

/* --------------------------------
   SEND REAL GMAIL MESSAGE
--------------------------------- */

export async function sendGmailMessage(
  accessToken: string,
  options: SendGmailMessageOptions
): Promise<GmailMessage> {
  if (!accessToken) {
    throw new Error(
      "Gmail access token missing. Please reconnect Gmail."
    );
  }

  const rawMessage = createMimeMessage(options);

  const body: {
    raw: string;
    threadId?: string;
  } = {
    raw: encodeBase64Url(rawMessage),
  };

  if (options.threadId) {
    body.threadId = options.threadId;
  }

  const response = await fetch(
    `${GMAIL_API}/messages/send`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(body),
      cache: "no-store",
    }
  );

  if (!response.ok) {
    const error = await response.json().catch(() => null);
    const message =
      error?.error?.message ||
      `Gmail sending failed: ${response.status}`;

    if (response.status === 401) {
      throw new Error(
        "Gmail session expired. Please reconnect Gmail."
      );
    }

    if (response.status === 403) {
      throw new Error(
        "Gmail sending permission missing. Reconnect Gmail and allow the Gmail send permission."
      );
    }

    throw new Error(message);
  }

  return response.json() as Promise<GmailMessage>;
}

/* --------------------------------
   GMAIL PROFILE
--------------------------------- */

export async function getGmailProfile(
  accessToken: string
): Promise<GmailProfile> {
  return gmailRequest<GmailProfile>(
    accessToken,
    "/profile"
  );
}

/* --------------------------------
   GET EMAILS
--------------------------------- */

export interface GetGmailMessagesOptions {
  labelIds?: string[];
  query?: string;
  maxResults?: number;
  pageToken?: string;
}

export async function getGmailMessages(
  accessToken: string,
  options: GetGmailMessagesOptions = {}
): Promise<GmailMessagesResponse> {
  const params = new URLSearchParams();

  params.set(
    "maxResults",
    String(
      Math.min(
        Math.max(options.maxResults ?? 50, 1),
        100
      )
    )
  );

  options.labelIds?.forEach((label) => {
    params.append("labelIds", label);
  });

  if (options.query) {
    params.set("q", options.query);
  }

  if (options.pageToken) {
    params.set("pageToken", options.pageToken);
  }

  const list = await retryRequest(() =>
    gmailRequest<GmailMessageList>(
      accessToken,
      `/messages?${params.toString()}`
    )
  );

  const messageRefs = list.messages ?? [];

  const messages = await mapWithConcurrency(
    messageRefs,
    2,
    async (message) =>
      getGmailMessage(accessToken, message.id)
  );

  return {
    messages,
    nextPageToken: list.nextPageToken,
    resultSizeEstimate: list.resultSizeEstimate,
  };
}

/* --------------------------------
   GET SINGLE EMAIL
--------------------------------- */

export async function getGmailMessage(
  accessToken: string,
  messageId: string
): Promise<GmailMessage> {
  return retryRequest(() =>
    gmailRequest<GmailMessage>(
      accessToken,
      `/messages/${encodeURIComponent(messageId)}?format=full`
    )
  );
}

/* --------------------------------
   GET THREAD
--------------------------------- */

export async function getGmailThread(
  accessToken: string,
  threadId: string
) {
  return retryRequest(() =>
    gmailRequest(
      accessToken,
      `/threads/${encodeURIComponent(threadId)}?format=full`
    )
  );
}

/* --------------------------------
   EMAIL HEADERS
--------------------------------- */

export function getGmailHeader(
  message: GmailMessage,
  headerName: string
): string {
  const headers = message.payload?.headers ?? [];

  return (
    headers.find(
      (header) =>
        header.name.toLowerCase() ===
        headerName.toLowerCase()
    )?.value ?? ""
  );
}

/* --------------------------------
   DECODE EMAIL BODY
--------------------------------- */

export function decodeGmailBody(
  data?: string
): string {
  if (!data) return "";

  try {
    const base64 = data
      .replace(/-/g, "+")
      .replace(/_/g, "/");

    const binary = atob(base64);

    const bytes = Uint8Array.from(
      binary,
      (char) => char.charCodeAt(0)
    );

    return new TextDecoder().decode(bytes);
  } catch {
    return "";
  }
}

function findBody(
  parts: GmailPart[] = [],
  mimeType: string
): string {
  for (const part of parts) {
    if (
      part.mimeType === mimeType &&
      part.body?.data
    ) {
      return decodeGmailBody(part.body.data);
    }

    if (part.parts?.length) {
      const nested = findBody(
        part.parts,
        mimeType
      );

      if (nested) return nested;
    }
  }

  return "";
}

export function getGmailMessageBody(
  message: GmailMessage
): string {
  const payload = message.payload;

  if (!payload) return "";

  if (payload.body?.data) {
    return decodeGmailBody(payload.body.data);
  }

  const parts = payload.parts ?? [];

  return (
    findBody(parts, "text/plain") ||
    findBody(parts, "text/html") ||
    ""
  );
}

/* --------------------------------
   SENDER / RECIPIENT
--------------------------------- */

export function getGmailSenderName(
  message: GmailMessage
): string {
  const from = getGmailHeader(message, "From");
  const match = from.match(/^"?([^"<]+)"?\s*<.*>$/);

  return (
    match?.[1]?.trim() ||
    getGmailSenderEmail(message)
  );
}

export function getGmailSenderEmail(
  message: GmailMessage
): string {
  const from = getGmailHeader(message, "From");

  return (
    from.match(/<([^>]+)>/)?.[1] ||
    from.trim()
  );
}

export function getGmailRecipient(
  message: GmailMessage
): string {
  return getGmailHeader(message, "To");
}

export function getGmailSubject(
  message: GmailMessage
): string {
  return (
    getGmailHeader(message, "Subject") ||
    "(No subject)"
  );
}

export function getGmailDate(
  message: GmailMessage
): string {
  if (!message.internalDate) {
    return new Date().toISOString();
  }

  return new Date(
    Number(message.internalDate)
  ).toISOString();
}

/* --------------------------------
   EMAIL LABEL CHECKS
--------------------------------- */

export function isGmailUnread(
  message: GmailMessage
): boolean {
  return message.labelIds?.includes("UNREAD") ?? false;
}

export function isGmailStarred(
  message: GmailMessage
): boolean {
  return message.labelIds?.includes("STARRED") ?? false;
}

export function isGmailImportant(
  message: GmailMessage
): boolean {
  return message.labelIds?.includes("IMPORTANT") ?? false;
}

export function isGmailInInbox(
  message: GmailMessage
): boolean {
  return message.labelIds?.includes("INBOX") ?? false;
}

export function isGmailSent(
  message: GmailMessage
): boolean {
  return message.labelIds?.includes("SENT") ?? false;
}

export function isGmailDraft(
  message: GmailMessage
): boolean {
  return message.labelIds?.includes("DRAFT") ?? false;
}

/* --------------------------------
   ATTACHMENTS
--------------------------------- */

export function getGmailAttachments(
  message: GmailMessage
): GmailPart[] {
  const attachments: GmailPart[] = [];

  function collect(parts: GmailPart[] = []) {
    for (const part of parts) {
      if (part.filename) {
        attachments.push(part);
      }

      if (part.parts) {
        collect(part.parts);
      }
    }
  }

  collect(message.payload?.parts ?? []);

  return attachments;
}

/* --------------------------------
   LABELS
--------------------------------- */

export function getGmailLabels(
  message: GmailMessage
): string[] {
  return message.labelIds ?? [];
}
