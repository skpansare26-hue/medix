import { useState } from 'react';
import { Mail, Lock, User, Phone, Calendar, Heart, ArrowRight, Loader2, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { toast } from '@/components/ui/Toast';
import { RELATIONSHIPS, type Relationship } from '@/types/database';
import { Link } from '@/router';

export function RegisterPage() {
  const { signUp } = useAuth();
  const [form, setForm] = useState({
    fullName: '', age: '', phone: '', email: '', password: '',
    caregiverName: '', caregiverPhone: '', relationship: 'Spouse' as Relationship,
  });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const set = (k: keyof typeof form, v: string) => setForm((p) => ({ ...p, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ageNum = parseInt(form.age, 10);
    if (!ageNum || ageNum < 1 || ageNum > 120) { toast('error', 'Please enter a valid age.'); return; }
    if (form.password.length < 6) { toast('error', 'Password must be at least 6 characters.'); return; }
    setLoading(true);
    const { error } = await signUp({
      email: form.email.trim(), password: form.password,
      fullName: form.fullName.trim(), age: ageNum, phone: form.phone.trim(),
      caregiverName: form.caregiverName.trim(), caregiverPhone: form.caregiverPhone.trim(),
      relationship: form.relationship,
    });
    setLoading(false);
    if (error) toast('error', error);
    else toast('success', 'Account created! Welcome to MediGuardian 360.');
  };

  return (
    <AuthLayout title="Create your account" subtitle="Join MediGuardian 360 to never miss a dose again.">
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field icon={User} label="Full Name" value={form.fullName} onChange={(v) => set('fullName', v)} placeholder="John Doe" required />
          <Field icon={Calendar} label="Age" type="number" value={form.age} onChange={(v) => set('age', v)} placeholder="45" required />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field icon={Phone} label="Phone Number" type="tel" value={form.phone} onChange={(v) => set('phone', v)} placeholder="+1 555 000 0000" required />
          <Field icon={Mail} label="Email" type="email" value={form.email} onChange={(v) => set('email', v)} placeholder="you@example.com" required />
        </div>
        <div>
          <label className="label-text">Password</label>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input type={showPw ? 'text' : 'password'} required value={form.password} onChange={(e) => set('password', e.target.value)}
              className="input-field pl-11 pr-11" placeholder="Min. 6 characters" />
            <button type="button" onClick={() => setShowPw((s) => !s)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
              {showPw ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <div className="pt-2">
          <p className="text-sm font-bold text-royal-700 flex items-center gap-2"><Heart className="w-4 h-4" /> Caregiver Details</p>
          <p className="text-xs text-slate-400 mt-0.5">We'll notify them if you miss a dose.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field icon={User} label="Caregiver Name" value={form.caregiverName} onChange={(v) => set('caregiverName', v)} placeholder="Jane Doe" required />
          <Field icon={Phone} label="Caregiver Phone" type="tel" value={form.caregiverPhone} onChange={(v) => set('caregiverPhone', v)} placeholder="+1 555 000 1111" required />
        </div>
        <div>
          <label className="label-text">Relationship</label>
          <select value={form.relationship} onChange={(e) => set('relationship', e.target.value)} className="input-field">
            {RELATIONSHIPS.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><span>Create Account</span><ArrowRight className="w-5 h-5" /></>}
        </button>
      </form>
      <p className="text-center text-sm text-slate-500 mt-6">
        Already have an account? <Link to="/login" className="font-semibold text-royal-600 hover:text-royal-700">Sign in</Link>
      </p>
    </AuthLayout>
  );
}

function Field({ icon: Icon, label, value, onChange, placeholder, type = 'text', required }: {
  icon: typeof User; label: string; value: string; onChange: (v: string) => void;
  placeholder?: string; type?: string; required?: boolean;
}) {
  return (
    <div>
      <label className="label-text">{label}</label>
      <div className="relative">
        <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
        <input type={type} required={required} value={value} onChange={(e) => onChange(e.target.value)}
          className="input-field pl-11" placeholder={placeholder} />
      </div>
    </div>
  );
}
