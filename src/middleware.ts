
import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;
    const idToken = cookies().get('firebaseIdToken')?.value;

    // Pages that can be accessed without authentication
    const publicPaths = ['/login', '/signup', '/copyright'];
    
    // If the user is not authenticated and trying to access a protected page
    if (!idToken && !publicPaths.includes(pathname)) {
        return NextResponse.redirect(new URL('/login', request.url));
    }

    // If the user is authenticated and tries to access login or signup
    if (idToken && (pathname === '/login' || pathname === '/signup')) {
        return NextResponse.redirect(new URL('/', request.url));
    }
    
    // Add Authorization header for server-side actions
    const requestHeaders = new Headers(request.headers);
    if (idToken) {
       requestHeaders.set('Authorization', `Bearer ${idToken}`);
    }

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
