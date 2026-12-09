import { isHomeUrl } from '@/lib/home-content';

export function PageCopy({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*\n]+\*\*|\*[^*\n]+\*|\[[^\]\n]+\]\([^\s)]+\))/g);
  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={index} className="text-inherit">{part.slice(2, -2)}</strong>;
    }
    if (/^\*[^*\n]+\*$/.test(part)) return <em key={index}>{part.slice(1, -1)}</em>;
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (!link || !isHomeUrl(link[2], true)) return part;
    const external = link[2].startsWith('https://');
    return (
      <a key={index} href={link[2]} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined} className="font-medium text-brand-navy underline underline-offset-4">
        {link[1]}
      </a>
    );
  });
}

export function PageParagraphs({ text, className }: { text: string; className?: string }) {
  return text.split(/\r?\n\s*\r?\n/).map((paragraph, index) => <p key={index} className={className}><PageCopy text={paragraph} /></p>);
}
