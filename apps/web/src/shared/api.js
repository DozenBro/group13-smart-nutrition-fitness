const TOKEN_KEY = 'g13_auth_token';
export const sessionEvents = new EventTarget();

export function getToken() {
  return sessionStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  sessionStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  sessionStorage.removeItem(TOKEN_KEY);
}

// Migrate the previous shared session once. Each tab then owns its login.
export function migrateLegacyToken() {
  const legacyToken = localStorage.getItem(TOKEN_KEY);
  if (!legacyToken) return;
  if (!getToken()) setToken(legacyToken);
  localStorage.removeItem(TOKEN_KEY);
}

export async function request(path, options = {}) {
  const token = getToken();
  const headers = { ...(options.headers || {}) };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  if (options.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(path, { ...options, headers });

  const body = response.status === 204 ? null : await response.json().catch(() => ({}));
  if (token !== getToken()) {
    throw new Error('The session changed while this request was in progress.');
  }

  if (!response.ok) {
    if (token && response.status === 401) {
      clearToken();
      sessionEvents.dispatchEvent(new Event('expired'));
    }

    let message = 'The request failed. Please try again.';
    if (Array.isArray(body.detail) && body.detail.length > 0) {
      const first = body.detail[0];
      const field = first?.loc?.at(-1);
      if (field === 'weight_kg') {
        message = 'Weight must be greater than 0 and no more than 500 kg, with up to 2 decimal places.';
      } else if (field === 'height_cm') {
        message = 'Height must be between 50 and 250 cm, with up to 2 decimal places.';
      } else {
        message = field ? `${field}: ${first.msg}` : first.msg;
      }
    } else if (typeof body.detail === 'string') {
      message = body.detail;
    }

    const err = new Error(message);
    err.status = response.status;
    throw err;
  }

  return body;
}

export const authApi = {
  register: (email, password) =>
    request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  login: (email, password) =>
    request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  logout: () => request('/api/auth/logout', { method: 'POST' }),
  me: () => request('/api/auth/me'),
};

export const profileApi = {
  get: () => request('/api/profile'),
  update: (payload) =>
    request('/api/profile', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
};

export const measurementApi = {
  list: () => request('/api/measurements'),
  create: (weight_kg, height_cm) =>
    request('/api/measurements', {
      method: 'POST',
      body: JSON.stringify({ weight_kg, height_cm }),
    }),
};

export const healthApi = {
  estimate: () => request('/api/health/estimate'),
};

export const adminApi = {
  listUsers: () => request('/api/admin/users'),
  lockUser: (userId) => request(`/api/admin/users/${userId}/lock`, { method: 'POST' }),
  unlockUser: (userId) => request(`/api/admin/users/${userId}/unlock`, { method: 'POST' }),
};

export const workoutApi = {
  getCurrentPlan: () =>
    request('/api/workout-plans/current'),
  createPlan: (goal) =>
    request('/api/workout-plans', {
      method: 'POST',
      body: JSON.stringify({ goal }),
    }),
  completeSession: (sessionId) =>
    request(`/api/workout-sessions/${sessionId}/complete`, {
      method: 'POST',
    }),
  getStreak: () =>
    request('/api/streak'),
  listCategories: () =>
    request('/api/exercise-categories'),
  listExercises: (params = {}) => {
    const query = new URLSearchParams();
    if (params.category) query.set('category', params.category);
    if (params.difficulty) query.set('difficulty', params.difficulty);
    if (params.goal) query.set('goal', params.goal);
    if (params.limit) query.set('limit', String(params.limit));
    const qs = query.toString();
    return request(qs ? `/api/exercises?${qs}` : '/api/exercises');
  },
  adminCreateCategory: (name) =>
    request('/api/admin/exercise-categories', {
      method: 'POST',
      body: JSON.stringify({ name }),
    }),
  adminRenameCategory: (categoryId, name) =>
    request(`/api/admin/exercise-categories/${categoryId}`, {
      method: 'PUT',
      body: JSON.stringify({ name }),
    }),
  adminArchiveCategory: (categoryId) =>
    request(`/api/admin/exercise-categories/${categoryId}`, {
      method: 'DELETE',
    }),
  adminListExercises: (params = {}) => {
    const query = new URLSearchParams();
    if (params.include_archived) query.set('include_archived', 'true');
    if (params.limit) query.set('limit', String(params.limit));
    const qs = query.toString();
    return request(qs ? `/api/admin/exercises?${qs}` : '/api/admin/exercises');
  },
  adminCreateExercise: (payload) =>
    request('/api/admin/exercises', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  adminUpdateExercise: (exerciseId, payload) =>
    request(`/api/admin/exercises/${exerciseId}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  adminArchiveExercise: (exerciseId) =>
    request(`/api/admin/exercises/${exerciseId}`, {
      method: 'DELETE',
    }),
};

export const foodApi = {
  list: (params = {}) => {
    const query = new URLSearchParams();
    for (const [name, value] of Object.entries(params)) {
      if (value !== '' && value != null) query.set(name, value);
    }
    return request(`/api/foods?${query}`);
  },
  create: (payload) => request('/api/foods', { method: 'POST', body: JSON.stringify(payload) }),
  update: (id, payload) => request(`/api/foods/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  remove: (id) => request(`/api/foods/${id}`, { method: 'DELETE' }),
};

export const mealApi = {
  history: (before) => request(before ? `/api/meal-plans?before_id=${before}` : '/api/meal-plans'),
  generate: (budget_vnd, preference) => request('/api/meal-plans', {
    method: 'POST', body: JSON.stringify({ budget_vnd, preference }),
  }),
  complete: (id) => request(`/api/meal-plan-items/${id}/complete`, { method: 'POST' }),
};
