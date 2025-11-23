<button id="add-task-btn" class="flex h-14 w-14 ...">
  <span class="material-symbols-outlined text-3xl">add</span>
</button>

// tasks.js

(() => {
  // Simple auth guard: if not logged in, go back to login
  if (localStorage.getItem("loggedIn") !== "true") {
    window.location.href = "index.html";
    return;
  }

  const STORAGE_KEY = "task_manager_tasks_v1";
  const main = document.getElementById("task-list-main");
  const addBtn = document.getElementById("add-task-btn");

  // Default tasks if none in storage
  const defaultTasks = [
   {
  id: "abc123",
  title: "Design final mockups",
  due: "October 26, 2023",
  done: false,          // boolean
  status: "In Progress",// optional string
  description: "..."
}

  ];

  function createId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function loadTasks() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : defaultTasks;
    } catch (e) {
      console.error("Failed to parse tasks:", e);
      return defaultTasks;
    }
  }

  function saveTasks(tasks) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }

  function renderTasks() {
    const tasks = loadTasks();
    // Container for items
    const container = document.createElement("div");
    container.className = "flex flex-col gap-3 py-4";
    // Create each task element
    tasks.forEach(task => {
      const item = document.createElement("div");
      item.className = "flex items-center gap-4 rounded-lg bg-white p-4 shadow-sm dark:bg-zinc-800/20 min-h-[72px]";
      item.dataset.id = task.id;

      // checkbox wrapper
      const cbWrap = document.createElement("div");
      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.checked = !!task.done;
      cb.className = "h-6 w-6 rounded-full border-2 border-zinc-300 dark:border-zinc-600 bg-transparent text-primary checked:border-primary checked:bg-primary focus:ring-0 focus:ring-offset-0";
      cb.addEventListener("change", () => {
        toggleTaskDone(task.id);
      });
      cbWrap.appendChild(cb);

      // content
      const content = document.createElement("div");
      content.className = "flex flex-1 flex-col justify-center";

      const title = document.createElement("p");
      title.className = "font-medium";
      if (task.done) {
        title.classList.add("text-zinc-400", "line-through");
      } else {
        title.classList.add("text-zinc-800", "dark:text-white");
      }
      title.textContent = task.title;
      content.appendChild(title);

      if (task.due) {
        const due = document.createElement("p");
        due.className = "text-sm text-zinc-500 dark:text-zinc-400";
        due.textContent = "Due: " + task.due;
        content.appendChild(due);
      }

      // delete button
      const delBtn = document.createElement("button");
      delBtn.className = "ml-2 h-9 w-9 flex items-center justify-center rounded-md hover:bg-red-50 dark:hover:bg-red-900/20";
      delBtn.innerHTML = `<span class="material-symbols-outlined text-zinc-400">delete</span>`;
      delBtn.addEventListener("click", () => {
        if (confirm("Delete this task?")) deleteTask(task.id);
      });

      item.appendChild(cbWrap);
      item.appendChild(content);
      item.appendChild(delBtn);

      container.appendChild(item);
    });

    // Clear main and append new
    main.innerHTML = "";
    main.appendChild(container);
  }

  function toggleTaskDone(id) {
    const tasks = loadTasks();
    const idx = tasks.findIndex(t => t.id === id);
    if (idx === -1) return;
    tasks[idx].done = !tasks[idx].done;
    saveTasks(tasks);
    renderTasks();
  }

  function deleteTask(id) {
    let tasks = loadTasks();
    tasks = tasks.filter(t => t.id !== id);
    saveTasks(tasks);
    renderTasks();
  }

  function addTask(title, due) {
    const tasks = loadTasks();
    tasks.unshift({ id: createId(), title: title || "Untitled task", due: due || "", done: false });
    saveTasks(tasks);
    renderTasks();
  }

  // Add button opens a prompt (simple) — you can replace with modal later
  item.addEventListener("click", (e) => {
  // Avoid navigating when hitting delete or checkbox
  if (e.target.closest("button") || e.target.tagName === "INPUT") return;
  window.location.href = `task-detail.html?id=${task.id}`;
});

  });

  // Initial render
  renderTasks();

  // Optional: expose some helpers for debugging in console
  window.__taskManager = { loadTasks, saveTasks, renderTasks, addTask, deleteTask, toggleTaskDone };

;
