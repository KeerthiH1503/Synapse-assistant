
import * as admin from 'firebase-admin';

if (!admin.apps.length) {
  try {
     // When hosted on App Hosting, the GOOGLE_APPLICATION_CREDENTIALS environment variable is
     // automatically populated. The Admin SDKs use this variable to initialize.
     admin.initializeApp();
  } catch (error: any) {
    console.error('Firebase admin initialization error', error.stack);
  }
}

export default admin;
