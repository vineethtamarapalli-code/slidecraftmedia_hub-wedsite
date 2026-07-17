import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  onSnapshot, 
  deleteDoc, 
  addDoc, 
  query, 
  orderBy,
  where
} from 'firebase/firestore';
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged, 
  signInAnonymously,
  User as FirebaseUser
} from 'firebase/auth';

// Firebase configuration from environment variables
const env = (import.meta as any).env || {};
const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY || "",
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || "",
  projectId: env.VITE_FIREBASE_PROJECT_ID || "",
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || "",
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID || "",
  appId: env.VITE_FIREBASE_APP_ID || ""
};

// Check if we have valid-looking config values (not empty and not placeholders)
const isConfigured = !!(
  firebaseConfig.apiKey && 
  firebaseConfig.projectId && 
  !firebaseConfig.apiKey.includes('YOUR_') &&
  !firebaseConfig.projectId.includes('YOUR_')
);

let app;
let db: any = null;
let auth: any = null;

if (isConfigured) {
  try {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    db = getFirestore(app);
    auth = getAuth(app);
    console.log("🔥 Firebase initialized successfully in Cloud mode!");
  } catch (error) {
    console.error("❌ Failed to initialize Firebase with provided config:", error);
  }
} else {
  console.log("ℹ️ Firebase running in local Sandbox/IndexedDB mode. Add VITE_FIREBASE_* env vars to connect to real Cloud Firestore.");
}

export { app, db, auth, isConfigured };

// Standardized collection list
export const COLLECTIONS = {
  PORTFOLIO: 'slidecraft_portfolio',
  INQUIRIES: 'slidecraft_inquiries',
  PROJECTS: 'slidecraft_projects',
  SETTINGS: 'slidecraft_global_settings',
  PARTNERS: 'slidecraft_partners',
  RATES: 'slidecraft_rates'
};

/**
 * Generic sync engine wrapper to support both Real Firebase Firestore 
 * and LocalStorage fallback seamlessly.
 */
export const syncService = {
  /**
   * Check connection status
   */
  isCloudConnected(): boolean {
    return isConfigured && db !== null;
  },

  /**
   * Save/set a specific document by custom ID
   */
  async saveDoc(collectionName: string, docId: string, data: any): Promise<void> {
    if (this.isCloudConnected()) {
      try {
        const docRef = doc(db, collectionName, docId);
        // Ensure we remove non-serializable properties or nested undefined values
        const cleanData = JSON.parse(JSON.stringify(data));
        await setDoc(docRef, {
          ...cleanData,
          _updatedAt: new Date().toISOString()
        }, { merge: true });
        console.log(`[Firebase] Saved doc ${docId} in collection ${collectionName}`);
      } catch (err) {
        console.error(`[Firebase] Error saving doc ${docId} in ${collectionName}:`, err);
        // Fallback write
        localStorage.setItem(`${collectionName}_doc_${docId}`, JSON.stringify(data));
      }
    } else {
      localStorage.setItem(`${collectionName}_doc_${docId}`, JSON.stringify(data));
    }
  },

  /**
   * Retrieve a specific document by custom ID
   */
  async getDoc(collectionName: string, docId: string): Promise<any | null> {
    if (this.isCloudConnected()) {
      try {
        const docRef = doc(db, collectionName, docId);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          return docSnap.data();
        }
        return null;
      } catch (err) {
        console.error(`[Firebase] Error getting doc ${docId} from ${collectionName}:`, err);
        const local = localStorage.getItem(`${collectionName}_doc_${docId}`);
        return local ? JSON.parse(local) : null;
      }
    } else {
      const local = localStorage.getItem(`${collectionName}_doc_${docId}`);
      return local ? JSON.parse(local) : null;
    }
  },

  /**
   * Fetch all documents from a collection
   */
  async fetchAll(collectionName: string): Promise<any[]> {
    if (this.isCloudConnected()) {
      try {
        const colRef = collection(db, collectionName);
        const querySnapshot = await getDocs(colRef);
        const list: any[] = [];
        querySnapshot.forEach((doc) => {
          list.push({ id: doc.id, ...doc.data() });
        });
        return list;
      } catch (err) {
        console.error(`[Firebase] Error fetching collection ${collectionName}:`, err);
        return [];
      }
    } else {
      return [];
    }
  },

  /**
   * Realtime sync listener
   */
  subscribeToCollection(collectionName: string, callback: (items: any[]) => void): () => void {
    if (this.isCloudConnected()) {
      try {
        const colRef = collection(db, collectionName);
        const unsubscribe = onSnapshot(colRef, (snapshot) => {
          const list: any[] = [];
          snapshot.forEach((doc) => {
            list.push({ id: doc.id, ...doc.data() });
          });
          callback(list);
        }, (error) => {
          console.error(`[Firebase] subscription error for ${collectionName}:`, error);
        });
        return unsubscribe;
      } catch (err) {
        console.error(`[Firebase] Failed to subscribe to ${collectionName}:`, err);
        return () => {};
      }
    }
    return () => {};
  },

  /**
   * Sync complete local dataset to Cloud (Initial upload utility)
   */
  async uploadLocalDataToCloud(): Promise<{ success: boolean; message: string }> {
    if (!this.isCloudConnected()) {
      return { success: false, message: "Firebase is not configured or offline." };
    }

    try {
      // 1. Portfolio
      const portfolioRaw = localStorage.getItem('slidecraft_portfolio');
      if (portfolioRaw) {
        const portfolio = JSON.parse(portfolioRaw);
        if (Array.isArray(portfolio)) {
          for (const item of portfolio) {
            if (item.id) {
              await this.saveDoc(COLLECTIONS.PORTFOLIO, String(item.id), item);
            }
          }
        }
      }

      // 2. Inquiries
      const inquiriesRaw = localStorage.getItem('slidecraft_inquiries');
      if (inquiriesRaw) {
        const inquiries = JSON.parse(inquiriesRaw);
        if (Array.isArray(inquiries)) {
          for (const item of inquiries) {
            if (item.id) {
              await this.saveDoc(COLLECTIONS.INQUIRIES, String(item.id), item);
            }
          }
        }
      }

      // 3. Projects
      const projectsRaw = localStorage.getItem('slidecraft_projects');
      if (projectsRaw) {
        const projects = JSON.parse(projectsRaw);
        if (Array.isArray(projects)) {
          for (const item of projects) {
            if (item.id) {
              await this.saveDoc(COLLECTIONS.PROJECTS, String(item.id), item);
            }
          }
        }
      }

      // 4. Global Settings
      const settingsRaw = localStorage.getItem('slidecraft_global_settings');
      if (settingsRaw) {
        const settings = JSON.parse(settingsRaw);
        await this.saveDoc(COLLECTIONS.SETTINGS, 'global_config', settings);
      }

      // 5. Rates
      const ratesRaw = localStorage.getItem('slidecraft_rates');
      if (ratesRaw) {
        const rates = JSON.parse(ratesRaw);
        await this.saveDoc(COLLECTIONS.RATES, 'pricing_rates', rates);
      }

      // 6. Partners
      const partnersRaw = localStorage.getItem('slidecraft_partners');
      if (partnersRaw) {
        const partners = JSON.parse(partnersRaw);
        if (Array.isArray(partners)) {
          for (const item of partners) {
            if (item.id) {
              await this.saveDoc(COLLECTIONS.PARTNERS, String(item.id), item);
            }
          }
        }
      }

      return { success: true, message: "Local sandbox dataset uploaded & merged into Cloud Firestore successfully!" };
    } catch (err: any) {
      console.error("[Firebase] Data upload error:", err);
      return { success: false, message: `Upload failed: ${err.message}` };
    }
  },

  /**
   * Sync complete dataset from Cloud to Local
   */
  async downloadCloudDataToLocal(): Promise<{ success: boolean; message: string }> {
    if (!this.isCloudConnected()) {
      return { success: false, message: "Firebase is not configured or offline." };
    }

    try {
      // 1. Portfolio
      const cloudPortfolio = await this.fetchAll(COLLECTIONS.PORTFOLIO);
      if (cloudPortfolio.length > 0) {
        localStorage.setItem('slidecraft_portfolio', JSON.stringify(cloudPortfolio));
        window.dispatchEvent(new Event('slidecraft_portfolio_updated'));
      }

      // 2. Inquiries
      const cloudInquiries = await this.fetchAll(COLLECTIONS.INQUIRIES);
      if (cloudInquiries.length > 0) {
        localStorage.setItem('slidecraft_inquiries', JSON.stringify(cloudInquiries));
        window.dispatchEvent(new Event('slidecraft_inquiries_updated'));
      }

      // 3. Projects
      const cloudProjects = await this.fetchAll(COLLECTIONS.PROJECTS);
      if (cloudProjects.length > 0) {
        localStorage.setItem('slidecraft_projects', JSON.stringify(cloudProjects));
        window.dispatchEvent(new Event('slidecraft_projects_updated'));
      }

      // 4. Global Settings
      const cloudSettings = await this.getDoc(COLLECTIONS.SETTINGS, 'global_config');
      if (cloudSettings) {
        localStorage.setItem('slidecraft_global_settings', JSON.stringify(cloudSettings));
        window.dispatchEvent(new Event('slidecraft_settings_updated'));
      }

      // 5. Rates
      const cloudRates = await this.getDoc(COLLECTIONS.RATES, 'pricing_rates');
      if (cloudRates) {
        localStorage.setItem('slidecraft_rates', JSON.stringify(cloudRates));
        window.dispatchEvent(new Event('slidecraft_rates_updated'));
      }

      // 6. Partners
      const cloudPartners = await this.fetchAll(COLLECTIONS.PARTNERS);
      if (cloudPartners.length > 0) {
        localStorage.setItem('slidecraft_partners', JSON.stringify(cloudPartners));
        window.dispatchEvent(new Event('slidecraft_partners_updated'));
      }

      return { success: true, message: "Downloaded & replaced local state with live Cloud Firestore records!" };
    } catch (err: any) {
      console.error("[Firebase] Data download error:", err);
      return { success: false, message: `Download failed: ${err.message}` };
    }
  }
};
