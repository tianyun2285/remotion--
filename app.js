const STORAGE_KEY = "codex.todo-list.items";

const form = document.querySelector("#todo-form");
const input = document.querySelector("#todo-input");
const list = document.querySelector("#todo-list");
const emptyState = document.querySelector("#empty-state");
const activeCount = document.querySelector("#active-count");
const completedCount = document.querySelector("#completed-count");
const totalCount = document.querySelector("#total-count");
const clearCompleted = document.querySelector("#clear-completed");
const filterButtons = document.querySelectorAll(".filter-btn");

let todos = loadTodos();
let currentFilter = "all";

render();

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = input.value.trim();

  if (!text) return;

  todos.unshift({
    id: crypto.randomUUID(),
    text,
    completed: false,
    createdAt: Date.now(),
  });

  input.value = "";
  saveTodos();
  render();
});

list.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const item = button.closest("[data-id]");
  const id = item?.dataset.id;

  if (button.dataset.action === "toggle") {
    todos = todos.map((todo) =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo,
    );
  }

  if (button.dataset.action === "delete") {
    todos = todos.filter((todo) => todo.id !== id);
  }

  saveTodos();
  render();
});

clearCompleted.addEventListener("click", () => {
  todos = todos.filter((todo) => !todo.completed);
  saveTodos();
  render();
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    filterButtons.forEach((filterButton) => {
      filterButton.classList.toggle("active", filterButton === button);
    });
    render();
  });
});

function render() {
  const visibleTodos = todos.filter((todo) => {
    if (currentFilter === "active") return !todo.completed;
    if (currentFilter === "completed") return todo.completed;
    return true;
  });

  list.innerHTML = visibleTodos.map(createTodoItem).join("");
  emptyState.hidden = visibleTodos.length > 0;

  const completed = todos.filter((todo) => todo.completed).length;
  const active = todos.length - completed;

  activeCount.textContent = `${active} 项进行中`;
  completedCount.textContent = completed;
  totalCount.textContent = todos.length;
  clearCompleted.disabled = completed === 0;
}

function createTodoItem(todo) {
  const checked = todo.completed ? "✓" : "";
  const completedClass = todo.completed ? " completed" : "";

  return `
    <li class="todo-item${completedClass}" data-id="${todo.id}">
      <button class="check-btn" type="button" data-action="toggle" aria-label="切换完成状态">
        ${checked}
      </button>
      <span class="todo-text">${escapeHtml(todo.text)}</span>
      <button class="delete-btn" type="button" data-action="delete" aria-label="删除待办">
        ×
      </button>
    </li>
  `;
}

function loadTodos() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? [];
  } catch {
    return [];
  }
}

function saveTodos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (char) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    };

    return entities[char];
  });
}
