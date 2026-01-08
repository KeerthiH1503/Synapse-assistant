import bcrypt from "bcryptjs";
import { db } from "@/lib/db";

export async function POST(req) {
  const { name, email, password } = await req.json();
  const hash = await bcrypt.hash(password, 10);

  await db.query(
    "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
    [name, email, hash]
  );

  return Response.json({ success: true });
}