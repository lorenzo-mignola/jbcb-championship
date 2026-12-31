import type { AccessAccount } from '#types/account.type';

import type { AccountStore, AuthUserLookup, AuthUserProfile } from '../store';

import {
  getAllowedAccountsCollection,
  getFirestoreDb,
  getUsersCollection,
} from '../firebase';

export const firestoreAccountStore: AccountStore = {
  async countByStatus(status) {
    const snapshot = await getAllowedAccountsCollection()
      .where('status', '==', status)
      .count()
      .get();

    return snapshot.data().count;
  },

  async findByEmail(normalizedEmail) {
    const snapshot = await getAllowedAccountsCollection()
      .doc(normalizedEmail)
      .get();

    if (!snapshot.exists) {
      return undefined;
    }
    return snapshot.data();
  },

  async findByUserId(userId) {
    const snapshot = await getAllowedAccountsCollection()
      .where('userId', '==', userId)
      .limit(1)
      .get();

    if (snapshot.empty) {
      return undefined;
    }
    return snapshot.docs[0]?.data();
  },

  async listAll() {
    const snapshot = await getAllowedAccountsCollection().get();
    if (snapshot.empty) {
      return [];
    }
    return snapshot.docs.map(doc => doc.data());
  },

  async runTransaction(fn) {
    const accountsCollection = getAllowedAccountsCollection();
    const db = getFirestoreDb();

    return db.runTransaction(async (transaction) => {
      return fn({
        async countActiveAdmins() {
          // Single-field equality filter avoids composite index requirements
          const snapshot = await transaction.get(
            accountsCollection.where('role', '==', 'admin'),
          );
          return snapshot.docs.filter(
            doc => doc.data().status === 'approved',
          ).length;
        },
        delete(normalizedEmail) {
          transaction.delete(accountsCollection.doc(normalizedEmail));
        },
        async getByEmail(normalizedEmail) {
          const snapshot = await transaction.get(
            accountsCollection.doc(normalizedEmail),
          );
          if (!snapshot.exists) {
            return undefined;
          }
          return snapshot.data();
        },
        set(normalizedEmail, data) {
          transaction.set(accountsCollection.doc(normalizedEmail), data);
        },
        update(normalizedEmail, data) {
          transaction.update(
            accountsCollection.doc(normalizedEmail),
            data as FirebaseFirestore.UpdateData<AccessAccount>,
          );
        },
      });
    });
  },
};

export const firestoreAuthUserLookup: AuthUserLookup = {
  async findByIds(userIds) {
    const uniqueIds = [
      ...new Set(userIds.filter(Boolean)),
    ];
    const profiles = new Map<string, AuthUserProfile>();
    if (uniqueIds.length === 0) {
      return profiles;
    }

    const db = getFirestoreDb();
    const usersCollection = getUsersCollection();
    const refs = uniqueIds.map(id => usersCollection.doc(id));
    const snapshots = await db.getAll(...refs);

    for (const snap of snapshots) {
      if (!snap.exists) {
        continue;
      }
      const data = snap.data();
      profiles.set(snap.id, {
        email: typeof data?.email === 'string'
          ? data.email
          : '',
        id: snap.id,
        image: typeof data?.image === 'string'
          ? data.image
          : null,
        name: typeof data?.name === 'string'
          ? data.name
          : null,
      });
    }

    return profiles;
  },
};
