$(document).ready(function () {
  const STORAGE_KEY = 'todo_app_tasks';

  // Load from LocalStorage or use default base tasks
  let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [
    { id: 1, text: 'creating the page', completed: true },
    { id: 2, text: 'implement the design', completed: false },
    { id: 3, text: 'start php coding', completed: false },
    { id: 4, text: 'server setting', completed: false }
  ];

  let currentFilter = 'all';
  const editModal = new bootstrap.Modal(document.getElementById('editTaskModal'));

  function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }

  function showAlert(message, type) {
    if (!type) type = 'success';
    const $alert = $('#alert-banner');
    $alert.removeClass('alert-success alert-warning alert-danger alert-info d-none')
          .addClass('alert-' + type);
    $('#alert-message').text(message);
    $alert.stop(true, true).fadeIn().delay(3000).fadeOut();
  }

  function updateCounters() {
    const total = tasks.length;
    const completed = tasks.filter(function (t) { return t.completed; }).length;
    const pending = total - completed;

    $('#total-count').text(total);
    $('#pending-count').text(pending);
    $('#completed-count').text(completed);

    if (completed > 0) {
      $('#clear-completed-btn').removeClass('d-none');
    } else {
      $('#clear-completed-btn').addClass('d-none');
    }
  }

  function renderTasks() {
    const $taskList = $('#task-list');
    $taskList.empty();

    const filteredTasks = tasks.filter(function (task) {
      if (currentFilter === 'pending') return !task.completed;
      if (currentFilter === 'completed') return task.completed;
      return true;
    });

    if (filteredTasks.length === 0) {
      $('#empty-state').removeClass('d-none');
    } else {
      $('#empty-state').addClass('d-none');
    }

    filteredTasks.forEach(function (task) {
      const isChecked = task.completed ? 'checked' : '';
      const completedClass = task.completed ? 'completed' : '';

      var taskHtml = '<div class="task-item p-3 d-flex align-items-center justify-content-between ' + completedClass + '" data-id="' + task.id + '">' +
        '<div class="form-check d-flex align-items-center mb-0 gap-3">' +
          '<input class="form-check-input task-toggle" type="checkbox" ' + isChecked + ' style="width: 1.25em; height: 1.25em; cursor: pointer;">' +
          '<label class="form-check-label task-text fw-medium fs-6" style="cursor: pointer;">' +
            escapeHtml(task.text) +
          '</label>' +
        '</div>' +
        '<div class="btn-group gap-2">' +
          '<button class="btn btn-warning btn-sm text-white edit-btn rounded-2 px-3 fw-semibold">' +
            '<i class="bi bi-pencil-square me-1"></i> Edit' +
          '</button>' +
          '<button class="btn btn-danger btn-sm delete-btn rounded-2 px-3 fw-semibold">' +
            '<i class="bi bi-trash me-1"></i> Delete' +
          '</button>' +
        '</div>' +
      '</div>';

      $taskList.append(taskHtml);
    });

    updateCounters();
  }

  function escapeHtml(str) {
    return $('<div>').text(str).html();
  }

  // Add Task Event
  $('#add-task-form').on('submit', function (e) {
    e.preventDefault();
    const inputVal = $('#task-input').val().trim();
    if (inputVal !== '') {
      tasks.push({ id: Date.now(), text: inputVal, completed: false });
      saveTasks();
      renderTasks();
      $('#task-input').val('');
      showAlert('Task added successfully!', 'success');
    }
  });

  // Toggle Task Completion
  $(document).on('change', '.task-toggle', function () {
    const taskId = parseInt($(this).closest('.task-item').data('id'));
    const task = tasks.find(function (t) { return t.id === taskId; });
    if (task) {
      task.completed = $(this).is(':checked');
      saveTasks();
      renderTasks();
      showAlert('Task status updated successfully!', 'info');
    }
  });

  // Edit Task Modal
  $(document).on('click', '.edit-btn', function () {
    const taskId = parseInt($(this).closest('.task-item').data('id'));
    const task = tasks.find(function (t) { return t.id === taskId; });
    if (task) {
      $('#edit-task-id').val(task.id);
      $('#edit-task-input').val(task.text);
      editModal.show();
    }
  });

  // Save Edit
  $('#save-edit-btn').on('click', function () {
    const taskId = parseInt($('#edit-task-id').val());
    const updatedText = $('#edit-task-input').val().trim();
    if (updatedText !== '') {
      const task = tasks.find(function (t) { return t.id === taskId; });
      if (task) {
        task.text = updatedText;
        saveTasks();
        renderTasks();
        editModal.hide();
        showAlert('Task updated successfully!', 'warning');
      }
    }
  });

  // Delete Task
  $(document).on('click', '.delete-btn', function () {
    const taskId = parseInt($(this).closest('.task-item').data('id'));
    if (confirm('Are you sure you want to delete this task?')) {
      tasks = tasks.filter(function (t) { return t.id !== taskId; });
      saveTasks();
      renderTasks();
      showAlert('Task deleted successfully!', 'danger');
    }
  });

  // Filter Tasks
  $('.btn-filter').on('click', function () {
    $('.btn-filter').removeClass('active');
    $(this).addClass('active');
    currentFilter = $(this).data('filter');
    renderTasks();
  });

  // Clear Completed Tasks
  $('#clear-completed-btn').on('click', function () {
    if (confirm('Clear all completed tasks?')) {
      tasks = tasks.filter(function (t) { return !t.completed; });
      saveTasks();
      renderTasks();
      showAlert('Cleared completed tasks!', 'info');
    }
  });

  // Initial Render
  renderTasks();
});