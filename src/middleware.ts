
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const idToken = request.cookies.get('firebaseIdToken')?.value;

  const publicPaths = ['/login', '/signup', '/copyright'];
  const isPublicPath = publicPaths.some(path => pathname.startsWith(path));

  // If the user has an auth token and tries to access login/signup, redirect to home
  if (idToken) {
    if (pathname === '/login' || pathname === '/signup') {
      return NextResponse.redirect(new URL('/', request.url));
    }
  } 
  // If the user has no token and is trying to access a protected page
  else {
    // Public paths are always allowed
    if (isPublicPath) {
      return NextResponse.next();
    }
    
    // For non-public pages, redirect to login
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
    '/((?!_next/static|_next/image|favicon.ico|api/).*)', // Exclude all API routes from middleware
  ],
};
