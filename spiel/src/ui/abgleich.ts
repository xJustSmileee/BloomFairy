// Ändert im Menü nur, was wirklich anders ist. So bleiben Bilder, Seiten und gedrückte Knöpfe stehen und nichts flackert oder springt.
export function abgleich(alt: Element, neu: Element) {
  const a = [...alt.childNodes], n = [...neu.childNodes];
  n.forEach((q, i) => {
    const p = a[i]; if (!p) { alt.append(q); return; }
    if (p.nodeName !== q.nodeName || (p instanceof Element && p.id !== (q as Element).id)) { p.replaceWith(q); return; }
    if (!(p instanceof Element)) { if (p.nodeValue !== q.nodeValue) p.nodeValue = q.nodeValue; return; }
    const e = q as Element;
    for (const x of [...p.attributes]) if (!e.hasAttribute(x.name)) p.removeAttribute(x.name);
    for (const x of [...e.attributes]) if (p.getAttribute(x.name) !== x.value) p.setAttribute(x.name, x.value);
    abgleich(p, e);
  });
  for (const p of a.slice(n.length)) p.remove();
}
