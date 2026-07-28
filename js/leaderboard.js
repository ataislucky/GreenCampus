const ctx = document.getElementById("leaderChart");
let leaderboardChart;
const leaderTableBody = document.querySelector("#leaderTable tbody");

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
        datasets: [{ label: "Poin", data: lbData.data, backgroundColor: "rgba(46, 204, 113, 0.8)" }]
      },
      options: { plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } }
    });
  }
}

function updateLeaderTable() {
  const total = getTotalPoints();
  const others = getLeaderboardData().labels.slice(1).map((name, i) => ({ name, points: getLeaderboardData().data[i+1] }));
  const allUsers = [{ name: userName, points: total }, ...others].sort((a, b) => b.points - a.points);

  leaderTableBody.innerHTML = "";
  allUsers.forEach((u, index) => {
    let medal = index === 0 ? " 🥇" : index === 1 ? " 🥈" : index === 2 ? " 🥉" : "";
    leaderTableBody.innerHTML += `<tr><td>${u.name}${medal}</td><td>${u.points}</td></tr>`;
  });
}
