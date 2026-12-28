// Jembatan ke aplikasi Android. Di browser biasa file ini tidak melakukan apa-apa.
// WebView Android tidak punya popup cetak, unduhan blob, Web Share, dan service worker
// yang jalan dari aset aplikasi, jadi fungsi-fungsi itu diteruskan ke Flutter.
(function () {
  if (!/NekoPOSApp/.test(navigator.userAgent)) return;

  var ready = new Promise(function (resolve) {
    if (window.flutter_inappwebview && window.flutter_inappwebview.callHandler) return resolve();
    window.addEventListener('flutterInAppWebViewPlatformReady', function () { resolve(); }, { once: true });
  });
  function call(name) {
    var args = Array.prototype.slice.call(arguments, 1);
    return ready.then(function () {
      return window.flutter_inappwebview.callHandler.apply(window.flutter_inappwebview, [name].concat(args));
    });
  }

  // Aset aplikasi sudah ada di HP, service worker tidak diperlukan.
  if (navigator.serviceWorker) {
    navigator.serviceWorker.register = function () { return Promise.reject(new Error('Tidak dipakai di aplikasi')); };
  }

  window.print = function () { call('printPage'); };

  // Printer Bluetooth dan USB, dipakai struk.js.
  window.nekoPrinter = {
    daftar: function (sambungan) { return call('printerList', sambungan); },
    izinUsb: function (alamat) { return call('printerPermit', alamat); },
    cetak: function (alamat, isi) { return call('printerPrint', alamat, isi); }
  };

  // Pengingat tutup kasir jam 23.00, dipakai simple.js.
  window.nekoPengingat = {
    pasang: function (waktu, jumlah) { return call('reminderSet', waktu, jumlah); },
    izin: function (tanya) { return call('reminderPermit', tanya); },
    tujuan: function () { return call('reminderTarget'); }
  };

  // Struk dan laporan tutup kasir ditulis ke jendela baru lalu dicetak.
  // Di aplikasi, isi jendela itu dikumpulkan lalu dicetak lewat Android.
  window.open = function (url) {
    if (url && url !== 'about:blank') { call('openUrl', String(url)); return null; }
    var html = '', printed = false;
    function doPrint() { if (!printed && html) { printed = true; call('printHtml', html); } }
    var w = { document: { write: function (s) { html += s; }, writeln: function (s) { html += s + '\n'; }, close: function () {} },
      print: doPrint, close: function () {}, focus: function () {} };
    setTimeout(doPrint, 300); // laporan tutup kasir memanggil print() dari skrip di dalam HTML-nya
    return w;
  };

  // Unduhan (struk .txt, CSV, backup JSON) dibuat sebagai blob. URL blob baru dicabut
  // setelah file terbaca, karena pembacaan blob berjalan setelah click() selesai.
  var revoke = URL.revokeObjectURL.bind(URL);
  URL.revokeObjectURL = function (u) { setTimeout(function () { revoke(u); }, 10000); };
  var click = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () {
    var a = this;
    if (a.hasAttribute('download') && /^(blob|data):/.test(a.href)) {
      // Hasilnya false kalau gagal atau menu Bagikan ditutup ('dismissed'). Aplikasi lama menjawab null = berhasil. Di browser biasa click() tidak memberi hasil.
      return fetch(a.href).then(function (r) { return r.blob(); }).then(function (b) {
        return new Promise(function (res, rej) {
          var f = new FileReader();
          f.onload = function () { res(f.result); };
          f.onerror = rej;
          f.readAsDataURL(b);
        });
      }).then(function (dataUrl) { return call('saveFile', a.download || 'neko-pos.txt', dataUrl); }).then(function (hasil) { return hasil !== 'dismissed'; })
        .catch(function () { if (window.notify) window.notify('File TIDAK tersimpan. Cek sisa memori HP, lalu coba lagi.'); return false; });
    }
    return click.call(a);
  };

  navigator.share = function (d) {
    d = d || {};
    return call('share', [d.title, d.text, d.url].filter(Boolean).join('\n'));
  };
})();
