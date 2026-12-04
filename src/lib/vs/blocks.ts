// Ready-made sections for the page editor ("Add a section" → Ready-made designs), in the website's own design.
// Pictures start as a placeholder: change them in the visual editor (click the picture).
const IMG = '/blc/placeholder.svg';
const ic = (p: string) => `<svg class="blc-ic" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const I = {
  shield: '<path d="M12 3 4.5 6v6c0 4.4 3.2 7.9 7.5 9 4.3-1.1 7.5-4.6 7.5-9V6Z"/><path d="m9 12 2 2 4-4"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7Z"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.5 7.2L4 20.5l1.3-4.7A8 8 0 1 1 21 12Z"/>',
  doc: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z"/><path d="M14 3v5h5"/><path d="m9 15 2 2 4-4"/>',
};
const sec = (inner: string, bg = '#fff') => `<section class="blc-sec" style="background:${bg}"><div class="blc-wrap">\n${inner}\n</div></section>`;

export const BLOCKS: { id: string; name: string; note: string; html: string }[] = [
  {
    id: 'cards',
    name: 'Three cards with icons',
    note: 'A heading, a short intro and three boxes',
    html: sec(`<h2>Why clients choose us</h2>
<p>One short sentence that introduces the three points below.</p>
<div class="blc-cards">
<div class="blc-card"><div class="blc-card-ic">${ic(I.shield)}</div><h3>First point</h3><p>Two lines that explain this point in plain words.</p></div>
<div class="blc-card"><div class="blc-card-ic">${ic(I.bolt)}</div><h3>Second point</h3><p>Two lines that explain this point in plain words.</p></div>
<div class="blc-card"><div class="blc-card-ic">${ic(I.chat)}</div><h3>Third point</h3><p>Two lines that explain this point in plain words.</p></div>
</div>`),
  },
  {
    id: 'split',
    name: 'Picture and text',
    note: 'Text on one side, a picture on the other',
    html: sec(`<div class="blc-cols blc-cols-2">
<div class="blc-col"><h2>A clear heading for this part</h2><p>Explain the service in two or three short sentences. Say who it is for and what the client gets.</p>
<ul><li>First thing included</li><li>Second thing included</li><li>Third thing included</li></ul>
<div class="blc-btns"><a class="blc-btn" href="/contact-us/">Talk to an advisor</a></div></div>
<div class="blc-col"><figure class="blc-fig"><img class="blc-img" src="${IMG}" alt="" width="1200" height="800"></figure></div>
</div>`, '#FAF7F5'),
  },
  {
    id: 'steps',
    name: 'Steps (1, 2, 3, 4)',
    note: 'A process in numbered steps that light up on scroll',
    html: sec(`<h2>How it works</h2>
<div class="blc-steps-grid">
<div class="blc-card blc-step"><div class="blc-card-n">1</div><h3>First step</h3><p>What happens in this step.</p></div>
<div class="blc-card blc-step"><div class="blc-card-n">2</div><h3>Second step</h3><p>What happens in this step.</p></div>
<div class="blc-card blc-step"><div class="blc-card-n">3</div><h3>Third step</h3><p>What happens in this step.</p></div>
<div class="blc-card blc-step"><div class="blc-card-n">4</div><h3>Fourth step</h3><p>What happens in this step.</p></div>
</div>`),
  },
  {
    id: 'stats',
    name: 'Numbers that count up',
    note: 'Four big numbers (they count when they come into view)',
    html: sec(`<h2>Brightlink in numbers</h2>
<div class="blc-stats">
<div class="blc-stat"><b data-count="13">13</b><span>+ years in the UAE</span></div>
<div class="blc-stat"><b data-count="5000">5000</b><span>+ clients served</span></div>
<div class="blc-stat"><b data-count="21">21</b><span>languages spoken</span></div>
<div class="blc-stat"><b data-count="4.9">4.9</b><span>rating on Google</span></div>
</div>`),
  },
  {
    id: 'faq',
    name: 'Questions & answers',
    note: 'Questions that open and close',
    html: sec(`<h2>Frequently asked questions</h2>
<div class="blc-accs">
<details class="blc-acc"><summary>First question?</summary><div class="blc-acc-b"><p>The answer in two or three sentences.</p></div></details>
<details class="blc-acc"><summary>Second question?</summary><div class="blc-acc-b"><p>The answer in two or three sentences.</p></div></details>
<details class="blc-acc"><summary>Third question?</summary><div class="blc-acc-b"><p>The answer in two or three sentences.</p></div></details>
</div>`, '#FAF7F5'),
  },
  {
    id: 'cta',
    name: 'Call to action banner',
    note: 'A dark banner with a heading and two buttons',
    html: `<section class="blc-sec blc-ctasec"><div class="blc-wrap"><div class="blc-cta-band"><span class="blc-cta-glow" aria-hidden="true"></span>
<h2>Ready to get started?</h2><p>One sentence that tells the visitor what happens when they get in touch.</p>
<div class="blc-btns"><a class="blc-btn" href="/portal/apply">Apply now</a><a class="blc-btn blc-btn-2" href="https://wa.me/971566556645">WhatsApp us</a></div>
</div></div></section>`,
  },
  {
    id: 'photos',
    name: 'Three picture cards',
    note: 'Cards with a picture, a title, a text and a button',
    html: sec(`<h2>Our services</h2>
<div class="blc-cols blc-cols-3">
<div class="blc-col blc-colphoto"><figure class="blc-fig"><img class="blc-img" src="${IMG}" alt=""></figure><h3>Service one</h3><p>One line about it.</p><div class="blc-btns"><a class="blc-btn" href="/contact-us/">Learn more</a></div></div>
<div class="blc-col blc-colphoto"><figure class="blc-fig"><img class="blc-img" src="${IMG}" alt=""></figure><h3>Service two</h3><p>One line about it.</p><div class="blc-btns"><a class="blc-btn" href="/contact-us/">Learn more</a></div></div>
<div class="blc-col blc-colphoto"><figure class="blc-fig"><img class="blc-img" src="${IMG}" alt=""></figure><h3>Service three</h3><p>One line about it.</p><div class="blc-btns"><a class="blc-btn" href="/contact-us/">Learn more</a></div></div>
</div>`),
  },
  {
    id: 'text',
    name: 'Heading and text',
    note: 'A plain text section',
    html: sec(`<h2>A heading</h2>
<p>Write your text here.</p>`),
  },
];
