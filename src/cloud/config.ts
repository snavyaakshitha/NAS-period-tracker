// Firebase web config for the "Monthlies" Firebase project.
// These values identify the project; they are not secrets. Access to data is
// controlled by sign-in plus the Firestore rules in /firestore.rules.
// Fill these in from Firebase console → Project settings → Your apps → (iOS or Web app) → Config.
export const firebaseConfig = {
  apiKey: '',
  authDomain: '',
  projectId: '',
  storageBucket: '',
  messagingSenderId: '',
  appId: '',
};

export const cloudConfigured = !!(firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId);
