function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeAttribute(value: string) {
  return escapeHtml(value).replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function isSafeUrl(url: string) {
  return /^(https?:\/\/|\/(?!\/)|#)/i.test(url);
}

function renderTextInline(markdown: string) {
  return escapeHtml(markdown)
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code>$1</code>');
}

function renderInline(markdown: string) {
  const output: string[] = [];
  const tokenPattern = /(!?)\[([^\]]*)\]\((\S+?)(?:\s+"([^"]*)")?\)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenPattern.exec(markdown)) !== null) {
    const [raw, marker, text, url, title] = match;
    const isImage = marker === '!';

    output.push(renderTextInline(markdown.slice(lastIndex, match.index)));

    if (!isSafeUrl(url)) {
      output.push(renderTextInline(text));
    } else if (isImage) {
      const titleAttribute = title
        ? ` title="${escapeAttribute(title)}"`
        : '';
      output.push(
        `<img src="${escapeAttribute(url)}" alt="${escapeAttribute(text)}"${titleAttribute} loading="lazy" decoding="async" />`,
      );
    } else {
      output.push(
        `<a href="${escapeAttribute(url)}">${renderTextInline(text)}</a>`,
      );
    }

    lastIndex = match.index + raw.length;
  }

  output.push(renderTextInline(markdown.slice(lastIndex)));
  return output.join('');
}

function renderTextBlock(markdown: string) {
  const output: string[] = [];
  let inList = false;

  const closeList = () => {
    if (inList) {
      output.push('</ul>');
      inList = false;
    }
  };

  for (const line of markdown.split('\n')) {
    if (line.startsWith('- ')) {
      if (!inList) {
        output.push('<ul>');
        inList = true;
      }
      output.push(`<li>${renderInline(line.slice(2))}</li>`);
      continue;
    }

    closeList();

    if (line.startsWith('# ')) {
      output.push(`<h1>${renderInline(line.slice(2))}</h1>`);
    } else if (line.startsWith('## ')) {
      output.push(`<h2>${renderInline(line.slice(3))}</h2>`);
    } else if (line.startsWith('### ')) {
      output.push(`<h3>${renderInline(line.slice(4))}</h3>`);
    } else if (line.trim()) {
      output.push(`<p>${renderInline(line)}</p>`);
    }
  }

  closeList();
  return output.join('\n');
}

export function renderMarkdown(markdown: string) {
  return markdown
    .split(/```/)
    .map((block, index) => {
      if (index % 2 === 1) {
        return `<pre><code>${escapeHtml(block.trim())}</code></pre>`;
      }

      return renderTextBlock(block);
    })
    .join('\n');
}
