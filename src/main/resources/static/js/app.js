const API_BASE = "/api/todos";

const state = {
    todos: [],
    filter: "all",
    editingId: null,
};

const els = {
    form: document.getElementById("todo-form"),
    id: document.getElementById("todo-id"),
    title: document.getElementById("todo-title"),
    description: document.getElementById("todo-description"),
    submitBtn: document.getElementById("submit-btn"),
    cancelBtn: document.getElementById("cancel-btn"),
    list: document.getElementById("todo-list"),
    empty: document.getElementById("empty-state"),
    counter: document.getElementById("counter"),
    filters: document.querySelectorAll(".filter"),
    toast: document.getElementById("toast"),
};

async function api(path, options = {}) {
    const res = await fetch(API_BASE + path, {
        headers: { "Content-Type": "application/json" },
        ...options,
    });

    if (!res.ok) {
        let message = `Request failed (${res.status})`;
        try {
            const body = await res.json();
            if (body?.message) message = body.message;
        } catch (_) {}
        throw new Error(message);
    }

    if (res.status === 204) return null;
    return res.json();
}

async function loadTodos() {
    try {
        state.todos = await api("");
        render();
    } catch (err) {
        showToast(err.message, true);
    }
}

function render() {
    const filtered = state.todos.filter((todo) => {
        if (state.filter === "active") return !todo.completed;
        if (state.filter === "completed") return todo.completed;
        return true;
    });

    els.list.innerHTML = "";
    filtered.forEach((todo) => els.list.appendChild(renderTodo(todo)));

    els.empty.hidden = filtered.length > 0;

    const remaining = state.todos.filter((t) => !t.completed).length;
    els.counter.textContent =
        `${remaining} ${remaining === 1 ? "item" : "items"} left`;

    els.filters.forEach((btn) => {
        btn.classList.toggle("is-active", btn.dataset.filter === state.filter);
    });
}

function renderTodo(todo) {
    const li = document.createElement("li");
    li.className = "todo-item" + (todo.completed ? " is-completed" : "");
    li.dataset.id = todo.id;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "todo-item__checkbox";
    checkbox.checked = todo.completed;
    checkbox.addEventListener("change", () => toggleTodo(todo.id));

    const body = document.createElement("div");
    body.className = "todo-item__body";

    const title = document.createElement("div");
    title.className = "todo-item__title";
    title.textContent = todo.title;
    body.appendChild(title);

    if (todo.description) {
        const desc = document.createElement("div");
        desc.className = "todo-item__description";
        desc.textContent = todo.description;
        body.appendChild(desc);
    }

    const meta = document.createElement("div");
    meta.className = "todo-item__meta";
    meta.textContent = "Created " + formatDate(todo.createdAt);
    body.appendChild(meta);

    const actions = document.createElement("div");
    actions.className = "todo-item__actions";

    const editBtn = document.createElement("button");
    editBtn.className = "btn--icon";
    editBtn.type = "button";
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", () => beginEdit(todo));

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "btn--icon btn--danger";
    deleteBtn.type = "button";
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", () => deleteTodo(todo.id));

    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);

    li.appendChild(checkbox);
    li.appendChild(body);
    li.appendChild(actions);
    return li;
}

function formatDate(iso) {
    if (!iso) return "";
    const d = new Date(iso);
    return d.toLocaleString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

async function submitForm(event) {
    event.preventDefault();
    const payload = {
        title: els.title.value.trim(),
        description: els.description.value.trim(),
    };

    if (!payload.title) return;

    try {
        if (state.editingId) {
            await api(`/${state.editingId}`, {
                method: "PUT",
                body: JSON.stringify(payload),
            });
            showToast("Todo updated");
        } else {
            await api("", {
                method: "POST",
                body: JSON.stringify(payload),
            });
            showToast("Todo added");
        }
        resetForm();
        await loadTodos();
    } catch (err) {
        showToast(err.message, true);
    }
}

function beginEdit(todo) {
    state.editingId = todo.id;
    els.id.value = todo.id;
    els.title.value = todo.title;
    els.description.value = todo.description || "";
    els.submitBtn.textContent = "Save Changes";
    els.cancelBtn.hidden = false;
    els.title.focus();
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function resetForm() {
    state.editingId = null;
    els.form.reset();
    els.id.value = "";
    els.submitBtn.textContent = "Add Todo";
    els.cancelBtn.hidden = true;
}

async function toggleTodo(id) {
    try {
        await api(`/${id}/toggle`, { method: "PATCH" });
        await loadTodos();
    } catch (err) {
        showToast(err.message, true);
    }
}

async function deleteTodo(id) {
    if (!confirm("Delete this todo?")) return;
    try {
        await api(`/${id}`, { method: "DELETE" });
        if (state.editingId === id) resetForm();
        showToast("Todo deleted");
        await loadTodos();
    } catch (err) {
        showToast(err.message, true);
    }
}

let toastTimer = null;
function showToast(message, isError = false) {
    els.toast.textContent = message;
    els.toast.classList.toggle("toast--error", isError);
    els.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        els.toast.hidden = true;
    }, 2200);
}

els.form.addEventListener("submit", submitForm);
els.cancelBtn.addEventListener("click", resetForm);
els.filters.forEach((btn) => {
    btn.addEventListener("click", () => {
        state.filter = btn.dataset.filter;
        render();
    });
});

loadTodos();
