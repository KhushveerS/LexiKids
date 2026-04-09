import { useEffect } from 'react';

export function usePageTitle(title: string) {
  useEffect(() => {
    document.title = title ? `${title} — LexKids` : 'LexKids — Know Your Rights';
    return () => { document.title = 'LexKids — Know Your Rights'; };
  }, [title]);
}
