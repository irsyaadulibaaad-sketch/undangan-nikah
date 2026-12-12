(function () {
  const content = document.getElementById("dpContent");
  const token = new URLSearchParams(location.search).get("t");

  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function showError(title, text) {
    content.innerHTML =
      '<div class="dp-icon">&#10060;</div>' +
      '<div class="dp-title">' + esc(title) + "</div>" +
      '<div class="dp-text">' + esc(text) + "</div>";
  }

  function showLoading() {
    content.innerHTML = '<div class="dp-spinner"></div>';
  }

  function showInactive() {
    content.innerHTML =
      '<div class="dp-icon">&#9203;</div>' +
      '<div class="dp-title">Games Belum Dimulai</div>' +
      '<div class="dp-text">QR ini belum aktif. Silakan hubungi panitia.</div>';
  }

  function showAlreadyClaimed(qr) {
    const by = qr.claimed_name ? esc(qr.claimed_name) : "tamu lain";
    content.innerHTML =
      '<div class="dp-badge dp-badge-claim">Sudah Diklaim</div>' +
      '<div class="dp-icon">&#128274;</div>' +
      '<div class="dp-title">Hadiah Sudah Diklaim</div>' +
      '<div class="dp-text">QR ini sudah diklaim oleh <b>' + by + "</b>.<br>Silakan cari QR lainnya.</div>";
  }

  function showForm(qr) {
    if (qr.kind === "zonk") {
      content.innerHTML =
        '<div class="dp-icon">&#127873;</div>' +
        '<div class="dp-title">QR Ditemukan!</div>' +
        '<div class="dp-text">Isi nama Anda untuk membuka hasilnya.</div>' +
        '<input id="dpName" class="dp-input" type="text" placeholder="Nama lengkap" autocomplete="name" maxlength="60">' +
        '<button id="dpClaimBtn" class="dp-btn">Klaim Sekarang</button>' +
        '<div id="dpMsg" class="dp-msg"></div>';
    } else {
      content.innerHTML =
        '<div class="dp-icon">&#127881;</div>' +
        '<div class="dp-title">Selamat, QR Berhadiah!</div>' +
        '<div class="dp-text">Isi nama Anda untuk mengklaim hadiah ini.</div>' +
        '<input id="dpName" class="dp-input" type="text" placeholder="Nama lengkap" autocomplete="name" maxlength="60">' +
        '<button id="dpClaimBtn" class="dp-btn">Klaim Hadiah</button>' +
        '<div id="dpMsg" class="dp-msg"></div>';
    }

    const nameInput = document.getElementById("dpName");
    const claimBtn = document.getElementById("dpClaimBtn");
    const msg = document.getElementById("dpMsg");

    async function claim() {
      const name = nameInput.value.trim();
      if (name.length < 2) {
        msg.textContent = "Nama minimal 2 huruf.";
        nameInput.focus();
        return;
      }
      claimBtn.disabled = true;
      claimBtn.textContent = "Memproses...";
      msg.textContent = "";

      const { data, error } = await supabaseClient
        .from("game_qr")
        .update({
          claimed: true,
          claimed_name: name,
          claimed_at: new Date().toISOString()
        })
        .eq("token", token)
        .eq("claimed", false)
        .select();

      if (error) {
        claimBtn.disabled = false;
        claimBtn.textContent = "Coba Lagi";
        msg.textContent = "Gagal klaim: " + error.message;
        return;
      }

      if (!data || data.length === 0) {
        const { data: fresh } = await supabaseClient
          .from("game_qr")
          .select("claimed, claimed_name, kind")
          .eq("token", token)
          .maybeSingle();
        if (fresh && fresh.claimed) showAlreadyClaimed(fresh);
        else showError("Gagal Klaim", "QR tidak dapat diklaim. Coba lagi.");
        return;
      }

      showResult(data[0]);
    }

    claimBtn.addEventListener("click", claim);
    nameInput.addEventListener("keydown", function (e) {
      if (e.key === "Enter") claim();
    });
    nameInput.focus();
  }

  function showResult(qr) {
    if (qr.kind === "zonk") {
      content.innerHTML =
        '<div class="dp-badge dp-badge-zonk">Zonk</div>' +
        (qr.image ? '<img class="dp-photo" src="' + esc(qr.image) + '" alt="Zonk">' : "") +
        '<div class="dp-title">Belum Beruntung!</div>' +
        '<div class="dp-text">Maaf, QR ini bukan hadiah. Terima kasih sudah ikut bermain!</div>' +
        '<div class="dp-small">Selamat menikmati acara Irsyaadul &amp; Refalina.</div>';
      return;
    }

    content.innerHTML =
      '<div class="dp-badge dp-badge-win">Selamat</div>' +
      (qr.image ? '<img class="dp-photo" src="' + esc(qr.image) + '" alt="Hadiah">' : "") +
      '<div class="dp-prize-name">' + esc(qr.prize_name || "Hadiah") + "</div>" +
      '<div class="dp-text">Anda berhasil mengklaim hadiah ini. <b>Screenshot halaman ini</b> dan tunjukkan ke panitia untuk mengambil hadiah, agar aman jika halaman tertutup atau aplikasi tertutup.</div>' +
      '<div class="dp-small">Diklaim oleh <b>' + esc(qr.claimed_name) + "</b></div>";
  }

  async function init() {
    if (!token) {
      showError("QR Tidak Valid", "Token QR tidak ditemukan.");
      return;
    }
    showLoading();

    const { data: state } = await supabaseClient
      .from("game_state")
      .select("active")
      .eq("id", 1)
      .maybeSingle();

    const { data: qr, error } = await supabaseClient
      .from("game_qr")
      .select("*")
      .eq("token", token)
      .maybeSingle();

    if (error || !qr) {
      showError("QR Tidak Dikenali", "QR ini tidak terdaftar dalam permainan.");
      return;
    }

    if (!state || !state.active) {
      showInactive();
      return;
    }

    if (qr.kind === "zonk") {
      showResult(qr);
      return;
    }

    if (qr.claimed) {
      showAlreadyClaimed(qr);
      return;
    }

    showForm(qr);
  }

  init();
})();
