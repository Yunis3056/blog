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

function renderInline(markdown: string) {
  return escapeHtml(markdown)
    .replace(/!\[([^\]]*)\]\((\S+?)(?:\s+"([^"]*)")?\)/g, (_, alt, url, title) => {
      if (!isSafeUrl(url)) return '';
      const titleAttribute = title ? ` title="${escapeAttribute(title)}"` : '';
      return `<img src="${escapeAttribute(url)}" alt="${escapeAttribute(alt)}"${titleAttribute} />`;
    })
    .replace(/\[([^\]]+)\]\((\S+?)(?:\s+"([^"]*)")?\)/g, (_, text, url) => {
      if (!isSafeUrl(url)) return text;
      return `<a href="${escapeAttribute(url)}">${text}</a>`;
    })
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code>$1</code>');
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
