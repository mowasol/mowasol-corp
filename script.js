// 1) スマホのメニュー開け閉め
(function () {
  var btn = document.querySelector('.nav-btn');
  var nav = document.getElementById('nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
    });
  }
})();

// 2) ヒーローのオシロ風波形（装飾。数値や測定データではありません）
(function () {
  var svg = document.getElementById('wave');
  if (!svg) return;
  var NS = 'http://www.w3.org/2000/svg';
  function trace(cls, d) {
    var p = document.createElementNS(NS, 'path');
    p.setAttribute('class', 'tr ' + cls); p.setAttribute('d', d); svg.appendChild(p);
  }
  function fn(f) {
    var d = '';
    for (var i = 0; i <= 320; i++) { var t = i / 320; d += (i ? ' L' : 'M') + (t * 640).toFixed(1) + ' ' + f(t).toFixed(1); }
    return d;
  }
  trace('t1', fn(function (t) { return 112 + 36 * Math.sin(t * Math.PI * 8) + 9 * Math.sin(t * Math.PI * 23); }));
  var segs = [0, .06, .14, .2, .33, .38, .5, .58, .66, .7, .84, .9, 1], lvl = 262, d = 'M0 262';
  for (var i = 1; i < segs.length; i++) { var x = (segs[i] * 640).toFixed(1); d += ' L' + x + ' ' + lvl; lvl = lvl === 262 ? 222 : 262; d += ' L' + x + ' ' + lvl; }
  trace('t2', d);
  trace('t3', fn(function (t) { return 312 + 22 * Math.sin(t * Math.PI * 3) * Math.exp(-t * 1.2) * Math.cos(t * Math.PI * 14); }));
})();

// 3) 印刷ボタン
document.querySelectorAll('[data-print]').forEach(function (b) {
  b.addEventListener('click', function (e) { e.preventDefault(); window.print(); });
});
var yr = document.getElementById('yr'); if (yr) yr.textContent = new Date().getFullYear();

// 4) スマホでは、太陽フレアと惑星の縁が見える位置にヒーロー背景を合わせる
(function () {
  var svg = document.querySelector('.hero-trails svg');
  if (!svg) return;
  var mq = window.matchMedia('(max-width: 759px)');
  function apply() {
    if (!mq.matches) {
      svg.setAttribute('viewBox', '0 0 1600 900');
      return;
    }
    var box = svg.getBoundingClientRect();
    if (!box.width || !box.height) return;
    var aspect = box.width / box.height;
    // 惑星を外したので、太陽のハロー全体が見える。
    // スマホの縦長ヒーローで拡大しすぎないよう、viewBox を広げて縮小し、右上のグローにする。
    var vbH = 2800;
    var vbW = vbH * aspect;
    var sunX = 1329.4;
    var sunY = 384.8;
    var minX = sunX - 0.90 * vbW;
    var minY = sunY - 0.11 * vbH;
    svg.setAttribute('viewBox', minX.toFixed(1) + ' ' + minY.toFixed(1) + ' ' + vbW.toFixed(1) + ' ' + vbH);
  }
  apply();
  window.addEventListener('resize', apply);
  if (mq.addEventListener) mq.addEventListener('change', apply);
})();
