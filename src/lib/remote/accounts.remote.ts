import {
  approveAccount,
  cancelPreauthorization,
  preauthorizeEmail,
  reenableAccount,
  rejectAccount,
  revokeAccount,
  setAccountRole,
} from '#server/accounts';
import { betterAuthSessionRevoker } from '#server/auth';
import { adminCommand } from '#server/rpc';
import {
  AccountEmailInputSchema,
  SetAccountRoleInputSchema,
} from '#types/remote-inputs';

export const approveAccountCommand = adminCommand(
  AccountEmailInputSchema,
  async ({ email }, { user }) => approveAccount(email, user.id),
);

export const rejectAccountCommand = adminCommand(
  AccountEmailInputSchema,
  async ({ email }, { user }) =>
    rejectAccount(email, user.id, { sessionRevoker: betterAuthSessionRevoker }),
);

export const revokeAccountCommand = adminCommand(
  AccountEmailInputSchema,
  async ({ email }, { user }) =>
    revokeAccount(email, user.id, { sessionRevoker: betterAuthSessionRevoker }),
);

export const reenableAccountCommand = adminCommand(
  AccountEmailInputSchema,
  async ({ email }, { user }) => reenableAccount(email, user.id),
);

export const setAccountRoleCommand = adminCommand(
  SetAccountRoleInputSchema,
  async ({ email, role }, { user }) => setAccountRole(email, role, user.id),
);

export const preauthorizeEmailCommand = adminCommand(
  AccountEmailInputSchema,
  async ({ email }, { user }) => preauthorizeEmail(email, user.id),
);

export const cancelPreauthorizationCommand = adminCommand(
  AccountEmailInputSchema,
  async ({ email }) => cancelPreauthorization(email),
);
