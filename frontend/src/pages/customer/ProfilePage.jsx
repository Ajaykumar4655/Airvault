import { ShieldCheck, Building2, Mail, Award } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import Breadcrumb from '../../components/common/Breadcrumb';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';

export default function ProfilePage() {
  const { user, isTrade, isAdmin, switchDemoRole, logout } = useAuth();

  return (
    <div className="container-page py-8">
      <Breadcrumb items={[{ label: 'My Account' }]} />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="card-surface p-6 lg:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">
                {user?.name || 'Guest Contractor'}
              </h1>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
                <Mail className="h-4 w-4" />
                {user?.email || 'Not signed in'}
              </p>
            </div>
            <div className="flex gap-2">
              {isAdmin && <Badge tone="indigo">Admin Staff</Badge>}
              {isTrade && <Badge tone="amber">Trade Approved</Badge>}
            </div>
          </div>

          <dl className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-100 pt-6 sm:grid-cols-2">
            <div className="rounded-xl bg-slate-50 p-4">
              <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase text-slate-500">
                <Building2 className="h-3.5 w-3.5" /> Company
              </dt>
              <dd className="mt-1 font-bold text-slate-900">
                {user?.company || 'Add business details'}
              </dd>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase text-slate-500">
                <ShieldCheck className="h-3.5 w-3.5" /> ABN
              </dt>
              <dd className="mt-1 font-mono font-bold text-slate-900">
                {user?.abn || 'Not provided'}
              </dd>
            </div>
            <div className="rounded-xl bg-slate-50 p-4 sm:col-span-2">
              <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase text-slate-500">
                <Award className="h-3.5 w-3.5" /> ARCtick Licence
              </dt>
              <dd className="mt-1 font-mono font-bold text-slate-900">
                {user?.arcLicence || 'Pending verification'}
              </dd>
            </div>
          </dl>
        </div>

        <div className="card-surface p-6">
          <h2 className="text-base font-bold text-slate-900">Session Controls</h2>
          <p className="mt-1 text-xs text-slate-500">
            Quickly preview different AirVault account tiers during development.
          </p>
          <div className="mt-4 flex flex-col gap-2">
            <Button variant="trade" onClick={() => switchDemoRole('trade')}>
              Switch to Trade Buyer Demo
            </Button>
            <Button variant="secondary" onClick={() => switchDemoRole('admin')}>
              Switch to Admin Staff Demo
            </Button>
            {user && (
              <Button variant="outline" onClick={logout}>
                Sign Out
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
