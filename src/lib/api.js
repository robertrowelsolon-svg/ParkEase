import axios from 'axios';
import { supabase } from './supabase';
// Axios communicates with Supabase's REST API. Supabase client is used for Auth and RPC calls.
const projectUrl = import.meta.env.VITE_SUPABASE_URL || '';
export const api = axios.create({ baseURL: projectUrl ? `${projectUrl}/rest/v1` : '/api', timeout: 15000, headers: { 'Content-Type':'application/json', apikey: import.meta.env.VITE_SUPABASE_ANON_KEY || '' } });
api.interceptors.request.use(async config => {
  if (supabase) { const { data } = await supabase.auth.getSession(); const token = data.session?.access_token; if (token) config.headers.Authorization = `Bearer ${token}`; }
  return config;
});
