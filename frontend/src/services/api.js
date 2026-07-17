const API_BASE_URL = '/api';
const API_TIMEOUT = 60000; // 60 seconds

const handleResponse = async (response) => {
    // Some endpoints may return 204 No Content with no body, so check before parsing
    const text = await response.text();
    const data = text ? JSON.parse(text) : {};

    if (!response.ok) {
        if (response.status === 401) {
            // Unauthorized: clear auth data and trigger a custom event
            localStorage.removeItem('auth_token');
            localStorage.removeItem('auth_user');
            window.dispatchEvent(new Event('unauthorized'));
        }

        // Extract error message if provided by backend, or fallback to status text
        const errorMessage = (data && data.message) || response.statusText;
        return Promise.reject(new Error(errorMessage));
    }

    return data;
};

const getDefaultHeaders = () => {
    const token = localStorage.getItem('auth_token');
    const headers = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    };
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
};

const fetchWithTimeout = (url, options = {}) => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(new Error('Request quá thời gian chờ tối đa (60 giây)')), API_TIMEOUT);
    return fetch(url, { ...options, signal: controller.signal })
        .finally(() => clearTimeout(timeoutId));
};

export const api = {
    get: async (endpoint, options = {}) => {
        let url = `${API_BASE_URL}${endpoint}`;
        if (options.params) {
            const searchParams = new URLSearchParams();
            Object.entries(options.params).forEach(([key, value]) => {
                if (value !== undefined && value !== null && value !== '') {
                    searchParams.append(key, value);
                }
            });
            const qs = searchParams.toString();
            if (qs) url += (url.includes('?') ? '&' : '?') + qs;
        }
        const response = await fetchWithTimeout(url, {
            method: 'GET',
            headers: getDefaultHeaders(),
        });
        return handleResponse(response);
    },
    post: async (endpoint, payload) => {
        const response = await fetchWithTimeout(`${API_BASE_URL}${endpoint}`, {
            method: 'POST',
            headers: getDefaultHeaders(),
            body: payload ? JSON.stringify(payload) : undefined,
        });
        return handleResponse(response);
    },
    put: async (endpoint, payload) => {
        const response = await fetchWithTimeout(`${API_BASE_URL}${endpoint}`, {
            method: 'PUT',
            headers: getDefaultHeaders(),
            body: payload ? JSON.stringify(payload) : undefined,
        });
        return handleResponse(response);
    },
    delete: async (endpoint) => {
        const response = await fetchWithTimeout(`${API_BASE_URL}${endpoint}`, {
            method: 'DELETE',
            headers: getDefaultHeaders(),
        });
        return handleResponse(response);
    },
    patch: async (endpoint, payload) => {
        const response = await fetchWithTimeout(`${API_BASE_URL}${endpoint}`, {
            method: 'PATCH',
            headers: getDefaultHeaders(),
            body: payload ? JSON.stringify(payload) : undefined,
        });
        return handleResponse(response);
    },
    upload: async (endpoint, formData) => {
        const token = localStorage.getItem('auth_token');
        const headers = { 'Accept': 'application/json' };
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }
        const response = await fetchWithTimeout(`${API_BASE_URL}${endpoint}`, {
            method: 'POST',
            headers,
            body: formData,
        });
        return handleResponse(response);
    }
};

