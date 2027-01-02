// DEMO MODE: there is no backend, no Axios and no token here.
// Every service in this folder returns ready-made demo data.
// Backend team: replace the code inside the services with real API calls,
// but keep the same function names and the same shape of returned data.

// Pretends to be a server: waits a moment, then returns a copy of the data.
export const mockResponse = (data, delayMs = 250) =>
  new Promise((resolve) => setTimeout(() => resolve(structuredClone(data)), delayMs));

// Pretends the server refused the request.
export const mockError = (message) => Promise.reject(new Error(message));

// Makes a 24-character ID, the same style as the existing forms expect.
export const createId = () =>
  (Date.now().toString(16) + Math.random().toString(16).slice(2).padEnd(13, '0')).slice(0, 24).padEnd(24, '0');
