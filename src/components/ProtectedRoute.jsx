import { Navigate } from 'react-router-dom';import { useAppStore } from '../store/useAppStore';
export default function ProtectedRoute({children,role}){const profile=useAppStore(s=>s.profile);if(!profile)return <Navigate to="/login" replace/>;if(role&&profile.role!==role)return <Navigate to={profile.role==='admin'?'/admin':'/dashboard'} replace/>;return children;}
