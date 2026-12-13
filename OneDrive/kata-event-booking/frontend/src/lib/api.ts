import axios from 'axios';
import type { AuthResponse, Booking, Event } from '../types';

export const api = axios.create({
  baseURL:  'http://localhost:3000/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('kata_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
api.interceptors.response.use(r => r, error => {
  const message = error.response?.data?.message || error.response?.data?.error || error.message || 'Something went wrong';
  return Promise.reject(new Error(message));
});
export const authApi = {
  login: async (body: {email:string;password:string}) => (await api.post<AuthResponse>('/auth/login', body)).data,
  register: async (body: {name:string;email:string;password:string}) => (await api.post<AuthResponse>('/auth/register', body)).data,
};
export const eventApi = {
  list: async () => (await api.get<Event[]>('/events')).data,
  search: async (params: {q?:string;category?:string;minPrice?:number}) =>
    (await api.get<Event[]>('/events/search', {params})).data,
  book: async (id:string, tickets:number) => (await api.post<Booking>(`/events/${id}/book`, {tickets})).data,
};
export const bookingApi = {
  mine: async () => (await api.get<Booking[]>('/bookings/me')).data,
  cancel: async (id:string) => (await api.post<{status:'cancelled'}>(`/bookings/${id}/cancel`)).data,
};
