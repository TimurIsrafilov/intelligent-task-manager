import axios, { AxiosError } from 'axios';
import toast from 'react-hot-toast';
import type { ApiError } from '../types';

const api = axios.create({
  baseURL: '/api/v1',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.response.use(
  (res) => res,
  (error: AxiosError<ApiError>) => {
    const message =
      error.response?.data?.error?.message ?? error.message ?? 'An unexpected error occurred';
    toast.error(message);
    return Promise.reject(error);
  },
);

export default api;
