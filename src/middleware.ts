
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const idToken = request.cookies.get('firebaseIdToken')?.value;

  const publicPaths = ['/login', '/signup', '/copyright'];
  const isPublicPath = publicPaths.some(path => pathname === path);

  // If the user is not authenticated and is trying to access a private route,
  // redirect them to the login page.
  if (!idToken && !isPublicPath) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // If the user is authenticated and is trying to access a public auth route (like login/signup),
  // redirect them to the home page.
  if (idToken && (pathname === '/login' || pathname === '/signup')) {
    return NextResponse.redirect(new URL('/', request.url));
  }
  
  // Clone the request headers so we can modify them.
  const requestHeaders = new Headers(request.headers);

  // If a token exists, add it to the 'Authorization' header.
  // The server-side action will then be able to read this header.
  if (idToken) {
     requestHeaders.set('Authorization', `Bearer ${idToken}`);
  }

  // Allow the request to proceed with the potentially modified headers.
  return NextResponse.next({
    request: {
        headers: requestHeaders,
    },
  });
}

// The middleware is configured to run on all paths except for static assets.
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
