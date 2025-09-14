import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        // 🔑 Replace with real Prisma user lookup
        if (
          credentials?.email === "demo@buyer.com" &&
          credentials?.password === "password123"
        ) {
          return {
            id: "1",
            name: "Demo User",
            email: "demo@buyer.com",
          };
        }
        return null;
      },
    }),
  ],
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
};
