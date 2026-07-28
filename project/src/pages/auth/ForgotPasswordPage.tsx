import { useState } from 'react';
import { Mail, ArrowLeft, ArrowRight, Loader2, CheckCircle2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { toast } from '@/components/ui/Toast';
import { Link } from '@/router';

export function ForgotPasswordPage() {
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await resetPassword(email.trim());
    setLoading(false);
    if (error) toast('error', error);
    else { setSent(true); toast('success', 'Reset link sent to your email.'); }
  };

  return (
    <AuthLayout title="Reset password" subtitle="Enter your email and we'll send you a reset link.">
      {sent ? (
        <div className="text-center py-6 animate-fade-up">
          <div className="w-16 h-16 rounded-2xl bg-mint-500/10 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-8 h-8 text-mint-600" />
          </div>
          <h3 className="font-bold text-slate-800 text-lg">Check your inbox</h3>
          <p className="text-slate-500 mt-2 text-sm">We've sent a password reset link to <span className="font-semibold text-slate-700">{email}</span></p>
          <Link to="/login" className="btn-secondary mt-6"><ArrowLeft className="w-4 h-4" /> Back to login</Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="label-text">Email</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                className="input-field pl-11" placeholder="you@example.com" />
            </div>
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><span>Send Reset Link</span><ArrowRight className="w-5 h-5" /></>}
          </button>
        </form>
      )}
      <p className="text-center text-sm text-slate-500 mt-6">
        <Link to="/login" className="font-semibold text-royal-600 hover:text-royal-700 inline-flex items-center gap-1"><ArrowLeft className="w-4 h-4" /> Back to login</Link>
      </p>
    </AuthLayout>
  );
}
