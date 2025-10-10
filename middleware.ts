
import { NextRequest, NextResponse } from 'next/server';
import { auth } from 'firebase-admin';
import { cookies } from 'next/headers';
import admin from '@/lib/firebase-admin'; // Ensure this path is correct

async function verifyToken(idToken: string) {
    try {
        await auth().verifyIdToken(idToken);
        return true;
    } catch (error) {
        return false;
    }
}

export async function middleware(request: NextRequest) {
    const idToken = cookies().get('firebaseIdToken')?.value;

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
