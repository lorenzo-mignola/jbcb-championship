/// <reference types="unplugin-icons/types/svelte" />

import type { Session, User } from 'better-auth';

import type { AccessAccount } from '#types/account.type';

declare global {
  namespace App {
    interface Locals {
      account?: AccessAccount | null;
      session?: Session;
      user?: User;
    }
  }
}

export {};
