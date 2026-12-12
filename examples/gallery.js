/* The gallery: builds every picture with Scenes.plate(id, w, h) and builds them again when the paint or the size changes.
   The paint is the attribute data-paint="day" on the html element (absent = night). */
(function () {
  'use strict';
  const SIZES = { phone: [390, 520], wide: [960, 540] };
  const GROUPS = [
    { title: 'Examples written for this package', note: 'Each shows one lesson. Their code is in examples/scenes/, each under 120 lines.', items: [
      ['headland', 'Headland', 'Lesson 1: layers and the shared kit.'],
      ['furrows', 'Furrows', 'Lesson 2: two compositions, one for a phone and one for a wide screen.'],
      ['moon-lake', 'Moon lake', 'Lesson 3: a second paint, and one colour the day map would get wrong.'],
    ] },
    { title: 'From Zero to scale', note: 'A handful of the 21 scenes the engine was built for, drawn by the same engine.', items: [
      ['reach', 'reach'], ['story', 'story'], ['facade', 'facade'], ['raft', 'raft'], ['doorstep', 'doorstep'], ['millwheel', 'millwheel'], ['threelines', 'threelines'], ['harborrings', 'harborrings'], ['openinglanding', 'landing picture'],
    ] },
  ];
  const root = document.documentElement;
  const main = document.getElementById('main');
  const q = (sel) => [...document.querySelectorAll(sel)];
  let size = 'phone';
  function paint() { return root.getAttribute('data-paint') === 'day' ? 'day' : 'night'; }
  function draw() {
    main.replaceChildren();
    const [w, h] = SIZES[size];
    GROUPS.forEach((g) => {
      const head = document.createElement('h2'); head.textContent = g.title;
      const note = document.createElement('p'); note.className = 'note'; note.textContent = g.note;
      const grid = document.createElement('div'); grid.className = 'grid';
      g.items.forEach(([id, name, lesson]) => {
        const fig = document.createElement('figure');
        const frame = document.createElement('div'); frame.className = 'frame';
        frame.appendChild(Scenes.plate(id, w, h));
        const cap = document.createElement('figcaption');
        const b = document.createElement('b'); b.textContent = name; cap.appendChild(b);
        cap.appendChild(document.createTextNode(lesson || 'Zero to scale, scene "' + id + '".'));
        fig.append(frame, cap); grid.appendChild(fig);
      });
      main.append(head, note, grid);
    });
  }
  function setPaint(p) {
    if (p === 'day') root.setAttribute('data-paint', 'day'); else root.removeAttribute('data-paint');
    q('[data-paint-choice]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.paintChoice === p)));
    draw();
  }
  function setSize(s) {
    size = s; document.body.setAttribute('data-size', s);
    q('[data-size-choice]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.sizeChoice === s)));
    draw();
  }
  q('[data-paint-choice]').forEach((b) => b.addEventListener('click', () => setPaint(b.dataset.paintChoice)));
  q('[data-size-choice]').forEach((b) => b.addEventListener('click', () => setSize(b.dataset.sizeChoice)));
  // first load: follow the system's theme; ?paint=day or ?paint=night overrides, ?size=wide starts wide
  const asked = new URLSearchParams(location.search);
  const system = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'day' : 'night';
  const start = asked.get('paint') === 'day' || asked.get('paint') === 'night' ? asked.get('paint') : system;
  if (asked.get('size') === 'wide') { size = 'wide'; document.body.setAttribute('data-size', 'wide'); q('[data-size-choice]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.sizeChoice === 'wide'))); }
  setPaint(start);
})();
