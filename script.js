document.addEventListener("DOMContentLoaded", () => {
  // ==============================
  // Navigasi antar halaman
  // ==============================
  const pages = document.querySelectorAll(".page");
  const navLinks = document.querySelectorAll(".main-nav a");

  function showPage(targetId) {
    pages.forEach(page => {
      if (page.id === targetId) {
        page.classList.add("active");
        page.style.display = "block";
      } else {
        page.classList.remove("active");
        setTimeout(() => { page.style.display = "none"; }, 400);
      }
    });

    navLinks.forEach(link => {
      const target = link.getAttribute("href").substring(1);
      if (target === targetId) link.classList.add("active");
      else link.classList.remove("active");
    });
  }

  navLinks.forEach(link => {
    link.addEventListener("click", e => {
      e.preventDefault();
      const target = link.getAttribute("href").substring(1);
      showPage(target);
      if (target === "simulasi") updatePointsDisplay("sim");
      if (target === "aksi") updatePointsDisplay("action");
      if (target === "kuis") updatePointsDisplay("quiz");
    });
  });

  showPage("home");

  // ==============================
  // Poin pengguna per kategori
  // ==============================
  let simPoints = parseInt(localStorage.getItem('simPoints')) || 0;
  let actionPoints = parseInt(localStorage.getItem('actionPoints')) || 0;
  let quizPoints = parseInt(localStorage.getItem('quizPoints')) || 0;

  const userPointsEl = document.getElementById("userPoints");
  const totalPointsEl = document.getElementById("totalPoints");
  const pointsBar = document.getElementById("pointsBar");
  const downloadCert = document.getElementById("downloadCert");

  function getTotalPoints() {
    return simPoints + actionPoints + quizPoints;
  }

  function updatePointsDisplay(category = "total") {
    // Tentukan progress bar lokal
    let points = 0;
    switch(category) {
      case "sim": points = simPoints; break;
      case "action": points = actionPoints; break;
      case "quiz": points = quizPoints; break;
      default: points = getTotalPoints();
    }

    userPointsEl.textContent = getTotalPoints();
    totalPointsEl.textContent = getTotalPoints();
    pointsBar.style.width = Math.min(points, 100) + "%";

    // tombol sertifikat berdasarkan total poin
    if (getTotalPoints() >= 100) {
      downloadCert.disabled = false;
      downloadCert.style.background = "#2b7a4b";
    } else {
      downloadCert.disabled = true;
      downloadCert.style.background = "#bdc3c7";
    }

    renderLeaderboard();
    updateLeaderTable();
  }

  // ==============================
  // Simulasi penghematan emisi
  // ==============================
  const runSim = document.getElementById("runSim");
  const resetSim = document.getElementById("resetSim");

  function updateSimDisplay() {
  const simResultEl = document.getElementById("simResult");
  if (!simResultEl) return;

  const dist = parseFloat(document.getElementById("dist").value) || 0;
  const transport = document.getElementById("transport").value;
  const consumption = document.getElementById("consumption").value;

  let co2 = 0;
  switch (transport) {
    case "motor": co2 = dist * 0.18; break;
    case "mobil": co2 = dist * 0.35; break;
    case "public": co2 = dist * 0.07; break;
    default: co2 = 0;
  }
  if (consumption === "plastik") co2 += 0.05;

  const saved = Math.max(0, 3 - co2);

  simResultEl.textContent =
    `Emisi Anda ${co2.toFixed(2)} kg CO₂/hari. Anda menghemat ${saved.toFixed(2)} kg CO₂!. Poin Simulasi: ${simPoints}`;
}


  runSim.addEventListener("click", () => {
    const dist = parseFloat(document.getElementById("dist").value) || 0;
    const transport = document.getElementById("transport").value;
    const consumption = document.getElementById("consumption").value;

    let co2 = 0;
    switch (transport) {
      case "motor": co2 = dist * 0.18; break;
      case "mobil": co2 = dist * 0.35; break;
      case "public": co2 = dist * 0.07; break;
      default: co2 = 0;
    }
    if (consumption === "plastik") co2 += 0.05;

    const saved = Math.max(0, 3 - co2);
    simPoints += Math.round(saved * 10);
    localStorage.setItem('simPoints', simPoints);

    document.getElementById("simResult").textContent =
      `Emisi Anda ${co2.toFixed(2)} kg CO₂/hari. Anda menghemat ${saved.toFixed(2)} kg CO₂!. Poin Simulasi: ${simPoints}`;

    updatePointsDisplay("sim");
  });

  resetSim.addEventListener("click", () => {
    document.getElementById("simResult").textContent = "";
    simPoints = 0;
    localStorage.setItem('simPoints', simPoints);
    updatePointsDisplay("sim");
  });

  // ==============================
  // Laporan Aksi Hijau
  // ==============================
  const reportList = document.getElementById("reportList");
  const reportForm = document.getElementById("reportForm");

  function loadReports() {
    const savedReports = JSON.parse(localStorage.getItem('reports')) || [];
    reportList.innerHTML = "";

    savedReports.forEach((r, index) => {
      const div = document.createElement("div");
      div.innerHTML = `✅ ${r.action} (${r.points} poin) ${r.desc ? "- " + r.desc : ""}
        <button class="btn btn-small btn-delete" data-index="${index}">Hapus</button>`;
      reportList.appendChild(div);
    });

    const deleteButtons = reportList.querySelectorAll(".btn-delete");
    deleteButtons.forEach(btn => {
      btn.addEventListener("click", () => {
        const idx = parseInt(btn.getAttribute("data-index"));
        deleteReport(idx);
      });
    });
  }

  function saveReport(action, desc, points) {
    const savedReports = JSON.parse(localStorage.getItem('reports')) || [];
    savedReports.push({ action, desc, points });
    localStorage.setItem('reports', JSON.stringify(savedReports));
  }

  function deleteReport(index) {
    const savedReports = JSON.parse(localStorage.getItem('reports')) || [];
    if (index >= 0 && index < savedReports.length) {
      actionPoints -= savedReports[index].points;
      if (actionPoints < 0) actionPoints = 0;

      savedReports.splice(index, 1);
      localStorage.setItem('reports', JSON.stringify(savedReports));

      loadReports();
      localStorage.setItem('actionPoints', actionPoints);
      updatePointsDisplay("action");
    }
  }

  reportForm.addEventListener("submit", e => {
    e.preventDefault();
    const action = document.getElementById("actionType").value;
    const desc = document.getElementById("actionDesc").value.trim();
    let points = 0;

    if (action === "tanam") points = 50;
    else if (action === "bersih") points = 20;
    else if (action === "tumbler") points = 5;
    else if (action === "hemat") points = 10;

    actionPoints += points;
    localStorage.setItem('actionPoints', actionPoints);
    saveReport(action, desc, points);

    loadReports();
    updatePointsDisplay("action");
  });

  loadReports();

  // ==============================
  // Leaderboard chart & tabel
  // ==============================
  const ctx = document.getElementById("leaderChart");
  let leaderboardChart;

  function getLeaderboardData() {
    const total = getTotalPoints();
    const others = [
      { name: "Ayu Chandra", points: 80 },
      { name: "Budi Setiawan", points: 65 },
      { name: "Sinta Dwi Aristya", points: 90 },
      { name: "Dwi Aryanova", points: 80 },
      { name: "Ahmad Sidik", points: 65 },
      { name: "M. Ari Laksanudin", points: 90 }
    ];
    const labels = [userName, ...others.map(o => o.name)];
    const data = [total, ...others.map(o => o.points)];
    return { labels, data };
  }

  function renderLeaderboard() {
    const lbData = getLeaderboardData();
    if (!ctx) return;
    if (leaderboardChart) {
      leaderboardChart.data.labels = lbData.labels;
      leaderboardChart.data.datasets[0].data = lbData.data;
      leaderboardChart.update();
    } else {
      leaderboardChart = new Chart(ctx, {
        type: "bar",
        data: {
          labels: lbData.labels,
          datasets: [{
            label: "Poin",
            data: lbData.data,
            backgroundColor: "rgba(46, 204, 113, 0.8)"
          }]
        },
        options: {
          plugins: { legend: { display: false } },
          scales: { y: { beginAtZero: true } }
        }
      });
    }
  }

  const leaderTableBody = document.querySelector("#leaderTable tbody");

  function updateLeaderTable() {
    const total = getTotalPoints();
    const others = [
      { name: "Ayu Chandra", points: 80 },
      { name: "Budi Setiawan", points: 65 },
      { name: "Sinta Dwi Aristya", points: 90 },
      { name: "Dwi Aryanova", points: 80 },
      { name: "Ahmad Sidik", points: 65 },
      { name: "M. Ari Laksanudin", points: 90 }
    ];
    const allUsers = [{ name: userName, points: total }, ...others];
    allUsers.sort((a, b) => b.points - a.points);

    leaderTableBody.innerHTML = "";
    allUsers.forEach((u, index) => {
      const tr = document.createElement("tr");
      // Tambahkan medali untuk 3 peringkat teratas
        let medal = "";
        if (index === 0) medal = " 🥇";
        else if (index === 1) medal = " 🥈";
        else if (index === 2) medal = " 🥉";
      tr.innerHTML = `<td>${u.name}${medal}</td><td>${u.points}</td>`;
      leaderTableBody.appendChild(tr);
    });
  }

  // ==============================
  // Profil & Sertifikat
  // ==============================
  const profileForm = document.getElementById('profileForm');
  const nameInput = document.getElementById('name');
  const nimInput = document.getElementById('nim');
  const prodiInput = document.getElementById('prodi');

  const savedProfile = JSON.parse(localStorage.getItem('profileData'));
  let userName = "Anda"; // default
  if (savedProfile) {
    nameInput.value = savedProfile.name;
    nimInput.value = savedProfile.nim;
    prodiInput.value = savedProfile.prodi;
    userName = savedProfile.name || "Anda"; // ambil nama user
  }

  profileForm.addEventListener('submit', e => {
    e.preventDefault();
    const profileData = {
      name: nameInput.value,
      nim: nimInput.value,
      prodi: prodiInput.value
    };
    localStorage.setItem('profileData', JSON.stringify(profileData));
    alert('Profil berhasil disimpan!');
  });

  downloadCert.addEventListener('click', async () => {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });
  
  const name = nameInput.value || "Nama Mahasiswa";
  const nim = nimInput.value || "-";
  const poin = getTotalPoints();

  const pageWidth = doc.internal.pageSize.getWidth();
  const yOffset = 50;

  // Tanggal otomatis
  const today = new Date();
  const day = today.getDate();
  const monthNames = ["Januari", "Februari", "Maret", "April", "Mei", "Juni",
                      "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
  const month = monthNames[today.getMonth()];
  const year = today.getFullYear();
  const tanggalSekarang = `Lamongan, ${day} ${month} ${year}`;
  
  // Judul Sertifikat
  doc.setFont("helvetica", "bold");
  doc.setFontSize(26);
  doc.text("SERTIFIKAT KAMPUS HIJAU UNISDA", pageWidth / 2, 100 + yOffset, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(16);
  doc.text("Diberikan kepada:", pageWidth / 2, 150 + yOffset, { align: "center" });
  doc.setFontSize(20);
  doc.text(name, pageWidth / 2, 180 + yOffset, { align: "center" });
  doc.setFontSize(14);
  doc.text(`NIM: ${nim}`, pageWidth / 2, 210 + yOffset, { align: "center" });
  doc.text(`Atas kontribusi mencapai ${poin} poin dalam kegiatan Kampus Hijau UNISDA.`, pageWidth / 2, 240 + yOffset, { align: "center" });
  
  doc.setFontSize(12);
  doc.text(tanggalSekarang, pageWidth / 2, 280 + yOffset, { align: "center" });
  doc.text("Universitas Islam Darul 'Ulum", pageWidth / 2, 300 + yOffset, { align: "center" });

  
  // QR Code
  const qrData = `Nama: ${name}\nNIM: ${nim}\nPoin: ${poin}`;
  const qrBase64 = await QRCode.toDataURL(qrData, { width: 100, margin: 1 });

  // Masukkan ke PDF, y = 320 + yOffset
  const qrSize = 100;
  doc.addImage(qrBase64, 'PNG', pageWidth / 2 - qrSize / 2, 320 + yOffset, qrSize, qrSize);
  
  doc.save(`Sertifikat_Kampus_Hijau_${name}.pdf`);
});



  updatePointsDisplay();

  // ==============================
  // Kuis Kampus Hijau (10 soal acak)
  // ==============================
  const quizCard = document.getElementById("quizCard");

  const quizData = [
    { question: "Apa yang sebaiknya dilakukan untuk mengurangi penggunaan plastik?", options: ["Gunakan tumbler","Beli minuman kemasan","Buang sampah sembarangan","Tidak peduli"], answer: 0 },
    { question: "Transportasi ramah lingkungan adalah ...", options: ["Motor pribadi","Mobil pribadi","Transportasi umum / sepeda","Semua benar"], answer: 2 },
    { question: "Menghemat listrik di kampus dapat ...", options: ["Mengurangi emisi CO2","Memboroskan uang","Tidak ada pengaruh","Menyulitkan teman"], answer: 0 },
    { question: "Apa langkah sederhana untuk penghijauan kampus?", options: ["Menanam pohon","Menggunakan kendaraan bermotor terus","Membuang sampah sembarangan","Tidak peduli"], answer: 0 },
    { question: "Sampah organik sebaiknya ...", options: ["Dibuang ke sungai","Dibuang ke tempat sampah plastik","Dikomposkan","Dibiarkan di lantai"], answer: 2 },
    { question: "Penggunaan tumbler berkontribusi pada ...", options: ["Mengurangi plastik sekali pakai","Memboroskan air","Mengurangi oksigen","Menambah sampah"], answer: 0 },
    { question: "Apa yang termasuk transportasi nol emisi?", options: ["Sepeda","Motor bensin","Mobil diesel","Bus pribadi"], answer: 0 },
    { question: "Hemat listrik di laboratorium dilakukan dengan ...", options: ["Matikan alat yang tidak digunakan","Biarkan lampu menyala terus","Gunakan AC maksimal","Tinggalkan komputer menyala"], answer: 0 },
    { question: "Sampah plastik sebaiknya ...", options: ["Didaur ulang","Dibuang ke sungai","Dibiarkan menumpuk","Dihancurkan manual"], answer: 0 },
    { question: "Kontribusi lingkungan dapat dihitung dengan ...", options: ["Mengumpulkan poin aksi hijau","Membuang sampah sembarangan","Membakar sampah","Menggunakan kendaraan bermotor setiap hari"], answer: 0 }
  ];

  function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }

  let currentQuestion = 0;
  let quizScore = 0;
  let shuffledQuiz = shuffleArray([...quizData]);

  function renderQuestion() {
    if (!quizCard) return;

    if (currentQuestion >= shuffledQuiz.length) {
      quizCard.innerHTML = `<p><strong>Kuis selesai!</strong></p>
                            <p>Skor Anda: ${quizScore} poin</p>
                            <button id="restartQuiz" class="btn" style="margin-top:10px">Ulangi Kuis</button>`;
      quizPoints += quizScore;
      localStorage.setItem('quizPoints', quizPoints);
      updatePointsDisplay("quiz");

      document.getElementById("restartQuiz").addEventListener("click", () => {
        currentQuestion = 0;
        quizScore = 0;
        shuffledQuiz = shuffleArray([...quizData]);
        renderQuestion();
      });

      return;
    }

    const q = shuffledQuiz[currentQuestion];
    let html = `<p><strong>Pertanyaan ${currentQuestion + 1} dari ${shuffledQuiz.length}</strong></p>`;
    const progressPercent = Math.round((currentQuestion / shuffledQuiz.length) * 100);
    html += `<div class="progress-plant" style="margin:10px 0;">
               <div class="bar"><i style="width:${progressPercent}%; background: linear-gradient(90deg, var(--accent), #9ee6a8); display:block; height:12px;"></i></div>
             </div>`;
    html += `<p>${q.question}</p>`;
    html += `<div id="quizOptions"></div>`;
    quizCard.innerHTML = html;

    const optionsContainer = document.getElementById("quizOptions");
    q.options.forEach((opt, idx) => {
      const btn = document.createElement("button");
      btn.textContent = opt;
      btn.className = "btn";
      btn.style.display = "block";
      btn.style.margin = "6px 0";
      btn.addEventListener("click", () => selectAnswer(idx));
      optionsContainer.appendChild(btn);
    });
  }

  // ==============================
// Tombol Reset Kuis otomatis
// ==============================
function addResetQuizButton() {
  if (!quizCard) return;

  // Cek kalau tombol belum ada
  if (!document.getElementById("resetQuiz")) {
    const btn = document.createElement("button");
    btn.id = "resetQuiz";
    btn.className = "btn";
    btn.style.marginTop = "10px";
    btn.style.background = "#bdc3c7";
    btn.textContent = "Reset Kuis";

    btn.addEventListener("click", () => {
      quizPoints = 0;
      localStorage.setItem('quizPoints', quizPoints);
      currentQuestion = 0;
      quizScore = 0;
      shuffledQuiz = shuffleArray([...quizData]);
      renderQuestion();
      updatePointsDisplay("quiz");
      updateSimDisplay(); // <=== tambahkan ini supaya simResult muncul kembali
      alert("Skor kuis telah direset!");
    });

    quizCard.parentNode.insertBefore(btn, quizCard.nextSibling);
  }
}

// Panggil fungsi setelah renderQuestion untuk memastikan tombol muncul
addResetQuizButton();


  function selectAnswer(selectedIdx) {
    const correctIdx = shuffledQuiz[currentQuestion].answer;
    const options = document.querySelectorAll("#quizOptions button");
    options.forEach((btn, i) => {
      if (i === correctIdx) btn.style.backgroundColor = "var(--accent)";
      else btn.style.backgroundColor = "#f8d7da";
      btn.disabled = true;
    });
    if (selectedIdx === correctIdx) quizScore += 5;

    setTimeout(() => {
      currentQuestion++;
      renderQuestion();
    }, 700);
  }

  renderQuestion();

});
