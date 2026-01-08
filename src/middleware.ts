
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'your-super-secret-key-change-this');

async function verifyToken(token) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload;
  } catch (error) {
    console.error('JWT Verification Error:', error.message);
    return null;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sessionToken = request.cookies.get('session')?.value;

  const publicPaths = ['/login', '/signup', '/copyright'];
  const isPublicPath = publicPaths.some(path => pathname.startsWith(path));

  const userPayload = await verifyToken(sessionToken);

  if (userPayload) {
    // If user is logged in and tries to access login/signup, redirect to home
    if (pathname === '/login' || pathname === '/signup') {
      return NextResponse.redirect(new URL('/', request.url));
    }
  } else {
    // If user is not logged in and tries to access a private path, redirect to login
    if (!isPublicPath && !pathname.startsWith('/api/')) {
       return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  // Allow the request to proceed
  return NextResponse.next();
}

// The middleware is configured to run on all paths except for static assets
// and the internal API routes that should be public (login, register).
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - API routes for authentication and public feedback
     */
    '/((?!_next/static|_next/image|favicon.ico|api/auth/login|api/register|api/feedback).*)',
  ],
};
