import { useEffect } from 'react';

const SUFFIX = 'مهارة بمهارة';

/** Sets the browser tab title so screen-reader users and browser history know where they are. */
export function useDocumentTitle(title: string): void {
  useEffect(() => {
    document.title = `${title} | ${SUFFIX}`;
  }, [title]);
}
