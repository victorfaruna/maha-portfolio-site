'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { loginAction } from '@/app/actions/auth';
import { submitLoginRequest, type LoginState } from '@/lib/login-request';
import styles from '../dashboard.module.css';

const handleLogin = (previousState: LoginState, formData: FormData) =>
  submitLoginRequest(loginAction, previousState, formData);

export default function LoginPage() {
  const [state, action, isPending] = useActionState<LoginState, FormData>(handleLogin, undefined);

  return (
    <main className={styles.login}>
      <section className={styles.loginBrand} aria-label="Maha Jouini content studio">
        <Link href="/" className={styles.loginWordmark}>Maha Jouini</Link>
        <div className={styles.loginIntroduction}>
          <p className={styles.eyebrow}>Content studio</p>
          <h1>A space for<br />your ideas.</h1>
          <p>Research, perspectives, and conversations.<br />Bring your work together in one place.</p>
          <div className={styles.loginBrandRule} />
          <p className={styles.loginBrandNote}>Responsible AI. African leadership.<br />Human-centered change.</p>
        </div>
        <span className={styles.loginBrandFooter}>Maha Jouini · Website administration</span>
      </section>
      <section className={styles.loginPanel}>
        <div className={styles.loginFormWrap}>
          <p className={styles.eyebrow}>Administrator access</p>
          <h2>Welcome back.</h2>
          <p className={styles.loginDescription}>Sign in to manage your website content.</p>
          <form action={action} className={styles.loginForm} aria-busy={isPending}>
            <div><label htmlFor="email">Email address</label><input id="email" name="email" type="email" autoComplete="email" required placeholder="hello@mahajouini.net" /></div>
            <div><label htmlFor="password">Password</label><input id="password" name="password" type="password" autoComplete="current-password" required placeholder="Enter your password" /></div>
            {state?.error && <p role="alert" className={styles.errorNotice}>{state.error === '{}' ? 'Invalid email or password.' : state.error}</p>}
            <button type="submit" disabled={isPending} className={styles.primaryButton}>{isPending ? 'Signing in...' : 'Sign in'}</button>
          </form>
          <p className={styles.loginPrivacy}>Private workspace. Access is limited to authorized administrators.</p>
          <Link href="/" className={styles.loginBack}>Return to website</Link>
        </div>
        <p className={styles.loginPanelFooter}>Maha Jouini / Content management</p>
      </section>
    </main>
  );
}
