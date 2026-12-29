import type { CategoryDraft } from '#server/categories';
import type { Category } from '#types/category.type';

import type { AccountStore, CategoryPatch, CategoryStore } from './store';

async function loadFirebase() {
  return import('./firebase');
}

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
    const { categoriesCollection } = await loadFirebase();
    const doc = await categoriesCollection.add(data);
    return doc.id;
  },

  async findByTournament(tournament) {
    const { categoriesCollection } = await loadFirebase();
    const snapshot = await categoriesCollection
      .where('tournament', '==', tournament)
      .get();

    if (snapshot.empty) {
      return [];
    }

    return snapshot.docs.map(
      doc => ({
        id: doc.id,
        ...doc.data(),
      }) as Category,
    );
  },

  async findEndedByTournament(tournament) {
    const { categoriesCollection } = await loadFirebase();
    const snapshot = await categoriesCollection
      .where('tournament', '==', tournament)
      .where('currentMatch', '==', null)
      .get();

    if (snapshot.empty) {
      return [];
    }

    return snapshot.docs.map(
      doc => ({
        id: doc.id,
        ...doc.data(),
      }) as Category,
    );
  },

  async getById(id) {
    const { categoriesCollection } = await loadFirebase();
    const snapshot = await categoriesCollection.doc(id).get();
    if (!snapshot.exists) {
      return undefined;
    }
    return hydrateCategory(snapshot.id, snapshot.data());
  },

  async runTransaction(fn) {
    const { categoriesCollection, db } = await loadFirebase();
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
    const { allowedAccountCollection } = await loadFirebase();
    const snapshot = await allowedAccountCollection
      .where('email', '==', email)
      .where('enabled', '==', true)
      .get();

    return !snapshot.empty;
  },
};
