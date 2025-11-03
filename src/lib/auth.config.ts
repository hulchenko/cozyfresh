import type { NextAuthConfig } from 'next-auth';
import Resend from 'next-auth/providers/resend';

const ADMIN_EMAIL = 'madebycozyfresh@gmail.com';

export const authConfig = {
  providers: [
    Resend({
      apiKey: process.env.RESEND_API_KEY,
      from: 'CozyFresh Admin <noreply@cozyfresh.ca>',
    }),
  ],
  pages: {
    signIn: '/admin/login',
    verifyRequest: '/admin/verify',
    error: '/admin/error',
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isOnAdminPage = nextUrl.pathname.startsWith('/admin/dashboard');
      
      if (isOnAdminPage) {
        return isLoggedIn; // Redirect unauthenticated users to login
      }
      
      return true;
    },
    async signIn({ user }) {
      // Only allow the admin email to sign in
      if (user.email === ADMIN_EMAIL) {
        return true;
      }
      
      return false; // Deny access
    },
  },
} satisfies NextAuthConfig;

