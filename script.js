// ================= LOGIN / SIGNUP (INDEX PAGE ONLY) =================
if (window.location.pathname.includes("index")) {

    window.signup = function () {
        const name = document.getElementById("signupName").value.trim();
        const email = document.getElementById("signupEmail").value.trim();
        const password = document.getElementById("signupPassword").value.trim();

        if (!name || !email || !password) {
            alert("Please fill all signup fields");
            return;
        }

        const user = { name, email, password };
        localStorage.setItem("user", JSON.stringify(user));
        alert("Signup successful! Please login.");
    };

    window.login = function () {
        const email = document.getElementById("loginEmail").value.trim();
        const password = document.getElementById("loginPassword").value.trim();

        const user = JSON.parse(localStorage.getItem("user"));

        if (!user || user.email !== email || user.password !== password) {
            alert("Invalid email or password");
            return;
        }

        localStorage.setItem("loggedIn", "true");
        window.location.href = "dashboard.html";
    };
}

// ================================================================================== DASHBOARD AUTH ===================================================//
if (window.location.pathname.includes("dashboard")) {
    if (!localStorage.getItem("loggedIn")) {
        window.location.href = "index.html";
    }

    const user = JSON.parse(localStorage.getItem("user"));
    if (user && document.getElementById("userName")) {
        document.getElementById("userName").innerText = "Hello " + user.name + " 👋";
    }
}

// ================= TASK STORAGE =================
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
tasks = tasks.map(t => ({ ...t, status: (t.status || "").trim().toLowerCase() }));
localStorage.setItem("tasks", JSON.stringify(tasks));

// ================= FORM ELEMENTS (SAFE) =================
const taskTitle = document.getElementById("taskTitle");
const taskDesc = document.getElementById("taskDesc");
const taskDate = document.getElementById("taskDate");
const taskStatus = document.getElementById("taskStatus");
const taskAssign = document.querySelector(".add-task input[name='assign']");
const addTaskSection = document.querySelector(".add-task");
const taskList = document.getElementById("taskList");
const taskAddBtn = addTaskSection ? addTaskSection.querySelector("button") : null;

// ================= ADD TASK =================
window.addTask = function () {
    if (!taskTitle.value.trim() || !taskDesc.value.trim() || !taskDate.value || !taskAssign.value.trim()) {
        alert("Please fill all fields!");
        return;
    }

    tasks.push({
        title: taskTitle.value.trim(),
        desc: taskDesc.value.trim(),
        date: taskDate.value,
        status: taskStatus.value.trim().toLowerCase(),
        assign: taskAssign.value.trim()
    });

    localStorage.setItem("tasks", JSON.stringify(tasks));
    renderTasks(tasks);
    updateDashboard();
    resetForm();
};

// ================= RESET FORM =================
function resetForm() {
    taskTitle.value = "";
    taskDesc.value = "";
    taskDate.value = "";
    taskStatus.value = "pending";
    taskAssign.value = "";

    if (taskAddBtn) {
        taskAddBtn.innerText = "Add Task";
        taskAddBtn.classList.remove("update-mode");
        taskAddBtn.onclick = addTask;
    }
}

// ================= RENDER TASKS (FIXED HTML STRINGS) =================
function renderTasks(list) {
    if (!taskList) return;

    let html = "";

    list.forEach((t, index) => {
        const statusNormalized = (t.status || "").trim().toLowerCase();

        let statusClass =
            statusNormalized === "pending" ? "pending" :
            statusNormalized === "in progress" ? "progress" :
            statusNormalized === "completed" ? "completed" : "";

        let completedBadge =
            statusNormalized === "completed"
                ? `<span class="completed-badge">Completed</span>`
                : "";

        let dimClass = statusNormalized === "completed" ? "task-dimmed" : "";

        let completeBtn =
            (statusNormalized === "pending" || statusNormalized === "in progress")
                ? `<button class="complete-btn" onclick="markComplete(${index})">✔</button>`
                : "";

        html += `
            <div class="task ${statusClass} ${dimClass}">
                <div>
                    <h4>${t.title}</h4>
                    <p>${t.desc}</p>
                    <small>${t.date || "No date"} | ${t.status} | Assigned to: ${t.assign}</small>
                    ${completedBadge}
                </div>
                <div class="task-actions">
                    ${completeBtn}
                    <button class="edit-btn" onclick="editTask(${index})">✏</button>
                    <button class="delete-btn" onclick="deleteTask(${index})">🗑</button>
                </div>
            </div>
        `;
    });

    taskList.innerHTML = html;
}

// ================= FILTER TASKS =================
window.filterTasks = function (status) {
    const statusLower = status.toLowerCase();

    if (statusLower === "all") {
        addTaskSection.style.display = "block";
        renderTasks(tasks);
        updateFilteredChart();
    } else {
        addTaskSection.style.display = "none";
        renderTasks(tasks.filter(t => t.status === statusLower));
        updateFilteredChart(statusLower);
    }
};

// ================= UPDATE PIE CHART =================
function updateFilteredChart(filter = "all") {
    if (!taskStatusChart) return;

    let filteredTasks =
        filter === "all" ? tasks : tasks.filter(t => t.status === filter);

    const pendingCount = filteredTasks.filter(t => t.status === "pending").length;
    const progressCount = filteredTasks.filter(t => t.status === "in progress").length;
    const completedCount = filteredTasks.filter(t => t.status === "completed").length;

    taskStatusChart.data.datasets[0].data = [
        pendingCount,
        progressCount,
        completedCount
    ];
    taskStatusChart.update();
}

// ================= MARK COMPLETE =================
window.markComplete = function (index) {
    tasks[index].status = "completed";
    localStorage.setItem("tasks", JSON.stringify(tasks));
    renderTasks(tasks);
    updateDashboard();
};

// ================= DELETE TASK =================
window.deleteTask = function (index) {
    if (confirm("Delete this task?")) {
        tasks.splice(index, 1);
        localStorage.setItem("tasks", JSON.stringify(tasks));
        renderTasks(tasks);
        updateDashboard();
    }
};

// ================= EDIT TASK (UPDATE MODE FIX) =================
window.editTask = function (index) {
    const task = tasks[index];

    taskTitle.value = task.title;
    taskDesc.value = task.desc;
    taskDate.value = task.date;
    taskStatus.value = task.status;
    taskAssign.value = task.assign || "";

    addTaskSection.style.display = "block";

    taskAddBtn.innerText = "Update Task";
    taskAddBtn.classList.add("update-mode");

    taskAddBtn.onclick = function () {
        if (!taskTitle.value.trim() || !taskDesc.value.trim() || !taskDate.value || !taskAssign.value.trim()) {
            alert("Please fill all fields!");
            return;
        }

        task.title = taskTitle.value.trim();
        task.desc = taskDesc.value.trim();
        task.date = taskDate.value;
        task.status = taskStatus.value.trim().toLowerCase();
        task.assign = taskAssign.value.trim();

        localStorage.setItem("tasks", JSON.stringify(tasks));
        renderTasks(tasks);
        updateDashboard();
        resetForm();
    };
};

// ================= DASHBOARD COUNTS =================
let taskStatusChart;
function updateDashboard() {
    if (!document.getElementById("pending")) return;

    document.getElementById("pending").innerText =
        tasks.filter(t => t.status === "pending").length;

    document.getElementById("inProgress").innerText =
        tasks.filter(t => t.status === "in progress").length;

    document.getElementById("completed").innerText =
        tasks.filter(t => t.status === "completed").length;

    document.getElementById("allCount").innerText = tasks.length;

    if (taskStatusChart) {
        updateFilteredChart();
    }
}

// ================= PIE CHART INIT =================
const chartCanvas = document.getElementById("taskStatusChart");
if (chartCanvas) {
    const ctx = chartCanvas.getContext("2d");
    taskStatusChart = new Chart(ctx, {
        type: "pie",
        data: {
            labels: ["Pending", "In Progress", "Completed"],
            datasets: [{
                data: [0, 0, 0],
                backgroundColor: ["#f59e0b", "#3b82f6", "#10b981"],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            plugins: { legend: { position: "bottom" } }
        }
    });
}

// ================= LOAD =================
document.addEventListener("DOMContentLoaded", () => {
    if (taskList) {
        renderTasks(tasks);
        updateDashboard();
        addTaskSection.style.display = "block";
    }
});

// ================= LOGOUT =================
window.logout = function () {
    localStorage.removeItem("loggedIn");
    window.location.href = "index.html";
};
