// "Ask about this": opens a Claude chat that already holds what is on screen.
import {esc} from './editor.js';
const MAX = 5500;   // keeps the link short enough for every browser
const RULES = 'You are tutoring me in Python for risk and software engineering interviews. Explain in plain words, with a short example. If this is a problem I have not solved, give hints and questions first, not the full solution, unless I ask for it.';

export function openAsk(topic, context, chips) {
  const box = document.getElementById('ask');
  box.innerHTML = `<form method="dialog">
    <h2 id="ask-title">Ask about ${esc(topic)}</h2>
    <p>This opens Claude in a new tab. What you're looking at${/My code/.test(context) ? ', your code and any error are' : ' is'} already included.</p>
    <label for="ask-q">Your question</label>
    <textarea id="ask-q" rows="3" placeholder="What part is confusing?"></textarea>
    <div class="chips">${chips.map(c => `<button type="button" class="chip">${esc(c)}</button>`).join('')}</div>
    <p class="note" id="ask-note" role="status"></p>
    <div class="row"><a class="btn" id="ask-go" target="_blank" rel="noopener">Open in Claude</a>
    <button type="button" class="btn quiet" id="ask-copy">Copy instead</button><button class="btn quiet">Close</button></div></form>`;
  const q = box.querySelector('#ask-q'), go = box.querySelector('#ask-go'), note = box.querySelector('#ask-note');
  const build = () => {
    const c = context.length > MAX ? context.slice(0, MAX) + '\n[cut off here]' : context;
    return `${RULES}\n\nMy question: ${q.value.trim() || chips[0]}\n\n---\n${c}`;
  };
  const update = () => { go.href = 'https://claude.ai/new?q=' + encodeURIComponent(build()); };
  q.oninput = update;
  box.querySelectorAll('.chip').forEach(b => b.onclick = () => { q.value = b.textContent; update(); q.focus(); });
  box.querySelector('#ask-copy').onclick = async () => {
    try { await navigator.clipboard.writeText(build()); note.textContent = 'Copied. Paste it into any Claude chat.'; }
    catch { note.textContent = 'Your browser blocked copying. Use Open in Claude.'; }
  };
  go.onclick = () => setTimeout(() => box.close(), 0);
  update();
  box.showModal();
  q.focus();
}
