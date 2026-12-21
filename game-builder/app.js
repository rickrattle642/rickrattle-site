import { answered, availableQuestions, availableOptions, setAnswer, summary } from './engine.js?v=2';

const el = id => document.getElementById(id);
const stages = ['Conceito', 'Jogabilidade', 'Identidade', 'Protótipo'];
const controls = Object.fromEntries([
  'builder','stage','step-number','stage-track','question-area','question-title','question-hint','choices',
  'custom-area','custom-answer','complete-area','complete-title','question-footer','back','next',
  'summary-count','empty-summary','decision-path','reset','complete-reset'
].map(id => [id, el(id)]));

// Sandbox only: no persistence, API calls, analytics, URL encoding or cookies.
let answers = {};
let currentId = 'mode';
let completed = false;

function focusQuestion() {
  const target = completed ? controls['complete-title'] : controls['question-title'];
  target.focus({preventScroll: true});
  if (window.innerWidth <= 850) {
    document.querySelector('.question-panel').scrollIntoView({block:'start', behavior:'instant'});
  }
}

function renderSummary() {
  const rows = summary(answers);
  controls['summary-count'].textContent = rows.length + (rows.length === 1 ? ' escolha' : ' escolhas');
  controls['empty-summary'].hidden = rows.length !== 0;
  controls.reset.disabled = Object.keys(answers).length === 0;
  controls['decision-path'].replaceChildren();
  rows.forEach(row => {
    const li = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'path-button';
    if (!completed && currentId === row.id) button.setAttribute('aria-current', 'step');
    const text = document.createElement('span');
    text.className = 'path-text';
    const prompt = document.createElement('span');
    prompt.className = 'path-prompt';
    prompt.textContent = row.prompt;
    const value = document.createElement('span');
    value.className = 'path-value';
    value.textContent = row.label;
    const arrow = document.createElement('span');
    arrow.className = 'path-arrow';
    arrow.textContent = '↗';
    arrow.setAttribute('aria-hidden', 'true');
    text.append(prompt, value);
    button.append(text, arrow);
    button.addEventListener('click', () => {
      completed = false;
      currentId = row.id;
      render(true);
    });
    li.append(button);
    controls['decision-path'].append(li);
  });
}

function updateControls() {
  controls.next.disabled = !answered(answers[currentId]);
  renderSummary();
}

function render(focus = false) {
  const visible = availableQuestions(answers);
  let index = visible.findIndex(question => question.id === currentId);
  if (index < 0) { index = 0; currentId = visible[0].id; completed = false; }
  const question = visible[index];
  document.querySelector('.question-panel').setAttribute('aria-labelledby', completed ? 'complete-title' : 'question-title');
  controls['question-area'].hidden = completed;
  controls['question-footer'].hidden = completed;
  controls['complete-area'].hidden = !completed;
  controls.stage.textContent = completed ? 'Conceito concluído' : question.stage;
  controls['step-number'].textContent = completed ? 'Sandbox' :
    index === 0 && !answered(answers.mode) ? 'Decisão 1 · 8–10 no total' :
    'Decisão ' + (index + 1) + ' de ' + visible.length;
  controls['stage-track'].replaceChildren();
  stages.forEach((stage, i) => {
    const segment = document.createElement('span');
    const position = stages.indexOf(question.stage);
    if (completed || i < position) segment.className = 'done';
    else if (i === position) segment.className = 'current';
    controls['stage-track'].append(segment);
  });
  if (!completed) {
    controls['question-title'].textContent = question.prompt;
    controls['question-hint'].textContent = question.hint || '';
    controls['question-hint'].hidden = !question.hint;
    controls.choices.replaceChildren();
    availableOptions(question, answers).forEach(option => {
      const label = document.createElement('label');
      label.className = 'choice';
      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = 'question-choice';
      radio.value = option.id;
      radio.checked = answers[question.id]?.choice === option.id;
      const title = document.createElement('span');
      title.textContent = option.label;
      radio.addEventListener('change', () => {
        answers = setAnswer(answers, question.id, {
          choice: option.id,
          ...(option.id === 'other' ? {text: ''} : {})
        });
        controls['custom-area'].hidden = option.id !== 'other';
        controls['custom-answer'].value = '';
        if (option.id === 'other') controls['custom-answer'].focus({preventScroll:true});
        updateControls();
      });
      label.append(radio, title);
      controls.choices.append(label);
    });
    controls['custom-area'].hidden = answers[question.id]?.choice !== 'other';
    controls['custom-answer'].value = answers[question.id]?.text || '';
    controls.back.disabled = index === 0;
    controls.next.textContent = index === visible.length - 1 ? 'Ver conceito →' : 'Continuar →';
    controls.next.disabled = !answered(answers[question.id]);
  }
  renderSummary();
  if (focus) focusQuestion();
}

controls['custom-answer'].addEventListener('input', event => {
  if (answers[currentId]?.choice !== 'other') return;
  answers = setAnswer(answers, currentId, {choice: 'other', text: event.target.value});
  updateControls();
});
controls.next.addEventListener('click', () => {
  if (!answered(answers[currentId])) return;
  const visible = availableQuestions(answers);
  const index = visible.findIndex(question => question.id === currentId);
  if (index < visible.length - 1) currentId = visible[index + 1].id;
  else {
    // When revising earlier decisions, a new branch may have unanswered items.
    const unanswered = visible.find(question => !answered(answers[question.id]));
    if (unanswered) currentId = unanswered.id;
    else completed = true;
  }
  render(true);
});
controls.back.addEventListener('click', () => {
  const visible = availableQuestions(answers);
  const index = visible.findIndex(question => question.id === currentId);
  if (index > 0) { currentId = visible[index - 1].id; render(true); }
});
function reset() {
  answers = {};
  currentId = 'mode';
  completed = false;
  render(true);
}
controls.reset.addEventListener('click', reset);
controls['complete-reset'].addEventListener('click', reset);
controls.builder.hidden = false;
render();
