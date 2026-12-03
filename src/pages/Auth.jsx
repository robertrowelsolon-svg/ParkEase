import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CarFront } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { useAppStore } from '../store/useAppStore';

export function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('customer');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const setAuth = useAppStore((s) => s.setAuth);
  const nav = useNavigate();

  async function submit(e) {
    e.preventDefault();
    setError('');

    if (!isSupabaseConfigured) {
      setError('Connect your Supabase project first. Follow the SETUP.md instructions and add your .env file.');
      return;
    }

    setBusy(true);
    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({ email, password });
      if (authError) {
        setError(authError.message);
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .single();

      if (profileError) {
        const message = profileError.code === 'PGRST116'
          ? 'Your account has no matching profile. Check that the profiles table and new-user profile trigger are set up in Supabase.'
          : `Could not load your account profile from the database: ${profileError.message}`;
        setError(message);
        await supabase.auth.signOut();
        return;
      }

      if (profile.role !== role) {
        setError(`This account is registered as ${profile.role}. Choose the correct login role.`);
        await supabase.auth.signOut();
        return;
      }

      setAuth(data.session, profile);
      nav(profile.role === 'admin' ? '/admin' : '/dashboard');
    } catch (requestError) {
      setError(`Sign-in could not be completed: ${requestError instanceof Error ? requestError.message : String(requestError)}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell>
      <h1 className="text-2xl font-black">Welcome back</h1>
      <p className="mt-1 text-sm text-slate-500">Sign in to manage your parking reservations.</p>
      <div className="mt-6 grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
        <button type="button" onClick={() => setRole('customer')} className={`rounded-lg px-3 py-2 text-sm font-semibold ${role === 'customer' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-500'}`}>Customer</button>
        <button type="button" onClick={() => setRole('admin')} className={`rounded-lg px-3 py-2 text-sm font-semibold ${role === 'admin' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-500'}`}>Admin</button>
      </div>
      <form onSubmit={submit} className="mt-4 space-y-4">
        <label className="block text-sm font-semibold">Email<input className="field mt-1.5" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" /></label>
        <label className="block text-sm font-semibold">Password<input className="field mt-1.5" type="password" minLength="6" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" /></label>
        {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <button className="btn-primary w-full" disabled={busy}>{busy ? 'Signing in...' : 'Sign in'}</button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-500">New to ParkEase? <Link className="font-bold text-blue-600" to="/register">Create an account</Link></p>
    </AuthShell>
  );
}

export function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    if (!isSupabaseConfigured) {
      setError('Connect Supabase first. See SETUP.md.');
      return;
    }

    setBusy(true);
    try {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: name, role: 'customer' } },
      });
      if (signUpError) setError(signUpError.message);
      else setMessage(data.session ? 'Account created. You can now sign in.' : 'Account created. Check your email to confirm your account, then sign in.');
    } catch (requestError) {
      setError(`Registration could not be completed: ${requestError instanceof Error ? requestError.message : String(requestError)}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell>
      <h1 className="text-2xl font-black">Create your account</h1>
      <p className="mt-1 text-sm text-slate-500">Register as a ParkEase customer.</p>
      <form onSubmit={submit} className="mt-7 space-y-4">
        <label className="block text-sm font-semibold">Full name<input className="field mt-1.5" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" /></label>
        <label className="block text-sm font-semibold">Email<input className="field mt-1.5" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" /></label>
        <label className="block text-sm font-semibold">Password<input className="field mt-1.5" type="password" minLength="6" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" /></label>
        {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        {message && <p className="rounded-xl bg-green-50 p-3 text-sm text-green-700">{message}</p>}
        <button className="btn-primary w-full" disabled={busy}>{busy ? 'Creating account...' : 'Create account'}</button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-500">Already registered? <Link className="font-bold text-blue-600" to="/login">Sign in</Link></p>
    </AuthShell>
  );
}

function AuthShell({ children }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl bg-white shadow-2xl md:grid-cols-2">
        <div className="hidden flex-col justify-between bg-gradient-to-br from-blue-700 to-slate-900 p-10 text-white md:flex">
          <div className="flex items-center gap-3"><div className="rounded-xl bg-white/15 p-2"><CarFront size={26} /></div><span className="text-xl font-black">ParkEase</span></div>
          <div><p className="eyebrow !text-blue-200">Smart parking starts here</p><h2 className="mt-3 text-4xl font-black leading-tight">Find a spot.<br />Reserve with ease.</h2><p className="mt-4 max-w-xs text-sm leading-6 text-blue-100">A simpler way to reserve and manage parking spaces.</p></div>
          <p className="text-xs text-blue-200">ParkEase · Parking Reservation System</p>
        </div>
        <div className="p-7 sm:p-10">
          <div className="mb-7 flex items-center gap-2 text-blue-700 md:hidden"><CarFront /><b>ParkEase</b></div>
          {children}
        </div>
      </div>
    </div>
  );
}
