
import { query } from "@/lib/db";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const { name, email, feedback } = await req.json();

    // Basic validation
    if (!name || !email || !feedback) {
      return NextResponse.json({ error: 'Missing required fields.' }, { status: 400 });
    }

    await query(
      "INSERT INTO feedback (name, email, feedback, submittedAt) VALUES (?, ?, ?, ?)",
      [name, email, feedback, new Date()]
    );

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    console.error('Feedback submission error:', error);
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}
