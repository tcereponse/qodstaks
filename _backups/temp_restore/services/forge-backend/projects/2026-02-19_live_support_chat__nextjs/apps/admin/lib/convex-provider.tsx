'use client';

import { ConvexProvider, ConvexReactClient } from 'convex/react';
import { useSession } from 'next-auth/react';
import { ReactNode } from 'react';

const convex = new ConvexReactClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export function ConvexProviderWithAuth({
  children,
}: {
  children: ReactNode;
}) {
  const { data: session } = useSession();

  return (
    <ConvexProvider client={convex}>
      {children}
    </ConvexProvider>
  );
}