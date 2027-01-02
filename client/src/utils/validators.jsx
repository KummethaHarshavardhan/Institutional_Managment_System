// Helpers for forms that talk to the backend.

const OBJECT_ID = /^[a-f\d]{24}$/i;

export const isObjectId = (value) => OBJECT_ID.test(String(value || '').trim());

// Splits "a, b  c" or "a\nb" into clean ID/text values.
export const splitList = (text = '') =>
  text.split(/[\s,]+/).map((part) => part.trim()).filter(Boolean);

// Builds datalist options from records that contain populated references.
// getOption(record) -> { id, label } or null
export function uniqueOptions(records = [], getOption) {
  const seen = new Map();
  records.forEach((record) => {
    const option = getOption(record);
    if (option?.id && !seen.has(option.id)) seen.set(option.id, option);
  });
  return [...seen.values()];
}

// Lines like "Explain closures | 10" -> [{ question, marks }]
export function parseAssignmentQuestions(text = '') {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [question, marks] = line.split('|').map((part) => part.trim());
      return { question, marks: Number(marks) || 0 };
    });
}

// Lines like "Question | rating" or "Question | multiple_choice | A, B, C"
export function parseFeedbackQuestions(text = '') {
  const allowed = ['text', 'rating', 'multiple_choice'];
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [question, type = 'text', options = ''] = line.split('|').map((part) => part.trim());
      const questionType = allowed.includes(type) ? type : 'text';
      return {
        question,
        questionType,
        options: questionType === 'multiple_choice' ? options.split(',').map((o) => o.trim()).filter(Boolean) : [],
      };
    });
}

// Converts datetime-local input (no timezone) into an ISO string for the API.
export const toIsoOrUndefined = (value) => {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
};
