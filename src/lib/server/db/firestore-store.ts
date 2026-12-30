import type { Category, CategoryDraft } from '#types/category.type';

import type { AccountStore, CategoryPatch, CategoryStore } from './store';

import {
  getAllowedAccountsCollection,
  getCategoriesCollection,
  getFirestoreDb,
} from './firebase';

function hydrateCategory(
  id: string,
  data: CategoryDraft | undefined,
): Category | undefined {
  if (!data) {
    return undefined;
  }
  return {
    id,
    ...data,
  } as Category;
}

export const firestoreCategoryStore: CategoryStore = {
  async create(data) {
    const doc = await getCategoriesCollection().add(data);
    return doc.id;
  },

  async findByTournament(tournament) {
    const snapshot = await getCategoriesCollection()
      .where('tournament', '==', tournament)
      .get();

    if (snapshot.empty) {
      return [];
    }

    return snapshot.docs
      .map(doc => hydrateCategory(doc.id, doc.data()))
      .filter((category): category is Category => category !== undefined);
  },

  async findEndedByTournament(tournament) {
    const snapshot = await getCategoriesCollection()
      .where('tournament', '==', tournament)
      .where('currentMatch', '==', null)
      .get();

    if (snapshot.empty) {
      return [];
    }

    return snapshot.docs
      .map(doc => hydrateCategory(doc.id, doc.data()))
      .filter((category): category is Category => category !== undefined);
  },

  async getById(id) {
    const snapshot = await getCategoriesCollection().doc(id).get();
    if (!snapshot.exists) {
      return undefined;
    }
    return hydrateCategory(snapshot.id, snapshot.data());
  },

  async runTransaction(fn) {
    const categoriesCollection = getCategoriesCollection();
    const db = getFirestoreDb();

    return db.runTransaction(async (transaction) => {
      return fn({
        async get(id) {
          const snapshot = await transaction.get(categoriesCollection.doc(id));
          if (!snapshot.exists) {
            return undefined;
          }
          return hydrateCategory(snapshot.id, snapshot.data());
        },
        set(id, data) {
          transaction.set(categoriesCollection.doc(id), data);
        },
        update(id, data: CategoryPatch) {
          transaction.update(
            categoriesCollection.doc(id),
            data as FirebaseFirestore.UpdateData<CategoryDraft>,
          );
        },
      });
    });
  },
};

export const firestoreAccountStore: AccountStore = {
  async isEmailEnabled(email) {
    const snapshot = await getAllowedAccountsCollection()
      .where('email', '==', email)
      .where('enabled', '==', true)
      .get();

    return !snapshot.empty;
  },
};
