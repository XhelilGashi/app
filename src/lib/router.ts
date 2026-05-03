import { useState, useEffect } from 'react';

export const navigate = (path: string) => {
  window.history.pushState(null, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
};

export function usePathname() {
  const [path, setPath] = useState(window.location.pathname);
  useEffect(() => {
    const handlePopState = () => setPath(window.location.pathname);
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);
  return path;
}

export function useSearchParams() {
  const [search, setSearch] = useState(window.location.search);
  useEffect(() => {
    const handlePopState = () => setSearch(window.location.search);
    window.addEventListener('popstate', handlePopState);
    window.addEventListener('replaceState', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('replaceState', handlePopState);
    };
  }, []);
  return new URLSearchParams(search);
}

// Override pushState to trigger replaceState events if needed (or just stick to popstate, but window.history.pushState doesn't trigger popstate)
// Actually in `navigate` we emit `popstate`, so that's covered.

export function useParams() {
  const path = usePathname();
  // match /employees/123
  const match = path.match(/\/employees\/(\d+)/);
  return { id: match ? match[1] : undefined };
}
