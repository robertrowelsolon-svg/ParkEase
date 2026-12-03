import { supabase, isSupabaseConfigured } from './supabase';
import { api } from './api';
const demoSlots = Array.from({length:12},(_,i)=>({id:`demo-${i+1}`,slot_code:`P-${String(i+1).padStart(2,'0')}`,zone:i<6?'A':'B',status:i===4?'maintenance':'available',hourly_rate:30}));
export async function loadSlots(){ if(!isSupabaseConfigured)return demoSlots; const {data}=await api.get('/parking_slots?select=*&order=slot_code.asc'); return data; }
export async function loadMyReservations(userId){ if(!isSupabaseConfigured)return []; const {data,error}=await supabase.from('reservations').select('*, parking_slots(slot_code,zone)').eq('customer_id',userId).order('created_at',{ascending:false});if(error)throw error;return data; }
export async function loadAllReservations(){const {data,error}=await supabase.from('reservations').select('*, parking_slots(slot_code,zone), profiles(full_name,email)').order('created_at',{ascending:false});if(error)throw error;return data;}
export async function reserveSlot({slotId,start,end}){const {data,error}=await supabase.rpc('reserve_parking_slot',{p_slot_id:slotId,p_start_time:start,p_end_time:end});if(error)throw error;return data;}
export async function finishPayment(reservationId){const {data,error}=await supabase.rpc('complete_simulated_payment',{p_reservation_id:reservationId});if(error)throw error;return data;}
export async function cancelReservation(reservationId){const {data,error}=await supabase.rpc('cancel_my_reservation',{p_reservation_id:reservationId});if(error)throw error;return data;}
export async function updateSlot(slotId,status){const {error}=await supabase.from('parking_slots').update({status}).eq('id',slotId);if(error)throw error;}
export async function updateReservationStatus(id,status){const {error}=await supabase.from('reservations').update({status}).eq('id',id);if(error)throw error;}
export async function markArrivalExit(id,action){const {data,error}=await supabase.rpc('update_reservation_visit',{p_reservation_id:id,p_action:action});if(error)throw error;return data;}
