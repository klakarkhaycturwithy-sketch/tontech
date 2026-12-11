const taskList = document.querySelector("#task-list");
const taskForm = document.querySelector("#task-form");
const taskInput = document.querySelector("#task-input");
const progressText = document.querySelector("#progress");
const progressBar = document.querySelector("#progress-bar");
const progressTrack = document.querySelector("#progress-track");
const filterButtons = document.querySelectorAll("[data-filter]");
const clearCompletedButton = document.querySelector("#clear-completed");
const taskSearchInput = document.querySelector("#task-search-input");
const tasksStorageKey = "codingTrackerTaskList";
const completedStorageKey = "codingTrackerCompletedTasks";
const emptyState = document.querySelector("#empty-state");
const taskDueDateInput = document.querySelector("#task-due-date");
const dueDatesStorageKey = "codingTrackerTaskDueDates";

const defaultTasks = [
  "ทบทวน JavaScript",
  "ฝึกใช้ Git และ GitHub",
  "ปรับเว็บให้ใช้งานบนมือถือได้"
];

let tasks = JSON.parse(localStorage.getItem(tasksStorageKey)) || defaultTasks;
let completedTasks =
  JSON.parse(localStorage.getItem(completedStorageKey)) || [];
let dueDates = JSON.parse(localStorage.getItem(dueDatesStorageKey)) || [];

// จัดจำนวนวันที่ให้ตรงกับจำนวนงานที่มีอยู่
dueDates = tasks.map((task, index) => dueDates[index] || "");

let currentFilter = "all";

function saveTasks() {
  localStorage.setItem(tasksStorageKey, JSON.stringify(tasks));
  localStorage.setItem(
    completedStorageKey,
    JSON.stringify(completedTasks)
  );
  localStorage.setItem(dueDatesStorageKey, JSON.stringify(dueDates));
}

function renderTasks() {
  taskList.innerHTML = "";

  tasks.forEach((task, index) => {
    const isCompleted = completedTasks.includes(index);

    const searchTerm = taskSearchInput.value.trim().toLocaleLowerCase("th");
    const taskMatchesSearch = task.toLocaleLowerCase("th").includes(searchTerm);

    if (!taskMatchesSearch) {
      return;
    }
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
    const editButton = document.createElement("button");
    const dueDateText = document.createElement("small");

    if (dueDates[index]) {
      const formattedDate = new Date(
        `${dueDates[index]}T00:00:00`
      ).toLocaleDateString("th-TH", {
        day: "numeric",
        month: "short",
        year: "numeric"
      });

      dueDateText.textContent = `กำหนดส่ง: ${formattedDate}`;
      dueDateText.className = "task-due-date";
    }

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
    editButton.type = "button";
    editButton.textContent = "แก้ไข";
    editButton.className = "edit-task-button";

    editButton.addEventListener("click", () => {
      const updatedTask = window.prompt("แก้ไขชื่องาน:", task);

      // ถ้ากด Cancel หรือไม่ได้พิมพ์ชื่อใหม่ ให้คงชื่อเดิมไว้
      if (updatedTask === null || updatedTask.trim() === "") {
        return;
      }

      tasks[index] = updatedTask.trim();
      saveTasks();
      renderTasks();
    });
    deleteButton.type = "button";
    deleteButton.textContent = "ลบ";
    deleteButton.className = "delete-task-button";

    deleteButton.addEventListener("click", () => {
      tasks.splice(index, 1);
      dueDates.splice(index, 1);

      completedTasks = completedTasks
        .filter((completedIndex) => completedIndex !== index)
        .map((completedIndex) =>
          completedIndex > index ? completedIndex - 1 : completedIndex
        );

      saveTasks();
      renderTasks();
    });

    label.append(checkbox, taskName);
    listItem.append(label, dueDateText, editButton, deleteButton);
    taskList.append(listItem);
  });

  if (taskList.children.length === 0) {
    emptyState.hidden = false;

    if (tasks.length === 0) {
      emptyState.textContent = "ยังไม่มีงาน เพิ่มงานแรกของคุณได้เลย";
    } else {
      emptyState.textContent = "ไม่พบงานที่ตรงกับคำค้นหาหรือตัวกรอง";
    }
  } else {
    emptyState.hidden = true;
  }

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
  dueDates.push(taskDueDateInput.value);
  saveTasks();
  renderTasks();

  taskInput.value = "";
  taskDueDateInput.value = "";
  taskInput.focus();
});

filterButtons.forEach((button) => {
  taskSearchInput.addEventListener("input", () => {
    renderTasks();
  });
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    renderTasks();
  });
});

clearCompletedButton.addEventListener("click", () => {
  const remainingTasks = [];
  const remainingDueDates = [];

  tasks.forEach((task, index) => {
    if (!completedTasks.includes(index)) {
      remainingTasks.push(task);
      remainingDueDates.push(dueDates[index]);
    }
  });

  tasks = remainingTasks;
  dueDates = remainingDueDates;
  completedTasks = [];

  saveTasks();
  renderTasks();
});
renderTasks();