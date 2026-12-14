import axios, { AxiosInstance, AxiosRequestConfig, AxiosError } from 'axios';
import { toast } from 'react-toastify';

import type { ApiError } from './types/api';
import { Token } from './utils';

const BACKEND_URL = 'http://localhost:4000';
const REQUEST_TIMEOUT = 5000;

const getErrorMessage = ({ error, details }: ApiError) =>
  details ? details.flatMap(({ messages }) => messages).join('. ') : error;

export const createAPI = (): AxiosInstance => {
  const api = axios.create({
    baseURL: BACKEND_URL,
    timeout: REQUEST_TIMEOUT,
  });

  api.interceptors.request.use(
    (config: AxiosRequestConfig) => {
      const token = Token.get();

      if (token) {
        config.headers['Authorization'] = `Bearer ${token}`;
      }

      return config;
    }
  );

  api.interceptors.response.use(
    (response) => response,
    (error: AxiosError<ApiError>) => {
      toast.dismiss();
      toast.warn(error.response ? getErrorMessage(error.response.data) : error.message);

      return Promise.reject(error);
    }
  );

  return api;
};
