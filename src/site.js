const header = document.querySelector('header');
const menu = header.querySelector('.menu');
menu.hidden = false;
header.classList.add('enhanced');
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  header.classList.toggle('open', open);
}
menu.onclick = () => toggleMenu(!header.classList.contains('open'));
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) toggleMenu(false);
});
header.addEventListener('focusout', e => {
  if (!header.contains(e.relatedTarget)) toggleMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && header.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
const shade = () => header.classList.toggle('scrolled', scrollY > 12);
window.addEventListener('scroll', shade, { passive: true });
shade();

const tabs = [...document.querySelectorAll('.switch input')];
if (tabs.length) {
  const bar = document.querySelector('.tabs');
  const marker = bar.querySelector('i');
  function moveMarker() {
    const label = tabs.find(tab => tab.checked).labels[0];
    marker.style.width = label.offsetWidth + 'px';
    marker.style.height = label.offsetHeight + 'px';
    marker.style.transform = 'translate(' + label.offsetLeft + 'px,' + label.offsetTop + 'px)';
    bar.classList.add('ready');
  }
  function selectTab() {
    const slug = location.hash.slice(1);
    const tab = tabs.find(input => input.dataset.slug === slug);
    if (tab || !slug) (tab || tabs[0]).checked = true;
    moveMarker();
  }
  for (const tab of tabs) {
    function activate() {
      if (!tab.checked) return;
      moveMarker();
      const hash = '#' + tab.dataset.slug;
      if (location.hash === hash) return;
      history.replaceState(history.state, '', hash);
      window.dispatchEvent(new Event('tabchange'));
    }
    tab.addEventListener('change', activate);
    tab.addEventListener('click', activate);
  }
  window.addEventListener('hashchange', selectTab);
  window.addEventListener('pageshow', selectTab);
  new ResizeObserver(moveMarker).observe(bar);
  document.fonts.ready.then(moveMarker);
  selectTab();
}

const dialog = document.querySelector('dialog');
const full = dialog.querySelector('img');
dialog.querySelector('button').onclick = () => dialog.close();
dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
for (const link of document.querySelectorAll('.view,.shot')) {
  link.onclick = e => {
    if (!dialog.showModal || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    full.src = link.href;
    full.alt = link.querySelector('img').alt;
    dialog.showModal();
  };
}
for (const gallery of document.querySelectorAll('.gallery')) {
  const slides = JSON.parse(gallery.dataset.slides);
  if (slides.length < 2) continue;
  const link = gallery.querySelector('a');
  const controls = gallery.querySelector('figcaption');
  const dots = [...controls.querySelectorAll('.dot')];
  let index = 0, request = 0, start;
  controls.hidden = false;
  const features = gallery.querySelector('.features');
  features.hidden = false;
  const names = [...features.children];
  names.forEach((b,i) => b.onclick = () => show(i));
  function show(n) {
    const id = ++request;
    index = (n + slides.length) % slides.length;
    const slide = slides[index];
    const next = new Image();
    next.alt = slide.alt;
    next.onload = () => {
      if (id !== request) return;
      link.href = slide.src;
      link.replaceChildren(next);
      names.forEach((b,i) => b.setAttribute('aria-pressed', String(i === index)));
      dots.forEach((d,i) => d.setAttribute('aria-pressed', String(i === index)));
      controls.querySelector('span').textContent = slide.alt;
    };
    next.src = slide.thumb;
  }
  controls.firstElementChild.onclick = () => show(index - 1);
  controls.querySelector('button:last-of-type').onclick = () => show(index + 1);
  dots.forEach((d,i) => d.onclick = () => show(i));
  gallery.onkeydown = e => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      show(index + (e.key === 'ArrowRight' ? 1 : -1));
    }
  };
  link.addEventListener('touchstart', e => {
    start = e.touches.length === 1 ? e.touches[0] : null;
  }, { passive: true });
  link.addEventListener('touchcancel', () => { start = null; });
  link.addEventListener('touchend', e => {
    if (!start) return;
    const end = e.changedTouches[0], dx = end.clientX - start.clientX;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(end.clientY - start.clientY)) {
      if (e.cancelable) e.preventDefault();
      show(index + (dx < 0 ? 1 : -1));
    }
    start = null;
  }, { passive: false });
}

let toast, toastTimer;
function showCopyToast() {
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'copy-toast';
    toast.setAttribute('role','status');
    toast.setAttribute('aria-atomic','true');
    document.body.append(toast);
  }
  clearTimeout(toastTimer);
  toast.textContent = '';
  toastTimer = setTimeout(() => {
    toast.textContent = '✓ 已複製';
    toastTimer = setTimeout(() => { toast.textContent = ''; }, 2000);
  }, 40);
}

for (const button of document.querySelectorAll('.mobile button,.copy')) {
  button.hidden = false;
  const label = button.textContent;
  let timer;
  button.onclick = async () => {
    const code = button.previousElementSibling;
    const value = button.classList.contains('copy')
      ? (code.querySelector('span') || code).textContent : location.href;
    try {
      await navigator.clipboard.writeText(value);
      showCopyToast();
      button.textContent = '✓ 已複製';
      button.classList.add('done');
      clearTimeout(timer);
      timer = setTimeout(() => {
        button.textContent = label;
        button.classList.remove('done');
      }, 1800);
    } catch {
      window.prompt('請選取並複製以下內容', value);
    }
  };
}

// The alerts dialog is inserted after this script.
document.addEventListener('DOMContentLoaded', () => {
  const targets = document.querySelectorAll('.gallery figcaption button,.view,.shot,dialog button[aria-label],.bell');
  if (!targets.length) return;
  const quick = header.querySelector('.quick');
  if (document.documentElement.lang === 'en' && quick?.textContent === 'Download safety') {
    const prefix = document.createElement('span');
    prefix.textContent = 'Download ';
    quick.replaceChildren(prefix, 'safety');
    quick.setAttribute('aria-label','Download safety');
  }

  const hover = matchMedia('(hover: hover) and (pointer: fine)');
  const tip = document.createElement('div');
  tip.className = 'ui-tip';
  tip.setAttribute('aria-hidden','true'); // Controls already have accessible names.
  if (tip.showPopover) tip.popover = 'manual';
  let active;
  function hide() {
    if (!active) return;
    tip.remove();
    active = null;
  }
  function show(target, label) {
    if (!hover.matches || active === target) return;
    hide();
    active = target;
    tip.textContent = label;
    (target.closest('dialog') || document.body).append(tip);
    tip.showPopover?.();
    position();
  }
  function position() {
    if (!active) return;
    const rect = active.getBoundingClientRect();
    const {clientWidth:w, clientHeight:h} = document.documentElement;
    if (rect.bottom <= 0 || rect.top >= h || !rect.width) return hide();
    const x = rect.left + (rect.width - tip.offsetWidth) / 2;
    const above = rect.top - tip.offsetHeight - 8;
    const y = above >= 8 ? above : rect.bottom + 8;
    tip.style.left = Math.max(8, Math.min(x, w - tip.offsetWidth - 8)) + 'px';
    tip.style.top = Math.max(8, Math.min(y, h - tip.offsetHeight - 8)) + 'px';
  }
  for (const target of targets) {
    const zoom = target.matches('.view,.shot');
    const label = zoom ? dialog.getAttribute('aria-label') :
      target.title || target.getAttribute('aria-label');
    if (zoom) target.setAttribute('aria-description',label);
    target.removeAttribute('title');
    target.addEventListener('pointerenter', e => {
      if (e.pointerType === 'mouse') show(target,label);
    });
    target.addEventListener('focus', () => {
      if (target.matches(':focus-visible')) show(target,label);
    });
    for (const event of ['pointerleave','blur','click']) {
      target.addEventListener(event, () => { if (target === active) hide(); });
    }
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape') hide(); });
  document.addEventListener('scroll', position, true);
  window.addEventListener('resize', hide);
});
