export function escapeXml(value: string | number | null | undefined) {
  return String(value ?? '').replace(/[<>&'"]/g, (character) => {
    switch (character) {
      case '<':
        return '&lt;';
      case '>':
        return '&gt;';
      case '&':
        return '&amp;';
      case '"':
        return '&quot;';
      case "'":
        return '&apos;';
      default:
        return character;
    }
  });
}

export function normalizeSiteUrl(value?: string) {
  return (value || 'http://localhost').replace(/\/$/, '');
}

export function absoluteSiteUrl(siteUrl: string, path = '/') {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${normalizeSiteUrl(siteUrl)}${normalizedPath}`;
}
