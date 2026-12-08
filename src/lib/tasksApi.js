import { supabase } from './supabaseClient';

export const fetchTasks = () => supabase.from('tasks').select('*').order('category').order('name');
export const createTask = (values) => supabase.from('tasks').insert(values).select().single();
export const updateTask = (id, values, version) => supabase.from('tasks').update(values).eq('id', id).eq('updated_at', version).select().single();
export const deleteTask = (id, version) => supabase.from('tasks').delete().eq('id', id).eq('updated_at', version).select('id').single();
export const updatePrices = (changes) => supabase.rpc('gam_update_task_prices', { changes });
