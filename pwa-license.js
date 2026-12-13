/* NEKO POS PWA + commercial-license interface.
   License activation is intentionally server-first. No license key is accepted or stored locally. */
(() => {
  const LICENSE_API = '/api/licenses'; // Configure this route on the production backend.
  let installPrompt = null;
  const byId = id => document.getElementById(id);

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
  }

  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault(); installPrompt = event;
    const button = byId('pwa-install'); if (button) button.hidden = false;
  });
  window.addEventListener('appinstalled', () => {
    installPrompt = null;
    if (typeof notify === 'function') notify('NEKO POS berhasil dipasang di perangkat.');
  });

  function openLicensePanel() {
    const existing = byId('neko-license-modal');
    if (existing) existing.remove();
    const panel = document.createElement('div');
    panel.id = 'neko-license-modal'; panel.className = 'modal-backdrop open';
    panel.innerHTML = `<section class="modal license-modal" role="dialog" aria-modal="true" aria-labelledby="license-modal-title">
      <div class="modal-head"><h2 id="license-modal-title">Lisensi NEKO POS</h2><button type="button" id="license-close" aria-label="Tutup">×</button></div>
      <div class="license-modal-body">
        <div class="license-status-box"><span>STATUS LISENSI</span><b>Belum terhubung ke server lisensi</b><small>Versi ini adalah build pengembangan. Aktivasi komersial belum dapat diverifikasi sampai backend lisensi dipasang.</small></div>
        <label for="license-key-input">Kode lisensi pembelian</label><input id="license-key-input" autocomplete="off" placeholder="NEKO-XXXX-XXXX-XXXX" maxlength="40">
        <button type="button" class="gradient-button" id="license-activate">Verifikasi lisensi</button>
        <p class="license-note">Kode lisensi akan dikirim ke server untuk diverifikasi. Jangan membagikan kode lisensi kepada orang lain. Jangan masukkan kode pembelian asli pada build demo ini.</p>
        <div class="license-help"><b>Sudah membeli NEKO POS?</b><small>Hubungi penjual dengan bukti pembelian untuk bantuan aktivasi atau pemindahan perangkat.</small></div>
      </div></section>`;
    document.body.appendChild(panel);
    const close = () => panel.remove();
    byId('license-close').onclick = close;
    panel.addEventListener('click', e => { if (e.target === panel) close(); });
    byId('license-activate').onclick = async () => {
      const key = byId('license-key-input').value.trim();
      if (!key) { if (typeof notify === 'function') notify('Masukkan kode lisensi terlebih dahulu.'); return; }
      const button = byId('license-activate'); button.disabled = true; button.textContent = 'Memverifikasi...';
      try {
        const response = await fetch(`${LICENSE_API}/activate`, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({licenseKey:key, deviceId:getDeviceId()}) });
        const result = await response.json().catch(() => ({}));
        if (!response.ok || !result.activated) throw new Error(result.message || 'Lisensi belum dapat diverifikasi.');
        // Only server-verified, non-secret entitlement metadata is retained.
        localStorage.setItem('neko-license-entitlement', JSON.stringify({licenseId:result.licenseId, plan:result.plan, activatedAt:result.activatedAt, status:'active'}));
        if (typeof notify === 'function') notify('Lisensi berhasil diverifikasi oleh server.');
        close(); updateLicenseLabel();
      } catch (error) {
        if (typeof notify === 'function') notify(error.message.includes('Failed to fetch') ? 'Server lisensi belum tersedia. Aktivasi belum bisa dilakukan.' : error.message);
      } finally { if (byId('license-activate')) { byId('license-activate').disabled = false; byId('license-activate').textContent = 'Verifikasi lisensi'; } }
    };
  }
  function getDeviceId() {
    let id = localStorage.getItem('neko-device-id');
    if (!id) { id = (crypto.randomUUID ? crypto.randomUUID() : 'neko-' + Date.now() + '-' + Math.random().toString(36).slice(2)); localStorage.setItem('neko-device-id', id); }
    return id;
  }
  function updateLicenseLabel() {
    const label = byId('license-status-label'); if (!label) return;
    let entitlement = null; try { entitlement = JSON.parse(localStorage.getItem('neko-license-entitlement') || 'null'); } catch (_) {}
    label.textContent = entitlement?.status === 'active' ? `Aktif · ${entitlement.plan || 'Lisensi terverifikasi'}` : 'Belum diaktivasi · Build pengembangan';
  }
  document.addEventListener('DOMContentLoaded', () => {
    const licenseButton = byId('license-manage'); if (licenseButton) licenseButton.addEventListener('click', openLicensePanel);
    updateLicenseLabel();
    const info = document.querySelector('.profile-footer');
    if (info && !byId('pwa-install')) {
      const install = document.createElement('button'); install.id = 'pwa-install'; install.className = 'profile-link'; install.type = 'button'; install.hidden = false;
      install.innerHTML = '<span>⌂</span><span><b>Pasang NEKO POS</b><small>Tambahkan aplikasi ke layar utama perangkat</small></span><strong>›</strong>';
      install.onclick = async () => {
        if (installPrompt) { installPrompt.prompt(); await installPrompt.userChoice; installPrompt = null; install.hidden = true; }
        else if (/iphone|ipad|ipod/i.test(navigator.userAgent)) { if (typeof notify === 'function') notify('Di Safari: tekan Bagikan, lalu pilih Tambahkan ke Layar Utama.'); }
        else if (typeof notify === 'function') notify('Gunakan menu browser lalu pilih Instal aplikasi atau Tambahkan ke layar utama.');
      };
      info.prepend(install);
    }
  });
})();
