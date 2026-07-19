import { NextAuthOptions } from 'next-auth';
import { ConvexAdapter } from '@convex-dev/convex-lucia-auth/next-auth';
import { convex } from '@/lib/convex';

export const authOptions: NextAuthOptions = {
  adapter: ConvexAdapter(convex),
  session: {
    strategy: 'jwt',
  },
  pages: {
    signIn: '/login',
  },
  callbacks: {
    async session({ session, token }) {
      if (token.sub) {
        session.user.id = token.sub;
      }
      return session;
    },
  },
};

export const auth = () => {
  // Server-side auth helper
  return Promise.resolve(null); // Placeholder
};