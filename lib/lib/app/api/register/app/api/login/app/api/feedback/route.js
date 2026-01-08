import { db } from "@/lib/db";

export async function POST(req) {
  const { user_id, message } = await req.json();

  await db.query(
    "INSERT INTO feedback (user_id, message) VALUES (?, ?)",
    [user_id, message]
  );

  return Response.json({ success: true });
}
