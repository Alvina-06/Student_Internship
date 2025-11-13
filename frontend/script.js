const API_BASE = "http://127.0.0.1:5000";

// ---------- STUDENT LOGIN ----------
document.getElementById("studentLoginForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = document.getElementById("studentEmail").value.trim();
  const messageEl = document.getElementById("loginMessage");

  if (!email.endsWith("@bmsce.ac.in")) {
    messageEl.textContent = "❌ Only BMSCE institutional emails are allowed.";
    messageEl.style.color = "red";
    return;
  }

  try {
    const res = await fetch(`${API_BASE}/student_login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email })
    });

    const result = await res.json();

    if (res.ok) {
      const student = result.student;
      localStorage.setItem("student_id", student.student_id);
      localStorage.setItem("student_email", student.email);

      messageEl.textContent = "✅ Login successful! Redirecting...";
      messageEl.style.color = "green";
      setTimeout(() => window.location.href = "student.html", 1000);
    } else {
      messageEl.textContent = result.error || "⚠️ Login failed.";
      messageEl.style.color = "red";
    }
  } catch (err) {
    messageEl.textContent = "⚠️ Server error. Please try again later.";
    messageEl.style.color = "red";
  }
});


// ---------- TEACHER LOGIN ----------
document.getElementById("teacherLoginForm")?.addEventListener("submit", (e) => {
  e.preventDefault();

  const username = document.getElementById("teacherUsername").value;
  const password = document.getElementById("teacherPassword").value;

  // Hardcoded credentials for now
  if (username === "teacher" && password === "admin123") {
    window.location.href = "teacher.html";
  } else {
    document.getElementById("loginMessage").textContent = "Invalid credentials.";
  }
});

// ---------- STUDENT: Submit Internship ----------
document.getElementById("internshipForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();

  const student_id = localStorage.getItem("student_id");
  if (!student_id) {
    alert("Please log in as a student first.");
    window.location.href = "student_login.html";
    return;
  }

  const data = {
    student_id: student_id,
    company_name: document.getElementById("company_name").value,
    domain: document.getElementById("domain").value,
    duration: document.getElementById("duration").value,
    status: document.getElementById("status").value,
    performance_score: document.getElementById("performance_score").value || null,
    start_date: document.getElementById("start_date").value,
  };

  const res = await fetch(`${API_BASE}/internships`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  const result = await res.json();
  document.getElementById("response").textContent = result.message;
});

// ---------- TEACHER DASHBOARD ----------
async function loadStudents() {
  const res = await fetch(`${API_BASE}/students`);
  const data = await res.json();
  displayOutput(data);
}

async function loadInternships() {
  const res = await fetch(`${API_BASE}/internships`);
  const data = await res.json();
  displayOutput(data);
}

async function loadAnalytics() {
  const res = await fetch(`${API_BASE}/analytics`);
  const data = await res.json();
  displayOutput(data);
}

function displayOutput(data) {
  const output = document.getElementById("output");
  output.innerHTML = `<pre>${JSON.stringify(data, null, 2)}</pre>`;
}
