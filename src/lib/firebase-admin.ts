
import * as admin from 'firebase-admin';

// This function ensures that the Firebase Admin SDK is initialized
// only once, and returns a ready-to-use Firestore instance.
export function getFirestoreAdmin() {
  if (!admin.apps.length) {
    try {
      admin.initializeApp();
    } catch (error: any) {
      console.error('Firebase admin initialization error', error.stack);
    }
  }
  return admin.firestore();
}
