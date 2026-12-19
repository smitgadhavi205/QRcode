/**
 * Content-type engine: what the QR encodes.
 * Each type declares its input fields and knows how to build the payload string.
 */

export type ContentTypeId =
  | "url"
  | "text"
  | "email"
  | "phone"
  | "whatsapp"
  | "wifi"
  | "vcard"
  | "sms"
  | "location"
  | "youtube"
  | "instagram"
  | "facebook"
  | "linkedin"
  | "upi";

export type FieldValueType =
  "text" | "url" | "tel" | "email" | "password" | "textarea" | "select" | "number" | "checkbox";

export interface FieldDef {
  key: string;
  label: string;
  placeholder?: string;
  type: FieldValueType;
  required?: boolean;
  options?: { value: string; label: string }[];
  hint?: string;
  half?: boolean;
}

export interface ContentTypeDef {
  id: ContentTypeId;
  name: string;
  description: string;
  fields: FieldDef[];
  defaults: Record<string, string>;
  /** Builds the encoded payload; returns an error message when input is invalid. */
  build: (values: Record<string, string>) => { data: string } | { error: string };
}

/** Adds https:// to bare links so a typed "myshop.com" scans correctly. */
export function normalizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function str(values: Record<string, string>, key: string): string {
  return (values[key] ?? "").trim();
}

function requireValue(
  values: Record<string, string>,
  key: string,
  label: string,
): { value: string } | { error: string } {
  const value = str(values, key);
  if (!value) return { error: `${label} is required.` };
  return { value };
}

function digits(raw: string): string {
  return raw.replace(/\D/g, "");
}

function phoneNumber(raw: string): string {
  return `${raw.trim().startsWith("+") ? "+" : ""}${digits(raw)}`;
}

function vcardEscape(raw: string): string {
  return raw
    .replace(/\\/g, "\\\\")
    .replace(/\r\n|\r|\n/g, "\\n")
    .replace(/([;,])/g, "\\$1");
}

/** Escapes reserved characters inside a WIFI: payload per the Wi-Fi QR spec. */
function wifiEscape(raw: string): string {
  return raw.replace(/([\\;,:"])/g, "\\$1");
}

function emailLike(raw: string, label: string): { value: string } | { error: string } {
  const value = raw.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    return { error: `Enter a valid ${label}.` };
  }
  return { value };
}

const SECURITY_OPTIONS = [
  { value: "WPA", label: "WPA / WPA2 / WPA3" },
  { value: "WEP", label: "WEP" },
  { value: "nopass", label: "Open (no password)" },
];

export const CONTENT_TYPES: ContentTypeDef[] = [
  {
    id: "url",
    name: "Website URL",
    description: "Any web page — shop, menu, portfolio, form.",
    fields: [
      {
        key: "url",
        label: "Website URL",
        placeholder: "https://example.com",
        type: "url",
        required: true,
        hint: "Bare links get https:// automatically.",
      },
    ],
    defaults: { url: "" },
    build: (v) => {
      const got = requireValue(v, "url", "Website URL");
      if ("error" in got) return got;
      return { data: normalizeUrl(got.value) };
    },
  },
  {
    id: "text",
    name: "Plain Text",
    description: "A note, code, or message people can read after scanning.",
    fields: [
      {
        key: "text",
        label: "Text",
        placeholder: "Anything you like…",
        type: "textarea",
        required: true,
      },
    ],
    defaults: { text: "" },
    build: (v) => {
      const got = requireValue(v, "text", "Text");
      if ("error" in got) return got;
      return { data: got.value };
    },
  },
  {
    id: "email",
    name: "Email",
    description: "Opens a pre-filled email draft on scan.",
    fields: [
      {
        key: "to",
        label: "Email address",
        placeholder: "hello@business.com",
        type: "email",
        required: true,
        half: true,
      },
      {
        key: "subject",
        label: "Subject (optional)",
        placeholder: "Hi there!",
        type: "text",
        half: true,
      },
      {
        key: "body",
        label: "Message (optional)",
        placeholder: "Pre-filled email body…",
        type: "textarea",
      },
    ],
    defaults: { to: "", subject: "", body: "" },
    build: (v) => {
      const got = requireValue(v, "to", "Email address");
      if ("error" in got) return got;
      const valid = emailLike(got.value, "email address");
      if ("error" in valid) return valid;
      const params = new URLSearchParams();
      const subject = str(v, "subject");
      const body = str(v, "body");
      if (subject) params.set("subject", subject);
      if (body) params.set("body", body);
      const query = params.toString();
      return { data: `mailto:${valid.value}${query ? `?${query}` : ""}` };
    },
  },
  {
    id: "phone",
    name: "Phone Number",
    description: "Starts a phone call on scan.",
    fields: [
      {
        key: "phone",
        label: "Phone number",
        placeholder: "+91 98765 43210",
        type: "tel",
        required: true,
        hint: "Include the country code for best results.",
      },
    ],
    defaults: { phone: "" },
    build: (v) => {
      const got = requireValue(v, "phone", "Phone number");
      if ("error" in got) return got;
      const cleaned = phoneNumber(got.value);
      if (cleaned.replace(/\D/g, "").length < 6) return { error: "Enter a valid phone number." };
      return { data: `tel:${cleaned}` };
    },
  },
  {
    id: "whatsapp",
    name: "WhatsApp",
    description: "Opens a WhatsApp chat with a pre-written message.",
    fields: [
      {
        key: "countryCode",
        label: "Country code",
        placeholder: "91",
        type: "text",
        required: true,
        half: true,
      },
      {
        key: "phone",
        label: "Phone number",
        placeholder: "9876543210",
        type: "tel",
        required: true,
        half: true,
      },
      {
        key: "message",
        label: "Pre-filled message (optional)",
        placeholder: "Hi! I scanned your QR code…",
        type: "textarea",
      },
    ],
    defaults: { countryCode: "91", phone: "", message: "" },
    build: (v) => {
      const cc = digits(str(v, "countryCode"));
      const phone = digits(str(v, "phone"));
      if (!cc || !phone) return { error: "Country code and phone number are required." };
      if (cc.length > 4) return { error: "Country code should be 1–4 digits (e.g. 91)." };
      const all = `${cc}${phone}`;
      if (all.replace(/\D/g, "").length < 8) return { error: "Enter a valid WhatsApp number." };
      const message = str(v, "message");
      return {
        data: `https://wa.me/${all}${message ? `?text=${encodeURIComponent(message)}` : ""}`,
      };
    },
  },
  {
    id: "wifi",
    name: "Wi-Fi",
    description: "Guests join your network without typing a password.",
    fields: [
      {
        key: "ssid",
        label: "Network name (SSID)",
        placeholder: "Cafe Guest WiFi",
        type: "text",
        required: true,
      },
      {
        key: "security",
        label: "Security type",
        type: "select",
        options: SECURITY_OPTIONS,
        required: true,
      },
      {
        key: "password",
        label: "Password",
        placeholder: "Network password",
        type: "password",
        half: true,
        hint: "Leave empty for open networks.",
      },
      { key: "hidden", label: "Hidden network", type: "checkbox", half: true },
    ],
    defaults: { ssid: "", security: "WPA", password: "", hidden: "false" },
    build: (v) => {
      const got = requireValue(v, "ssid", "Network name");
      if ("error" in got) return got;
      const security = SECURITY_OPTIONS.some((o) => o.value === str(v, "security"))
        ? str(v, "security")
        : "WPA";
      const password = v["password"] ?? "";
      if (security !== "nopass" && !password) {
        return { error: "Password is required for secured networks." };
      }
      const hidden = v["hidden"] === "true" ? "H:true;" : "";
      const pass = security === "nopass" ? "" : `P:${wifiEscape(password)};`;
      return {
        data: `WIFI:T:${security};S:${wifiEscape(v["ssid"] ?? "")};${pass}${hidden};`,
      };
    },
  },
  {
    id: "vcard",
    name: "vCard / Contact",
    description: "Saves your full contact card to their phone.",
    fields: [
      {
        key: "fullName",
        label: "Full name",
        placeholder: "Aarav Sharma",
        type: "text",
        required: true,
        half: true,
      },
      {
        key: "organization",
        label: "Organization (optional)",
        placeholder: "Sharma Designs",
        type: "text",
        half: true,
      },
      {
        key: "phone",
        label: "Phone",
        placeholder: "+91 98765 43210",
        type: "tel",
        required: true,
        half: true,
      },
      { key: "email", label: "Email", placeholder: "aarav@example.com", type: "email", half: true },
      {
        key: "website",
        label: "Website (optional)",
        placeholder: "https://yourname.dev",
        type: "url",
      },
    ],
    defaults: { fullName: "", organization: "", phone: "", email: "", website: "" },
    build: (v) => {
      const name = requireValue(v, "fullName", "Full name");
      if ("error" in name) return name;
      const phone = requireValue(v, "phone", "Phone");
      if ("error" in phone) return phone;
      if (digits(phone.value).length < 6) return { error: "Enter a valid phone number." };
      const email = str(v, "email");
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return { error: "Enter a valid email address." };
      }
      const website = str(v, "website");
      const lines = [
        "BEGIN:VCARD",
        "VERSION:3.0",
        `FN:${vcardEscape(name.value)}`,
        `TEL:${phoneNumber(phone.value)}`,
      ];
      const org = str(v, "organization");
      if (org) lines.push(`ORG:${vcardEscape(org)}`);
      if (email) lines.push(`EMAIL:${email}`);
      if (website) lines.push(`URL:${normalizeUrl(website)}`);
      lines.push("END:VCARD");
      return { data: lines.join("\r\n") };
    },
  },
  {
    id: "sms",
    name: "SMS",
    description: "Opens a text message draft to your number.",
    fields: [
      {
        key: "phone",
        label: "Phone number",
        placeholder: "+91 98765 43210",
        type: "tel",
        required: true,
      },
      {
        key: "message",
        label: "Pre-filled message (optional)",
        placeholder: "Tell them what to send…",
        type: "textarea",
      },
    ],
    defaults: { phone: "", message: "" },
    build: (v) => {
      const phone = requireValue(v, "phone", "Phone number");
      if ("error" in phone) return phone;
      const cleaned = phoneNumber(phone.value);
      if (cleaned.replace(/\D/g, "").length < 6) return { error: "Enter a valid phone number." };
      const message = str(v, "message");
      return { data: `SMSTO:${cleaned}:${message}` };
    },
  },
  {
    id: "location",
    name: "Location",
    description: "Drops a map pin on your shop or event.",
    fields: [
      {
        key: "latitude",
        label: "Latitude",
        placeholder: "19.0760",
        type: "text",
        required: true,
        half: true,
      },
      {
        key: "longitude",
        label: "Longitude",
        placeholder: "72.8777",
        type: "text",
        required: true,
        half: true,
      },
    ],
    defaults: { latitude: "", longitude: "" },
    build: (v) => {
      const lat = Number(str(v, "latitude"));
      const lng = Number(str(v, "longitude"));
      if (!str(v, "latitude") || !str(v, "longitude"))
        return { error: "Latitude and longitude are required." };
      if (!Number.isFinite(lat) || lat < -90 || lat > 90)
        return { error: "Latitude must be between -90 and 90." };
      if (!Number.isFinite(lng) || lng < -180 || lng > 180)
        return { error: "Longitude must be between -180 and 180." };
      return { data: `geo:${lat},${lng}` };
    },
  },
  {
    id: "youtube",
    name: "YouTube",
    description: "Sends people to your channel or a video.",
    fields: [
      {
        key: "handle",
        label: "Channel or video link",
        placeholder: "@yourchannel or youtube.com/watch?v=…",
        type: "text",
        required: true,
        hint: "A @handle, a channel link, or a video link all work.",
      },
    ],
    defaults: { handle: "" },
    build: (v) => {
      const got = requireValue(v, "handle", "Channel or video link");
      if ("error" in got) return got;
      const value = got.value;
      if (value.startsWith("@")) return { data: `https://youtube.com/${value}` };
      if (/^(www\.)?(youtube\.com|youtu\.be)\//i.test(value)) return { data: normalizeUrl(value) };
      if (/^[a-z][a-z0-9+.-]*:/i.test(value)) return { data: normalizeUrl(value) };
      return { data: `https://youtube.com/${value.replace(/^\/+/, "")}` };
    },
  },
  {
    id: "instagram",
    name: "Instagram",
    description: "Grows your audience on Instagram.",
    fields: [
      {
        key: "handle",
        label: "Instagram handle",
        placeholder: "@yourhandle",
        type: "text",
        required: true,
      },
    ],
    defaults: { handle: "" },
    build: (v) => {
      const got = requireValue(v, "handle", "Instagram handle");
      if ("error" in got) return got;
      const handle = got.value
        .replace(/^@+/, "")
        .replace(/^(?:https?:\/\/)?(www\.)?instagram\.com\//i, "")
        .replace(/\/+$/, "");
      if (!handle || /[^A-Za-z0-9._]/.test(handle))
        return { error: "Enter a valid Instagram handle (letters, numbers, dots, underscores)." };
      return { data: `https://instagram.com/${handle}` };
    },
  },
  {
    id: "facebook",
    name: "Facebook",
    description: "Points scanners at your Facebook page.",
    fields: [
      {
        key: "handle",
        label: "Facebook page name",
        placeholder: "yourbusinesspage",
        type: "text",
        required: true,
      },
    ],
    defaults: { handle: "" },
    build: (v) => {
      const got = requireValue(v, "handle", "Facebook page name");
      if ("error" in got) return got;
      const handle = got.value
        .replace(/^(?:https?:\/\/)?(www\.)?facebook\.com\//i, "")
        .replace(/\/+$/, "");
      if (!handle || /[^A-Za-z0-9._-]/.test(handle))
        return { error: "Enter a valid Facebook page name." };
      return { data: `https://facebook.com/${handle}` };
    },
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    description: "Connects people with you or your company.",
    fields: [
      {
        key: "handle",
        label: "Profile or company link",
        placeholder: "linkedin.com/in/yourname",
        type: "text",
        required: true,
        hint: "A full link, or just your /in/ or /company/ name.",
      },
    ],
    defaults: { handle: "" },
    build: (v) => {
      const got = requireValue(v, "handle", "Profile or company link");
      if ("error" in got) return got;
      const value = got.value
        .replace(/^(?:https?:\/\/)?(www\.)?linkedin\.com\//i, "")
        .replace(/^\/+/, "")
        .replace(/\/+$/, "");
      if (!value || /[^A-Za-z0-9._%/-]/.test(value))
        return { error: "Enter a valid LinkedIn profile or company name." };
      if (/^(in|company|profile)\//i.test(value)) return { data: `https://linkedin.com/${value}` };
      return { data: `https://linkedin.com/in/${value}` };
    },
  },
  {
    id: "upi",
    name: "UPI Payment",
    description: "Any UPI app opens a payment to your ID.",
    fields: [
      {
        key: "upiId",
        label: "UPI ID",
        placeholder: "yourname@okhdfcbank",
        type: "text",
        required: true,
        half: true,
      },
      {
        key: "payeeName",
        label: "Recipient name",
        placeholder: "Your Name",
        type: "text",
        required: true,
        half: true,
      },
      {
        key: "amount",
        label: "Amount in ₹ (optional)",
        placeholder: "199",
        type: "number",
        hint: "Leave empty to let the payer decide.",
      },
    ],
    defaults: { upiId: "", payeeName: "", amount: "" },
    build: (v) => {
      const upi = requireValue(v, "upiId", "UPI ID");
      if ("error" in upi) return upi;
      if (!/^[\w.-]{2,}@[a-zA-Z]{2,}$/.test(upi.value)) {
        return { error: "Enter a valid UPI ID like name@bank." };
      }
      const name = requireValue(v, "payeeName", "Recipient name");
      if ("error" in name) return name;
      const amount = str(v, "amount");
      if (
        amount &&
        (!/^\d+(\.\d{1,2})?$/.test(amount) ||
          !Number.isFinite(Number(amount)) ||
          Number(amount) <= 0)
      ) {
        return { error: "Amount must be a positive number with at most two decimal places." };
      }
      const params = new URLSearchParams({ pa: upi.value, pn: name.value, cu: "INR" });
      if (amount) params.set("am", amount);
      return { data: `upi://pay?${params.toString()}` };
    },
  },
];

export function getContentType(id: ContentTypeId): ContentTypeDef {
  return CONTENT_TYPES.find((t) => t.id === id) ?? CONTENT_TYPES[0]!;
}

/** Builds the payload, or null when the input is not ready yet. */
export function buildContentPayload(
  typeId: ContentTypeId,
  values: Record<string, string>,
): { data: string } | { error: string } {
  return getContentType(typeId).build(values);
}
