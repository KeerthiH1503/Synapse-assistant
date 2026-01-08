
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const idToken = request.cookies.get('firebaseIdToken')?.value;

  const isPublicPath = pathname === '/login' || pathname === '/signup' || pathname === '/copyright';

  // If the user is logged in (has a token)
  if (idToken) {
    // If they try to access a public-only path like login, redirect to home
    if (isPublicPath) {
      return NextResponse.redirect(new URL('/', request.url));
    }
    // Otherwise, allow them to proceed to the requested page
    return NextResponse.next();
  }

  // If the user is not logged in and not accessing a public path, redirect to login
  if (!isPublicPath) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // If the user is not logged in but is accessing a public path, allow them
  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - api (API routes)
     */
    '/((?!_next/static|_next/image|favicon.ico|api/).*)',
  ],
};
