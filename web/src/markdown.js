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
