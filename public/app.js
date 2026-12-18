const $ = (selector) => document.querySelector(selector);
const SESSION_KEY = 'daylight:profile';
let profile = null;
let tasks = [];
let filter = 'all';

function notify(message) {
  $('#notice').textContent = message;
  $('#notice').hidden = false;
}

function readStored(key) {
  const value = localStorage.getItem(key);
  return value ? JSON.parse(value) : null;
}

function taskKey() {
  return `daylight:tasks:${profile.email}`;
}

function saveTasks(nextTasks) {
  try {
    localStorage.setItem(taskKey(), JSON.stringify(nextTasks));
    tasks = nextTasks;
    render();
    return true;
  } catch {
    notify('Your browser could not save this change. Allow local storage or free up browser space, then try again.');
    return false;
  }
}

function render() {
  const completed = tasks.filter((task) => task.completed).length;
  const active = tasks.length - completed;
  $('#total-count').textContent = tasks.length;
  $('#sidebar-count').textContent = active;
  $('#active-count').textContent = active;
  $('#done-count').textContent = completed;
  $('#remaining').textContent = `${active} ${active === 1 ? 'task' : 'tasks'} left`;
  $('#clear-completed').disabled = completed === 0;
  const visible = tasks.filter((task) => filter === 'all' || (filter === 'completed' ? task.completed : !task.completed));
  $('#task-list').replaceChildren();

  for (const task of visible) {
    const row = document.createElement('li');
    row.className = `task-row${task.completed ? ' completed' : ''}`;
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.id = `task-${task.id}`;
    checkbox.checked = task.completed;
    checkbox.addEventListener('change', () => {
      if (!saveTasks(tasks.map((item) => item.id === task.id ? { ...item, completed: checkbox.checked } : item))) {
        checkbox.checked = task.completed;
      }
    });
    const label = document.createElement('label');
    label.className = 'task-title';
    label.htmlFor = checkbox.id;
    label.textContent = task.title;
    const remove = document.createElement('button');
    remove.className = 'icon-button';
    remove.textContent = '×';
    remove.title = 'Delete task';
    remove.setAttribute('aria-label', `Delete ${task.title}`);
    remove.addEventListener('click', () => saveTasks(tasks.filter((item) => item.id !== task.id)));
    row.append(checkbox, label, remove);
    $('#task-list').append(row);
  }
  $('#empty-state').hidden = visible.length > 0;
  $('#empty-state h3').textContent = tasks.length === 0 ? 'A little space for something good.' : 'All clear here.';
  $('#empty-state p').textContent = tasks.length === 0 ? 'Add your first task above. Small steps count.' : 'No tasks in this view. Try another filter or add a new task.';
  document.querySelectorAll('[data-filter]').forEach((button) => {
    const selected = button.dataset.filter === filter;
    button.classList.toggle('selected', selected);
    button.setAttribute('aria-pressed', String(selected));
  });
}

function openWorkspace() {
  // Read before switching screens so a storage failure leaves sign-in usable.
  const savedTasks = readStored(taskKey());
  if (savedTasks !== null && (!Array.isArray(savedTasks) || savedTasks.some((task) =>
    !task || typeof task.id !== 'string' || typeof task.title !== 'string' || typeof task.completed !== 'boolean'))) {
    throw new Error('Invalid saved tasks');
  }
  tasks = savedTasks || [];
  filter = 'all';
  $('#profile-name').textContent = profile.name;
  $('#avatar').textContent = profile.name.charAt(0).toUpperCase();
  $('#greeting').textContent = `Hello, ${profile.name.split(/\s+/)[0]}.`;
  $('#date').textContent = new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  render();
  $('#signin').hidden = true;
  $('#workspace').hidden = false;
  $('#task-input').focus();
}

$('#signin-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const name = $('#name').value.trim();
  const email = $('#email').value.trim().toLowerCase();
  if (!name) return $('#name').focus();
  profile = { name, email };
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(profile));
    openWorkspace();
    $('#notice').hidden = true;
  } catch {
    notify('We could not open your saved workspace. Check that local storage is available and saved data is valid.');
  }
});

$('#task-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const title = $('#task-input').value.trim();
  if (!title) return $('#task-input').focus();
  if (saveTasks([{ id: crypto.randomUUID(), title, completed: false }, ...tasks])) {
    $('#task-input').value = '';
    $('#task-input').focus();
  }
});

document.querySelectorAll('[data-filter]').forEach((button) => {
  button.addEventListener('click', () => {
    filter = button.dataset.filter;
    render();
  });
});

$('#clear-completed').addEventListener('click', () => saveTasks(tasks.filter((task) => !task.completed)));
$('#signout').addEventListener('click', () => {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    notify('Could not sign out. Check that local storage is available and try again.');
    return;
  }
  profile = null;
  tasks = [];
  $('#task-form').reset();
  $('#signin-form').reset();
  $('#workspace').hidden = true;
  $('#signin').hidden = false;
  $('#name').focus();
});

try {
  const saved = readStored(SESSION_KEY);
  if (saved && typeof saved.name === 'string' && saved.name.trim() && typeof saved.email === 'string' && saved.email.trim()) {
    profile = saved;
    openWorkspace();
  }
} catch {
  notify('Saved browser data could not be loaded. Check your browser storage settings before signing in.');
}
