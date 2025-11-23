// task-detail.js
(function () {
  const STORAGE_KEY = "task_manager_tasks_v1";

  // Simple auth guard - reuse the same flag used in login
  if (localStorage.getItem("loggedIn") !== "true") {
    window.location.href = "index.html";
    return;
  }

  // Helpers
  function qs(name) {
    return new URLSearchParams(location.search).get(name);
  }

  function loadTasks() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      console.error("Failed to parse tasks:", e);
      return [];
    }
  }

  function saveTasks(tasks) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }

  function findTaskById(id) {
    const tasks = loadTasks();
    return tasks.find(t => t.id === id);
  }

  function updateTask(updated) {
    const tasks = loadTasks();
    const idx = tasks.findIndex(t => t.id === updated.id);
    if (idx === -1) return false;
    tasks[idx] = updated;
    saveTasks(tasks);
    return true;
  }

  function deleteTaskById(id) {
    let tasks = loadTasks();
    tasks = tasks.filter(t => t.id !== id);
    saveTasks(tasks);
  }

  // DOM refs
  const backBtn = document.getElementById("back-btn");
  const statusText = document.getElementById("status-text");
  const statusChip = document.getElementById("status-chip");
  const titleEl = document.getElementById("task-title");
  const dueEl = document.getElementById("due-date");
  const descEl = document.getElementById("task-desc");
  const editBtn = document.getElementById("edit-btn");
  const deleteBtn = document.getElementById("delete-btn");

  // Get task id
  const taskId = qs("id");
  if (!taskId) {
    // No id supplied — go back to list
    alert("No task specified.");
    window.location.href = "tasks.html";
    return;
  }

  // Render the task to the page
  let task = findTaskById(taskId);
  if (!task) {
    alert("Task not found.");
    window.location.href = "tasks.html";
    return;
  }

  function renderTask() {
    statusText.textContent = task.status || (task.done ? "Completed" : "In Progress");
    // change chip color based on status (simple)
    if (task.done) {
      statusChip.classList.remove("bg-[#F5A623]/20");
      statusChip.classList.add("bg-green-500/10");
      statusText.classList.remove("text-[#F5A623]");
      statusText.classList.add("text-green-500");
    } else {
      statusChip.classList.remove("bg-green-500/10");
      statusChip.classList.add("bg-[#F5A623]/20");
      statusText.classList.remove("text-green-500");
      statusText.classList.add("text-[#F5A623]");
    }

    titleEl.textContent = task.title || "Untitled Task";
    dueEl.textContent = task.due || "No due date";
    descEl.textContent = task.description || "No description provided.";
  }

  // Back button -> go back to tasks list
  backBtn.addEventListener("click", () => {
    window.location.href = "tasks.html";
  });

  // Edit flow: open a small inline form/modal. We'll implement a simple prompt-based flow,
  // but I include a small DOM modal builder so it looks nicer than prompt().
  editBtn.addEventListener("click", () => {
    openEditModal();
  });

  deleteBtn.addEventListener("click", () => {
    if (!confirm("Delete this task? This cannot be undone.")) return;
    deleteTaskById(task.id);
    // after deleting, go back to list
    window.location.href = "tasks.html";
  });

  // Build a lightweight modal form
  function openEditModal() {
    // create backdrop
    const backdrop = document.createElement("div");
    backdrop.className = "fixed inset-0 z-50 flex items-center justify-center p-4";
    backdrop.style.background = "rgba(0,0,0,0.4)";

    const modal = document.createElement("div");
    modal.className = "max-w-lg w-full rounded-xl bg-white dark:bg-zinc-900 p-6 shadow-lg";

    modal.innerHTML = `
      <h3 class="text-lg font-semibold mb-3 text-zinc-900 dark:text-white">Edit Task</h3>
      <label class="block mb-2 text-sm text-zinc-600 dark:text-zinc-400">Title</label>
      <input id="md-title" class="w-full mb-3 rounded-md border px-3 py-2 text-zinc-900 dark:text-white dark:bg-zinc-800" value="${escapeHtml(task.title || "")}">
      <label class="block mb-2 text-sm text-zinc-600 dark:text-zinc-400">Due</label>
      <input id="md-due" class="w-full mb-3 rounded-md border px-3 py-2 text-zinc-900 dark:text-white dark:bg-zinc-800" value="${escapeHtml(task.due || "")}">
      <label class="block mb-2 text-sm text-zinc-600 dark:text-zinc-400">Status</label>
      <select id="md-status" class="w-full mb-3 rounded-md border px-3 py-2 text-zinc-900 dark:text-white dark:bg-zinc-800">
        <option value="In Progress">In Progress</option>
        <option value="Blocked">Blocked</option>
        <option value="Completed">Completed</option>
      </select>
      <label class="block mb-2 text-sm text-zinc-600 dark:text-zinc-400">Description</label>
      <textarea id="md-desc" rows="4" class="w-full mb-4 rounded-md border px-3 py-2 text-zinc-900 dark:text-white dark:bg-zinc-800">${escapeHtml(task.description || "")}</textarea>
      <div class="flex gap-3 justify-end">
        <button id="md-cancel" class="px-4 py-2 rounded-md">Cancel</button>
        <button id="md-save" class="px-4 py-2 rounded-md bg-primary text-white">Save</button>
      </div>
    `;

    backdrop.appendChild(modal);
    document.body.appendChild(backdrop);

    // set current status in select
    const mdStatus = modal.querySelector("#md-status");
    if (task.status) mdStatus.value = task.status;

    // event handlers
    modal.querySelector("#md-cancel").addEventListener("click", () => {
      document.body.removeChild(backdrop);
    });

    modal.querySelector("#md-save").addEventListener("click", () => {
      const newTitle = modal.querySelector("#md-title").value.trim();
      const newDue = modal.querySelector("#md-due").value.trim();
      const newStatus = modal.querySelector("#md-status").value;
      const newDesc = modal.querySelector("#md-desc").value.trim();

      if (!newTitle) {
        alert("Title cannot be empty.");
        return;
      }

      // update task object
      task.title = newTitle;
      task.due = newDue;
      task.status = newStatus;
      task.description = newDesc;
      // save
      const ok = updateTask(task);
      if (!ok) {
        alert("Failed to save task.");
      } else {
        renderTask();
      }

      document.body.removeChild(backdrop);
    });
  }

  // small helper to escape dangerous characters for modal insertion
  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  // initial render
  renderTask();
  document.getElementById("logout")?.addEventListener("click", () => {
  localStorage.removeItem("loggedIn");
  window.location.href = "index.html";
});


})();
