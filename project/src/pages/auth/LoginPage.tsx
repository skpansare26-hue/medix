import { useState } from 'react';
import { Mail, Lock, Eye, EyeOff, ArrowRight, Loader2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { toast } from '@/components/ui/Toast';
import { Link } from '@/router';

export function LoginPage() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await signIn(email.trim(), password);
    setLoading(false);
    if (error) toast('error', error);
    else toast('success', 'Welcome back!');
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to manage your medications and reminders.">
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="label-text">Email</label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
              className="input-field pl-11" placeholder="you@example.com" />
          </div>
        </div>
        <div>
          <label className="label-text">Password</label>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input type={showPw ? 'text' : 'password'} required value={password} onChange={(e) => setPassword(e.target.value)}
              className="input-field pl-11 pr-11" placeholder="••••••••" />
            <button type="button" onClick={() => setShowPw((s) => !s)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
              {showPw ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
        </div>
        <div className="flex justify-end">
          <Link to="/forgot" className="text-sm font-semibold text-royal-600 hover:text-royal-700">Forgot password?</Link>
        </div>
        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><span>Sign In</span><ArrowRight className="w-5 h-5" /></>}
        </button>
      </form>
      <p className="text-center text-sm text-slate-500 mt-6">
        Don't have an account? <Link to="/register" className="font-semibold text-royal-600 hover:text-royal-700">Create one</Link>
      </p>
    </AuthLayout>
  );
}
