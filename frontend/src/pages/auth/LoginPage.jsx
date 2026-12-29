import { useState, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { User, Lock, ShieldCheck, Wrench } from 'lucide-react';
import toast from 'react-hot-toast';
import { loginUser, clearAuthError } from '../../redux/authSlice';
import { useAuth } from '../../hooks/useAuth';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';

export default function LoginPage() {
  const [form, setForm] = useState({ identifier: '', password: '' });
  const submitLock = useRef(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { loading, error } = useSelector((state) => state.auth);
  const { switchDemoRole } = useAuth();

  // Only allow safe internal redirect paths (prevents open-redirect attacks)
  const rawFrom = location.state?.from?.pathname;
  const safeFrom =
    typeof rawFrom === 'string' && rawFrom.startsWith('/') && !rawFrom.startsWith('//')
      ? rawFrom
      : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitLock.current || loading) return;
    submitLock.current = true;
    dispatch(clearAuthError());

    const result = await dispatch(
      loginUser({
        identifier: form.identifier.trim(),
        email: form.identifier.trim(),
        password: form.password,
      })
    );
    submitLock.current = false;

    if (loginUser.fulfilled.match(result)) {
      toast.success(`Welcome back, ${result.payload?.user?.name || 'user'}`);
      const defaultDest = result.payload?.user?.role === 'admin' ? '/admin' : '/products';
      navigate(safeFrom || defaultDest, { replace: true });
    }
  };

  const handleDemo = (role) => {
    switchDemoRole(role);
    toast.success(`Entered preview as ${role.toUpperCase()} user`);
    navigate(role === 'admin' ? '/admin' : '/products');
  };

  return (
    <div className="container-page flex min-h-[75vh] items-center justify-center py-12">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl lg:grid-cols-2">
        <div className="relative hidden flex-col justify-between overflow-hidden bg-slate-950 p-10 text-white lg:flex">
          <div
            className="pointer-events-none absolute inset-0 opacity-30"
            style={{
              backgroundImage:
                'radial-gradient(circle at 20% 20%, #0284c7 0%, transparent 50%), radial-gradient(circle at 80% 80%, #0ea5e9 0%, transparent 45%)',
            }}
          />
          <div className="relative">
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-500/15 px-3 py-1 text-xs font-semibold text-sky-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Protected AirVault Trade Portal
            </div>
            <h2 className="mt-5 text-3xl font-extrabold leading-tight">
              Welcome back to Advanced Air Parts
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Sign in with your <strong>email</strong> or the exact{' '}
              <strong>full name</strong> you registered during signup. Accounts are protected by
              rate limiting and automatic brute-force lockout.
            </p>
          </div>
          <div className="relative rounded-2xl border border-slate-800 bg-slate-900/80 p-4 text-xs text-slate-300">
            <p className="font-semibold text-white">Seeded Local Accounts</p>
            <p className="mt-1 font-mono text-[11px] text-sky-300">
              Admin: admin@advancedairparts.com.au / Admin@123
            </p>
            <p className="mt-0.5 font-mono text-[11px] text-amber-300">
              Trade: liam@wshvac.com.au / Trade@123
            </p>
          </div>
        </div>

        <div className="p-6 sm:p-10">
          <h1 className="text-2xl font-extrabold text-slate-900">Sign In</h1>
          <p className="mt-1 text-sm text-slate-500">
            Use your registered email or full name to access AirVault.
          </p>

          {error && (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <Input
              label="Email or Full Name"
              name="identifier"
              type="text"
              required
              autoComplete="username"
              leftIcon={User}
              placeholder="liam@wshvac.com.au or Liam Carter"
              value={form.identifier}
              onChange={(e) => setForm({ ...form, identifier: e.target.value })}
            />
            <Input
              label="Password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              leftIcon={Lock}
              placeholder="••••••••"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
            <Button type="submit" fullWidth loading={loading} size="lg">
              Sign In to AirVault
            </Button>
          </form>

          <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-500">
              Quick Demo Access (Offline Preview)
            </p>
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="outline"
                size="sm"
                leftIcon={Wrench}
                onClick={() => handleDemo('trade')}
              >
                Trade Buyer
              </Button>
              <Button
                variant="secondary"
                size="sm"
                leftIcon={ShieldCheck}
                onClick={() => handleDemo('admin')}
              >
                Admin Staff
              </Button>
            </div>
          </div>

          <p className="mt-6 text-center text-sm text-slate-500">
            New trade contractor?{' '}
            <Link to="/register" className="font-semibold text-sky-600 hover:text-sky-700">
              Apply for an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
