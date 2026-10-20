import type { NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { ADMIN_EMAIL } from "@/lib/email-config";
import { LOGIN_LIMIT, clearHits, countHits, recordHit } from "@/lib/rate-limit";
import { safeEqual } from "@/lib/safe-equal";

export const authConfig = {
  providers: [
    Credentials({
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const expectedUsername = process.env.ADMIN_USERNAME;
        const expectedPassword = process.env.ADMIN_PASSWORD;
        if (!expectedUsername || !expectedPassword) return null;

        const username = credentials?.username;
        const password = credentials?.password;
        if (typeof username !== "string" || typeof password !== "string") {
          return null;
        }

        // Locked out: refuse without checking, and don't extend the lockout.
        if (
          (await countHits(LOGIN_LIMIT.bucket, LOGIN_LIMIT.windowSeconds)) >=
          LOGIN_LIMIT.max
        ) {
          return null;
        }

        const usernameMatches = safeEqual(username, expectedUsername);
        const passwordMatches = safeEqual(password, expectedPassword);
        if (!usernameMatches || !passwordMatches) {
          await recordHit(LOGIN_LIMIT.bucket);
          return null;
        }

        await clearHits(LOGIN_LIMIT.bucket);
        return {
          id: "1",
          name: "Admin",
          email: ADMIN_EMAIL,
        };
      },
    }),
  ],
  pages: {
    signIn: "/admin/login",
  },
  session: {
    strategy: "jwt",
  },
} satisfies NextAuthConfig;
