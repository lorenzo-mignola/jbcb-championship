import { building } from '$app/env';
import {
  BETTER_AUTH_SECRET,
  BETTER_AUTH_URL,
  GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET,
} from '$app/env/private';
import { betterAuth } from 'better-auth';
import { firestoreAdapter } from 'better-auth-firestore';

import type { SessionRevoker } from './db/store';

import {
  handleSessionCreateBefore,
  handleUserCreateAfter,
  handleUserCreateBefore,
} from './accounts';
import { getFirestoreDb } from './db/firebase';

export const auth = betterAuth({
  baseURL: BETTER_AUTH_URL,
  database: firestoreAdapter({
    firestore: getFirestoreDb(),
    namingStrategy: 'default',
  }),
  databaseHooks: {
    session: {
      create: {
        async before(session, ctx) {
          const user = ctx
            ? await ctx.context.internalAdapter.findUserById(session.userId)
            : null;
          await handleSessionCreateBefore({
            email: user?.email,
            userId: session.userId,
          });
        },
      },
    },
    user: {
      create: {
        async after(user) {
          await handleUserCreateAfter({
            email: user.email,
            id: user.id,
          });
        },
        async before(user) {
          await handleUserCreateBefore(user.email);
        },
      },
    },
  },
  rateLimit: {
    enabled: true,
    storage: 'database',
  },
  // SvelteKit imports server modules during build analysis when secrets may be unset
  secret: BETTER_AUTH_SECRET
    || (building ? 'build-time-placeholder-secret-not-for-runtime' : undefined),
  socialProviders: {
    google: {
      clientId: GOOGLE_CLIENT_ID,
      clientSecret: GOOGLE_CLIENT_SECRET,
      prompt: 'select_account',
    },
  },
});

export const betterAuthSessionRevoker: SessionRevoker = {
  async revokeAllForUser(userId: string): Promise<void> {
    const context = await auth.$context;
    await context.internalAdapter.deleteUserSessions(userId);
  },
};
