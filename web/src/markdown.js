// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Fontão Coelho (⛲🐇)

function escapeHtml(f_text) {
  return f_text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function renderKatex(f_expr, f_displayMode) {
  if (typeof window !== "undefined" && window.katex) {
    try {
      return window.katex.renderToString(f_expr, {
        displayMode: f_displayMode,
        throwOnError: false,
      });
    } catch {
      return escapeHtml(f_expr);
    }
  }
  return escapeHtml(f_expr);
}

function formatInline(f_line) {
  const mathTokens = [];
  let tokenized = f_line.replace(/\$([^$]+)\$/g, (_m, expr) => {
    const idx = mathTokens.length;
    mathTokens.push(renderKatex(expr, false));
    return `@@MATH_${idx}@@`;
  });

  let out = escapeHtml(tokenized);
  out = out.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1" />');
  out = out.replace(/`([^`]+)`/g, "<code>$1</code>");
  out = out.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  out = out.replace(/\*(.+?)\*/g, "<em>$1</em>");
  out = out.replace(/@@MATH_(\d+)@@/g, (_m, idx) => mathTokens[Number(idx)]);
  return out;
}

/**
 * Lightweight zero-dependency Markdown + KaTeX to HTML renderer for RabbitWorld buffers.
 * @param {string} f_markdown Raw Markdown source string.
 * @returns {string} Rendered HTML string with KaTeX math and `data-demo` placeholders.
 */
export function renderMarkdown(f_markdown) {
  const lines = f_markdown.replace(/\r\n/g, "\n").split("\n");
  const html = [];
  let inList = false;

  const closeList = () => {
    if (inList) {
      html.push("</ul>");
      inList = false;
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      closeList();
      continue;
    }
    if (line === "---") {
      closeList();
      html.push("<hr />");
      continue;
    }
    if (/^!\[([^\]]*)\]\(([^)]+)\)$/.test(line)) {
      closeList();
      html.push(`<div class="md-image-wrap">${formatInline(line)}</div>`);
      continue;
    }
    if (line.startsWith("$$") && line.endsWith("$$") && line.length > 4) {
      closeList();
      html.push(`<div class="math-block">${renderKatex(line.slice(2, -2).trim(), true)}</div>`);
      continue;
    }
    if (line === "{{social:links}}") {
      closeList();
      html.push(`<div class="social-links">
        <a class="social-btn" href="https://www.linkedin.com/in/luisfcpeixoto/" target="_blank" rel="noopener noreferrer">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/></svg>
          <span>LinkedIn · luisfcpeixoto</span>
        </a>
        <a class="social-btn" href="https://github.com/lRabbitl" target="_blank" rel="noopener noreferrer">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z"/></svg>
          <span>GitHub · lRabbitl</span>
        </a>
      </div>`);
      continue;
    }
    const demoMatch = line.match(/^\{\{demo:([a-z0-9-]+)\}\}$/);
    if (demoMatch) {
      closeList();
      html.push(`<div data-demo="${demoMatch[1]}"></div>`);
      continue;
    }
    if (line.startsWith("# ")) {
      closeList();
      html.push(`<h1>${formatInline(line.slice(2))}</h1>`);
      continue;
    }
    if (line.startsWith("## ")) {
      closeList();
      html.push(`<h2>${formatInline(line.slice(3))}</h2>`);
      continue;
    }
    if (line.startsWith("- ")) {
      if (!inList) {
        html.push("<ul>");
        inList = true;
      }
      html.push(`<li>${formatInline(line.slice(2))}</li>`);
      continue;
    }
    closeList();
    html.push(`<p>${formatInline(line)}</p>`);
  }

  closeList();
  return html.join("\n");
}
