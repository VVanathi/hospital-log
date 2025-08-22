const username = "coalition";
const password = "skills-test";
const credentials = btoa(`${username}:${password}`);
const apiUrl = "https://fedskillstest.coalitiontechnologies.workers.dev";

// DOM Elements
const userList = document.getElementById("user-list");
const timeRangeSelect = document.getElementById("time-range");
const ctx = document.getElementById("bpChart").getContext("2d");

// Chart reference
let chart = null;

// Current user data
let allUsers = [];
let currentUser = null;

// Render user list in sidebar
function renderUserList(data) {
  userList.innerHTML = ""; // Clear existing list
  
  data.forEach((user, index) => {
    const imgNum = (index % 12) + 1;
    const imagePath = `../assets/img-${imgNum}.png`;

    const userItem = document.createElement("li");
    userItem.innerHTML = `
      <a href="#" data-index="${index}">
        <div class="d-flex align-items-center gap-2 justify-content-between mt-3">
          <div class="d-flex align-items-center gap-2 justify-content-center pe-2 me-2">
            <img src="${imagePath}" alt="user icon">
            <div>
              <p class="m-0 font-14">${user.name}</p>
              <p class="m-0 font-14-sub">${user.gender}, ${user.age}</p>
            </div>
          </div>
          <img src="../assets/more_horiz_FILL0_wght300_GRAD0_opsz24.png" class="me-2" alt="more icon">
        </div>
      </a>
    `;
    
    userItem.querySelector("a").addEventListener("click", (e) => {
      e.preventDefault();
      
      // Remove active class from all users
      document.querySelectorAll("#user-list li").forEach(li => li.classList.remove("active"));
      
      // Add active class to clicked user
      userItem.classList.add("active");
      
      currentUser = data[index];
      updateChartForUser(currentUser);
      renderUserDetails(currentUser);
    });
    
    userList.appendChild(userItem);
  });
  
  // Set first user as active by default
  if (userList.firstChild) {
    userList.firstChild.classList.add("active");
  }
}

// Update the chart based on selected user
function updateChartForUser(user) {
  const monthsToShow = parseInt(timeRangeSelect.value);
  const diagnosisData = user.diagnosis_history || [];
  const filtered = diagnosisData.slice(-monthsToShow);

  const labels = filtered.map(d => `${d.month} ${d.year}`);
  const systolic = filtered.map(d => d?.blood_pressure?.systolic?.value ?? null);
  const diastolic = filtered.map(d => d?.blood_pressure?.diastolic?.value ?? null);

  if (chart) chart.destroy();

  chart = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: 'Systolic',
          data: systolic,
          borderColor: '#E66FD2',
          backgroundColor: '#E66FD2',
          fill: false,
          tension: 0.3,
          pointRadius: 4,
          pointHoverRadius: 5,
        },
        {
          label: 'Diastolic',
          data: diastolic,
          borderColor: '#8C6FE6',
          backgroundColor: '#8C6FE6',
          fill: false,
          tension: 0.3,
          pointRadius: 4,
          pointHoverRadius: 5,
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          min: 60,
          max: 180,
          ticks: {
            stepSize: 20
          },
          title: {
            display: true,
            text: 'Blood Pressure'
          }
        },
        x: {
          title: {
            display: true,
            text: 'Month'
          }
        }
      },
      plugins: {
        legend: {
          display: false
        }
      }
    }
  });
}

// Function to get level image based on level text
function getLevelImage(level) {
  if (!level || level === "--") return "";
  
  const levelLower = level.toLowerCase();
  if (levelLower.includes('higher') || levelLower.includes('high')) {
    return '<img src="../assets/ArrowUp.png" alt="High" class="me-1" >';
  } else if (levelLower.includes('lower') || levelLower.includes('low')) {
    return '<img src="../assets/ArrowDown.png" alt="Low" class="me-1" >';
  }
  return ""; // Normal - no image
}

// Function to get gender image
function getGenderImage(gender) {
  if (!gender || gender === "--") return "";
  const genderLower = gender.toLowerCase();
  if (genderLower.includes('female')) {
    return '<img src="../assets/female.png" alt="Female">';
  } else {
    return '<img src="../assets/male.png" alt="Male">';
  }
}

// Render lab results
function renderLabList(user) {
  const labContainer = document.querySelector(".results");
  if (!labContainer) {
    console.error("Lab results container not found");
    return;
  }

  const labResults = user.lab_results || [];
  
  if (labResults.length === 0) {
    labContainer.innerHTML = `
      <p class="content-title m-0 mb-3">Lab Results</p>
      <p>No lab results available</p>
    `;
    return;
  }

  let labHTML = `<p class="content-title m-0 mb-3">Lab Results</p><div class="overflow-auto h-100">`;
  
  labResults.forEach((result) => {
    labHTML += `
      <div class="d-flex justify-content-between align-items-center mb-2 p-2 overflow-auto">
        <span class="font-14">${result}</span>
        <img src="../assets/download.png" alt="Download">
      </div>
    `;
  });
let div= `</div>`;
  labHTML += div;
  labContainer.innerHTML = labHTML;
}

// Render diagnosis table
function renderDiagnosisTable(user) {
  const tbody = document.querySelector(".diagnosis-table");
  if (!tbody) {
    console.error("Diagnosis table container not found");
    return;
  }
  
  tbody.innerHTML = ""; // Clear old rows

  const diagnoses = user.diagnostic_list || [];

  if (diagnoses.length === 0) {
    tbody.innerHTML = `
      <div class="col-12 p-3 text-center">No diagnosis data available</div>
    `;
    return;
  }

  // Add header row
  tbody.innerHTML = `
    <div class="row m-0 border-bottom pb-2 mb-2">
      <div class="col-md-3 p-2"><strong>Problem/Diagnosis</strong></div>
      <div class="col-md-6 p-2"><strong>Description</strong></div>
      <div class="col-md-3 p-2"><strong>Status</strong></div>
    </div>
  `;

  diagnoses.forEach(item => {
    const row = `
      <div class="row m-0 border-bottom pb-2 mb-2">
        <div class="col-md-3 p-2">${item.name || 'N/A'}</div>
        <div class="col-md-6 p-2">${item.description || 'N/A'}</div>
        <div class="col-md-3 p-2">${item.status || 'N/A'}</div>
      </div>
    `;
    tbody.insertAdjacentHTML("beforeend", row);
  });
}

// Main render function for user details
function renderUserDetails(user) {
  const monthsToShow = parseInt(timeRangeSelect.value);
  const diagnosisData = user.diagnosis_history || [];
  const filtered = diagnosisData.slice(-monthsToShow);

  // Get the same image used in the patient list
  const userIndex = allUsers.findIndex(u => u.name === user.name);
  const imgNum = (userIndex % 12) + 1;
  const imagePath = `../assets/img-${imgNum}.png`; // Fixed typo

  // Systolic and Diastolic max values
  const systolicData = filtered.map(d => d?.blood_pressure?.systolic?.value ?? 0).filter(val => val > 0);
  const diastolicData = filtered.map(d => d?.blood_pressure?.diastolic?.value ?? 0).filter(val => val > 0);

  const maxSystolic = systolicData.length > 0 ? Math.max(...systolicData) : 0;
  const maxDiastolic = diastolicData.length > 0 ? Math.max(...diastolicData) : 0;

  const systolicLevel = filtered.find(d => d?.blood_pressure?.systolic?.value === maxSystolic)?.blood_pressure?.systolic?.levels || "--";
  const diastolicLevel = filtered.find(d => d?.blood_pressure?.diastolic?.value === maxDiastolic)?.blood_pressure?.diastolic?.levels || "--";

  // Update the span elements in the chart section
  const maxSystolicElement = document.getElementById('max-systolic');
  const systolicLevelElement = document.getElementById('systolic-level');
  const maxDiastolicElement = document.getElementById('max-diastolic');
  const diastolicLevelElement = document.getElementById('diastolic-level');

  if (maxSystolicElement) maxSystolicElement.textContent = `${maxSystolic}`;
  if (systolicLevelElement) {
    systolicLevelElement.innerHTML = `${getLevelImage(systolicLevel)}${systolicLevel}`;
  }
  if (maxDiastolicElement) maxDiastolicElement.textContent = `${maxDiastolic}`;
  if (diastolicLevelElement) {
    diastolicLevelElement.innerHTML = `${getLevelImage(diastolicLevel)}${diastolicLevel}`;
  }

  // Get latest month data
  const latest = filtered[filtered.length - 1];

  // Update vitals cards (resp, temp, heart)
  const [resp, temp, heart] = document.querySelectorAll(".resp, .temp, .heart");

  if (resp) {
    resp.innerHTML = `  
      <img src="../assets/lungs.png" class="img-fluid mb-2">
      <p class="font-16 mb-1">Respiratory Rate</p> 
      <p class="font-value mb-1">${latest?.respiratory_rate?.value ?? 'N/A'} bpm</p>
      <p class="info-font mb-0">${getLevelImage(latest?.respiratory_rate?.levels)}${latest?.respiratory_rate?.levels ?? ''}</p>
    `;
  }
  
  if (temp) {
    temp.innerHTML = `  
      <img src="../assets/temp.png" class="img-fluid mb-2">
      <p class="font-16 mb-1">Temperature</p>
      <p class="font-value mb-1">${latest?.temperature?.value ?? 'N/A'}°F</p>
      <p class="info-font mb-0">${getLevelImage(latest?.temperature?.levels)}${latest?.temperature?.levels ?? ''}</p>
    `;
  }
  
  if (heart) {
    heart.innerHTML = `  
      <img src="../assets/heart.png" class="img-fluid mb-2">
      <p class="font-16 mb-1">Heart Rate</p>
      <p class="font-value mb-1">${latest?.heart_rate?.value ?? 'N/A'} bpm</p>
      <p class="info-font mb-0">${getLevelImage(latest?.heart_rate?.levels)}${latest?.heart_rate?.levels ?? ''}</p>
    `;
  }

  // Update profile and lab results sections
  const [details1, details2] = document.querySelectorAll(".col-md-3 .profile-content, .results");

  // Personal Info (Profile)
  if (details1) {
    details1.innerHTML = `
      <div class="text-center mb-3">
        <img src="${imagePath}" alt="user icon" class="profile-img">
      </div>
      <p class="text-center content-title mb-3">${user.name}</p>
      
      <div class="d-flex gap-2 mb-3">
        <img src="../assets/calender.png" alt="calendar icon">
        <div>
          <p class="m-0 font-14">Date of Birth</p>
          <p class="m-0 font-14-sub">${user.date_of_birth}</p>
        </div>
      </div>
      
      <div class="d-flex gap-2 mb-3">
        ${getGenderImage(user.gender)}
        <div>
          <p class="m-0 font-14">Gender</p>
          <p class="m-0 font-14-sub">${user.gender}</p>
        </div>
      </div>
      
      <div class="d-flex gap-2 mb-3">
        <img src="../assets/call.png" alt="phone icon">
        <div>
          <p class="m-0 font-14">Contact Info</p>
          <p class="m-0 font-14-sub">${user.phone_number}</p>
        </div>
      </div>
      
      <div class="d-flex gap-2 mb-3">
        <img src="../assets/call.png" alt="emergency icon">
        <div>
          <p class="m-0 font-14">Emergency Contacts</p>
          <p class="m-0 font-14-sub">${user.emergency_contact}</p>
        </div>
      </div>
      
      <div class="d-flex gap-2 mb-3">
        <img src="../assets/insurance.png" alt="insurance icon">
        <div>
          <p class="m-0 font-14">Insurance Provider</p>
          <p class="m-0 font-14-sub">${user.insurance_type}</p>
        </div>
      </div>
      
      <div class="text-center mb-3 mt-3">
        <button class="info-btn">Show All Information</button>
      </div>
    `;
  }

  // Render lab results
  renderLabList(user);
  
  // Render diagnosis table
  renderDiagnosisTable(user);
}

// Dropdown selection change handler
timeRangeSelect.addEventListener("change", () => {
  if (currentUser) {
    updateChartForUser(currentUser);
    renderUserDetails(currentUser);
  }
});

// Fetch data on page load
fetch(apiUrl, {
  headers: {
    "Authorization": `Basic ${credentials}`
  }
})
  .then(res => {
    if (!res.ok) {
      throw new Error(`HTTP error! status: ${res.status}`);
    }
    return res.json();
  })
  .then(data => {
    allUsers = data;
    renderUserList(allUsers);
    
    if (data.length > 0) {
      currentUser = data[0];
      updateChartForUser(currentUser);
      renderUserDetails(currentUser);
    }
  })
  .catch(err => {
    console.error("Fetch error:", err);
    // You could add a user-friendly error message here
    const userList = document.getElementById("user-list");
    if (userList) {
      userList.innerHTML = "<li><p>Error loading patient data. Please try again later.</p></li>";
    }
  });