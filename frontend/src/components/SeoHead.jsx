import { useEffect } from 'react';

export default function SeoHead({ title, description }) {
  useEffect(() => {
    const fullTitle = title
      ? `${title} | Walzade Health & Fitness Club, Nashik`
      : 'Walzade Health & Fitness Club | Nashik, Maharashtra';
    document.title = fullTitle;

    if (description) {
      let meta = document.querySelector('meta[name="description"]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute('name', 'description');
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', description);
    }
  }, [title, description]);

  return null;
}
