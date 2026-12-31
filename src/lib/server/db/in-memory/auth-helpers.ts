import type { AuthUserLookup, AuthUserProfile, SessionRevoker } from '../store';

export function createInMemoryAuthUserLookup(
  users: AuthUserProfile[] = [],
): AuthUserLookup {
  const byId = new Map<string, AuthUserProfile>(
    users.map(user => [
      user.id,
      structuredClone(user),
    ]),
  );

  return {
    async findByIds(userIds: string[]): Promise<Map<string, AuthUserProfile>> {
      const result = new Map<string, AuthUserProfile>();
      for (const id of userIds) {
        const user = byId.get(id);
        if (user) {
          result.set(id, structuredClone(user));
        }
      }
      return result;
    },
  };
}

export interface InMemorySessionRevoker extends SessionRevoker {
  readonly revokedUserIds: string[];
}

export function createInMemorySessionRevoker(): InMemorySessionRevoker {
  const revokedUserIds: string[] = [];

  return {
    async revokeAllForUser(userId: string): Promise<void> {
      revokedUserIds.push(userId);
    },
    get revokedUserIds() {
      return [...revokedUserIds];
    },
  };
}
