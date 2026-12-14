/* =====================================================
   1. DATA
   Data disimpan di localStorage supaya tidak hilang
   saat halaman di-refresh.
   ===================================================== */

// Data lama versi SMK dibuang satu kali supaya diganti data versi SMA
if (localStorage.getItem("versiData") !== "sma") {
  localStorage.removeItem("dataSiswa");
  localStorage.removeItem("dataKasus");
  localStorage.setItem("versiData", "sma");
}

var dataSiswa = JSON.parse(localStorage.getItem("dataSiswa")) || [
  { nis: "2026001", nama: "Ahmad Fauzi", asal: "SMP N 1 Cibingbin", alamat: "Ds. Cibingbin", kelas: "X", jurusan: "-" },
  { nis: "2026002", nama: "Siti Nurhaliza", asal: "SMP N 2 Cibingbin", alamat: "Ds. Sindang Jawa", kelas: "X", jurusan: "-" },
  { nis: "2025014", nama: "Bagas Prasetyo", asal: "SMP N 2 Cibingbin", alamat: "DS. Sindang Jawa", kelas: "XI", jurusan: "IPA" },
  { nis: "2024008", nama: "Rizky Maulana", asal: "MTs 8 Kuningan", alamat: "Ds. Cipondok", kelas: "XII", jurusan: "IPS" }
];

var dataUser = JSON.parse(localStorage.getItem("dataUser")) || [
  { id: 1, nama: "Operator Sekolah", username: "operator", password: "operator123", peran: "operator" },
  { id: 2, nama: "Guru BK Sekolah", username: "guru bk", password: "bk12345", peran: "bk" },
  { id: 3, nama: "Kesiswaan Sekolah", username: "kesiswaan", password: "kesiswaan123", peran: "kesiswaan" }
];

var dataKasus = JSON.parse(localStorage.getItem("dataKasus")) || [
  { id: 1, nis: "2025014", nama: "Bagas Prasetyo", kelas: "XI IPA", jenis: "Membolos", tanggal: "2026-11-03",
    tempat: "Belakang kantin", saksi: "Pak Joko", deskripsi: "Tidak masuk kelas jam ke-3 sampai ke-5.",
    status: "Telah ditindaklanjuti", tindakan: "Panggilan orang tua", catatan: "Orang tua hadir.", tglSelesai: "2026-11-05" },
  { id: 2, nis: "2024008", nama: "Rizky Maulana", kelas: "XII IPS", jenis: "Berkelahi", tanggal: "2026-11-10",
    tempat: "Lapangan basket", saksi: "Dimas", deskripsi: "Adu mulut lalu dorong-dorongan.",
    status: "Belum ditindaklanjuti", tindakan: "", catatan: "", tglSelesai: "" }
];

// Fungsi untuk menyimpan semua data ke localStorage
function simpanData() {
  localStorage.setItem("dataSiswa", JSON.stringify(dataSiswa));
  localStorage.setItem("dataUser", JSON.stringify(dataUser));
  localStorage.setItem("dataKasus", JSON.stringify(dataKasus));
}

// Variabel penanda (siapa yang login, data apa yang sedang diedit)
var penggunaAktif = null;
var nisDiedit = null;        // null artinya sedang TAMBAH siswa baru
var idUserDiedit = null;     // null artinya sedang TAMBAH akun baru
var idKasusDiproses = null;

var namaPeran = { operator: "Operator Sekolah", bk: "Guru BK", kesiswaan: "Kesiswaan" };

/* =====================================================
   2. LOGIN DAN LOGOUT
   ===================================================== */
document.getElementById("formLogin").addEventListener("submit", function (e) {
  e.preventDefault();   // supaya halaman tidak reload

  var username = document.getElementById("inputUsername").value;
  var password = document.getElementById("inputPassword").value;

  // Cari akun yang username dan password-nya cocok
  var ditemukan = null;
  for (var i = 0; i < dataUser.length; i++) {
    if (dataUser[i].username === username && dataUser[i].password === password) {
      ditemukan = dataUser[i];
    }
  }

  if (ditemukan === null) {
    document.getElementById("pesanError").textContent = "Username atau password salah.";
    return;
  }

  penggunaAktif = ditemukan;
  document.getElementById("pesanError").textContent = "";
  document.getElementById("halamanLogin").classList.add("sembunyi");
  document.getElementById("halamanApp").classList.remove("sembunyi");
  document.getElementById("namaPengguna").textContent = ditemukan.nama + " (" + namaPeran[ditemukan.peran] + ")";

  tampilkanMenuSesuaiPeran();
  tampilkanSemua();
});

function keluar() {
  penggunaAktif = null;
  document.getElementById("halamanApp").classList.add("sembunyi");
  document.getElementById("halamanLogin").classList.remove("sembunyi");
  document.getElementById("formLogin").reset();
}

/* =====================================================
   3. MENU DAN TAB (inti dari role based access control)
   ===================================================== */
function tampilkanMenuSesuaiPeran() {
  var semuaMenu = document.querySelectorAll(".menu");
  var menuPertama = null;

  for (var i = 0; i < semuaMenu.length; i++) {
    // Menu hanya tampil kalau data-peran sama dengan peran pengguna
    if (semuaMenu[i].dataset.peran === penggunaAktif.peran) {
      semuaMenu[i].style.display = "block";
      if (menuPertama === null) menuPertama = semuaMenu[i];
    } else {
      semuaMenu[i].style.display = "none";
    }
  }
  menuPertama.click();   // buka menu pertama otomatis
}

function bukaTab(idTab) {
  // Sembunyikan semua panel
  var semuaPanel = document.querySelectorAll(".panel");
  for (var i = 0; i < semuaPanel.length; i++) {
    semuaPanel[i].classList.remove("tampil");
  }
  // Tampilkan panel yang dipilih
  document.getElementById(idTab).classList.add("tampil");

  // Tandai tombol menu yang aktif dan isi judul halaman
  var semuaMenu = document.querySelectorAll(".menu");
  for (var j = 0; j < semuaMenu.length; j++) {
    semuaMenu[j].classList.remove("aktif");
    if (semuaMenu[j].getAttribute("onclick").indexOf(idTab) > -1) {
      semuaMenu[j].classList.add("aktif");
      document.getElementById("judulHalaman").textContent = semuaMenu[j].textContent;
    }
  }
}

// Isi ulang semua tabel (dipanggil setiap data berubah)
function tampilkanSemua() {
  tampilkanSiswa("operator");
  tampilkanSiswa("bk");
  tampilkanRekap();
  tampilkanUser();
  tampilkanRiwayat();
  tampilkanMasuk();
  tampilkanProses();
  tampilkanArsip();
  isiDaftarNis();
}

// Membuat teks status berwarna
function labelStatus(status) {
  if (status === "Telah ditindaklanjuti") {
    return "<span class='status-sudah'>" + status + "</span>";
  }
  return "<span class='status-belum'>" + status + "</span>";
}

// Kelas X belum ada jurusan (campuran), kelas XI dan XII punya IPA atau IPS
function namaKelas(s) {
  if (s.jurusan === "-") return s.kelas;
  return s.kelas + " " + s.jurusan;
}

// Di form siswa: kelas X jurusannya dikunci "-", kelas XI dan XII pilih IPA atau IPS
function aturJurusan() {
  var kelas = document.getElementById("siswa-kelas").value;
  var pilihJurusan = document.getElementById("siswa-jurusan");
  if (kelas === "X") {
    pilihJurusan.value = "-";
    pilihJurusan.disabled = true;
  } else {
    pilihJurusan.disabled = false;
    if (pilihJurusan.value === "-") pilihJurusan.value = "IPA";
  }
}

function formatTanggal(tgl) {
  if (!tgl) return "-";
  var bagian = tgl.split("-");           // "2026-11-03" jadi ["2026","11","03"]
  return bagian[2] + "/" + bagian[1] + "/" + bagian[0];
}

/* =====================================================
   4. DATA SISWA (Operator dan Guru BK)
   awalan = "operator" atau "bk"
   ===================================================== */
function tampilkanSiswa(awalan) {
  var kataKunci = document.getElementById(awalan + "-cari").value.toLowerCase();
  var kelasDipilih = document.getElementById(awalan + "-kelas").value;
  var jurusanDipilih = document.getElementById(awalan + "-jurusan").value;
  var html = "";

  for (var i = 0; i < dataSiswa.length; i++) {
    var s = dataSiswa[i];

    // Cek apakah siswa ini cocok dengan pencarian dan filter
    var cocokNama = s.nis.indexOf(kataKunci) > -1 || s.nama.toLowerCase().indexOf(kataKunci) > -1;
    var cocokKelas = kelasDipilih === "" || s.kelas === kelasDipilih;
    var cocokJurusan = jurusanDipilih === "" || s.jurusan === jurusanDipilih;
    if (!(cocokNama && cocokKelas && cocokJurusan)) continue;   // lewati kalau tidak cocok

    html += "<tr>";
    html += "<td>" + s.nis + "</td><td>" + s.nama + "</td><td>" + s.asal + "</td>";
    html += "<td>" + s.alamat + "</td><td>" + s.kelas + "</td><td>" + s.jurusan + "</td>";
    // Operator dan Guru BK sama-sama boleh mengelola data siswa
    html += "<td><button class='kecil' onclick=\"bukaFormSiswa('" + s.nis + "')\">Ubah</button> ";
    html += "<button class='kecil merah' onclick=\"hapusSiswa('" + s.nis + "')\">Hapus</button></td>";
    html += "</tr>";
  }

  if (html === "") html = "<tr><td colspan='7'>Tidak ada data siswa.</td></tr>";
  document.getElementById(awalan + "-tabel").innerHTML = html;
}

// Buka pop-up. nis = null berarti tambah baru, selain itu berarti ubah.
function bukaFormSiswa(nis) {
  nisDiedit = nis;
  document.getElementById("formSiswa").reset();

  if (nis === null) {
    document.getElementById("judulDialogSiswa").textContent = "Tambah Siswa";
    document.getElementById("siswa-nis").readOnly = false;
  } else {
    document.getElementById("judulDialogSiswa").textContent = "Ubah Data Siswa";
    var s = dataSiswa.find(function (x) { return x.nis === nis; });
    document.getElementById("siswa-nis").value = s.nis;
    document.getElementById("siswa-nis").readOnly = true;    // NIS tidak boleh diubah
    document.getElementById("siswa-nama").value = s.nama;
    document.getElementById("siswa-asal").value = s.asal;
    document.getElementById("siswa-alamat").value = s.alamat;
    document.getElementById("siswa-kelas").value = s.kelas;
    document.getElementById("siswa-jurusan").value = s.jurusan;
  }
  aturJurusan();
  document.getElementById("dialogSiswa").showModal();
}

document.getElementById("formSiswa").addEventListener("submit", function (e) {
  e.preventDefault();
  var siswaBaru = {
    nis: document.getElementById("siswa-nis").value,
    nama: document.getElementById("siswa-nama").value,
    asal: document.getElementById("siswa-asal").value,
    alamat: document.getElementById("siswa-alamat").value,
    kelas: document.getElementById("siswa-kelas").value,
    jurusan: document.getElementById("siswa-jurusan").value
  };

  if (nisDiedit === null) {
    // Mode tambah: cek NIS belum dipakai
    var sudahAda = dataSiswa.some(function (x) { return x.nis === siswaBaru.nis; });
    if (sudahAda) { alert("NIS sudah terdaftar."); return; }
    dataSiswa.push(siswaBaru);
  } else {
    // Mode ubah: ganti data lama dengan yang baru
    for (var i = 0; i < dataSiswa.length; i++) {
      if (dataSiswa[i].nis === nisDiedit) dataSiswa[i] = siswaBaru;
    }
  }

  simpanData();
  tampilkanSemua();
  document.getElementById("dialogSiswa").close();
});

function hapusSiswa(nis) {
  if (!confirm("Hapus siswa dengan NIS " + nis + "?")) return;
  dataSiswa = dataSiswa.filter(function (x) { return x.nis !== nis; });   // buang yang NIS-nya sama
  simpanData();
  tampilkanSemua();
}

/* =====================================================
   5. MANAJEMEN USER (Operator)
   ===================================================== */
function tampilkanUser() {
  var html = "";
  for (var i = 0; i < dataUser.length; i++) {
    var u = dataUser[i];
    if (u.peran === "operator") continue;    // akun operator tidak ditampilkan
    html += "<tr><td>" + u.nama + "</td><td>" + u.username + "</td><td>" + namaPeran[u.peran] + "</td>";
    html += "<td><button class='kecil' onclick='bukaFormUser(" + u.id + ")'>Ubah</button></td></tr>";
  }
  document.getElementById("user-tabel").innerHTML = html;
}

function bukaFormUser(id) {
  idUserDiedit = id;
  document.getElementById("formUser").reset();

  if (id === null) {
    document.getElementById("judulDialogUser").textContent = "Tambah Akun";
  } else {
    document.getElementById("judulDialogUser").textContent = "Ubah Akun";
    var u = dataUser.find(function (x) { return x.id === id; });
    document.getElementById("user-nama").value = u.nama;
    document.getElementById("user-username").value = u.username;
    document.getElementById("user-password").value = u.password;
    document.getElementById("user-peran").value = u.peran;
  }
  document.getElementById("dialogUser").showModal();
}

document.getElementById("formUser").addEventListener("submit", function (e) {
  e.preventDefault();
  var nama = document.getElementById("user-nama").value;
  var username = document.getElementById("user-username").value;
  var password = document.getElementById("user-password").value;
  var peran = document.getElementById("user-peran").value;

  if (idUserDiedit === null) {
    var idBaru = dataUser.length + 1;
    dataUser.push({ id: idBaru, nama: nama, username: username, password: password, peran: peran });
  } else {
    var u = dataUser.find(function (x) { return x.id === idUserDiedit; });
    u.nama = nama; u.username = username; u.password = password; u.peran = peran;
  }

  simpanData();
  tampilkanSemua();
  document.getElementById("dialogUser").close();
});

/* =====================================================
   6. INPUT PELANGGARAN (Guru BK)
   ===================================================== */
// Mengisi daftar saran NIS pada kolom input
function isiDaftarNis() {
  var html = "";
  for (var i = 0; i < dataSiswa.length; i++) {
    html += "<option value='" + dataSiswa[i].nis + "'>" + dataSiswa[i].nama + "</option>";
  }
  document.getElementById("daftarNis").innerHTML = html;
}

// Saat NIS diketik, nama dan kelas terisi otomatis
document.getElementById("pel-nis").addEventListener("input", function () {
  var nisDiketik = this.value;
  var s = dataSiswa.find(function (x) { return x.nis === nisDiketik; });
  if (s) {
    document.getElementById("pel-nama").value = s.nama;
    document.getElementById("pel-kelas").value = namaKelas(s);
  } else {
    document.getElementById("pel-nama").value = "";
    document.getElementById("pel-kelas").value = "";
  }
});

document.getElementById("formPelanggaran").addEventListener("submit", function (e) {
  e.preventDefault();

  if (document.getElementById("pel-nama").value === "") {
    alert("NIS belum terdaftar. Cek di menu Data Siswa.");
    return;
  }

  var idBaru = 1;
  if (dataKasus.length > 0) idBaru = dataKasus[dataKasus.length - 1].id + 1;

  dataKasus.push({
    id: idBaru,
    nis: document.getElementById("pel-nis").value,
    nama: document.getElementById("pel-nama").value,
    kelas: document.getElementById("pel-kelas").value,
    jenis: document.getElementById("pel-jenis").value,
    tanggal: document.getElementById("pel-tanggal").value,
    tempat: document.getElementById("pel-tempat").value,
    saksi: document.getElementById("pel-saksi").value,
    deskripsi: document.getElementById("pel-deskripsi").value,
    status: "Belum ditindaklanjuti",    // status awal selalu belum
    tindakan: "", catatan: "", tglSelesai: ""
  });

  simpanData();
  tampilkanSemua();
  this.reset();
  alert("Pelanggaran berhasil dicatat.");
  bukaTab("bk-riwayat");
});

/* =====================================================
   7. TABEL KASUS (riwayat, laporan masuk, proses, arsip, rekap)
   ===================================================== */
function infoSiswa(k) {
  return k.nama + "<br><small>" + k.nis + " - " + k.kelas + "</small>";
}

// Guru BK: riwayat pelanggaran
function tampilkanRiwayat() {
  var filter = document.getElementById("bk-filterStatus").value;
  var html = "";
  for (var i = 0; i < dataKasus.length; i++) {
    var k = dataKasus[i];
    if (filter !== "" && k.status !== filter) continue;
    html += "<tr><td>" + formatTanggal(k.tanggal) + "</td><td>" + infoSiswa(k) + "</td><td>" + k.jenis +
            "</td><td>" + k.tempat + "</td><td>" + labelStatus(k.status) + "</td></tr>";
  }
  if (html === "") html = "<tr><td colspan='5'>Belum ada data.</td></tr>";
  document.getElementById("riwayat-tabel").innerHTML = html;
}

// Kesiswaan: daftar laporan masuk
function tampilkanMasuk() {
  var filter = document.getElementById("kes-filterStatus").value;
  var html = "";
  for (var i = 0; i < dataKasus.length; i++) {
    var k = dataKasus[i];
    if (filter !== "" && k.status !== filter) continue;
    html += "<tr><td>" + formatTanggal(k.tanggal) + "</td><td>" + infoSiswa(k) + "</td><td>" + k.jenis +
            "</td><td>" + k.deskripsi + "</td><td>" + labelStatus(k.status) + "</td></tr>";
  }
  if (html === "") html = "<tr><td colspan='5'>Belum ada laporan.</td></tr>";
  document.getElementById("masuk-tabel").innerHTML = html;
}

// Kesiswaan: hanya kasus yang belum ditindaklanjuti
function tampilkanProses() {
  var html = "";
  for (var i = 0; i < dataKasus.length; i++) {
    var k = dataKasus[i];
    if (k.status === "Telah ditindaklanjuti") continue;
    html += "<tr><td>" + formatTanggal(k.tanggal) + "</td><td>" + infoSiswa(k) + "</td><td>" + k.jenis +
            "</td><td>" + k.deskripsi + "</td>" +
            "<td><button class='kecil' onclick='bukaFormProses(" + k.id + ")'>Proses</button></td></tr>";
  }
  if (html === "") html = "<tr><td colspan='5'>Semua laporan sudah ditindaklanjuti.</td></tr>";
  document.getElementById("proses-tabel").innerHTML = html;
}

// Kesiswaan: arsip kasus selesai
function tampilkanArsip() {
  var html = "";
  for (var i = 0; i < dataKasus.length; i++) {
    var k = dataKasus[i];
    if (k.status !== "Telah ditindaklanjuti") continue;
    html += "<tr><td>" + formatTanggal(k.tglSelesai) + "</td><td>" + infoSiswa(k) + "</td><td>" + k.jenis +
            "</td><td>" + k.tindakan + "</td><td>" + k.catatan + "</td>" +
            "<td><button class='kecil abu' onclick='bukaKembali(" + k.id + ")'>Buka kembali</button></td></tr>";
  }
  if (html === "") html = "<tr><td colspan='6'>Belum ada arsip.</td></tr>";
  document.getElementById("arsip-tabel").innerHTML = html;
}

// Operator: rekap kasus yang sudah selesai (untuk dicetak)
function tampilkanRekap() {
  var html = "";
  for (var i = 0; i < dataKasus.length; i++) {
    var k = dataKasus[i];
    if (k.status !== "Telah ditindaklanjuti") continue;
    html += "<tr><td>" + formatTanggal(k.tanggal) + "</td><td>" + k.nis + "</td><td>" + k.nama + "</td><td>" + k.kelas +
            "</td><td>" + k.jenis + "</td><td>" + k.tindakan + "</td><td>" + k.catatan + "</td></tr>";
  }
  if (html === "") html = "<tr><td colspan='7'>Belum ada kasus yang selesai.</td></tr>";
  document.getElementById("rekap-tabel").innerHTML = html;
}

/* =====================================================
   8. PROSES KASUS (Kesiswaan)
   ===================================================== */
function bukaFormProses(id) {
  idKasusDiproses = id;
  var k = dataKasus.find(function (x) { return x.id === id; });

  document.getElementById("infoKasus").innerHTML =
    "<p><b>" + k.nama + "</b> (" + k.nis + ", " + k.kelas + ")<br>" +
    k.jenis + " pada " + formatTanggal(k.tanggal) + " di " + k.tempat + "<br>" +
    "Saksi: " + (k.saksi || "-") + "<br>" + k.deskripsi + "</p>";

  document.getElementById("proses-status").value = k.status;
  if (k.tindakan !== "") document.getElementById("proses-tindakan").value = k.tindakan;
  document.getElementById("proses-catatan").value = k.catatan;
  document.getElementById("dialogProses").showModal();
}

document.getElementById("formProses").addEventListener("submit", function (e) {
  e.preventDefault();
  var k = dataKasus.find(function (x) { return x.id === idKasusDiproses; });

  k.status = document.getElementById("proses-status").value;
  k.tindakan = document.getElementById("proses-tindakan").value;
  k.catatan = document.getElementById("proses-catatan").value;
  k.tglSelesai = new Date().toISOString().slice(0, 10);   // tanggal hari ini

  simpanData();
  tampilkanSemua();
  document.getElementById("dialogProses").close();
});

// Mengembalikan kasus dari arsip menjadi "belum ditindaklanjuti"
function bukaKembali(id) {
  var k = dataKasus.find(function (x) { return x.id === id; });
  k.status = "Belum ditindaklanjuti";
  simpanData();
  tampilkanSemua();
}