const taskInput = document.getElementById("task-input");
const addTaskBtn = document.getElementById("add-task-btn");
const lanes = document.querySelectorAll(".swim-lane");

// Initialize application and load saved tasks from local database memory
document.addEventListener("DOMContentLoaded", loadTasks);

// Event handling triggers for additions
addTaskBtn.addEventListener("click", handleAddTask);
taskInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") handleAddTask();
});

function handleAddTask() {
    const text = taskInput.value.trim();
    if (!text) return;

    createTaskElement(text, "todo-lane");
    taskInput.value = "";
    saveAllTasks();
}

function createTaskElement(text, laneId) {
    const task = document.createElement("div");
    task.classList.add("task");
    task.setAttribute("draggable", "true");

    const textSpan = document.createElement("span");
    textSpan.classList.add("task-text");
    textSpan.innerText = text;

    const deleteBtn = document.createElement("button");
    deleteBtn.classList.add("delete-btn");
    deleteBtn.innerHTML = "🗑️";
    deleteBtn.addEventListener("click", () => {
        task.remove();
        saveAllTasks();
    });

    task.appendChild(textSpan);
    task.appendChild(deleteBtn);

    // Dynamic drag lifecycle bindings
    task.addEventListener("dragstart", () => {
        task.classList.add("is-dragging");
    });

    task.addEventListener("dragend", () => {
        task.classList.add("is-dragging");
        saveAllTasks();
    });

    document.getElementById(laneId).appendChild(task);
}

// Map dragging movement interactions across workspace boundaries
lanes.forEach((zone) => {
    zone.addEventListener("dragover", (e) => {
        e.preventDefault();
        
        const curTask = document.querySelector(".is-dragging");
        if (!curTask) return;

        const bottomTask = insertAboveTask(zone, e.clientY);

        if (!bottomTask) {
            zone.appendChild(curTask);
        } else {
            zone.insertBefore(curTask, bottomTask);
        }
    });
});

// Calculate closest card boundaries to allow fluid top/bottom positioning
function insertAboveTask(zone, mouseY) {
    const els = zone.querySelectorAll(".task:not(.is-dragging)");

    let closestTask = null;
    let closestOffset = Number.NEGATIVE_INFINITY;

    els.forEach((el) => {
        const box = el.getBoundingClientRect();
        const offset = mouseY - box.top - box.height / 2;

        if (offset < 0 && offset > closestOffset) {
            closestOffset = offset;
            closestTask = el;
        }
    });

    return closestTask;
}

// Cache application workflow layout persistent states locally
function saveAllTasks() {
    const taskData = [];

    document.querySelectorAll(".task").forEach((task) => {
        taskData.push({
            text: task.querySelector(".task-text").innerText,
            lane: task.parentElement.id,
        });
    });

    localStorage.setItem("kanban-tasks", JSON.stringify(taskData));
}

function loadTasks() {
    const saved = localStorage.getItem("kanban-tasks");
    if (!saved) return;

    const taskData = JSON.parse(saved);
    taskData.forEach((item) => {
        createTaskElement(item.text, item.lane);
    });
}
