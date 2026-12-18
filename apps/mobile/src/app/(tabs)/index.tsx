import { JourneyMap } from '@/home/JourneyMap';
import { ParentHome } from '@/parent/ParentHome';
import { useSession } from '@/session';

/**
 * The first tab: the map for students, the children for parents (their own map is in reading.tsx).
 * One route for both, because the router always opens the default tab after login and drops redirects then.
 */
export default function Home() {
  const { data: session } = useSession();
  return session?.user.role === 'PARENT' ? <ParentHome /> : <JourneyMap />;
}
