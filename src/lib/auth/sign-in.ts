import { signIn } from './auth-client';

export async function signInWithGoogle() {
  await signIn.social({
    errorCallbackURL: '/access-status',
    newUserCallbackURL: '/',
    provider: 'google',
  });
}
