import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, User, Loader2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export function Login() {
  const navigate = useNavigate();
  const { login, isAuthenticated } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({ email: '', password: '' });

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      login(data.token, data.user);
      navigate('/');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md space-y-8 py-12">
      <div className="text-center">
        <h1 className="text-3xl font-bold">Welcome Back</h1>
        <p className="mt-2 text-zinc-500">Log in to manage your lost and found items.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 rounded-3xl border border-black/5 bg-white p-8 shadow-sm">
        {error && (
          <div className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm font-semibold text-zinc-700">
            <Mail className="h-4 w-4" />
            Email
          </label>
          <input
            required
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            className="w-full rounded-xl border border-zinc-200 px-4 py-3 outline-none focus:border-black focus:ring-2 focus:ring-black/5"
            placeholder="your@email.com"
          />
        </div>

        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm font-semibold text-zinc-700">
            <Lock className="h-4 w-4" />
            Password
          </label>
          <input
            required
            type="password"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            className="w-full rounded-xl border border-zinc-200 px-4 py-3 outline-none focus:border-black focus:ring-2 focus:ring-black/5"
            placeholder="••••••••"
          />
        </div>

        <button
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-black py-4 font-bold text-white transition-all hover:bg-zinc-800 disabled:opacity-50"
        >
          {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Log In'}
        </button>

        <p className="text-center text-sm text-zinc-500">
          Don't have an account? <Link to="/signup" className="font-bold text-black hover:underline">Sign Up</Link>
        </p>
      </form>
    </div>
  );
}

export function Signup() {
  const navigate = useNavigate();
  const { login, isAuthenticated } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({ email: '', password: '', name: '' });

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      login(data.token, data.user);
      navigate('/');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md space-y-8 py-12">
      <div className="text-center">
        <h1 className="text-3xl font-bold">Create Account</h1>
        <p className="mt-2 text-zinc-500">Join the campus community to help find lost items.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 rounded-3xl border border-black/5 bg-white p-8 shadow-sm">
        {error && (
          <div className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm font-semibold text-zinc-700">
            <User className="h-4 w-4" />
            Full Name
          </label>
          <input
            required
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full rounded-xl border border-zinc-200 px-4 py-3 outline-none focus:border-black focus:ring-2 focus:ring-black/5"
            placeholder="John Doe"
          />
        </div>

        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm font-semibold text-zinc-700">
            <Mail className="h-4 w-4" />
            Email
          </label>
          <input
            required
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            className="w-full rounded-xl border border-zinc-200 px-4 py-3 outline-none focus:border-black focus:ring-2 focus:ring-black/5"
            placeholder="your@email.com"
          />
        </div>

        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm font-semibold text-zinc-700">
            <Lock className="h-4 w-4" />
            Password
          </label>
          <input
            required
            type="password"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            className="w-full rounded-xl border border-zinc-200 px-4 py-3 outline-none focus:border-black focus:ring-2 focus:ring-black/5"
            placeholder="••••••••"
          />
        </div>

        <button
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-black py-4 font-bold text-white transition-all hover:bg-zinc-800 disabled:opacity-50"
        >
          {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Create Account'}
        </button>

        <p className="text-center text-sm text-zinc-500">
          Already have an account? <Link to="/login" className="font-bold text-black hover:underline">Log In</Link>
        </p>
      </form>
    </div>
  );
}
