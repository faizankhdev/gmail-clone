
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
  resultSizeEstimate: number;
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

export interface GmailModifyOptions {
  addLabelIds?: string[];
  removeLabelIds?: string[];
}

const GMAIL_API =
  "https://gmail.googleapis.com/gmail/v1/users/me";

const sleep = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, ms));

async function gmailRequest<T>(
  accessToken: string,
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  if (!accessToken) {
    throw new Error(
      "Gmail access token missing. Please reconnect Gmail."
    );
  }

  const response = await fetch(`${GMAIL_API}${endpoint}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/json",
      ...(options.body
        ? { "Content-Type": "application/json" }
        : {}),
      ...options.headers,
    },
    cache: "no-store",
  });

  if (!response.ok) {
    const error = await response.json().catch(() => null);

    const apiError = error?.error;

    const message =
      apiError?.message ||
      `Gmail API error: ${response.status}`;

    if (response.status === 401) {
      throw new Error(
        `Gmail session expired. Please reconnect Gmail. Details: ${message}`
      );
    }

    if (response.status === 403) {
      const errorReasons = [
        ...(apiError?.errors ?? []).map(
          (item: { reason?: string }) => item.reason
        ),
        ...(apiError?.details ?? []).map(
          (item: { reason?: string; metadata?: { service?: string } }) =>
            item.reason || item.metadata?.service
        ),
      ].filter(Boolean);

      const uniqueReasons = [...new Set(errorReasons)];

      const reasonText = uniqueReasons.length
        ? uniqueReasons.join(", ")
        : "No specific reason returned by Google";

      throw new Error(
        `Gmail API 403: ${message} | Reason: ${reasonText}`
      );
    }

    throw new Error(
      `${message} (HTTP ${response.status})`
    );
  }

  if (response.status === 204) {
    return undefined as T;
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
   BASE64 HELPERS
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

/* --------------------------------
   CREATE MIME MESSAGE
--------------------------------- */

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
    throw new Error(
      "Please enter at least one recipient."
    );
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
    const boundary =
      `gmail-boundary-${Date.now()}-${Math.random()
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
   SEND GMAIL MESSAGE
--------------------------------- */

export async function sendGmailMessage(
  accessToken: string,
  options: SendGmailMessageOptions
): Promise<GmailMessage> {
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

  return gmailRequest<GmailMessage>(
    accessToken,
    "/messages/send",
    {
      method: "POST",
      body: JSON.stringify(body),
    }
  );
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
    resultSizeEstimate: list.resultSizeEstimate ?? 0,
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
   MODIFY GMAIL MESSAGE LABELS
--------------------------------- */

export async function modifyGmailMessage(
  accessToken: string,
  messageId: string,
  options: GmailModifyOptions
): Promise<GmailMessage> {
  return gmailRequest<GmailMessage>(
    accessToken,
    `/messages/${encodeURIComponent(messageId)}/modify`,
    {
      method: "POST",
      body: JSON.stringify(options),
    }
  );
}

/* --------------------------------
   ARCHIVE
--------------------------------- */

export async function archiveGmailMessage(
  accessToken: string,
  messageId: string
): Promise<GmailMessage> {
  return modifyGmailMessage(
    accessToken,
    messageId,
    {
      removeLabelIds: ["INBOX"],
    }
  );
}

/* --------------------------------
   MOVE TO TRASH
--------------------------------- */

export async function trashGmailMessage(
  accessToken: string,
  messageId: string
): Promise<GmailMessage> {
  return gmailRequest<GmailMessage>(
    accessToken,
    `/messages/${encodeURIComponent(messageId)}/trash`,
    {
      method: "POST",
    }
  );
}

/* --------------------------------
   RESTORE FROM TRASH
--------------------------------- */

export async function untrashGmailMessage(
  accessToken: string,
  messageId: string
): Promise<GmailMessage> {
  return gmailRequest<GmailMessage>(
    accessToken,
    `/messages/${encodeURIComponent(messageId)}/untrash`,
    {
      method: "POST",
    }
  );
}

/* --------------------------------
   MARK AS SPAM
--------------------------------- */

export async function spamGmailMessage(
  accessToken: string,
  messageId: string
): Promise<GmailMessage> {
  return modifyGmailMessage(
    accessToken,
    messageId,
    {
      addLabelIds: ["SPAM"],
      removeLabelIds: ["INBOX"],
    }
  );
}

/* --------------------------------
   REMOVE FROM SPAM
--------------------------------- */

export async function unspamGmailMessage(
  accessToken: string,
  messageId: string
): Promise<GmailMessage> {
  return modifyGmailMessage(
    accessToken,
    messageId,
    {
      removeLabelIds: ["SPAM"],
    }
  );
}

/* --------------------------------
   STAR / UNSTAR
--------------------------------- */

export async function setGmailStarred(
  accessToken: string,
  messageId: string,
  starred: boolean
): Promise<GmailMessage> {
  return modifyGmailMessage(
    accessToken,
    messageId,
    starred
      ? { addLabelIds: ["STARRED"] }
      : { removeLabelIds: ["STARRED"] }
  );
}

/* --------------------------------
   IMPORTANT / NOT IMPORTANT
--------------------------------- */

export async function setGmailImportant(
  accessToken: string,
  messageId: string,
  important: boolean
): Promise<GmailMessage> {
  return modifyGmailMessage(
    accessToken,
    messageId,
    important
      ? { addLabelIds: ["IMPORTANT"] }
      : { removeLabelIds: ["IMPORTANT"] }
  );
}

/* --------------------------------
   READ / UNREAD
--------------------------------- */

export async function setGmailRead(
  accessToken: string,
  messageId: string,
  isRead: boolean
): Promise<GmailMessage> {
  return modifyGmailMessage(
    accessToken,
    messageId,
    isRead
      ? { removeLabelIds: ["UNREAD"] }
      : { addLabelIds: ["UNREAD"] }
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
