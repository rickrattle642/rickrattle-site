import { questions } from './questions.js?v=2';

export function answered(answer) {
  return Boolean(answer?.choice && (answer.choice !== 'other' || answer.text?.trim()));
}

export function matches(rule, answers) {
  if (!rule) return true;
  if (rule.all) return rule.all.every(child => matches(child, answers));
  if (rule.any) return rule.any.some(child => matches(child, answers));
  if (rule.not) return !matches(rule.not, answers);
  const answer = answers[rule.question];
  if (rule.answered !== undefined) return answered(answer) === rule.answered;
  if ('equals' in rule) return answered(answer) && answer.choice === rule.equals;
  return false;
}

export function availableQuestions(answers) {
  return questions.filter(question => matches(question.when, answers));
}

export function availableOptions(question, answers) {
  return question.options.filter(option =>
    (!question.excludeFrom || option.id === 'other' || option.id === 'later' ||
      option.id !== answers[question.excludeFrom]?.choice) &&
    matches(question.optionConditions?.[option.id], answers)
  );
}

// Questions are in dependency order. Keep compatible answers and remove stale
// branches/options after an earlier decision changes.
export function reconcile(answers) {
  const clean = {};
  for (const question of questions) {
    const answer = answers[question.id];
    if (answer && matches(question.when, clean) &&
        availableOptions(question, clean).some(option => option.id === answer.choice)) {
      clean[question.id] = answer;
    }
  }
  return clean;
}

export function setAnswer(answers, id, answer) {
  return reconcile({ ...answers, [id]: answer });
}

export function answerLabel(question, answers) {
  const answer = answers[question.id];
  if (!answered(answer)) return '';
  return answer.choice === 'other'
    ? answer.text.trim()
    : availableOptions(question, answers).find(option => option.id === answer.choice)?.label || '';
}

export function summary(answers) {
  return availableQuestions(answers).filter(question => answered(answers[question.id]))
    .map(question => ({ id: question.id, prompt: question.prompt, stage: question.stage,
      label: answerLabel(question, answers) }));
}
