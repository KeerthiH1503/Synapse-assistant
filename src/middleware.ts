
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import admin from '@/lib/firebase-admin';

async function verifyToken(token: string) {
  if (!token) return null;
  try {
    const decodedToken = await admin.auth().verifyIdToken(token);
    return decodedToken;
  } catch (error: any) {
    if (error.code === 'auth/id-token-expired') {
      console.log('Firebase ID token has expired.');
    } else {
      console.error('Firebase token verification error:', error.message);
    }
    return null;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const idToken = request.cookies.get('firebaseIdToken')?.value;

  const publicPaths = ['/login', '/signup', '/copyright'];
  const isPublicPath = publicPaths.some(path => pathname.startsWith(path));

  const userPayload = await verifyToken(idToken || '');

  if (userPayload) {
    if (pathname === '/login' || pathname === '/signup') {
      return NextResponse.redirect(new URL('/', request.url));
    }
  } else {
    // Exclude public API routes from redirection
    const isPublicApiRoute = pathname.startsWith('/api/feedback'); // Feedback is public
    if (isPublicPath || isPublicApiRoute) {
      return NextResponse.next();
    }
    
    // For non-public API routes, return a JSON error
    if (pathname.startsWith('/api/')) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    // For all other non-public pages, redirect to login
    return NextResponse.redirect(new URL('/login', request.url));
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
