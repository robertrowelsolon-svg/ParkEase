import { create } from 'zustand';
export const useAppStore = create((set) => ({ profile:null, session:null, setAuth:(session,profile)=>set({session,profile}), clearAuth:()=>set({session:null,profile:null}), slots:[], setSlots:(slots)=>set({slots}), reservations:[], setReservations:(reservations)=>set({reservations}) }));
