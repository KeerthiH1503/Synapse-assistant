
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
    if (pathname === '/login' || pathname === '/signup') {
      return NextResponse.redirect(new URL('/', request.url));
    }
  } else {
    // Exclude API routes intended to be public from redirection
    const isPublicApiRoute = pathname.startsWith('/api/auth/login') || pathname.startsWith('/api/register') || pathname.startsWith('/api/feedback');
    if (!isPublicPath && !isPublicApiRoute && pathname.startsWith('/api/')) {
        // For other API routes, you might want to return a JSON error
        if (pathname.startsWith('/api/')) {
             return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }
    }

    if (!isPublicPath && !pathname.startsWith('/api/')) {
       return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};
