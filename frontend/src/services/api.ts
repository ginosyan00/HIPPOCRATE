import axios from 'axios';

/**
 * Get API Base URL
 * Автоматически определяет API URL на основе текущего host
 * - Если frontend на localhost → API на localhost:5000
 * - Если frontend на IP (192.168.x.x) → API на том же IP:5000
 */
/**
 * Origin of the backend server, without /api/v1 (e.g. http://localhost:5000).
 * Used for API calls and for static files served from /uploads.
 * Source: VITE_API_URL (frontend/.env); fallback: same host as the frontend, port 5000.
 */
export function getServerBaseURL(): string {
  const fromEnv = import.meta.env.VITE_API_URL as string | undefined;
  if (fromEnv) {
    return fromEnv.replace(/\/+$/, '').replace(/\/api\/v1$/, '');
  }
  const host = window.location.hostname;
  // Если frontend открыт по IP (192.168.x.x и т.п.) — API на том же IP
  return `http://${host === '127.0.0.1' ? 'localhost' : host}:5000`;
}

function getApiBaseURL(): string {
  return `${getServerBaseURL()}/api/v1`;
}

// Получаем API base URL
const apiBaseURL = getApiBaseURL();

// Логируем для отладки (только в development)
if (import.meta.env.DEV) {
  console.log('🔗 [API] Base URL:', apiBaseURL);
}

/**
 * Axios Instance
 * Настроенный HTTP client для API запросов
 */
const api = axios.create({
  baseURL: apiBaseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Request Interceptor
 * Добавляет JWT токен к каждому запросу
 */
api.interceptors.request.use(
  config => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    // Логируем запросы в development
    if (import.meta.env.DEV) {
      // Правильное формирование полного URL (axios автоматически добавляет слэш)
      const base = config.baseURL || '';
      const url = config.url || '';
      // Убеждаемся, что URL начинается со слэша, если baseURL не заканчивается на слэш
      const fullURL = base + (url.startsWith('/') ? url : '/' + url);
      console.log('📤 [API] Request:', config.method?.toUpperCase(), fullURL);
      console.log('📤 [API] Base URL:', config.baseURL);
      console.log('📤 [API] URL:', config.url);
      console.log('📤 [API] Full URL:', fullURL);
    }
    return config;
  },
  error => {
    return Promise.reject(error);
  }
);

/**
 * Response Interceptor
 * Обработка ошибок
 */
api.interceptors.response.use(
  response => {
    return response;
  },
  error => {
    // Обработка ошибок
    if (error.response) {
      // Сервер вернул ошибку
      const { status, data } = error.response;

      // 401 Unauthorized - очищаем токен и редиректим на главную страницу
      if (status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/';
      }

      // Возвращаем структурированную ошибку
      return Promise.reject({
        status,
        code: data.error?.code || 'UNKNOWN_ERROR',
        message: data.error?.message || 'An error occurred',
        details: data.error?.details,
      });
    } else if (error.request) {
      // Запрос отправлен, но ответа нет
      console.error('❌ [API] Network Error:', {
        url: error.config?.url,
        baseURL: error.config?.baseURL,
        fullURL: error.config?.baseURL + error.config?.url,
        message: error.message,
      });
      return Promise.reject({
        status: 0,
        code: 'NETWORK_ERROR',
        message: 'Network error. Please check your connection.',
        details: {
          url: error.config?.baseURL + error.config?.url,
          host: window.location.hostname,
        },
      });
    } else {
      // Ошибка при настройке запроса
      return Promise.reject({
        status: 0,
        code: 'REQUEST_ERROR',
        message: error.message,
      });
    }
  }
);

export default api;


