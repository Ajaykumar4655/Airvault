import { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  User,
  Mail,
  Lock,
  Building2,
  FileText,
  ShieldCheck,
  Calendar,
  AlertCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { registerUser, clearAuthError } from '../../redux/authSlice';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';

const calcAge = (dobStr) => {
  if (!dobStr) return null;
  const dob = new Date(dobStr);
  if (Number.isNaN(dob.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age -= 1;
  return age;
};

export default function RegisterPage() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    dateOfBirth: '',
    company: '',
    abn: '',
    arcLicence: '',
    isTradeRequest: true,
    acceptedGuidelines: false,
  });
  const [localError, setLocalError] = useState('');
  const [guidelinesOpen, setGuidelinesOpen] = useState(false);
  const submitLock = useRef(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.auth);

  const age = calcAge(form.dateOfBirth);
  const isUnderage = age !== null && age < 18;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitLock.current || loading) return;
    setLocalError('');
    dispatch(clearAuthError());

    if (!form.dateOfBirth || age === null || age < 18) {
      setLocalError('Age restriction: You must be 18 years or older to create an AirVault account.');
      return;
    }
    if (!form.acceptedGuidelines) {
      setLocalError('Please read and accept the AirVault Trade, Safety & Usage Guidelines.');
      return;
    }

    submitLock.current = true;
    const result = await dispatch(registerUser(form));
    submitLock.current = false;

    if (registerUser.fulfilled.match(result)) {
      toast.success('AirVault account created! Welcome aboard.');
      navigate('/products');
    }
  };

  const displayError = localError || error;

  return (
    <div className="container-page flex min-h-[75vh] items-center justify-center py-12">
      <div className="w-full max-w-2xl rounded-3xl border border-slate-200 bg-white p-6 shadow-xl sm:p-10">
        <div className="mb-6">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
            <ShieldCheck className="h-3.5 w-3.5" />
            18+ Trade & Retail Registration
          </span>
          <h1 className="mt-3 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            Create Your AirVault Account
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Use a unique full name & email — you can sign in later with either one. Duplicate
            accounts and rapid multiple requests are automatically blocked.
          </p>
        </div>

        {displayError && (
          <div className="mb-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{displayError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Full Name / Login Name"
              name="name"
              required
              leftIcon={User}
              placeholder="Liam Carter"
              helper="Unique name you can also use to sign in"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <Input
              label="Email Address"
              name="email"
              type="email"
              required
              leftIcon={Mail}
              placeholder="liam@hvacpro.com.au"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Password"
              name="password"
              type="password"
              required
              placeholder="Min. 6 characters"
              leftIcon={Lock}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
            <Input
              label="Date of Birth (18+ Required)"
              name="dateOfBirth"
              type="date"
              required
              leftIcon={Calendar}
              max={new Date().toISOString().split('T')[0]}
              error={isUnderage ? `Age is ${age}. Must be 18+ to register.` : undefined}
              helper={!isUnderage && age !== null ? `Verified age: ${age} years` : 'Required for Australian trade compliance'}
              value={form.dateOfBirth}
              onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
            />
          </div>

          <Input
            label="Phone Number"
            name="phone"
            placeholder="0412 345 678"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />

          <label className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-800 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isTradeRequest}
              onChange={(e) => setForm({ ...form, isTradeRequest: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-sky-600"
            />
            Apply for Licensed Trade Pricing Account (ABN required)
          </label>

          {form.isTradeRequest && (
            <div className="grid grid-cols-1 gap-4 rounded-2xl border border-amber-200 bg-amber-50/50 p-4 sm:grid-cols-2">
              <Input
                label="Business / Company Name"
                name="company"
                leftIcon={Building2}
                placeholder="Western Sydney HVAC Pty Ltd"
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
              />
              <Input
                label="Australian Business Number (ABN)"
                name="abn"
                leftIcon={FileText}
                placeholder="51 824 753 556"
                value={form.abn}
                onChange={(e) => setForm({ ...form, abn: e.target.value })}
              />
              <Input
                label="ARCtick Licence (Optional)"
                name="arcLicence"
                placeholder="AU12345"
                containerClassName="sm:col-span-2"
                helper="Required for refrigerant-handling compressors & regulated spares."
                value={form.arcLicence}
                onChange={(e) => setForm({ ...form, arcLicence: e.target.value })}
              />
            </div>
          )}

          {/* Mandatory Guidelines & Age Compliance Checkbox */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <label className="flex items-start gap-3 text-xs leading-relaxed text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.acceptedGuidelines}
                onChange={(e) =>
                  setForm({ ...form, acceptedGuidelines: e.target.checked })
                }
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-sky-600"
              />
              <span>
                I confirm I am <strong>18 years or older</strong> and agree to the{' '}
                <button
                  type="button"
                  onClick={() => setGuidelinesOpen(true)}
                  className="font-semibold text-sky-700 underline hover:text-sky-800 cursor-pointer"
                >
                  AirVault Trade, Safety &amp; Anti-Abuse Guidelines
                </button>{' '}
                (including ARCtick compliance, accurate ABN details, and fair-use API rules).
              </span>
            </label>
          </div>

          <Button
            type="submit"
            fullWidth
            size="lg"
            loading={loading}
            disabled={isUnderage}
          >
            Create Protected Account
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-sky-600 hover:text-sky-700">
            Sign in
          </Link>
        </p>
      </div>

      <Modal
        isOpen={guidelinesOpen}
        onClose={() => setGuidelinesOpen(false)}
        title="AirVault Trade, Safety & Usage Guidelines"
        subtitle="Advanced Air Parts Pty Ltd — Guildford, NSW 2161"
        footer={
          <Button
            onClick={() => {
              setForm((prev) => ({ ...prev, acceptedGuidelines: true }));
              setGuidelinesOpen(false);
            }}
          >
            I Agree &amp; Close
          </Button>
        }
      >
        <ul className="space-y-3 text-sm leading-relaxed text-slate-600">
          <li>
            <strong className="text-slate-900">1. Age Requirement (18+):</strong> All AirVault
            account holders must be at least 18 years of age to order commercial electrical and
            HVAC-R spare parts.
          </li>
          <li>
            <strong className="text-slate-900">2. ARCtick &amp; Licensing Compliance:</strong>{' '}
            Regulated compressors and refrigerant-handling parts must only be installed by
            appropriately licensed Australian technicians.
          </li>
          <li>
            <strong className="text-slate-900">3. Honest Trade Accounts:</strong> One unique
            account per individual/name. Duplicate accounts, false ABNs, or automated scraping
            will be suspended.
          </li>
          <li>
            <strong className="text-slate-900">4. Security &amp; Fair Use:</strong> Rapid
            duplicate requests, price tampering, and unauthorized probes are blocked and logged.
          </li>
          <li>
            <strong className="text-slate-900">5. GST &amp; Freight:</strong> All orders ship via
            Australia Post / StarTrack or Guildford Counter Pickup with ATO-compliant GST invoices.
          </li>
        </ul>
      </Modal>
    </div>
  );
}
