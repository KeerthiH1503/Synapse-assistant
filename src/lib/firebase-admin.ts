import * as admin from 'firebase-admin';

// This function ensures that the Firebase Admin SDK is initialized
// only once, and returns a ready-to-use Firestore instance.
function getFirestoreAdmin() {
  if (!admin.apps.length) {
    try {
      admin.initializeApp();
    } catch (error: any) {
      console.error('Firebase admin initialization error', error.stack);
    }
  }
  return admin.firestore();
}

// Export the function to be used in server-side actions.
export const firestore = getFirestoreAdmin();
