const TASK_STORAGE_KEY = 'studex-tasks-v1';
const SUBJECT_STORAGE_KEY = 'studex-subjects-v1';
const STUDY_PLAN_STORAGE_KEY = 'studex-study-plans-v1';
const STUDY_NOTES_STORAGE_KEY = 'studex-study-notes-v1';
const UNASSIGNED_SUBJECT_ID = '__sem_disciplina__';
const UNASSIGNED_SUBJECT = { id: UNASSIGNED_SUBJECT_ID, name: 'Sem disciplina', shortName: 'Sem disciplina', description: 'Compromissos mantidos após a remoção de uma disciplina.' };
const DEFAULT_SUBJECTS = [
  { id: 'wdd131', name: 'WDD 131 · Fundamentos da Web', shortName: 'WDD 131', description: 'Princípios de HTML, CSS e JavaScript para a Web.' },
  { id: 'design', name: 'Design de interfaces', shortName: 'Design de interfaces', description: 'Hierarquia visual, acessibilidade e experiência de uso.' },
  { id: 'javascript', name: 'JavaScript para a Web', shortName: 'JavaScript', description: 'Interações, dados e atualização da interface.' },
  { id: 'metodos', name: 'Métodos de estudo', shortName: 'Métodos de estudo', description: 'Estratégias para organizar o tempo e aprender com consistência.' }
];

function loadSubjects() {
  try {
    const storedSubjects = JSON.parse(localStorage.getItem(SUBJECT_STORAGE_KEY) || 'null');
    if (Array.isArray(storedSubjects) && storedSubjects.every((subject) => subject && typeof subject.id === 'string' && typeof subject.name === 'string')) {
      return storedSubjects.filter((subject) => subject.id !== UNASSIGNED_SUBJECT_ID);
    }
  } catch (error) {
    // Usa a lista inicial se o armazenamento estiver indisponível ou inválido.
  }
  return DEFAULT_SUBJECTS.map((subject) => ({ ...subject }));
}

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
let SUBJECTS = loadSubjects();
let studyPlans = loadStudyPlans();
let calendarMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
let selectedCalendarDate = localDateKey(new Date());
let editingTaskId = null;
let editingSubjectId = null;

function setAppFeedback(message, state = 'success', preferredId = 'form-message') {
  let feedback = document.getElementById(preferredId);
  if (!feedback) {
    feedback = document.querySelector('#app-feedback');
    if (!feedback) {
      feedback = document.createElement('p');
      feedback.id = 'app-feedback';
      feedback.className = 'app-feedback';
      feedback.setAttribute('role', 'status');
      feedback.setAttribute('aria-live', 'polite');
      feedback.setAttribute('aria-atomic', 'true');
      document.querySelector('main')?.prepend(feedback);
    }
  }
  if (!feedback) return;
  feedback.textContent = message;
  if (state) feedback.dataset.state = state;
  else delete feedback.dataset.state;
}

function markFieldError(field) {
  field?.setAttribute('aria-invalid', 'true');
  field?.closest('.field')?.classList.add('has-error');
}

function clearFieldError(field) {
  field?.removeAttribute('aria-invalid');
  field?.closest('.field')?.classList.remove('has-error');
}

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

function saveSubjects(nextSubjects, feedbackId = 'subject-form-message') {
  try {
    localStorage.setItem(SUBJECT_STORAGE_KEY, JSON.stringify(nextSubjects));
    SUBJECTS = nextSubjects;
    return true;
  } catch (error) {
    setAppFeedback('Não foi possível salvar as disciplinas neste navegador.', 'error', feedbackId);
    return false;
  }
}

function saveTasks(nextTasks = tasks, feedbackId = 'form-message') {
  try {
    localStorage.setItem(TASK_STORAGE_KEY, JSON.stringify(nextTasks));
    tasks = nextTasks;
    return true;
  } catch (error) {
    setAppFeedback('Não foi possível salvar neste navegador. Verifique as configurações de armazenamento.', 'error', feedbackId);
    return false;
  }
}

function escapeHtml(value) {
  const replacements = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(value).replace(/[&<>"']/g, (character) => replacements[character]);
}

function getSubject(subjectId) {
  return SUBJECTS.find((subject) => subject.id === subjectId) ?? { ...UNASSIGNED_SUBJECT, id: subjectId || UNASSIGNED_SUBJECT_ID };
}

function subjectsForDisplay() {
  const hasUnassignedTasks = tasks.some((task) => !SUBJECTS.some((subject) => subject.id === task.subjectId));
  return hasUnassignedTasks ? [...SUBJECTS, UNASSIGNED_SUBJECT] : SUBJECTS;
}

function renderTaskSubjectOptions(selectedValue = '') {
  const select = document.querySelector('#task-subject');
  if (!select) return;
  const knownSubjects = [...SUBJECTS];
  const hasUnassignedTasks = tasks.some((task) => !SUBJECTS.some((subject) => subject.id === task.subjectId));
  if (hasUnassignedTasks) knownSubjects.push(UNASSIGNED_SUBJECT);
  const unknownIds = [...new Set(tasks.map((task) => task.subjectId).filter((id) => id && id !== UNASSIGNED_SUBJECT_ID && !SUBJECTS.some((subject) => subject.id === id)))];
  const options = knownSubjects.map((subject) => `<option value="${escapeHtml(subject.id)}">${escapeHtml(subject.name)}</option>`);
  unknownIds.forEach((id) => options.push(`<option value="${escapeHtml(id)}">Sem disciplina</option>`));
  select.innerHTML = `<option value="">${SUBJECTS.length ? 'Selecione uma disciplina' : 'Adicione uma disciplina acima'}</option>${options.join('')}`;
  if (selectedValue && [...select.options].some((option) => option.value === selectedValue)) select.value = selectedValue;
  else select.value = '';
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
    <div class="task-actions"><button class="task-edit" type="button" data-action="edit" aria-label="Editar compromisso: ${escapeHtml(task.title)}">Editar</button><button class="task-remove" type="button" data-action="delete" aria-label="Excluir compromisso: ${escapeHtml(task.title)}">Excluir</button></div>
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
    const displaySubjects = subjectsForDisplay();
    subjectOverview.innerHTML = displaySubjects.length ? displaySubjects.map((subject) => {
      const count = pending.filter((task) => task.subjectId === subject.id).length;
      const label = count === 1 ? 'atividade pendente' : 'atividades pendentes';
      return `<li><span class="subject-name">${escapeHtml(subject.shortName)}</span><span class="subject-count">${count} ${label}</span></li>`;
    }).join('') : '<li class="empty-state">Adicione suas disciplinas na página Disciplinas.</li>';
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
  const counts = subjectsForDisplay().map((subject) => ({
    subject,
    count: weekTasks.filter((task) => task.subjectId === subject.id).length
  }));
  const note = document.querySelector('#trend-note');
  if (counts.length === 0) {
    container.innerHTML = '<p class="empty-state">Adicione suas disciplinas na página Disciplinas para acompanhar o ritmo da semana.</p>';
    if (note) note.textContent = '';
    return;
  }
  const maxCount = Math.max(1, ...counts.map((item) => item.count));
  container.innerHTML = counts.map((item, index) => {
    const width = Math.round((item.count / maxCount) * 100);
    return `<div class="trend-row"><div class="trend-row-heading"><span>${escapeHtml(item.subject.shortName)}</span><strong>${item.count}</strong></div><div class="trend-track" role="img" aria-label="${item.count} compromissos de ${escapeHtml(item.subject.shortName)} nesta semana"><span class="trend-bar trend-color-${index % 4}" style="width: ${width}%"></span></div></div>`;
  }).join('');
  const busiest = [...counts].sort((first, second) => second.count - first.count)[0];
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
  if (SUBJECTS.length === 0) {
    container.innerHTML = '<p class="empty-state">Adicione uma disciplina para criar um plano de estudo.</p>';
    return;
  }
  container.innerHTML = SUBJECTS.map((subject, index) => {
    const plan = studyPlans[subject.id] || {};
    const nextStudy = typeof plan.nextStudy === 'string' ? plan.nextStudy : '';
    const lastStudied = typeof plan.lastStudied === 'string' ? plan.lastStudied : '';
    return `<article class="study-plan-card plan-color-${index % 4}" data-study-subject="${subject.id}">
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
  const displaySubjects = subjectsForDisplay();
  if (displaySubjects.length === 0) {
    container.innerHTML = '<p class="empty-state">Adicione uma disciplina para começar a organizar suas atividades.</p>';
    return;
  }
  container.innerHTML = displaySubjects.map((subject) => {
    const isUnassigned = subject.id === UNASSIGNED_SUBJECT_ID;
    const subjectTasks = tasks.filter((task) => isUnassigned
      ? !SUBJECTS.some((savedSubject) => savedSubject.id === task.subjectId)
      : task.subjectId === subject.id).sort((first, second) => first.dueDate.localeCompare(second.dueDate));
    const emptyMessage = 'Nenhuma atividade nesta disciplina. Use o formulário para adicionar uma.';
    const taskItems = subjectTasks.length === 0 ? `<li class="empty-state">${emptyMessage}</li>` : subjectTasks.map((task) => taskMarkup(task)).join('');
    return `<article class="panel subject-group"><div class="section-heading"><div><p class="eyebrow">${subjectTasks.length} ${subjectTasks.length === 1 ? 'ATIVIDADE' : 'ATIVIDADES'}</p><h3>${escapeHtml(subject.name)}</h3></div></div><p class="subject-description">${escapeHtml(subject.description)}</p><ul class="task-list" aria-label="Atividades de ${escapeHtml(subject.name)}">${taskItems}</ul></article>`;
  }).join('');
}

function renderSubjectManager() {
  const container = document.querySelector('#subject-management-list');
  if (!container) return;
  if (SUBJECTS.length === 0) {
    container.innerHTML = '<li class="empty-state">Nenhuma disciplina cadastrada. Use o formulário acima para adicionar a primeira.</li>';
    return;
  }
  container.innerHTML = SUBJECTS.map((subject) => {
    const taskCount = tasks.filter((task) => task.subjectId === subject.id).length;
    const taskLabel = taskCount === 1 ? '1 compromisso' : `${taskCount} compromissos`;
    return `<li class="subject-management-item" data-subject-id="${escapeHtml(subject.id)}">
      <div class="subject-management-copy"><h3>${escapeHtml(subject.name)}</h3><p>${escapeHtml(subject.description || 'Sem descrição')}</p><span class="subject-count">${taskLabel}</span></div>
      <div class="subject-management-actions"><button class="task-edit" type="button" data-action="edit-subject" aria-label="Editar disciplina: ${escapeHtml(subject.name)}">Editar</button><button class="task-remove" type="button" data-action="delete-subject" aria-label="Remover disciplina: ${escapeHtml(subject.name)}">Remover</button></div>
    </li>`;
  }).join('');
}

function setSubjectFormMode(subject = null) {
  const form = document.querySelector('#subject-form');
  if (!form) return;
  const heading = document.querySelector('#subject-form-title');
  const submit = document.querySelector('#subject-form-submit');
  const cancel = document.querySelector('#cancel-subject-edit');
  editingSubjectId = subject?.id ?? null;
  form.reset();
  form.elements.namedItem('name').value = subject?.name ?? '';
  form.elements.namedItem('description').value = subject?.description ?? '';
  if (heading) heading.textContent = subject ? 'Editar disciplina' : 'Adicionar disciplina';
  if (submit) submit.innerHTML = subject ? 'Salvar alterações <span aria-hidden="true">✓</span>' : 'Adicionar disciplina <span aria-hidden="true">+</span>';
  if (cancel) cancel.hidden = !subject;
  form.querySelectorAll('[aria-invalid="true"]').forEach((field) => clearFieldError(field));
}

function beginSubjectEdit(subject) {
  const form = document.querySelector('#subject-form');
  if (!form) return;
  setSubjectFormMode(subject);
  setAppFeedback(`Editando “${subject.name}”. Salve as alterações quando terminar.`, '', 'subject-form-message');
  form.scrollIntoView({ behavior: 'smooth', block: 'center' });
  form.elements.namedItem('name').focus({ preventScroll: true });
}

function finishSubjectEdit(announce = '') {
  setSubjectFormMode(null);
  if (announce) setAppFeedback(announce, '', 'subject-form-message');
}

function submitSubjectForm(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const nameField = form.elements.namedItem('name');
  const descriptionField = form.elements.namedItem('description');
  const name = String(nameField.value ?? '').trim();
  const description = String(descriptionField.value ?? '').trim();
  if (!name) {
    markFieldError(nameField);
    setAppFeedback('Informe o nome da disciplina.', 'error', 'subject-form-message');
    return;
  }

  const normalizeName = (value) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR');
  const duplicate = SUBJECTS.find((subject) => subject.id !== editingSubjectId && normalizeName(subject.name) === normalizeName(name));
  if (duplicate) {
    markFieldError(nameField);
    setAppFeedback('Já existe uma disciplina com esse nome. Escolha outro nome.', 'error', 'subject-form-message');
    return;
  }

  const existing = SUBJECTS.find((subject) => subject.id === editingSubjectId);
  const subject = {
    ...(existing ?? {}),
    id: existing?.id ?? `subject-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    name,
    shortName: name,
    description
  };
  const nextSubjects = existing
    ? SUBJECTS.map((item) => item.id === existing.id ? subject : item)
    : [...SUBJECTS, subject];
  if (!saveSubjects(nextSubjects)) return;

  finishSubjectEdit();
  renderPage();
  renderSubjectManager();
  setAppFeedback(
    existing ? `Disciplina “${name}” atualizada.` : `Disciplina “${name}” adicionada.`,
    'success',
    'subject-form-message'
  );
}

function removeSubject(subjectId) {
  const subject = SUBJECTS.find((item) => item.id === subjectId);
  if (!subject) return;
  const subjectTasks = tasks.filter((task) => task.subjectId === subjectId);
  const hasStudyPlan = Boolean(studyPlans[subjectId]);
  const details = [];
  if (subjectTasks.length > 0) {
    details.push(`${subjectTasks.length} ${subjectTasks.length === 1 ? 'compromisso será mantido' : 'compromissos serão mantidos'} em “Sem disciplina” para você reorganizar depois.`);
  }
  if (hasStudyPlan) details.push('O plano de estudo associado também será removido.');
  const confirmation = [`Remover a disciplina “${subject.name}”?`, ...details].join('\n\n');
  if (!window.confirm(confirmation)) return;

  const previousSubjects = SUBJECTS;
  const nextSubjects = SUBJECTS.filter((item) => item.id !== subjectId);
  const nextTasks = subjectTasks.length
    ? tasks.map((task) => task.subjectId === subjectId ? { ...task, subjectId: UNASSIGNED_SUBJECT_ID } : task)
    : tasks;
  if (!saveSubjects(nextSubjects)) return;
  if (subjectTasks.length > 0 && !saveTasks(nextTasks, 'subject-form-message')) {
    if (!saveSubjects(previousSubjects)) SUBJECTS = previousSubjects;
    renderPage();
    renderSubjectManager();
    return;
  }
  if (hasStudyPlan) {
    const nextPlans = { ...studyPlans };
    delete nextPlans[subjectId];
    studyPlans = nextPlans;
    saveStudyPlans();
  }
  if (editingSubjectId === subjectId) finishSubjectEdit();
  renderPage();
  renderSubjectManager();
  setAppFeedback(`Disciplina “${subject.name}” removida.`, 'success', 'subject-form-message');
}

function initializeSubjectForm() {
  const form = document.querySelector('#subject-form');
  if (!form) return;
  form.addEventListener('submit', submitSubjectForm);
  form.addEventListener('invalid', (event) => {
    markFieldError(event.target);
    setAppFeedback('Revise o nome da disciplina antes de salvar.', 'error', 'subject-form-message');
  }, true);
  form.addEventListener('input', (event) => {
    if (event.target.checkValidity()) clearFieldError(event.target);
    if (!form.querySelector('[aria-invalid="true"]')) setAppFeedback('', '', 'subject-form-message');
  });
  document.querySelector('#cancel-subject-edit')?.addEventListener('click', () => finishSubjectEdit('Edição da disciplina cancelada.'));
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

function setTaskFormMode(task = null) {
  const form = document.querySelector('#task-form');
  if (!form) return;
  const dueInput = form.elements.namedItem('dueDate');
  const eyebrow = document.querySelector('#form-eyebrow');
  const heading = document.querySelector('#form-title');
  const submit = document.querySelector('#form-submit');
  const cancel = document.querySelector('#cancel-edit');

  editingTaskId = task?.id ?? null;
  if (task) {
    form.elements.namedItem('title').value = task.title;
    form.elements.namedItem('subjectId').value = task.subjectId;
    form.elements.namedItem('dueDate').value = task.dueDate;
    form.elements.namedItem('kind').value = task.kind ?? 'tarefa';
    form.elements.namedItem('priority').value = task.priority ?? 'media';
    form.elements.namedItem('estimatedMinutes').value = Number(task.estimatedMinutes) || 30;
  } else {
    form.reset();
    const durationInput = form.elements.namedItem('estimatedMinutes');
    if (durationInput) durationInput.value = '30';
  }
  if (dueInput) dueInput.min = task && task.dueDate < localDateKey(new Date()) ? task.dueDate : localDateKey(new Date());

  if (eyebrow) eyebrow.textContent = task ? 'EDITANDO COMPROMISSO' : 'NOVO REGISTRO';
  if (heading) heading.textContent = task ? 'Editar compromisso' : 'Adicionar compromisso';
  if (submit) submit.innerHTML = task ? 'Salvar alterações <span aria-hidden="true">✓</span>' : 'Salvar compromisso <span aria-hidden="true">→</span>';
  if (cancel) cancel.hidden = !task;
  form.querySelectorAll('[aria-invalid="true"]').forEach((field) => clearFieldError(field));
}

function beginTaskEdit(task) {
  const form = document.querySelector('#task-form');
  if (!form) return false;
  setTaskFormMode(task);
  setAppFeedback(`Editando “${task.title}”. Altere os campos e salve as mudanças.`, '');
  form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  form.elements.namedItem('title').focus({ preventScroll: true });
  return true;
}

function finishTaskEdit({ announce = '' } = {}) {
  const form = document.querySelector('#task-form');
  setTaskFormMode(null);
  if (form) {
    const dueInput = form.elements.namedItem('dueDate');
    if (dueInput) dueInput.min = localDateKey(new Date());
  }
  const currentUrl = new URL(window.location.href);
  if (currentUrl.searchParams.has('editar')) {
    currentUrl.searchParams.delete('editar');
    window.history.replaceState({}, '', `${currentUrl.pathname}${currentUrl.search}${currentUrl.hash}`);
  }
  if (announce) setAppFeedback(announce, '');
}

function createTaskFromForm(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const formData = new FormData(form);
  const titleInput = form.elements.namedItem('title');
  const subjectInput = form.elements.namedItem('subjectId');
  const dueInput = form.elements.namedItem('dueDate');
  const title = String(formData.get('title') ?? '').trim();
  const subjectId = String(formData.get('subjectId') ?? '');
  const dueDate = String(formData.get('dueDate') ?? '');
  const currentTask = tasks.find((task) => task.id === editingTaskId);
  if (!title || !subjectId || !dueDate) {
    if (!title) markFieldError(titleInput);
    if (!subjectId) markFieldError(subjectInput);
    if (!dueDate) markFieldError(dueInput);
    setAppFeedback('Preencha o nome, a disciplina e a data do compromisso.', 'error');
    return;
  }
  if (dueDate < localDateKey(new Date()) && dueDate !== currentTask?.dueDate) {
    markFieldError(dueInput);
    setAppFeedback('Escolha hoje ou uma data futura para o compromisso.', 'error');
    return;
  }

  const task = {
    ...(currentTask ?? {}),
    id: currentTask?.id ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    title,
    subjectId,
    dueDate,
    kind: String(formData.get('kind') ?? 'tarefa'),
    priority: String(formData.get('priority') ?? 'media'),
    estimatedMinutes: Number(formData.get('estimatedMinutes')) || 30,
    completed: currentTask?.completed ?? false,
    completedAt: currentTask?.completedAt ?? ''
  };
  const nextTasks = currentTask
    ? tasks.map((item) => item.id === currentTask.id ? task : item)
    : [...tasks, task];
  if (!saveTasks(nextTasks)) return;

  const wasEditing = Boolean(currentTask);
  finishTaskEdit();
  setAppFeedback(
    wasEditing
      ? `Compromisso “${title}” atualizado com sucesso.`
      : `Compromisso “${title}” adicionado a ${getSubject(subjectId).shortName}.`,
    'success'
  );
  renderPage();
}

function handleTaskChange(event) {
  if (!event.target.matches('[data-task-complete]')) return;
  const taskItem = event.target.closest('[data-task-id]');
  const task = tasks.find((item) => item.id === taskItem?.dataset.taskId);
  if (!task) return;
  const completed = event.target.checked;
  const nextTasks = tasks.map((item) => item.id === task.id
    ? { ...item, completed, completedAt: completed ? localDateKey(new Date()) : '' }
    : item);
  if (!saveTasks(nextTasks)) {
    event.target.checked = task.completed;
    return;
  }
  renderPage();
  document.querySelector(`[data-task-id="${task.id}"] .task-check`)?.focus();
}

function handleTaskClick(event) {
  const editSubjectButton = event.target.closest('[data-action="edit-subject"]');
  if (editSubjectButton) {
    const subjectItem = editSubjectButton.closest('[data-subject-id]');
    const subject = SUBJECTS.find((item) => item.id === subjectItem?.dataset.subjectId);
    if (subject) beginSubjectEdit(subject);
    return;
  }

  const deleteSubjectButton = event.target.closest('[data-action="delete-subject"]');
  if (deleteSubjectButton) {
    const subjectItem = deleteSubjectButton.closest('[data-subject-id]');
    removeSubject(subjectItem?.dataset.subjectId);
    return;
  }

  const editButton = event.target.closest('[data-action="edit"]');
  if (editButton) {
    const taskItem = editButton.closest('[data-task-id]');
    const task = tasks.find((item) => item.id === taskItem?.dataset.taskId);
    if (!task) return;
    if (!beginTaskEdit(task)) {
      window.location.href = `disciplinas.html?editar=${encodeURIComponent(task.id)}#nova-atividade`;
    }
    return;
  }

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
  const task = tasks.find((item) => item.id === taskItem.dataset.taskId);
  if (!task || !window.confirm(`Excluir “${task.title}”? Essa ação não pode ser desfeita.`)) return;
  const nextTasks = tasks.filter((item) => item.id !== task.id);
  if (!saveTasks(nextTasks)) return;
  renderPage();
  setAppFeedback(`Compromisso “${task.title}” excluído.`, 'success');
}

function renderPage() {
  renderTaskSubjectOptions(document.querySelector('#task-subject')?.value ?? '');
  renderDashboard();
  renderWeeklySummary();
  renderSubjectTrend();
  renderCountdowns();
  renderStudyPlans();
  renderSubjectGroups();
  renderSubjectManager();
  renderWeeklyAgenda();
  renderCalendar();
}

function initializeTaskForm() {
  const form = document.querySelector('#task-form');
  if (!form) return;
  form.addEventListener('submit', createTaskFromForm);
  form.addEventListener('invalid', (event) => {
    const field = event.target;
    markFieldError(field);
    const label = form.querySelector(`label[for="${field.id}"]`)?.textContent.replace('*', '').trim();
    setAppFeedback(`Revise o campo ${label ? `“${label}”` : 'destacado'} antes de salvar.`, 'error');
  }, true);
  form.addEventListener('input', (event) => {
    const field = event.target;
    if (!field.matches('input, select')) return;
    if (field.checkValidity() && (field.name !== 'title' || field.value.trim())) clearFieldError(field);
    if (!form.querySelector('[aria-invalid="true"]')) setAppFeedback('');
  });
  document.querySelector('#cancel-edit')?.addEventListener('click', () => finishTaskEdit({ announce: 'Edição cancelada.' }));
  const dueInput = document.querySelector('#task-due');
  if (dueInput) dueInput.min = localDateKey(new Date());

  const requestedTaskId = new URLSearchParams(window.location.search).get('editar');
  if (requestedTaskId) {
    const task = tasks.find((item) => item.id === requestedTaskId);
    if (task) beginTaskEdit(task);
    else setAppFeedback('Esse compromisso não foi encontrado. Confira a lista e tente novamente.', 'error');
  }
}

function initializeFocusTimer() {
  const display = document.querySelector('#timer-display');
  const toggle = document.querySelector('#timer-toggle');
  const reset = document.querySelector('#timer-reset');
  const status = document.querySelector('#timer-status');
  const modeLabel = document.querySelector('#timer-mode-label');
  const notificationButton = document.querySelector('#timer-notify');
  if (!display || !toggle || !reset || !status || !modeLabel) return;

  const focusSeconds = 25 * 60;
  const breakSeconds = 5 * 60;
  let timerMode = 'focus';
  let remainingSeconds = focusSeconds;
  let intervalId = null;
  let audioContext = null;
  const face = display.closest('.timer-face');

  function durationForMode() {
    return timerMode === 'focus' ? focusSeconds : breakSeconds;
  }

  function modeName() {
    return timerMode === 'focus' ? 'foco' : 'pausa';
  }

  function updateMode() {
    const duration = timerMode === 'focus' ? '25 MINUTOS' : '5 MINUTOS';
    modeLabel.textContent = `${timerMode === 'focus' ? 'FOCO' : 'PAUSA'} · ${duration}`;
    face?.classList.toggle('is-break', timerMode === 'break');
  }

  function updateDisplay() {
    const minutes = String(Math.floor(remainingSeconds / 60)).padStart(2, '0');
    const seconds = String(remainingSeconds % 60).padStart(2, '0');
    const duration = durationForMode();
    display.textContent = `${minutes}:${seconds}`;
    display.setAttribute('aria-label', `${minutes} minutos e ${seconds} segundos`);
    face?.style.setProperty('--progress', `${Math.round(((duration - remainingSeconds) / duration) * 100)}`);
    updateMode();
  }

  function prepareAudio() {
    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextConstructor) return;
    try {
      audioContext ??= new AudioContextConstructor();
      if (audioContext.state === 'suspended') void audioContext.resume().catch(() => {});
    } catch (error) {
      audioContext = null;
    }
  }

  function playCompletionSound() {
    if (!audioContext) return;
    try {
      const startAt = audioContext.currentTime;
      [660, 820, 990].forEach((frequency, index) => {
        const start = startAt + index * 0.18;
        const oscillator = audioContext.createOscillator();
        const volume = audioContext.createGain();
        oscillator.type = 'sine';
        oscillator.frequency.value = frequency;
        volume.gain.setValueAtTime(0.001, start);
        volume.gain.exponentialRampToValueAtTime(0.14, start + 0.025);
        volume.gain.exponentialRampToValueAtTime(0.001, start + 0.2);
        oscillator.connect(volume);
        volume.connect(audioContext.destination);
        oscillator.start(start);
        oscillator.stop(start + 0.21);
      });
    } catch (error) {
      // O aviso visual continua disponível se o navegador bloquear o áudio.
    }
  }

  function notifyCompletion(title, message) {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    try {
      new Notification(title, { body: message, tag: 'studex-focus-timer' });
    } catch (error) {
      // O navegador pode bloquear notificações fora de um contexto seguro.
    }
  }

  function stopTimer(message) {
    window.clearInterval(intervalId);
    intervalId = null;
    face?.classList.remove('is-running');
    toggle.textContent = `Continuar ${modeName()}`;
    status.textContent = message;
  }

  function completeCurrentMode() {
    const completedMode = timerMode;
    window.clearInterval(intervalId);
    intervalId = null;
    face?.classList.remove('is-running');
    timerMode = completedMode === 'focus' ? 'break' : 'focus';
    remainingSeconds = durationForMode();
    toggle.textContent = `Iniciar ${modeName()}`;
    const message = completedMode === 'focus'
      ? 'Foco concluído. O temporizador mudou para uma pausa de 5 minutos.'
      : 'Pausa concluída. O temporizador está pronto para um novo bloco de foco.';
    status.textContent = message;
    updateDisplay();
    prepareAudio();
    playCompletionSound();
    notifyCompletion(completedMode === 'focus' ? 'Bloco de foco concluído' : 'Pausa concluída', message);
  }

  toggle.addEventListener('click', () => {
    if (intervalId !== null) {
      stopTimer(`Temporizador de ${modeName()} pausado. Retome quando estiver pronto.`);
      return;
    }
    if (remainingSeconds <= 0) remainingSeconds = durationForMode();
    prepareAudio();
    toggle.textContent = `Pausar ${modeName()}`;
    face?.classList.add('is-running');
    status.textContent = timerMode === 'focus'
      ? 'Foco em andamento. Concentre-se em uma tarefa.'
      : 'Pausa em andamento. Descanse antes do próximo bloco.';
    intervalId = window.setInterval(() => {
      remainingSeconds -= 1;
      updateDisplay();
      if (remainingSeconds <= 0) completeCurrentMode();
    }, 1000);
  });

  reset.addEventListener('click', () => {
    window.clearInterval(intervalId);
    intervalId = null;
    timerMode = 'focus';
    remainingSeconds = focusSeconds;
    face?.classList.remove('is-running', 'is-break');
    toggle.textContent = 'Iniciar foco';
    status.textContent = 'Foco reiniciado. Pronto para começar.';
    updateDisplay();
  });

  notificationButton?.addEventListener('click', async () => {
    if (!('Notification' in window)) {
      status.textContent = 'Este navegador não oferece avisos no sistema. O som e o aviso nesta página continuam disponíveis.';
      return;
    }
    try {
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        notificationButton.textContent = 'Avisos ativados';
        notificationButton.disabled = true;
        status.textContent = 'Avisos do navegador ativados para o fim dos blocos.';
      } else {
        status.textContent = 'Os avisos do navegador não foram autorizados. O som e o aviso nesta página continuam disponíveis.';
      }
    } catch (error) {
      status.textContent = 'Não foi possível ativar avisos neste navegador.';
    }
  });

  if (notificationButton && !('Notification' in window)) {
    notificationButton.disabled = true;
    notificationButton.title = 'Notificações do sistema indisponíveis neste navegador.';
  } else if (notificationButton && Notification.permission === 'granted') {
    notificationButton.textContent = 'Avisos ativados';
    notificationButton.disabled = true;
  } else if (notificationButton && Notification.permission === 'denied') {
    notificationButton.textContent = 'Avisos bloqueados';
    notificationButton.disabled = true;
    notificationButton.title = 'Altere a permissão de notificações nas configurações do navegador.';
  }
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
initializeSubjectForm();
initializeTaskForm();
initializeFocusTimer();
initializeStudyNotes();
initializeRevealAnimations();
renderPage();
