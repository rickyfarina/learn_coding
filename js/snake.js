// The day map: a snake whose body fills in up to the current day.
import {days, projects} from './content.js';
import {isDone, isStarted, currentDay} from './progress.js';
import {esc} from './editor.js';

export function drawSnake(box) {
  const width = box.clientWidth;
  if (!width) return;
  const cols = width >= 620 ? 5 : 3, rowH = width >= 620 ? 124 : 130, thick = width >= 620 ? 42 : 36;
  const bend = width >= 620 ? 46 : 26, pad = bend + thick / 2 + 6, top = 44;
  const dx = (width - pad * 2) / (cols - 1), rows = Math.ceil(days.length / cols);
  const at = i => { const r = Math.floor(i / cols), c = i % cols; return {x: r % 2 ? width - pad - c * dx : pad + c * dx, y: top + r * rowH, dir: r % 2 ? -1 : 1}; };
  const path = end => {
    let d = `M${thick / 2 + 2} ${top}`;
    for (let i = 0; i <= end; i++) {
      const p = at(i);
      if (i && i % cols === 0) d += `C${p.x - p.dir * bend * 1.35} ${p.y - rowH} ${p.x - p.dir * bend * 1.35} ${p.y} ${p.x} ${p.y}`;
      else d += `L${p.x} ${p.y}`;
    }
    return d;
  };
  const now = currentDay(), head = now ? now.n - 1 : days.filter(d => d.ready).length - 1, h = at(head), R = thick * .68;
  const eye = s => `<circle cx="${h.x + h.dir * R * .35}" cy="${h.y + s * R * .5}" r="${R * .2}" fill="#fff"/><circle cx="${h.x + h.dir * R * .42}" cy="${h.y + s * R * .5}" r="${R * .11}" fill="#122b40"/>`;
  const tongue = `M${h.x + h.dir * R * .9} ${h.y}h${h.dir * R * .5}l${h.dir * 7} -6m${h.dir * -7} 6l${h.dir * 7} 6`;
  const height = top + (rows - 1) * rowH + 86;
  box.style.height = height + 'px';
  box.innerHTML = `<svg width="${width}" height="${height}" aria-hidden="true">
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="${path(days.length - 1)}" stroke="var(--snake-shade)" stroke-width="${thick}" transform="translate(0 6)"/>
      <path d="${path(days.length - 1)}" stroke="var(--snake-empty)" stroke-width="${thick}"/>
      <path d="${path(head)}" stroke="#c9960c" stroke-width="${thick}" transform="translate(0 5)"/>
      <path d="${path(head)}" stroke="#ffd43b" stroke-width="${thick}"/>
      <path d="${path(head)}" stroke="#ffe587" stroke-width="${thick * .16}" transform="translate(0 ${-thick * .24})"/>
      <path d="${tongue}" stroke="#ff6b57" stroke-width="3.500"/>
    </g>
    <circle cx="${h.x}" cy="${h.y + 5}" r="${R}" fill="#c9960c"/><circle cx="${h.x}" cy="${h.y}" r="${R}" fill="#ffd43b"/>${eye(-1)}${eye(1)}
  </svg><ol>${days.map((d, i) => {
    const p = at(i), cls = !d.ready ? 'soon' : isDone(d) ? 'done' : i === head ? 'now' : isStarted(d) ? 'begun' : '';
    const c = i % cols, side = c === 0 ? p.dir : c === cols - 1 ? -p.dir : 0;   // labels in the outer columns lean inward, clear of the bends
    const state = !d.ready ? ', not written yet' : isDone(d) ? ', finished' : i === head ? ', up next' : isStarted(d) ? ', started' : '';
    const build = projects.find(p => p.n && p.after === d.id);
    const inner = `<i style="height:${thick}px;line-height:${thick}px">${i === head ? '' : isDone(d) ? '✓' : d.n}</i><span>${i === head ? `<b>Day ${d.n}</b> ` : ''}${esc(d.title)}</span>${build ? `<u>${cols === 3 ? "Project" : "then project"} ${build.n}</u>` : ''}<em class="sr">${state}</em>`;
    return `<li class="${cls}${side > 0 ? ' west' : side < 0 ? ' east' : ''}" style="left:${p.x}px;top:${p.y - thick / 2}px;width:${cols === 3 ? (side ? 88 : 76) : Math.min(dx - 14, 150)}px">${d.ready ? `<a href="#/day/${d.n}">${inner}</a>` : `<div>${inner}</div>`}</li>`;
  }).join('')}</ol>`;
}
