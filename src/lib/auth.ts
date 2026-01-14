import type { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";

type Env = {
  GOOGLE_CLIENT_ID?: string;
  GOOGLE_CLIENT_SECRET?: string;
  NEXTAUTH_SECRET?: string;
};

export const buildAuthOptions = (env: Env): NextAuthOptions => {
  if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) {
    throw new Error("Missing Google OAuth environment variables.");
  }

  return {
    providers: [
      GoogleProvider({
        clientId: env.GOOGLE_CLIENT_ID,
        clientSecret: env.GOOGLE_CLIENT_SECRET,
      }),
    ],
    session: { strategy: "jwt" },
    secret: env.NEXTAUTH_SECRET,
  };
};

export const getAuthOptions = () => buildAuthOptions(process.env);
