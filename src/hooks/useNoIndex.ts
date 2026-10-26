import { useEffect } from 'react';

/**
 * Añade <meta name="robots" content="noindex, nofollow"> mientras el componente está montado.
 * Se usa en páginas de admin y login para evitar que Google las indexe.
 */
export function useNoIndex() {
  useEffect(() => {
    const meta = document.createElement('meta');
    meta.setAttribute('name', 'robots');
    meta.setAttribute('content', 'noindex, nofollow');
    meta.setAttribute('data-dynamic', 'true');
    document.head.appendChild(meta);

    return () => {
      document.head.removeChild(meta);
    };
  }, []);
}
