import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, KeyRound, Lock, Mail, ShieldCheck, AlertCircle } from 'lucide-react';
import SeoHead from '../../components/SeoHead';
import BrandLogo from '../../components/BrandLogo';
import { useAuth } from '../../context/AuthContext';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const { admin, checking, login, changePassword } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // First-login forced password rotation state
  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [pwError, setPwError] = useState('');
  const [pwSaving, setPwSaving] = useState(false);

  useEffect(() => {
    if (!checking && admin && Number(admin.must_change_password) === 0) {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [admin, checking, navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await login(email.trim(), password);
      if (res?.admin && Number(res.admin.must_change_password) === 0) {
        navigate('/admin/dashboard', { replace: true });
      } else {
        setPwForm((f) => ({ ...f, currentPassword: password }));
      }
    } catch (err) {
      setError(err.message || 'Sign-in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwError('');

    if (pwForm.newPassword.length < 8) {
      setPwError('New password must be at least 8 characters long.');
      return;
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwError('Passwords do not match.');
      return;
    }

    setPwSaving(true);
    try {
      await changePassword(pwForm.currentPassword, pwForm.newPassword);
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setPwError(err.message || 'Unable to update password.');
    } finally {
      setPwSaving(false);
    }
  };

  const needsPasswordRotation = !checking && admin && Number(admin.must_change_password) === 1;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FFF7F2] via-[#FFFFFF] to-[#F2F7FE] flex flex-col justify-between p-4 sm:p-8">
      <SeoHead title="Admin Login" description="Secure administration login for Walzade Health & Fitness Club." />

      <div className="mx-auto w-full max-w-md my-auto space-y-6">
        <div className="flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5F6577] hover:text-[#F04438]">
            <ArrowLeft className="h-4 w-4" /> Back to Website
          </Link>
          <span className="inline-flex items-center gap-1 rounded-full bg-white border border-[#E8EAF0] px-3 py-1 text-[11px] font-bold text-[#4A90E2]">
            <ShieldCheck className="h-3.5 w-3.5" /> Protected Session
          </span>
        </div>

        <div className="rounded-3xl bg-white border border-[#E8EAF0] p-7 sm:p-9 shadow-xl shadow-[#191B24]/6 space-y-6">
          <div className="flex flex-col items-center text-center">
            <BrandLogo />
            <h1 className="mt-5 font-display text-2xl font-extrabold text-[#171923]">
              {needsPasswordRotation ? 'Update Initial Password' : 'Club Admin Login'}
            </h1>
            <p className="mt-1.5 text-xs sm:text-sm text-[#656B78]">
              {needsPasswordRotation
                ? 'For security, replace your initial setup password before accessing the dashboard.'
                : 'Manage club settings, enquiries, equipment, programs, workouts, supplements, nutrition, gallery, videos, and coaches.'}
            </p>
          </div>

          {checking ? (
            <div className="py-8 text-center text-sm text-[#656B78]">Checking active session...</div>
          ) : needsPasswordRotation ? (
            <form onSubmit={handlePasswordChange} className="space-y-4">
              <div className="rounded-2xl bg-[#FFF8F5] border border-[#E9EAF0] p-3.5 text-xs text-[#171923] flex items-start gap-2.5">
                <KeyRound className="h-4 w-4 text-[#F04438] shrink-0 mt-0.5" />
                <span>
                  Signed in as <strong>{admin.email}</strong>. Choose a strong password (minimum 8 characters).
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-[#656B78] mb-1.5">
                  Current Password
                </label>
                <input
                  type="password"
                  required
                  value={pwForm.currentPassword}
                  onChange={(e) => setPwForm((f) => ({ ...f, currentPassword: e.target.value }))}
                  className="w-full rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-4 py-2.5 text-sm text-[#171923] focus:bg-white focus:outline-none focus:border-[#F04438]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-[#656B78] mb-1.5">
                  New Password
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={pwForm.newPassword}
                  onChange={(e) => setPwForm((f) => ({ ...f, newPassword: e.target.value }))}
                  className="w-full rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-4 py-2.5 text-sm text-[#171923] focus:bg-white focus:outline-none focus:border-[#F04438]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-[#656B78] mb-1.5">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={pwForm.confirmPassword}
                  onChange={(e) => setPwForm((f) => ({ ...f, confirmPassword: e.target.value }))}
                  className="w-full rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-4 py-2.5 text-sm text-[#171923] focus:bg-white focus:outline-none focus:border-[#F04438]"
                />
              </div>

              {pwError && (
                <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700 flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{pwError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={pwSaving}
                className="w-full rounded-2xl gradient-brand-bg px-5 py-3.5 text-sm font-bold text-white shadow-md hover:opacity-95 disabled:opacity-60 cursor-pointer"
              >
                {pwSaving ? 'Updating Password...' : 'Save New Password & Enter Dashboard'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-[#656B78] mb-1.5">
                  Administrator Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#656B78]" />
                  <input
                    type="email"
                    required
                    autoComplete="username"
                    placeholder="admin@walzadefitness.local"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] pl-10 pr-4 py-2.5 text-sm text-[#171923] focus:bg-white focus:outline-none focus:border-[#F04438]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-[#656B78] mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#656B78]" />
                  <input
                    type="password"
                    required
                    autoComplete="current-password"
                    placeholder="Enter administrator password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] pl-10 pr-4 py-2.5 text-sm text-[#171923] focus:bg-white focus:outline-none focus:border-[#F04438]"
                  />
                </div>
              </div>

              {error && (
                <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700 flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-2xl gradient-brand-bg px-5 py-3.5 text-sm font-bold text-white shadow-md hover:opacity-95 disabled:opacity-60 cursor-pointer"
              >
                {submitting ? 'Signing In...' : 'Sign In to Admin Dashboard'}
              </button>
            </form>
          )}
        </div>
      </div>

      <p className="text-center text-xs text-[#656B78] mt-6">
        Walzade Health &amp; Fitness Club · Nashik, Maharashtra
      </p>
    </div>
  );
}
