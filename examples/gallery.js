/* The gallery: builds every picture with Scenes.plate(id, w, h) and builds them again when the paint or the size changes.
   The paint is the attribute data-paint="day" on the html element (absent = night). */
(function () {
  'use strict';
  const SIZES = { phone: [390, 520], wide: [960, 540] };
  const GROUPS = [
    { title: 'Examples', note: 'Each shows one lesson. Their code is in examples/scenes/.', items: [
      ['headland', 'Headland', 'Lesson 1: layers and the shared kit.'],
      ['furrows', 'Furrows', 'Lesson 2: two compositions, one for a phone and one for a wide screen.'],
      ['moon-lake', 'Moon lake', 'Lesson 3: a second paint, and one colour the day map would get wrong.'],
    ] },
    { title: 'More scenes', note: 'Larger scenes drawn with the same engine and kit. Their code is in engine/scenes/.', items: [
      ['reach', 'Field rows', 'Rows of small figures in a lit field, with pylons and a low sun.'],
      ['story', 'Valley road', 'A road winding down a valley toward a small sun.'],
      ['facade', 'Shop front', 'A shop front propped from behind, with a huge low sun behind it.'],
      ['raft', 'Raft', 'A boat frame on a shore and a sailing boat out on the water.'],
      ['doorstep', 'Doorstep', 'A street at dusk with a figure at the end and pools of light on the ground.'],
      ['millwheel', 'Millwheel', 'A large wheel with pipes and ladders, the sun behind it.'],
      ['threelines', 'Three lines', 'A rail platform with a figure holding a lamp.'],
      ['harborrings', 'Harbor rings', 'A ring of boats around a lighthouse.'],
      ['woodcutbridge', 'Bridge woodcut', 'A cube on a winding road under a large sun, cut in the woodcut style.'],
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
        cap.appendChild(document.createTextNode(lesson || ''));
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
