import http from "node:http";

export type SentEmail = {
  from: string;
  to: string[];
  subject: string;
  html: string;
  reply_to?: string | string[];
};

const PORT = 4010;
export const FAKE_RESEND_URL = `http://127.0.0.1:${PORT}`;

/**
 * A stand-in for api.resend.com. The app under test talks to it through
 * RESEND_BASE_URL, so no email ever leaves the machine.
 */
export function startFakeResend(): Promise<() => Promise<void>> {
  let sent: SentEmail[] = [];
  let failing = new Set<string>();

  const server = http.createServer((req, res) => {
    const chunks: Buffer[] = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => {
      const raw = Buffer.concat(chunks).toString("utf8");
      const body = raw ? JSON.parse(raw) : {};
      const reply = (status: number, json: unknown) => {
        res.writeHead(status, { "content-type": "application/json" });
        res.end(JSON.stringify(json));
      };

      if (req.method === "POST" && req.url === "/emails") {
        const to: string[] = Array.isArray(body.to) ? body.to : [body.to];
        if (to.some((t) => failing.has(String(t).toLowerCase()))) {
          return reply(422, {
            name: "validation_error",
            message: "Fake Resend failure",
            statusCode: 422,
          });
        }
        sent.push({ ...body, to });
        return reply(200, { id: `fake-${sent.length}` });
      }
      if (req.method === "GET" && req.url === "/_sent") return reply(200, sent);
      if (req.method === "DELETE" && req.url === "/_sent") {
        sent = [];
        failing = new Set();
        return reply(200, { ok: true });
      }
      if (req.method === "POST" && req.url === "/_fail") {
        for (const address of body.addresses ?? [])
          failing.add(String(address).toLowerCase());
        return reply(200, { ok: true });
      }
      reply(404, { message: "not found" });
    });
  });

  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(PORT, "127.0.0.1", () =>
      resolve(() => new Promise<void>((done) => server.close(() => done())))
    );
  });
}

export const outbox = {
  async all(): Promise<SentEmail[]> {
    return (await fetch(`${FAKE_RESEND_URL}/_sent`)).json();
  },
  async to(address: string): Promise<SentEmail[]> {
    const wanted = address.toLowerCase();
    return (await this.all()).filter((e) =>
      e.to.some((t) => t.toLowerCase() === wanted)
    );
  },
  async clear() {
    await fetch(`${FAKE_RESEND_URL}/_sent`, { method: "DELETE" });
  },
  async failFor(...addresses: string[]) {
    await fetch(`${FAKE_RESEND_URL}/_fail`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ addresses }),
    });
  },
};
