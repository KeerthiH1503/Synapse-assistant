
import { query } from "@/lib/db";
import { NextResponse } from 'next/server';
import { jwtVerify } from 'jose';
import { cookies } from 'next/headers';

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'your-super-secret-key-change-this');

async function verifyToken(token) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload;
  } catch (error) {
    return null;
  }
}

// GET handler to fetch profile
export async function GET(req) {
  const sessionToken = cookies().get('session')?.value;
  const userPayload = await verifyToken(sessionToken);

  if (!userPayload) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const users = await query('SELECT id, name, email, role, learningLevel, goals FROM users WHERE id = ?', [userPayload.userId]);
    if (users.length === 0) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }
    return NextResponse.json(users[0]);
  } catch (error) {
    console.error('Profile fetch error:', error);
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}

// POST handler to update profile
export async function POST(req) {
  const sessionToken = cookies().get('session')?.value;
  const userPayload = await verifyToken(sessionToken);

  if (!userPayload) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { name, role, learningLevel, goals } = await req.json();

    // Basic validation
    if (!name) {
      return NextResponse.json({ error: 'Name is required.' }, { status: 400 });
    }

    await query(
      "UPDATE users SET name = ?, role = ?, learningLevel = ?, goals = ? WHERE id = ?",
      [name, role, learningLevel, goals, userPayload.userId]
    );

    return NextResponse.json({ success: true, message: 'Profile updated successfully.' });

  } catch (error) {
    console.error('Profile update error:', error);
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}
