const TASK_STORAGE_KEY = 'studex-tasks-v1';
const STUDY_PLAN_STORAGE_KEY = 'studex-study-plans-v1';
const STUDY_NOTES_STORAGE_KEY = 'studex-study-notes-v1';
const SUBJECTS = [
  { id: 'wdd131', name: 'WDD 131 · Fundamentos da Web', shortName: 'WDD 131', description: 'Princípios de HTML, CSS e JavaScript para a Web.' },
  { id: 'design', name: 'Design de interfaces', shortName: 'Design de interfaces', description: 'Hierarquia visual, acessibilidade e experiência de uso.' },
  { id: 'javascript', name: 'JavaScript para a Web', shortName: 'JavaScript', description: 'Interações, dados e atualização da interface.' },
  { id: 'metodos', name: 'Métodos de estudo', shortName: 'Métodos de estudo', description: 'Estratégias para organizar o tempo e aprender com consistência.' }
];

function localDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function dateAfter(days) {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + days);
  return localDateKey(date);
}

function createStarterTasks() {
  return [
    { id: 'sample-layout', title: 'Revisar o layout do projeto', subjectId: 'wdd131', dueDate: dateAfter(1), priority: 'alta', estimatedMinutes: 45, kind: 'tarefa', completed: false, completedAt: '' },
    { id: 'sample-accessibility', title: 'Ler sobre acessibilidade na Web', subjectId: 'design', dueDate: dateAfter(2), priority: 'media', estimatedMinutes: 30, kind: 'tarefa', completed: false, completedAt: '' },
    { id: 'sample-javascript', title: 'Praticar métodos de array', subjectId: 'javascript', dueDate: dateAfter(4), priority: 'media', estimatedMinutes: 40, kind: 'tarefa', completed: false, completedAt: '' }
  ];
}

function loadTasks() {
  try {
    const savedTasks = localStorage.getItem(TASK_STORAGE_KEY);
    if (savedTasks) {
      const parsedTasks = JSON.parse(savedTasks);
      if (Array.isArray(parsedTasks)) return parsedTasks;
    }
    const starterTasks = createStarterTasks();
    localStorage.setItem(TASK_STORAGE_KEY, JSON.stringify(starterTasks));
    return starterTasks;
  } catch (error) {
    return createStarterTasks();
  }
}

let tasks = loadTasks();
let studyPlans = loadStudyPlans();
let calendarMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
let selectedCalendarDate = localDateKey(new Date());

function loadStudyPlans() {
  try {
    const storedPlans = JSON.parse(localStorage.getItem(STUDY_PLAN_STORAGE_KEY) || '{}');
    return storedPlans && typeof storedPlans === 'object' && !Array.isArray(storedPlans) ? storedPlans : {};
  } catch (error) {
    return {};
  }
}

function saveStudyPlans() {
  try {
    localStorage.setItem(STUDY_PLAN_STORAGE_KEY, JSON.stringify(studyPlans));
  } catch (error) {
    const status = document.querySelector('#study-plan-storage-status');
    if (status) status.textContent = 'Não foi possível salvar seus planos neste navegador.';
  }
}

function saveTasks() {
  try {
    localStorage.setItem(TASK_STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    const message = document.querySelector('#form-message');
    if (message) message.textContent = 'Não foi possível salvar neste navegador. Verifique as configurações de armazenamento.';
  }
}

function escapeHtml(value) {
  const replacements = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(value).replace(/[&<>"']/g, (character) => replacements[character]);
}

function getSubject(subjectId) {
  return SUBJECTS.find((subject) => subject.id === subjectId) ?? { id: '', name: 'Sem disciplina', shortName: 'Sem disciplina', description: '' };
}

function formatDate(dateValue, options = { day: 'numeric', month: 'short' }) {
  if (!dateValue) return 'Sem data';
  const date = new Date(`${dateValue}T12:00:00`);
  return new Intl.DateTimeFormat('pt-BR', options).format(date);
}

function dayDistance(fromDateValue, toDateValue) {
  const [fromYear, fromMonth, fromDay] = fromDateValue.split('-').map(Number);
  const [toYear, toMonth, toDay] = toDateValue.split('-').map(Number);
  const fromUtc = Date.UTC(fromYear, fromMonth - 1, fromDay);
  const toUtc = Date.UTC(toYear, toMonth - 1, toDay);
  return Math.round((toUtc - fromUtc) / 86400000);
}

function countdownText(days) {
  if (days === 0) return 'Hoje';
  if (days === 1) return 'Amanhã';
  return `em ${days} dias`;
}

function taskKind(task) {
  return task.kind === 'prova' ? 'prova' : 'tarefa';
}

function kindLabel(task) {
  return taskKind(task) === 'prova' ? 'Prova' : 'Tarefa';
}

function kindClass(task) {
  return taskKind(task) === 'prova' ? 'event-kind-exam' : 'event-kind-task';
}

function getDueLabel(dateValue) {
  const today = localDateKey(new Date());
  if (dateValue < today) return `Atrasada · ${formatDate(dateValue)}`;
  if (dateValue === today) return 'Hoje';
  return `Em ${formatDate(dateValue)}`;
}

function priorityLabel(priority) {
  if (priority === 'alta') return 'Alta';
  if (priority === 'baixa') return 'Baixa';
  return 'Média';
}

function taskMarkup(task) {
  const subject = getSubject(task.subjectId);
  const priorityClass = task.priority === 'alta' ? 'priority-high' : task.priority === 'baixa' ? 'priority-low' : '';
  const checked = task.completed ? 'checked' : '';
  const itemClass = task.completed ? 'task-item is-complete' : 'task-item';
  const statusLabel = task.completed ? 'Reabrir compromisso' : 'Marcar compromisso como concluído';
  return `<li class="${itemClass}" data-task-id="${escapeHtml(task.id)}">
    <input class="task-check" type="checkbox" data-task-complete aria-label="${statusLabel}: ${escapeHtml(task.title)}" ${checked}>
    <div class="task-content"><span class="task-title">${escapeHtml(task.title)}</span><div class="task-meta"><span>${escapeHtml(subject.shortName)}</span><span>${escapeHtml(getDueLabel(task.dueDate))}</span><span>${Number(task.estimatedMinutes) || 0} min</span><span class="event-kind ${kindClass(task)}">${kindLabel(task)}</span></div></div>
    <span class="priority ${priorityClass}">${priorityLabel(task.priority)}</span>
    <button class="task-remove" type="button" data-action="delete" aria-label="Excluir compromisso: ${escapeHtml(task.title)}">Excluir compromisso</button>
  </li>`;
}

function renderTaskList(container, list, emptyMessage) {
  if (!container) return;
  if (list.length === 0) {
    container.innerHTML = `<li class="empty-state">${emptyMessage}</li>`;
    return;
  }
  container.innerHTML = list.map((task) => taskMarkup(task)).join('');
}

function renderDashboard() {
  const todayLabel = document.querySelector('#today-label');
  if (todayLabel) {
    const today = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
    todayLabel.textContent = `Hoje, ${today}. Um passo de cada vez.`;
  }

  const pending = tasks.filter((task) => !task.completed);
  const completedThisWeek = tasks.filter((task) => task.completed && task.completedAt >= dateAfter(-6));
  const upcomingThisWeek = tasks.filter((task) => task.dueDate >= localDateKey(new Date()) && task.dueDate <= dateAfter(6));
  const progress = upcomingThisWeek.length === 0 ? 0 : Math.round((upcomingThisWeek.filter((task) => task.completed).length / upcomingThisWeek.length) * 100);

  const pendingCount = document.querySelector('#pending-count');
  const completedCount = document.querySelector('#completed-count');
  const progressValue = document.querySelector('#progress-value');
  const weeklyProgress = document.querySelector('#weekly-progress');
  const progressCaption = document.querySelector('#progress-caption');
  if (pendingCount) pendingCount.textContent = `${pending.length}`;
  if (completedCount) completedCount.textContent = `${completedThisWeek.length}`;
  if (progressValue) progressValue.textContent = `${progress}%`;
  if (weeklyProgress) {
    weeklyProgress.value = progress;
    weeklyProgress.textContent = `${progress}%`;
  }
  if (progressCaption) {
    progressCaption.textContent = upcomingThisWeek.length === 0 ? 'Adicione uma atividade para planejar a semana.' : `${upcomingThisWeek.filter((task) => task.completed).length} de ${upcomingThisWeek.length} atividades desta semana concluídas.`;
  }

  const priorityOrder = { alta: 0, media: 1, baixa: 2 };
  const priorities = [...pending].sort((first, second) => first.dueDate.localeCompare(second.dueDate) || priorityOrder[first.priority] - priorityOrder[second.priority]);
  renderTaskList(document.querySelector('#task-list'), priorities.slice(0, 4), 'Tudo em dia. Adicione uma atividade quando quiser organizar o próximo passo.');

  const subjectOverview = document.querySelector('#subject-overview');
  if (subjectOverview) {
    subjectOverview.innerHTML = SUBJECTS.map((subject) => {
      const count = pending.filter((task) => task.subjectId === subject.id).length;
      const label = count === 1 ? 'atividade pendente' : 'atividades pendentes';
      return `<li><span class="subject-name">${escapeHtml(subject.shortName)}</span><span class="subject-count">${count} ${label}</span></li>`;
    }).join('');
  }

  const nextEvents = document.querySelector('#next-events');
  if (nextEvents) {
    const events = [...pending].filter((task) => task.dueDate >= localDateKey(new Date())).sort((first, second) => first.dueDate.localeCompare(second.dueDate)).slice(0, 3);
    if (events.length === 0) {
      nextEvents.innerHTML = `<p class="empty-state">Nenhuma entrega futura cadastrada. Seu calendário fica mais útil quando você registra as próximas atividades.</p>`;
    } else {
      nextEvents.innerHTML = events.map((task) => `<article class="event-card"><p class="event-date">${escapeHtml(formatDate(task.dueDate, { weekday: 'short', day: 'numeric', month: 'short' }))}</p><strong>${escapeHtml(task.title)}</strong><span>${escapeHtml(getSubject(task.subjectId).shortName)} · ${kindLabel(task)} · ${priorityLabel(task.priority)}</span></article>`).join('');
    }
  }
}

function getWeekTasks() {
  const today = localDateKey(new Date());
  const lastDay = dateAfter(6);
  return tasks.filter((task) => task.dueDate >= today && task.dueDate <= lastDay)
    .sort((first, second) => first.dueDate.localeCompare(second.dueDate) || first.title.localeCompare(second.title));
}

function renderWeeklySummary() {
  const summary = document.querySelector('#week-summary-copy');
  const stats = document.querySelector('#week-summary-stats');
  const list = document.querySelector('#week-snapshot-list');
  if (!summary || !stats || !list) return;

  const weekTasks = getWeekTasks();
  const pending = weekTasks.filter((task) => !task.completed);
  const examCount = pending.filter((task) => taskKind(task) === 'prova').length;
  const taskCount = pending.filter((task) => taskKind(task) === 'tarefa').length;
  summary.textContent = pending.length === 0
    ? 'Sua semana está livre de compromissos cadastrados. Aproveite para planejar com calma.'
    : `Você tem ${pending.length} compromisso${pending.length === 1 ? '' : 's'} nos próximos sete dias. Veja o que merece atenção primeiro.`;
  stats.innerHTML = `<span class="summary-chip chip-task">${taskCount} ${taskCount === 1 ? 'tarefa' : 'tarefas'}</span><span class="summary-chip chip-exam">${examCount} ${examCount === 1 ? 'prova' : 'provas'}</span><span class="summary-chip chip-done">${weekTasks.filter((task) => task.completed).length} concluída${weekTasks.filter((task) => task.completed).length === 1 ? '' : 's'}</span>`;

  const items = pending.slice(0, 4);
  if (items.length === 0) {
    list.innerHTML = '<li class="empty-state">Adicione uma tarefa ou prova para montar seu resumo semanal.</li>';
    return;
  }
  list.innerHTML = items.map((task) => `<li class="week-snapshot-item"><span class="snapshot-date">${escapeHtml(formatDate(task.dueDate, { weekday: 'short', day: 'numeric' }))}</span><span class="snapshot-title">${escapeHtml(task.title)}<small>${escapeHtml(getSubject(task.subjectId).shortName)}</small></span><span class="event-kind ${kindClass(task)}">${kindLabel(task)}</span></li>`).join('');
}

function renderSubjectTrend() {
  const container = document.querySelector('#subject-trend');
  if (!container) return;
  const weekTasks = getWeekTasks().filter((task) => !task.completed);
  const counts = SUBJECTS.map((subject) => ({
    subject,
    count: weekTasks.filter((task) => task.subjectId === subject.id).length
  }));
  const maxCount = Math.max(1, ...counts.map((item) => item.count));
  container.innerHTML = counts.map((item, index) => {
    const width = Math.round((item.count / maxCount) * 100);
    return `<div class="trend-row"><div class="trend-row-heading"><span>${escapeHtml(item.subject.shortName)}</span><strong>${item.count}</strong></div><div class="trend-track" role="img" aria-label="${item.count} compromissos de ${escapeHtml(item.subject.shortName)} nesta semana"><span class="trend-bar trend-color-${index}" style="width: ${width}%"></span></div></div>`;
  }).join('');
  const busiest = [...counts].sort((first, second) => second.count - first.count)[0];
  const note = document.querySelector('#trend-note');
  if (note) note.textContent = busiest.count > 0 ? `${busiest.subject.shortName} concentra mais compromissos nesta semana.` : 'Sua semana ainda está aberta para novos planos.';
}

function renderCountdownCard(tasksToCheck, daysId, labelId, emptyMessage) {
  const daysElement = document.querySelector(daysId);
  const labelElement = document.querySelector(labelId);
  if (!daysElement || !labelElement) return;
  const today = localDateKey(new Date());
  const nextTask = tasksToCheck.filter((task) => !task.completed && task.dueDate >= today)
    .sort((first, second) => first.dueDate.localeCompare(second.dueDate))[0];
  if (!nextTask) {
    daysElement.textContent = '—';
    labelElement.textContent = emptyMessage;
    return;
  }
  const days = dayDistance(today, nextTask.dueDate);
  daysElement.textContent = days;
  labelElement.textContent = `${nextTask.title} · ${countdownText(days)} · ${getSubject(nextTask.subjectId).shortName}`;
}

function renderCountdowns() {
  const pending = tasks.filter((task) => !task.completed);
  renderCountdownCard(pending, '#days-until-next', '#next-countdown-label', 'Adicione uma tarefa ou prova para começar.');
  renderCountdownCard(pending.filter((task) => taskKind(task) === 'prova'), '#days-until-exam', '#exam-countdown-label', 'Nenhuma prova planejada.');
  renderCountdownCard(pending.filter((task) => taskKind(task) === 'tarefa'), '#days-until-task', '#task-countdown-label', 'Nenhuma tarefa planejada.');
}

function studySinceLabel(dateValue) {
  if (!dateValue) return 'Ainda sem sessão registrada';
  const days = dayDistance(dateValue, localDateKey(new Date()));
  if (days <= 0) return 'Estudou hoje';
  return `Último estudo há ${days} ${days === 1 ? 'dia' : 'dias'}`;
}

function plannedStudyLabel(dateValue) {
  if (!dateValue) return 'Escolha uma data para planejar';
  const days = dayDistance(localDateKey(new Date()), dateValue);
  if (days < 0) return `Plano passou há ${Math.abs(days)} ${Math.abs(days) === 1 ? 'dia' : 'dias'}`;
  return `Estudo ${countdownText(days).toLowerCase()}`;
}

function renderStudyPlans() {
  const container = document.querySelector('#study-plans-list');
  if (!container) return;
  container.innerHTML = SUBJECTS.map((subject, index) => {
    const plan = studyPlans[subject.id] || {};
    const nextStudy = typeof plan.nextStudy === 'string' ? plan.nextStudy : '';
    const lastStudied = typeof plan.lastStudied === 'string' ? plan.lastStudied : '';
    return `<article class="study-plan-card plan-color-${index}" data-study-subject="${subject.id}">
      <div class="study-plan-card-heading"><span class="plan-subject-mark">${String(index + 1).padStart(2, '0')}</span><div><h3>${escapeHtml(subject.shortName)}</h3><p>${escapeHtml(subject.description)}</p></div></div>
      <p class="study-since" data-study-since>${studySinceLabel(lastStudied)}</p>
      <div class="study-plan-date"><label for="study-date-${subject.id}">Próximo estudo</label><input id="study-date-${subject.id}" type="date" data-study-date value="${escapeHtml(nextStudy)}" min="${localDateKey(new Date())}"><span data-study-plan-label>${plannedStudyLabel(nextStudy)}</span></div>
      <p class="study-plan-message" data-study-plan-message role="status" aria-live="polite"></p>
      <div class="study-plan-actions"><button class="button button-secondary" type="button" data-action="save-study-date">Salvar plano</button><button class="study-mark-button" type="button" data-action="study-today">Estudei hoje <span aria-hidden="true">✓</span></button></div>
    </article>`;
  }).join('');
}

function renderSubjectGroups() {
  const container = document.querySelector('#subject-groups');
  if (!container) return;
  container.innerHTML = SUBJECTS.map((subject) => {
    const subjectTasks = tasks.filter((task) => task.subjectId === subject.id).sort((first, second) => first.dueDate.localeCompare(second.dueDate));
    const emptyMessage = 'Nenhuma atividade nesta disciplina. Use o formulário para adicionar uma.';
    const taskItems = subjectTasks.length === 0 ? `<li class="empty-state">${emptyMessage}</li>` : subjectTasks.map((task) => taskMarkup(task)).join('');
    return `<article class="panel subject-group"><div class="section-heading"><div><p class="eyebrow">${subjectTasks.length} ${subjectTasks.length === 1 ? 'ATIVIDADE' : 'ATIVIDADES'}</p><h3>${escapeHtml(subject.name)}</h3></div></div><p class="subject-description">${escapeHtml(subject.description)}</p><ul class="task-list" aria-label="Atividades de ${escapeHtml(subject.name)}">${taskItems}</ul></article>`;
  }).join('');
}

function renderWeeklyAgenda() {
  const container = document.querySelector('#weekly-agenda');
  if (!container) return;
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  const lastDay = new Date(today);
  lastDay.setDate(lastDay.getDate() + 6);
  const todayKey = localDateKey(today);
  const lastDayKey = localDateKey(lastDay);
  const events = tasks.filter((task) => !task.completed && task.dueDate >= todayKey && task.dueDate <= lastDayKey).sort((first, second) => first.dueDate.localeCompare(second.dueDate));

  if (events.length === 0) {
    container.innerHTML = `<p class="empty-state">Não há entregas pendentes nos próximos sete dias. Você pode adicionar uma atividade em <a href="disciplinas.html#nova-atividade">Disciplinas</a>.</p>`;
    return;
  }

  const days = [...new Set(events.map((task) => task.dueDate))];
  container.innerHTML = days.map((day) => {
    const dayEvents = events.filter((task) => task.dueDate === day);
    const dayLabel = day === todayKey ? 'Hoje' : formatDate(day, { weekday: 'long', day: 'numeric', month: 'long' });
    const eventItems = dayEvents.map((task) => `<article class="agenda-event"><strong>${escapeHtml(task.title)}</strong><span>${escapeHtml(getSubject(task.subjectId).shortName)} · ${kindLabel(task)} · ${priorityLabel(task.priority)} · ${Number(task.estimatedMinutes) || 0} min</span></article>`).join('');
    return `<div class="agenda-day"><span class="agenda-date">${escapeHtml(dayLabel)}</span><div class="agenda-items">${eventItems}</div></div>`;
  }).join('');
}

function renderCalendar() {
  const container = document.querySelector('#study-calendar');
  const monthLabel = document.querySelector('#calendar-month-label');
  if (!container || !monthLabel) return;
  const year = calendarMonth.getFullYear();
  const month = calendarMonth.getMonth();
  monthLabel.textContent = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(calendarMonth);
  const weekdays = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
  const firstWeekday = new Date(year, month, 1).getDay();
  const offset = (firstWeekday + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cellCount = Math.ceil((offset + daysInMonth) / 7) * 7;
  const today = localDateKey(new Date());
  const cells = weekdays.map((day) => `<span class="calendar-weekday">${day}</span>`);

  for (let cellIndex = 0; cellIndex < cellCount; cellIndex += 1) {
    const dayNumber = cellIndex - offset + 1;
    if (dayNumber < 1 || dayNumber > daysInMonth) {
      cells.push('<span class="calendar-empty" aria-hidden="true"></span>');
      continue;
    }
    const dateValue = localDateKey(new Date(year, month, dayNumber, 12));
    const dayEvents = tasks.filter((task) => task.dueDate === dateValue);
    const taskEvents = dayEvents.filter((task) => taskKind(task) === 'tarefa').length;
    const examEvents = dayEvents.filter((task) => taskKind(task) === 'prova').length;
    const classes = ['calendar-day'];
    if (dateValue === today) classes.push('is-today');
    if (dateValue === selectedCalendarDate) classes.push('is-selected');
    if (taskEvents) classes.push('has-task');
    if (examEvents) classes.push('has-exam');
    const markerMarkup = `${taskEvents ? '<span class="calendar-event-mark mark-task"></span>' : ''}${examEvents ? '<span class="calendar-event-mark mark-exam"></span>' : ''}`;
    const eventSummary = dayEvents.length ? `${dayEvents.length} compromisso${dayEvents.length === 1 ? '' : 's'}` : 'sem compromissos';
    cells.push(`<button class="${classes.join(' ')}" type="button" data-calendar-date="${dateValue}" aria-pressed="${dateValue === selectedCalendarDate}" aria-label="${dayNumber} de ${escapeHtml(monthLabel.textContent)}: ${eventSummary}"><span class="calendar-day-number">${dayNumber}</span><span class="calendar-event-markers" aria-hidden="true">${markerMarkup}</span></button>`);
  }
  container.innerHTML = cells.join('');

  const selectedEvents = tasks.filter((task) => task.dueDate === selectedCalendarDate);
  const selection = document.querySelector('#calendar-selection');
  if (selection) {
    if (selectedEvents.length === 0) {
      selection.textContent = `${formatDate(selectedCalendarDate, { weekday: 'long', day: 'numeric', month: 'long' })}: nenhum compromisso cadastrado.`;
    } else {
      selection.textContent = `${formatDate(selectedCalendarDate, { weekday: 'long', day: 'numeric', month: 'long' })}: ${selectedEvents.map((task) => `${kindLabel(task)} · ${task.title}`).join(' | ')}`;
    }
  }
}

function initializeStudyNotes() {
  const notes = document.querySelector('#study-notes');
  const status = document.querySelector('#notes-status');
  if (!notes) return;
  try {
    notes.value = localStorage.getItem(STUDY_NOTES_STORAGE_KEY) || '';
  } catch (error) {
    if (status) status.textContent = 'As notas ficam disponíveis apenas durante esta sessão.';
  }
  notes.addEventListener('input', () => {
    try {
      localStorage.setItem(STUDY_NOTES_STORAGE_KEY, notes.value);
      if (status) status.textContent = 'Nota salva.';
    } catch (error) {
      if (status) status.textContent = 'Não foi possível salvar sua nota neste navegador.';
    }
  });
}

function createTaskFromForm(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const formData = new FormData(form);
  const title = String(formData.get('title') ?? '').trim();
  const subjectId = String(formData.get('subjectId') ?? '');
  const dueDate = String(formData.get('dueDate') ?? '');
  const message = document.querySelector('#form-message');
  if (!title || !subjectId || !dueDate) {
    if (message) message.textContent = 'Preencha o nome, a disciplina e a data de entrega.';
    return;
  }
  if (dueDate < localDateKey(new Date())) {
    if (message) message.textContent = 'Escolha hoje ou uma data futura para o compromisso.';
    return;
  }

  const task = {
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    title,
    subjectId,
    dueDate,
    kind: String(formData.get('kind') ?? 'tarefa'),
    priority: String(formData.get('priority') ?? 'media'),
    estimatedMinutes: Number(formData.get('estimatedMinutes')) || 30,
    completed: false,
    completedAt: ''
  };
  tasks.push(task);
  saveTasks();
  form.reset();
  const dueInput = document.querySelector('#task-due');
  if (dueInput) dueInput.min = localDateKey(new Date());
  const durationInput = document.querySelector('#task-duration');
  if (durationInput) durationInput.value = '30';
  if (message) message.textContent = `Compromisso “${title}” adicionado a ${getSubject(subjectId).shortName}.`;
  renderPage();
}

function handleTaskChange(event) {
  if (!event.target.matches('[data-task-complete]')) return;
  const taskItem = event.target.closest('[data-task-id]');
  const task = tasks.find((item) => item.id === taskItem?.dataset.taskId);
  if (!task) return;
  task.completed = event.target.checked;
  task.completedAt = task.completed ? localDateKey(new Date()) : '';
  saveTasks();
  renderPage();
  document.querySelector(`[data-task-id="${task.id}"] .task-check`)?.focus();
}

function handleTaskClick(event) {
  const monthButton = event.target.closest('[data-action="calendar-month"]');
  if (monthButton) {
    calendarMonth.setMonth(calendarMonth.getMonth() + Number(monthButton.dataset.step));
    const monthStart = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), 1, 12);
    selectedCalendarDate = localDateKey(monthStart);
    renderCalendar();
    return;
  }

  const calendarDay = event.target.closest('[data-calendar-date]');
  if (calendarDay) {
    selectedCalendarDate = calendarDay.dataset.calendarDate;
    renderCalendar();
    document.querySelector(`[data-calendar-date="${selectedCalendarDate}"]`)?.focus();
    return;
  }

  const studyButton = event.target.closest('[data-action="study-today"]');
  if (studyButton) {
    const card = studyButton.closest('[data-study-subject]');
    if (!card) return;
    const subjectId = card.dataset.studySubject;
    const currentPlan = studyPlans[subjectId] || {};
    studyPlans[subjectId] = { ...currentPlan, lastStudied: localDateKey(new Date()) };
    saveStudyPlans();
    renderStudyPlans();
    document.querySelector(`[data-study-subject="${subjectId}"] [data-action="study-today"]`)?.focus();
    return;
  }

  const saveStudyButton = event.target.closest('[data-action="save-study-date"]');
  if (saveStudyButton) {
    const card = saveStudyButton.closest('[data-study-subject]');
    const dateInput = card?.querySelector('[data-study-date]');
    const message = card?.querySelector('[data-study-plan-message]');
    if (!card || !dateInput) return;
    const nextStudy = dateInput.value;
    if (nextStudy && nextStudy < localDateKey(new Date())) {
      if (message) message.textContent = 'Escolha hoje ou uma data futura.';
      return;
    }
    const currentPlan = studyPlans[card.dataset.studySubject] || {};
    if (nextStudy) {
      studyPlans[card.dataset.studySubject] = { ...currentPlan, nextStudy };
    } else {
      const { nextStudy: removedDate, ...remainingPlan } = currentPlan;
      studyPlans[card.dataset.studySubject] = remainingPlan;
    }
    saveStudyPlans();
    renderStudyPlans();
    const refreshedCard = document.querySelector(`[data-study-subject="${card.dataset.studySubject}"]`);
    refreshedCard?.querySelector('[data-action="save-study-date"]')?.focus();
    const refreshedMessage = refreshedCard?.querySelector('[data-study-plan-message]');
    if (refreshedMessage) refreshedMessage.textContent = nextStudy ? 'Plano de estudo salvo.' : 'Data planejada removida.';
    return;
  }

  const deleteButton = event.target.closest('[data-action="delete"]');
  if (!deleteButton) return;
  const taskItem = deleteButton.closest('[data-task-id]');
  if (!taskItem) return;
  tasks = tasks.filter((task) => task.id !== taskItem.dataset.taskId);
  saveTasks();
  renderPage();
}

function renderPage() {
  renderDashboard();
  renderWeeklySummary();
  renderSubjectTrend();
  renderCountdowns();
  renderStudyPlans();
  renderSubjectGroups();
  renderWeeklyAgenda();
  renderCalendar();
}

function initializeTaskForm() {
  const form = document.querySelector('#task-form');
  if (!form) return;
  form.addEventListener('submit', createTaskFromForm);
  const dueInput = document.querySelector('#task-due');
  if (dueInput) dueInput.min = localDateKey(new Date());
}

function initializeFocusTimer() {
  const display = document.querySelector('#timer-display');
  const toggle = document.querySelector('#timer-toggle');
  const reset = document.querySelector('#timer-reset');
  const status = document.querySelector('#timer-status');
  if (!display || !toggle || !reset || !status) return;

  const startingSeconds = 25 * 60;
  let remainingSeconds = startingSeconds;
  let intervalId = null;
  const face = display.closest('.timer-face');

  function updateDisplay() {
    const minutes = String(Math.floor(remainingSeconds / 60)).padStart(2, '0');
    const seconds = String(remainingSeconds % 60).padStart(2, '0');
    display.textContent = `${minutes}:${seconds}`;
    display.setAttribute('aria-label', `${minutes} minutos e ${seconds} segundos`);
    face?.style.setProperty('--progress', `${Math.round(((startingSeconds - remainingSeconds) / startingSeconds) * 100)}`);
  }

  function stopTimer(message) {
    window.clearInterval(intervalId);
    intervalId = null;
    face?.classList.remove('is-running');
    toggle.textContent = 'Continuar foco';
    status.textContent = message;
  }

  toggle.addEventListener('click', () => {
    if (intervalId !== null) {
      stopTimer('Sessão pausada. Retome quando estiver pronto.');
      return;
    }
    if (remainingSeconds === 0) remainingSeconds = startingSeconds;
    toggle.textContent = 'Pausar sessão';
    face?.classList.add('is-running');
    status.textContent = 'Sessão em andamento. Concentre-se em uma tarefa.';
    intervalId = window.setInterval(() => {
      remainingSeconds -= 1;
      updateDisplay();
      if (remainingSeconds <= 0) {
        stopTimer('Sessão concluída. Faça uma pausa antes do próximo bloco.');
        toggle.textContent = 'Iniciar novo foco';
      }
    }, 1000);
  });

  reset.addEventListener('click', () => {
    window.clearInterval(intervalId);
    intervalId = null;
    remainingSeconds = startingSeconds;
    face?.classList.remove('is-running');
    toggle.textContent = 'Iniciar foco';
    status.textContent = 'Pronto para começar.';
    updateDisplay();
  });
  updateDisplay();
}

function initializeRevealAnimations() {
  if (!('IntersectionObserver' in window)) return;
  const targets = document.querySelectorAll('.panel, .stat-card, .countdown-card, .page-intro');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12 });
  document.documentElement.classList.add('js');
  targets.forEach((target, index) => {
    target.classList.add('reveal');
    target.style.setProperty('--reveal-delay', `${(index % 3) * 90}ms`);
    observer.observe(target);
  });
}

document.addEventListener('change', handleTaskChange);
document.addEventListener('click', handleTaskClick);
initializeTaskForm();
initializeFocusTimer();
initializeStudyNotes();
initializeRevealAnimations();
renderPage();
