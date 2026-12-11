// 採用情報（/recruit/）用のスクリプト。メニュー開閉と年表示は /script.js が担当。
(function () {
  var form = document.getElementById('entry-form');
  if (!form) return;

  // 1) ?type=visit / ?type=casual で申込種類を最初から選んでおく
  var m = location.search.match(/[?&]type=(apply|visit|casual)/);
  if (m) {
    var r = form.querySelector('input[name="type"][value="' + m[1] + '"]');
    if (r) r.checked = true;
  }

  // 2) 見学・面談を選んだときだけ「希望日時」を出す
  var dateField = document.getElementById('f-date');
  function syncType() {
    var c = form.querySelector('input[name="type"]:checked');
    var show = c && (c.value === 'visit' || c.value === 'casual');
    if (dateField) dateField.hidden = !show;
  }
  form.querySelectorAll('input[name="type"]').forEach(function (el) { el.addEventListener('change', syncType); });
  syncType();

  // 3) 添付ファイルの容量チェック（data-max-mb）
  form.querySelectorAll('input[type=file][data-max-mb]').forEach(function (el) {
    el.addEventListener('change', function () {
      var max = parseFloat(el.getAttribute('data-max-mb')) * 1024 * 1024;
      var f = el.files && el.files[0];
      if (f && f.size > max) {
        alert('ファイルが大きすぎます（上限 ' + el.getAttribute('data-max-mb') + 'MB）。');
        el.value = '';
      }
    });
  });

  // 4) 送信：メールソフトで ttamaki@mowasol.com 宛のメールを作る（外部サービスは使わない）。
  //    件名と14項目すべてを本文に入れ、そのあと送信完了ページ（entry/thanks/）へ移る。
  //    添付ファイルは mailto では付けられないので、ファイル名を本文に書き、メールに添付するよう案内する。
  var FIELDS = [
    ['type', 'お申し込みの種類'],
    ['name', '氏名'],
    ['kana', 'フリガナ'],
    ['email', 'メールアドレス'],
    ['tel', '電話番号'],
    ['age', '年齢'],
    ['area', 'お住まいの地域'],
    ['license', '普通自動車運転免許'],
    ['contact', '希望の連絡方法'],
    ['date', '見学・面談の希望日時'],
    ['resume', '履歴書の添付'],
    ['cv', '職務経歴書の添付'],
    ['message', '質問・メッセージ'],
    ['consent', '個人情報の取り扱いへの同意']
  ];
  var typeNames = { apply: '応募する', visit: '見学を申し込む', casual: 'カジュアル面談を申し込む' };

  function fieldValue(name) {
    var els = form.querySelectorAll('[name="' + name + '"]');
    if (!els.length) return '';
    var first = els[0];
    if (first.type === 'file') {
      return Array.prototype.map.call(first.files || [], function (f) { return f.name; }).join('、');
    }
    if (first.type === 'radio' || first.type === 'checkbox') {
      var vals = [];
      els.forEach(function (el) { if (el.checked) vals.push(el.value); });
      var v = vals.join('、');
      if (name === 'type') v = typeNames[v] || v;
      return v;
    }
    return (first.value || '').trim();
  }

  function buildMail() {
    var lines = ['採用サイトからのお申し込みです。', ''];
    var anyFile = false;
    FIELDS.forEach(function (f) {
      var v = fieldValue(f[0]);
      if (f[0] === 'date' && dateField && dateField.hidden && !v) v = '（応募のため該当なし）';
      if ((f[0] === 'resume' || f[0] === 'cv') && v) { anyFile = true; v += '（このメールに添付してください）'; }
      v = v.replace(/\r\n|\r|\n/g, '\r\n');
      if (/[\r\n]/.test(v)) {
        // 複数行の入力は、見出しの次の行から字下げして書く
        lines.push(f[1] + '：');
        v.split('\r\n').forEach(function (l) { lines.push('　' + l); });
        return;
      }
      lines.push(f[1] + '：' + (v || '（未入力）'));
    });
    if (anyFile) lines.push('', '※履歴書・職務経歴書は、このメールに添付してから送信してください。');
    // メールソフトによって改行が崩れないよう CRLF にする
    var body = lines.join('\r\n');
    var subject = '【採用】' + (typeNames[fieldValue('type') && form.querySelector('input[name="type"]:checked').value] || 'お申し込み') +
      '（' + fieldValue('name') + '）';
    var to = form.getAttribute('data-mailto') || 'ttamaki@mowasol.com';
    return 'mailto:' + to + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  }

  function openMail(href) {
    // ページを離れずにメールソフトを起動する（リンクをクリックするのと同じ動き）
    var a = document.createElement('a');
    a.href = href;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { if (a.parentNode) a.parentNode.removeChild(a); }, 0);
  }

  var sending = false;
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (sending) return;
    if (!form.reportValidity()) return;
    // 入力チェック用の隠し欄（ボット対策）。入っていたら送らない
    var hp = form.querySelector('input[name="_gotcha"]');
    if (hp && hp.value) return;
    sending = true;
    var href = buildMail();
    form.setAttribute('data-mailto-href', href); // 確認用
    openMail(href);
    var msg = document.getElementById('form-msg');
    if (msg) msg.classList.add('show');
    var thanks = form.getAttribute('data-thanks') || 'thanks/';
    setTimeout(function () { location.href = thanks; }, 1200);
  });
})();
