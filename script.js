// Grab DOM elements
const form = document.getElementById('habitForm');
const nameInput = document.getElementById('name');
const categorySelect = document.getElementById('category');
const targetInput = document.getElementById('target');
const submitBtn = document.getElementById('submitBtn');
const list = document.getElementById('habitList');
const error = document.getElementById('error');
const filterBtns = document.querySelectorAll('.filters button');

let filter = 'All';
let editId = null;

// Load habits from localStorage or initialize with sample habits
let habits = JSON.parse(localStorage.getItem('habits')) || [
  { id: 1, name: 'Morning Workout', category: 'Fitness', target: 7, completed: 4, streak: 4, today: true },
  { id: 2, name: 'Read 20 Pages', category: 'Study', target: 10, completed: 5, streak: 5, today: false },
  { id: 3, name: 'Drink 2L Water', category: 'Health', target: 7, completed: 3, streak: 3, today: true }
];

// Save habits to localStorage
function save() {
  localStorage.setItem('habits', JSON.stringify(habits));
}

// Render dynamic DOM list
function render() {
  list.innerHTML = '';
  error.textContent = '';

  // Filter data based on selected category
  let data = filter === 'All' ? habits : habits.filter(h => h.category === filter);

  if (data.length === 0) {
    list.innerHTML = '<p class="empty-msg">No habits found in this category.</p>';
    return;
  }

  data.forEach(h => {
    // Calculate progress percentage
    let p = Math.min(100, Math.round((h.completed / h.target) * 100) || 0);

    let div = document.createElement('div');
    div.className = 'card';
    div.innerHTML = `
      <h3>${h.name}</h3>
      <p class="category-tag">${h.category}</p>
      <label class="today-label">
        <input type="checkbox" ${h.today ? 'checked' : ''}> Completed Today
      </label>
      <div class="progress">
        <div class="bar" style="width:${p}%"></div>
      </div>
      <p class="stats">${p}% Completed (${h.completed}/${h.target} Days) | 🔥 Streak: ${h.streak}</p>
      <div class="actions">
        <button class="edit">Edit</button>
        <button class="delete">Delete</button>
      </div>
    `;

    // Toggle today's completion & update streak
    div.querySelector('input').onchange = (e) => {
      if (e.target.checked && !h.today) {
        h.today = true;
        h.completed = (h.completed || 0) + 1;
        h.streak = (h.streak || 0) + 1;
      } else if (!e.target.checked && h.today) {
        h.today = false;
        h.completed = Math.max(0, (h.completed || 0) - 1);
        h.streak = Math.max(0, (h.streak || 0) - 1);
      }
      save();
      render();
    };

    // Edit habit
    div.querySelector('.edit').onclick = () => {
      nameInput.value = h.name;
      categorySelect.value = h.category;
      targetInput.value = h.target;
      editId = h.id;
      submitBtn.textContent = 'Update Habit';
      nameInput.focus();
    };

    // Delete habit
    div.querySelector('.delete').onclick = () => {
      habits = habits.filter(item => item.id !== h.id);
      save();
      render();
    };

    list.appendChild(div);
  });
}

// Form Submission & Input Validation
form.onsubmit = (e) => {
  e.preventDefault();

  const name = nameInput.value.trim();
  const category = categorySelect.value;
  const target = parseInt(targetInput.value);

  // Form Validations
  if (!name) {
    error.textContent = 'Please enter a habit name.';
    return;
  }
  if (!category) {
    error.textContent = 'Please select a category.';
    return;
  }
  if (!target || target <= 0) {
    error.textContent = 'Please enter a valid target number (at least 1).';
    return;
  }

  // Check duplicate names
  const isDuplicate = habits.some(h => h.id !== editId && h.name.toLowerCase() === name.toLowerCase());
  if (isDuplicate) {
    error.textContent = 'A habit with this name already exists.';
    return;
  }

  if (editId !== null) {
    // Update existing habit
    const habit = habits.find(h => h.id === editId);
    if (habit) {
      habit.name = name;
      habit.category = category;
      habit.target = target;
    }
    editId = null;
    submitBtn.textContent = 'Add Habit';
  } else {
    // Add new habit
    habits.push({
      id: Date.now(),
      name: name,
      category: category,
      target: target,
      completed: 0,
      streak: 0,
      today: false
    });
  }

  // Reset form
  nameInput.value = '';
  categorySelect.value = '';
  targetInput.value = '';
  error.textContent = '';

  save();
  render();
};

// Filter Buttons Click
filterBtns.forEach(btn => {
  btn.onclick = () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    filter = btn.getAttribute('data-filter');
    render();
  };
});

// Initial Render
render();
