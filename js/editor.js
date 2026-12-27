import {EditorView, basicSetup, EditorState, Prec, keymap, indentWithTab, indentUnit, syntaxHighlighting, python, pythonLanguage, classHighlighter, highlightCode, marked} from '../vendor/vendor.js';

export const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export function highlight(code) {
  let html = '';
  highlightCode(code, pythonLanguage.parser.parse(code), classHighlighter,
    (text, cls) => { html += cls ? `<span class="${cls}">${esc(text)}</span>` : esc(text); }, () => { html += '\n'; });
  return html;
}
marked.use({renderer: {
  code: ({text, lang}) => `<pre class="code"><code>${/^python/.test(lang ?? '') ? highlight(text) : esc(text)}</code></pre>`,
  table(t) {
    const row = (cells, tag) => `<tr>${cells.map(c => `<${tag}>${this.parser.parseInline(c.tokens)}</${tag}>`).join('')}</tr>`;
    return `<div class="scroll"><table><thead>${row(t.header, 'th')}</thead><tbody>${t.rows.map(r => row(r, 'td')).join('')}</tbody></table></div>`;
  },
}});
export const md = s => marked.parse(s);
export const mdi = s => marked.parseInline(s);

export function makeEditor(parent, code, {onRun, onChange, label = 'Python code'} = {}) {
  return new EditorView({parent, state: EditorState.create({doc: code, extensions: [
    Prec.highest(keymap.of([{key: 'Mod-Enter', run: () => { onRun?.(); return true; }}])),
    basicSetup, keymap.of([indentWithTab]), indentUnit.of('    '), python(), syntaxHighlighting(classHighlighter),
    EditorView.contentAttributes.of({'aria-label': label, autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false'}),
    EditorView.updateListener.of(u => { if (u.docChanged) onChange?.(u.state.doc.toString()); }),
  ]})});
}
export const textOf = view => view.state.doc.toString();
export const setText = (view, text) => view.dispatch({changes: {from: 0, to: view.state.doc.length, insert: text}});
