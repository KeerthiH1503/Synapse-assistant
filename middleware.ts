
import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function middleware(request: NextRequest) {
    // 1. Get the token from the user's cookies.
    const idToken = cookies().get('firebaseIdToken')?.value;

    // 2. Clone the request headers so we can modify them.
    const requestHeaders = new Headers(request.headers);

    // 3. If a token exists, add it to the 'Authorization' header.
    // The server-side action will then be able to read this header.
    if (idToken) {
       requestHeaders.set('Authorization', `Bearer ${idToken}`);
    }

    // 4. Return the new request with the updated headers.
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
