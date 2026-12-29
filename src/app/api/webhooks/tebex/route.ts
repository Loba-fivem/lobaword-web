import { createHash, createHmac, timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";

function getWebhookSecret() {
  return (
    process.env.TEBEX_WEBHOOK_SECRET?.trim() ||
    process.env.TEBEX_SECRET_KEY?.trim() ||
    ""
  );
}

function verifySignature(
  rawBody: string,
  signature: string | null,
  secret: string,
) {
  if (!signature || !secret) return false;

  const bodyHash = createHash("sha256").update(rawBody, "utf8").digest("hex");
  const expected = createHmac("sha256", secret).update(bodyHash).digest("hex");

  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export async function POST(request: Request) {
  const secret = getWebhookSecret();
  if (!secret) {
    return NextResponse.json(
      { error: "TEBEX_WEBHOOK_SECRET no configurado" },
      { status: 500 },
    );
  }

  const rawBody = await request.text();
  const signature = request.headers.get("x-signature");

  if (!verifySignature(rawBody, signature, secret)) {
    return NextResponse.json({ error: "Firma inválida" }, { status: 401 });
  }

  let payload: { id?: string; type?: string; subject?: unknown };
  try {
    payload = JSON.parse(rawBody) as {
      id?: string;
      type?: string;
      subject?: unknown;
    };
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }

  if (payload.type === "validation.webhook") {
    return NextResponse.json({ id: payload.id });
  }

  console.log("[tebex-webhook]", payload.type, payload.id);
  return NextResponse.json({ ok: true });
}
