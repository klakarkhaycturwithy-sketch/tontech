const taskList = document.querySelector("#task-list");
const taskForm = document.querySelector("#task-form");
const taskInput = document.querySelector("#task-input");
const progressText = document.querySelector("#progress");
const progressBar = document.querySelector("#progress-bar");
const progressTrack = document.querySelector("#progress-track");
const filterButtons = document.querySelectorAll("[data-filter]");
const clearCompletedButton = document.querySelector("#clear-completed");

const tasksStorageKey = "codingTrackerTaskList";
const completedStorageKey = "codingTrackerCompletedTasks";

const defaultTasks = [
  "ทบทวน JavaScript",
  "ฝึกใช้ Git และ GitHub",
  "ปรับเว็บให้ใช้งานบนมือถือได้"
];

let tasks = JSON.parse(localStorage.getItem(tasksStorageKey)) || defaultTasks;
let completedTasks =
  JSON.parse(localStorage.getItem(completedStorageKey)) || [];

let currentFilter = "all";

function saveTasks() {
  localStorage.setItem(tasksStorageKey, JSON.stringify(tasks));
  localStorage.setItem(
    completedStorageKey,
    JSON.stringify(completedTasks)
  );
}

function renderTasks() {
  taskList.innerHTML = "";

  tasks.forEach((task, index) => {
    const isCompleted = completedTasks.includes(index);

    if (currentFilter === "active" && isCompleted) {
      return;
    }

    if (currentFilter === "completed" && !isCompleted) {
      return;
    }

    const listItem = document.createElement("li");
    const label = document.createElement("label");
    const checkbox = document.createElement("input");
    const taskName = document.createElement("span");
    const deleteButton = document.createElement("button");

    checkbox.type = "checkbox";
    checkbox.checked = isCompleted;
    taskName.textContent = task;

    checkbox.addEventListener("change", () => {
      if (checkbox.checked) {
        completedTasks.push(index);
      } else {
        completedTasks = completedTasks.filter(
          (completedIndex) => completedIndex !== index
        );
      }

      saveTasks();
      renderTasks();
    });

    deleteButton.type = "button";
    deleteButton.textContent = "ลบ";
    deleteButton.className = "delete-task-button";

    deleteButton.addEventListener("click", () => {
      tasks.splice(index, 1);

      completedTasks = completedTasks
        .filter((completedIndex) => completedIndex !== index)
        .map((completedIndex) =>
          completedIndex > index ? completedIndex - 1 : completedIndex
        );

      saveTasks();
      renderTasks();
    });

    label.append(checkbox, taskName);
    listItem.append(label, deleteButton);
    taskList.append(listItem);
  });

  updateProgress();
}

function updateProgress() {
  const completedCount = completedTasks.length;
  const totalCount = tasks.length;

  const percentage =
    totalCount === 0
      ? 0
      : Math.round((completedCount / totalCount) * 100);

  progressText.textContent =
    `ทำเสร็จแล้ว ${completedCount} จาก ${totalCount} งาน (${percentage}%)`;

  progressBar.style.width = `${percentage}%`;
  progressTrack.setAttribute("aria-valuenow", percentage);
}

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const newTask = taskInput.value.trim();

  if (newTask === "") {
    return;
  }

  tasks.push(newTask);
  saveTasks();
  renderTasks();

  taskInput.value = "";
  taskInput.focus();
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    renderTasks();
  });
});

clearCompletedButton.addEventListener("click", () => {
  tasks = tasks.filter(
    (task, index) => !completedTasks.includes(index)
  );

  completedTasks = [];

  saveTasks();
  renderTasks();
});
renderTasks();