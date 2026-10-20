export type SentEmail = {
  from: string;
  to: string | string[];
  subject: string;
  react?: unknown;
  replyTo?: string | string[];
};

type SendPayload = SentEmail & Record<string, unknown>;
type SendResult = {
  data: { id: string } | null;
  error: { message: string; name: string } | null;
};

export const sentEmails: SentEmail[] = [];

let failAddresses = new Set<string>();
let throwAddresses = new Set<string>();
let failEverything = false;
let counter = 0;

const recipients = (to: string | string[]) => (Array.isArray(to) ? to : [to]);

export function resetEmails() {
  sentEmails.length = 0;
  failAddresses = new Set();
  throwAddresses = new Set();
  failEverything = false;
  counter = 0;
}

export function failFor(address: string) {
  failAddresses.add(address.toLowerCase());
}

export function failAll() {
  failEverything = true;
}

export function throwFor(address: string) {
  throwAddresses.add(address.toLowerCase());
}

export function emailsTo(address: string) {
  const wanted = address.toLowerCase();
  return sentEmails.filter((e) =>
    recipients(e.to).some((r) => r.toLowerCase() === wanted)
  );
}

const failure = (): SendResult => ({
  data: null,
  error: { message: "Fake Resend failure", name: "application_error" },
});

export class Resend {
  constructor(public apiKey?: string) {}

  emails = {
    send: async (payload: SendPayload): Promise<SendResult> => {
      const to = recipients(payload.to).map((r) => r.toLowerCase());
      if (to.some((r) => throwAddresses.has(r))) {
        throw new Error("Fake Resend network error");
      }
      if (failEverything || to.some((r) => failAddresses.has(r))) {
        return failure();
      }
      sentEmails.push({
        from: payload.from,
        to: payload.to,
        subject: payload.subject,
        react: payload.react,
        replyTo: payload.replyTo,
      });
      counter += 1;
      return { data: { id: `fake_email_${counter}` }, error: null };
    },
  };
}
