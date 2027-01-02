// Turns any Axios/network error into a readable message for the UI.
export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!error) return fallback;
  if (error.response?.data?.message) return error.response.data.message;
  if (error.code === 'ECONNABORTED') return 'The server took too long to respond.';
  if (error.request && !error.response) {
    return 'Cannot reach the server. Check that the backend is running and VITE_API_BASE_URL is correct.';
  }
  return error.message || fallback;
}
