import { supabase } from './supabaseClient';

export const fetchAppointments = (start, end) => supabase.from('appointments').select('*').gte('day', start).lt('day', end).order('day').order('time', { ascending: true, nullsFirst: false }).order('id');
export const createAppointment = (values) => supabase.from('appointments').insert(values).select().single();
export const updateAppointment = (id, values) => supabase.from('appointments').update(values).eq('id', id).select().single();
export const removeAppointment = (id) => supabase.from('appointments').delete().eq('id', id).select('id').single();
export const fetchProfitSummary = (month) => supabase.rpc('gam_profit_summary', { p_month: month });
