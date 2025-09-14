import NextAuth, { NextAuthOptions } from "next-auth";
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
        // Replace with your Prisma DB check later
        if (
          credentials?.email === "demo@buyer.com" &&
          credentials?.password === "password123"
        ) {
          return { id: "1", name: "Demo User", email: "demo@buyer.com" };
        }
        return null;
      },
    }),
  ],
  session: {
    strategy: "jwt" as const, // ✅ ensures TS treats it as literal, not "string"
  },
  pages: {
    signIn: "/login",
  },
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
