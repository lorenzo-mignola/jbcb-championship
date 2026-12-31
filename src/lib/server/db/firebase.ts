import type { ServiceAccount } from 'firebase-admin/app';
import type { CollectionReference, Firestore } from 'firebase-admin/firestore';

import { FIREBASE_SERVICE_ACCOUNT } from '$app/env/private';
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

import type { AccessAccount } from '#types/account.type';
import type { CategoryDraft } from '#types/category.type';

export const CATEGORIES_COLLECTION = 'categories';
export const ALLOWED_ACCOUNTS_COLLECTION = 'allowed_accounts';
export const USERS_COLLECTION = 'users';

function parseServiceAccount(): ServiceAccount | null {
  if (!FIREBASE_SERVICE_ACCOUNT?.trim()) {
    return null;
  }
  try {
    const parsed = JSON.parse(FIREBASE_SERVICE_ACCOUNT) as ServiceAccount;
    if (parsed && typeof parsed === 'object' && 'project_id' in parsed) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

const categoryConverter = {
  fromFirestore: (snap: FirebaseFirestore.QueryDocumentSnapshot) =>
    snap.data() as CategoryDraft,
  toFirestore: (data: CategoryDraft) => data,
};

const accessAccountConverter = {
  fromFirestore: (snap: FirebaseFirestore.QueryDocumentSnapshot) =>
    snap.data() as AccessAccount,
  toFirestore: (data: AccessAccount) => data,
};

let firestoreInstance: Firestore | undefined;

export function getFirestoreDb(): Firestore {
  if (!firestoreInstance) {
    if (getApps().length === 0) {
      const serviceAccount = parseServiceAccount();
      if (serviceAccount) {
        initializeApp({
          credential: cert(serviceAccount),
        });
      } else {
        initializeApp({ projectId: 'jbcb-championship' });
      }
    }

    firestoreInstance = getFirestore();
    try {
      firestoreInstance.settings({ ignoreUndefinedProperties: true });
    } catch {
      // Settings may already be locked if Firestore was initialized previously (e.g., during HMR)
    }
  }

  return firestoreInstance;
}

export function getCategoriesCollection(): CollectionReference<CategoryDraft> {
  return getFirestoreDb()
    .collection(CATEGORIES_COLLECTION)
    .withConverter(categoryConverter);
}

export function getAllowedAccountsCollection(): CollectionReference<AccessAccount> {
  return getFirestoreDb()
    .collection(ALLOWED_ACCOUNTS_COLLECTION)
    .withConverter(accessAccountConverter);
}

export function getUsersCollection(): CollectionReference<FirebaseFirestore.DocumentData> {
  return getFirestoreDb().collection(USERS_COLLECTION);
}
