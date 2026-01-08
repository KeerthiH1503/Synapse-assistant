import bcrypt from "bcryptjs";
import { db } from "@/lib/db";

export async function POST(req) {
  const { email, password } = await req.json();

  const [rows] = await db.query(
    "SELECT * FROM users WHERE email=?",
    [email]
  );

  if (rows.length === 0) {
    return Response.json({ success: false });
  }

  const ok = await bcrypt.compare(password, rows[0].password);
  if (!ok) {
    return Response.json({ success: false });
  }

  await db.query(
    "INSERT INTO logins (user_id) VALUES (?)",
    [rows[0].id]
  );

  return Response.json({ success: true, user_id: rows[0].id });
}