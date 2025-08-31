// Task storage
let tasks = JSON.parse(localStorage.getItem("tasks") || "[]");
let selectedIds = new Set();

const taskList = document.getElementById("taskList");

function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function renderTasks() {
  taskList.innerHTML = "";
  const search = document.getElementById("search").value.toLowerCase();
  const filter = document.getElementById("filter").value;
  const sort = document.getElementById("sort").value;

  let filtered = tasks.filter(t =>
    t.title.toLowerCase().includes(search)
  );

  if (filter === "active") filtered = filtered.filter(t => !t.completed);
  if (filter === "completed") filtered = filtered.filter(t => t.completed);
  if (filter === "today") {
    const today = new Date().toISOString().split("T")[0];
    filtered = filtered.filter(t => t.due === today);
  }
  if (filter === "overdue") {
    const today = new Date().toISOString().split("T")[0];
    filtered = filtered.filter(t => t.due && t.due < today && !t.completed);
  }
  if (filter === "high") filtered = filtered.filter(t => t.priority === "high");

  filtered.sort((a, b) => {
    if (sort === "title") return a.title.localeCompare(b.title);
    if (sort === "priority") return ["low","medium","high"].indexOf(b.priority) - ["low","medium","high"].indexOf(a.priority);
    if (sort === "due") return (a.due || "").localeCompare(b.due || "");
    return a.created - b.created;
  });

  filtered.forEach(task => {
    const li = document.createElement("li");
    li.className = "task" + (task.completed ? " completed" : "");
    li.innerHTML = `
      <div class="task-header">
        <input type="checkbox" ${task.completed ? "checked" : ""}>
        <h3>${task.title}</h3>
        <small>${task.due || ""}</small>
      </div>
      <div class="tags">[${task.priority}] ${task.tags}</div>
      <p>${task.notes || ""}</p>
    `;

    li.querySelector("input").addEventListener("change", e => {
      task.completed = e.target.checked;
      saveTasks();
      renderTasks();
    });

    li.addEventListener("click", () => {
      if (selectedIds.has(task.id)) selectedIds.delete(task.id);
      else selectedIds.add(task.id);
      li.classList.toggle("selected");
    });

    taskList.appendChild(li);
  });
}

document.getElementById("addTaskBtn").addEventListener("click", () => {
  const title = document.getElementById("titleInput").value.trim();
  if (!title) return;

  tasks.push({
    id: Date.now(),
    title,
    due: document.getElementById("dueInput").value,
    priority: document.getElementById("priorityInput").value,
    tags: document.getElementById("tagsInput").value,
    notes: document.getElementById("notesInput").value,
    completed: false,
    created: Date.now()
  });

  saveTasks();
  renderTasks();
});

document.getElementById("bulkDone").addEventListener("click", () => {
  tasks.forEach(t => { if (selectedIds.has(t.id)) t.completed = true; });
  saveTasks();
  renderTasks();
});

document.getElementById("bulkDelete").addEventListener("click", () => {
  tasks = tasks.filter(t => !selectedIds.has(t.id));
  selectedIds.clear();
  saveTasks();
  renderTasks();
});

document.getElementById("clearCompleted").addEventListener("click", () => {
  tasks = tasks.filter(t => !t.completed);
  saveTasks();
  renderTasks();
});

document.getElementById("themeToggle").addEventListener("click", () => {
  document.body.classList.toggle("dark");
  localStorage.setItem("theme", document.body.classList.contains("dark") ? "dark" : "light");
});

if (localStorage.getItem("theme") === "dark") {
  document.body.classList.add("dark");
}

document.addEventListener("keydown", e => {
  if (e.key === "?") {
    document.getElementById("shortcuts").style.display =
      document.getElementById("shortcuts").style.display === "block" ? "none" : "block";
  }
  if (e.key === "/") {
    e.preventDefault();
    document.getElementById("search").focus();
  }
  if (e.key === "n" || e.key === "N") {
    document.getElementById("titleInput").focus();
  }
});
    
renderTasks();
