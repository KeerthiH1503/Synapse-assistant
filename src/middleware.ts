
import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;
    const idToken = cookies().get('firebaseIdToken')?.value;

    // Define public paths that do not require authentication.
    const publicPaths = ['/login', '/signup', '/copyright'];
    
    // Check if the current path is a public one.
    const isPublicPath = publicPaths.some(path => pathname === path);
    
    // If the user is not authenticated and is trying to access a protected page,
    // redirect them to the login page.
    if (!idToken && !isPublicPath) {
        return NextResponse.redirect(new URL('/login', request.url));
    }

    // If the user is authenticated and tries to access a public page like login or signup,
    // redirect them to the home page.
    if (idToken && isPublicPath && (pathname === '/login' || pathname === '/signup')) {
        return NextResponse.redirect(new URL('/', request.url));
    }
    
    // Clone the request headers to add the Authorization header for server-side actions.
    const requestHeaders = new Headers(request.headers);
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

// The middleware is configured to run on all paths except for static assets and API routes.
export const config = {
    matcher: [
      /*
       * Match all request paths except for the ones starting with:
       * - api (API routes)
       * - _next/static (static files)
       * - _next/image (image optimization files)
       * - favicon.ico (favicon file)
       */
      '/((?!api|_next/static|_next/image|favicon.ico).*)',
    ],
};
