// Turns any error into a readable message for the UI.
export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  return error?.message || fallback;
}
