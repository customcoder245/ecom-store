import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/lib/db/drizzle/connection";

const subscribeSchema = z.object({
  email: z.string().trim().toLowerCase().email("Please enter a valid email address.").max(320),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = subscribeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid email address." },
      { status: 400 },
    );
  }

  const { email } = parsed.data;

  try {
    await db.execute(sql`
      insert into app_private.newsletter_subscribers (email)
      values (${email})
      on conflict (email) do nothing
    `);
    return NextResponse.json({ ok: true, email }, { status: 201 });
  } catch (error) {
    console.error("[newsletter] failed to subscribe:", error);
    return NextResponse.json(
      { error: "Could not save your email right now. Please try again." },
      { status: 500 },
    );
  }
}
