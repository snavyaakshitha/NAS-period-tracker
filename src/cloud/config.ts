// Firebase web config for the "Monthlies" Firebase project.
// These values identify the project; they are not secrets. Access to data is
// controlled by sign-in plus the Firestore rules in /firestore.rules.
// From Firebase console → Project settings → Your apps → Web app ("Monthlies").
export const firebaseConfig = {
  apiKey: 'AIzaSyCHrjHdeKTW9eu6LsGeE56ZWSPVY9eBr3g',
  authDomain: 'monthlies-project-tracker.firebaseapp.com',
  projectId: 'monthlies-project-tracker',
  storageBucket: 'monthlies-project-tracker.firebasestorage.app',
  messagingSenderId: '632628006899',
  appId: '1:632628006899:web:ba359dd7a8c3fd75f24c86',
};

export const cloudConfigured = !!(firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId);
