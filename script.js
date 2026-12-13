let evidenceList = JSON.parse(localStorage.getItem("evidence")) || [];

const addBtn = document.getElementById("addBtn");
const tableBody = document.getElementById("tableBody");
const searchBox = document.getElementById("searchBox");

function saveData() {
  localStorage.setItem("evidence", JSON.stringify(evidenceList));
}

function showEvidence(list) {
  tableBody.innerHTML = "";

  for (let i = 0; i < list.length; i++) {
    const item = list[i];
    const row = document.createElement("tr");

    row.innerHTML = `
      <td>${item.id}</td>
      <td>${item.description}</td>
      <td>${item.collectedBy}</td>
      <td>${item.date}</td>
      <td>${item.status}</td>
      <td><button onclick="deleteEvidence('${item.id}')">X</button></td>
    `;

    tableBody.appendChild(row);
  }
}

addBtn.addEventListener("click", function () {
  const id = document.getElementById("evidenceId").value;
  const description = document.getElementById("description").value;
  const collectedBy = document.getElementById("collectedBy").value;
  const date = document.getElementById("date").value;
  const status = document.getElementById("status").value;

  if (id === "" || description === "") {
    alert("Please fill ID and Description");
    return;
  }

  evidenceList.push({ id, description, collectedBy, date, status });
  saveData();
  showEvidence(evidenceList);

  document.getElementById("evidenceId").value = "";
  document.getElementById("description").value = "";
  document.getElementById("collectedBy").value = "";
});

function deleteEvidence(id) {
  evidenceList = evidenceList.filter(function (item) {
    return item.id !== id;
  });
  saveData();
  showEvidence(evidenceList);
}

searchBox.addEventListener("input", function () {
  const text = searchBox.value.toLowerCase();
  const result = evidenceList.filter(function (item) {
    return item.id.toLowerCase().includes(text);
  });
  showEvidence(result);
});

showEvidence(evidenceList);