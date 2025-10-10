
import * as admin from 'firebase-admin';

// This function ensures that the Firebase Admin SDK is initialized
// only once, and returns a ready-to-use Firestore instance.
if (!admin.apps.length) {
  try {
     admin.initializeApp({
        credential: admin.credential.applicationDefault(),
     });
  } catch (error: any) {
    console.error('Firebase admin initialization error', error.stack);
  }
}

export default admin;
