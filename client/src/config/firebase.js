import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  GithubAuthProvider,
  OAuthProvider,
  signInWithPopup,
  signOut,
  connectAuthEmulator,
  fetchSignInMethodsForEmail
} from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

let emulatorConnected = false;

export function isFirebaseClientConfigured() {
  return Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);
}

export function getFirebaseAuth() {
  if (!isFirebaseClientConfigured()) {
    throw new Error(
      'Firebase client config is missing. Set VITE_FIREBASE_API_KEY and VITE_FIREBASE_PROJECT_ID in client/.env.'
    );
  }
  const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
  const auth = getAuth(app);

  const emulatorUrl = import.meta.env.VITE_FIREBASE_AUTH_EMULATOR_URL;
  if (emulatorUrl && !emulatorConnected) {
    connectAuthEmulator(auth, emulatorUrl, { disableWarnings: true });
    emulatorConnected = true;
  }

  return auth;
}

export async function signInWithOAuthProvider(providerName) {
  const auth = getFirebaseAuth();
  let provider;

  if (providerName === 'google') {
    provider = new GoogleAuthProvider();
    provider.addScope('email');
    provider.addScope('profile');
  } else if (providerName === 'github') {
    provider = new GithubAuthProvider();
    provider.addScope('user:email');
  } else if (providerName === 'microsoft') {
    provider = new OAuthProvider('microsoft.com');
    provider.addScope('User.Read');
  } else {
    throw new Error(`Unsupported OAuth provider: ${providerName}`);
  }

  try {
    const credential = await signInWithPopup(auth, provider);
    const idToken = await credential.user.getIdToken();
    return {
      idToken,
      firebaseUser: credential.user
    };
  } catch (err) {
    if (err?.code === 'auth/account-exists-with-different-credential') {
      const email = err?.customData?.email;
      let existingText = 'another sign-in method (such as Google or Email/Password)';
      if (email) {
        try {
          const methods = await fetchSignInMethodsForEmail(auth, email);
          if (methods.length > 0) {
            existingText = methods.join(', ');
          }
        } catch {
          // ignore if email enumeration protection is enabled
        }
      }
      throw new Error(
        `An account already exists for ${email || 'this email'} using ${existingText}. Please sign in with that method instead.`
      );
    }
    if (err?.code === 'auth/popup-closed-by-user' || err?.code === 'auth/cancelled-popup-request') {
      throw new Error('Sign-in popup was closed before completing.');
    }
    throw err;
  }
}

export async function signOutFirebase() {
  if (!isFirebaseClientConfigured()) return;
  try {
    const auth = getFirebaseAuth();
    await signOut(auth);
  } catch {
    // Ignore sign-out errors if Firebase wasn't initialized
  }
}
