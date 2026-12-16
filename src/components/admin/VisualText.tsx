'use client';
// A text editor that shows the text as it looks (no code): headings, bold, italic, lists, links, colours,
// alignment, pictures and tables kept. Used for articles written by the Auto Publisher and their translations.
import { useEffect, useRef, useState } from 'react';
import { Bold, Italic, Underline, List, ListOrdered, Link2, Unlink, Heading2, Heading3, Pilcrow, AlignLeft, AlignCenter, AlignRight, Quote, Image as ImageIcon, Eraser, Undo2, Redo2, Palette, Highlighter, Minus } from 'lucide-react';
import { MediaPickerModal } from './MediaPicker';
import { cn } from '@/lib/utils';

const COLOURS = ['#141012', '#4b4245', '#EB2433', '#c4121f', '#ff7a1a', '#0f7a4a', '#1d4ed8', '#7c3aed', '#ffffff'];
const MARKS = ['#fff1a8', '#ffe1e4', '#dcfce7', '#dbeafe', 'transparent'];

/** text pasted from Word, Google Docs or a website comes in clean (no fonts, sizes or colours of the source) */
function cleanPaste(html: string) {
  const d = document.createElement('div');
  d.innerHTML = html;
  d.querySelectorAll('script,style,meta,link,iframe,object,embed,form,input,button').forEach((x) => x.remove());
  d.querySelectorAll('*').forEach((el) => {
    [...el.attributes].forEach((a) => {
      if (!['href', 'src', 'alt', 'colspan', 'rowspan'].includes(a.name)) el.removeAttribute(a.name);
    });
    if (el.tagName === 'A' && /^\s*javascript:/i.test(el.getAttribute('href') || '')) el.removeAttribute('href');
  });
  d.querySelectorAll('span,font').forEach((el) => el.replaceWith(...Array.from(el.childNodes)));
  return d.innerHTML;
}

export function VisualText({ value, onChange, dir, minH = 380 }: { value: string; onChange: (v: string) => void; dir?: 'rtl' | 'ltr'; minH?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const last = useRef(value);
  const [pick, setPick] = useState(false);
  const [menu, setMenu] = useState<'' | 'colour' | 'mark'>('');
  const saved = useRef<Range | null>(null);
  // the text from outside (another post, a reset) replaces the editor's text; typing does not redraw it
  useEffect(() => {
    if (ref.current && value !== last.current) {
      ref.current.innerHTML = value || '';
      last.current = value;
    }
  }, [value]);
  useEffect(() => {
    if (ref.current && !ref.current.innerHTML) ref.current.innerHTML = value || '';
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const emit = () => {
    if (!ref.current) return;
    const h = ref.current.innerHTML;
    last.current = h;
    onChange(h);
  };
  const keep = () => {
    const s = window.getSelection();
    if (s && s.rangeCount && ref.current?.contains(s.anchorNode)) saved.current = s.getRangeAt(0).cloneRange();
  };
  const back = () => {
    ref.current?.focus();
    const s = window.getSelection();
    if (saved.current && s) {
      s.removeAllRanges();
      s.addRange(saved.current);
    }
  };
  const cmd = (c: string, v?: string) => {
    back();
    document.execCommand(c, false, v);
    emit();
    keep();
  };
  const B = ({ on, icon: I, title }: { on: () => void; icon: typeof Bold; title: string }) => (
    <button type="button" title={title} onMouseDown={(e) => e.preventDefault()} onClick={on} className="grid h-8 w-8 place-items-center rounded-lg text-gray-600 hover:bg-white hover:text-gray-900">
      <I className="h-4 w-4" />
    </button>
  );
  const sep = <span className="mx-0.5 h-5 w-px bg-gray-200" />;
  return (
    <div className="overflow-hidden rounded-2xl ring-1 ring-gray-200">
      <div className="sticky top-0 z-10 flex flex-wrap items-center gap-0.5 border-b border-gray-200 bg-gray-50 px-2 py-1.5">
        <B on={() => cmd('formatBlock', '<h2>')} icon={Heading2} title="Big heading" />
        <B on={() => cmd('formatBlock', '<h3>')} icon={Heading3} title="Small heading" />
        <B on={() => cmd('formatBlock', '<p>')} icon={Pilcrow} title="Normal text" />
        {sep}
        <B on={() => cmd('bold')} icon={Bold} title="Bold" />
        <B on={() => cmd('italic')} icon={Italic} title="Italic" />
        <B on={() => cmd('underline')} icon={Underline} title="Underline" />
        <div className="relative">
          <B on={() => setMenu(menu === 'colour' ? '' : 'colour')} icon={Palette} title="Text colour" />
          {menu === 'colour' && (
            <div className="absolute left-0 top-9 z-20 flex gap-1 rounded-xl bg-white p-2 shadow-lg ring-1 ring-gray-200">
              {COLOURS.map((c) => <button key={c} type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => { cmd('foreColor', c); setMenu(''); }} className="h-6 w-6 rounded-full ring-1 ring-black/10" style={{ background: c }} title={c} />)}
            </div>
          )}
        </div>
        <div className="relative">
          <B on={() => setMenu(menu === 'mark' ? '' : 'mark')} icon={Highlighter} title="Highlight" />
          {menu === 'mark' && (
            <div className="absolute left-0 top-9 z-20 flex gap-1 rounded-xl bg-white p-2 shadow-lg ring-1 ring-gray-200">
              {MARKS.map((c) => <button key={c} type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => { cmd('hiliteColor', c); setMenu(''); }} className="h-6 w-6 rounded-full ring-1 ring-black/10" style={{ background: c === 'transparent' ? 'repeating-linear-gradient(45deg,#fff,#fff 3px,#eee 3px,#eee 6px)' : c }} title={c === 'transparent' ? 'No highlight' : c} />)}
            </div>
          )}
        </div>
        {sep}
        <B on={() => cmd('insertUnorderedList')} icon={List} title="Bullet list" />
        <B on={() => cmd('insertOrderedList')} icon={ListOrdered} title="Numbered list" />
        <B on={() => cmd('formatBlock', '<blockquote>')} icon={Quote} title="Quote" />
        <B on={() => cmd('insertHorizontalRule')} icon={Minus} title="Line" />
        {sep}
        <B on={() => cmd('justifyLeft')} icon={AlignLeft} title="Left" />
        <B on={() => cmd('justifyCenter')} icon={AlignCenter} title="Centre" />
        <B on={() => cmd('justifyRight')} icon={AlignRight} title="Right" />
        {sep}
        <B
          on={() => {
            keep();
            const u = prompt('Link address (for example /contact-us/ or https://…)');
            if (u && /^(\/|#|https?:\/\/|mailto:|tel:)/i.test(u.trim())) cmd('createLink', u.trim());
          }}
          icon={Link2}
          title="Link"
        />
        <B on={() => cmd('unlink')} icon={Unlink} title="Remove link" />
        <B on={() => { keep(); setPick(true); }} icon={ImageIcon} title="Picture" />
        {sep}
        <B on={() => cmd('removeFormat')} icon={Eraser} title="Clear formatting" />
        <B on={() => cmd('undo')} icon={Undo2} title="Undo" />
        <B on={() => cmd('redo')} icon={Redo2} title="Redo" />
      </div>
      <div
        ref={ref}
        dir={dir}
        contentEditable
        suppressContentEditableWarning
        onInput={emit}
        onBlur={() => { keep(); emit(); }}
        onKeyUp={keep}
        onMouseUp={keep}
        onPaste={(e) => {
          const h = e.clipboardData.getData('text/html');
          if (!h) return;
          e.preventDefault();
          document.execCommand('insertHTML', false, cleanPaste(h));
          emit();
        }}
        className={cn('vt-doc max-w-none overflow-y-auto bg-white px-6 py-5 text-[15px] leading-relaxed text-gray-800 outline-none')}
        style={{ minHeight: minH, maxHeight: '70vh' }}
      />
      <style>{`.vt-doc h2{font-size:1.5em;font-weight:800;margin:1.1em 0 .5em;color:#141012}.vt-doc h3{font-size:1.2em;font-weight:800;margin:1em 0 .4em;color:#141012}.vt-doc p{margin:0 0 .8em}.vt-doc ul{list-style:disc;padding-left:1.4em;margin:0 0 .8em}.vt-doc ol{list-style:decimal;padding-left:1.4em;margin:0 0 .8em}.vt-doc a{color:#c4121f;text-decoration:underline}.vt-doc blockquote{border-left:3px solid #EB2433;padding:.4em 1em;margin:0 0 .8em;background:#fff5f6}.vt-doc img{max-width:100%;height:auto;border-radius:14px}.vt-doc table{border-collapse:collapse;margin:0 0 .8em}.vt-doc td,.vt-doc th{border:1px solid #e5e1e2;padding:6px 10px}.vt-doc .vt-keep{display:block;padding:12px 14px;margin:.6em 0;border-radius:12px;background:#fff1f2;border:1px dashed #EB2433;color:#9e0d18;font-weight:700;font-size:13px;user-select:none}.vt-doc .vt-k{display:none}.vt-doc hr{border:0;border-top:1px solid #e5e1e2;margin:1em 0}[dir=rtl].vt-doc ul,[dir=rtl].vt-doc ol{padding-left:0;padding-right:1.4em}`}</style>
      <MediaPickerModal
        open={pick}
        onClose={() => setPick(false)}
        onSelect={(u) => {
          setPick(false);
          if (/^(\/|https:\/\/)/.test(u)) cmd('insertHTML', `<img src="${u.replace(/"/g, '')}" alt="">`);
        }}
      />
    </div>
  );
}
