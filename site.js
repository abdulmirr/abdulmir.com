// Strips: prev/next step one item at a time and the counter follows the scroll.
// Viewer: any a.zoom opens its href full screen; arrows, keys and swipes move
// through the other a.zoom links in the same .strip or .pair.
(function () {
  var behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';

  document.querySelectorAll('.strip-wrap').forEach(function (wrap) {
    var strip = wrap.querySelector('.strip'), items = [].slice.call(strip.children), count = wrap.querySelector('.count');
    function index() {
      var i = 0;
      while (i < items.length - 1 && items[i + 1].offsetLeft <= strip.scrollLeft + 1) i++;
      return i;
    }
    function go(d) {
      var i = index();
      // partway past an item (e.g. scrolled to the end): "prev" first realigns to it
      if (d < 0 && strip.scrollLeft > items[i].offsetLeft + 1) d = 0;
      i = Math.max(0, Math.min(items.length - 1, i + d));
      strip.scrollTo({ left: items[i].offsetLeft, behavior: behavior });
    }
    wrap.querySelector('.prev').addEventListener('click', function () { go(-1); });
    wrap.querySelector('.next').addEventListener('click', function () { go(1); });
    strip.addEventListener('scroll', function () {
      var end = strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 2;
      count.textContent = (end ? items.length : index() + 1) + ' / ' + items.length;
    }, { passive: true });
  });

  var links = [].slice.call(document.querySelectorAll('a.zoom'));
  if (!links.length) return;

  var box = document.createElement('div');
  box.className = 'lightbox';
  box.hidden = true;
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', 'Image viewer');
  box.innerHTML = '<img alt="">' +
    '<button class="lb-close" type="button" aria-label="Close">&times;</button>' +
    '<div class="lb-bar"><button class="lb-prev" type="button" aria-label="Previous">&larr;</button>' +
    '<span class="lb-count"></span>' +
    '<button class="lb-next" type="button" aria-label="Next">&rarr;</button></div>';
  document.body.appendChild(box);

  var img = box.querySelector('img'), bar = box.querySelector('.lb-bar'), count = box.querySelector('.lb-count'),
      closeBtn = box.querySelector('.lb-close'), prevBtn = box.querySelector('.lb-prev'), nextBtn = box.querySelector('.lb-next'),
      group = [], index = 0;

  // size the image to fit the box from the thumbnail's width/height, so it
  // doesn't jump when the full-size file replaces the thumbnail
  function fit() {
    var t = group[index].querySelector('img'), cs = getComputedStyle(box),
        W = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight),
        H = box.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom),
        // the loaded thumbnail's real shape wins (photo files can carry rotated
        // dimensions); the width/height attributes cover a thumbnail still loading
        r = t.naturalWidth && t.naturalHeight ? t.naturalWidth / t.naturalHeight : t.getAttribute('width') / t.getAttribute('height'),
        w = Math.min(W, H * r);
    img.style.width = w + 'px';
    img.style.height = w / r + 'px';
  }

  function show(i) {
    index = i;
    var a = group[i], thumb = a.querySelector('img'), full = new Image();
    img.alt = thumb.alt;
    img.src = thumb.currentSrc || thumb.src;
    full.onload = function () { if (group[index] === a) img.src = a.href; };
    full.src = a.href;
    fit();
    bar.hidden = group.length < 2;
    count.textContent = (i + 1) + ' / ' + group.length;
    prevBtn.disabled = i === 0;
    nextBtn.disabled = i === group.length - 1;
    if (document.activeElement && document.activeElement.disabled) closeBtn.focus();
    [i - 1, i + 1].forEach(function (j) { if (group[j]) new Image().src = group[j].href; });
  }

  function step(d) {
    var i = index + d;
    if (i >= 0 && i < group.length) show(i);
  }

  function open(a) {
    group = [].slice.call((a.closest('.strip, .pair') || a.parentNode).querySelectorAll('a.zoom'));
    box.hidden = false;
    document.body.style.overflow = 'hidden';
    show(group.indexOf(a));
    closeBtn.focus();
  }

  function close() {
    var a = group[index], strip = a.closest('.strip');
    box.hidden = true;
    document.body.style.overflow = '';
    img.removeAttribute('src');
    // leave the strip on the page the viewer ended on
    if (strip) strip.scrollTo({ left: a.offsetLeft, behavior: 'auto' });
    a.focus({ preventScroll: true });
  }

  links.forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); open(a); });
  });
  box.addEventListener('click', function (e) { if (e.target === box || e.target === img) close(); });
  closeBtn.addEventListener('click', close);
  prevBtn.addEventListener('click', function () { step(-1); });
  nextBtn.addEventListener('click', function () { step(1); });
  window.addEventListener('resize', function () { if (!box.hidden) fit(); });

  document.addEventListener('keydown', function (e) {
    if (box.hidden) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') step(-1);
    else if (e.key === 'ArrowRight') step(1);
    else if (e.key === 'Tab') {
      var f = [closeBtn, prevBtn, nextBtn].filter(function (b) { return !b.disabled && !b.closest('[hidden]'); }),
          k = f.indexOf(document.activeElement);
      e.preventDefault();
      f[(k + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });

  var x0 = null;
  box.addEventListener('touchstart', function (e) { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
  box.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0;
    x0 = null;
    if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1);
  });
}());
