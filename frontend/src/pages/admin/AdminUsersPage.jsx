import { useEffect, useState } from 'react';
import { CheckCircle2, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminService } from '../../services/shippingService';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';

const INITIAL_ACCOUNTS = [
  {
    _id: 'u1',
    name: 'Liam Carter',
    company: 'Western Sydney HVAC Pty Ltd',
    abn: '51 824 753 556',
    arcLicence: 'AU49218',
    email: 'liam@wshvac.com.au',
    isTradeApproved: true,
  },
  {
    _id: 'u2',
    name: 'Priya Nair',
    company: 'Parramatta Air Systems',
    abn: '64 118 442 901',
    arcLicence: 'AU51804',
    email: 'orders@parraair.com.au',
    isTradeApproved: false,
  },
  {
    _id: 'u3',
    name: 'Daniel Hughes',
    company: 'Greater West Coolrooms',
    abn: '29 773 102 884',
    arcLicence: 'AU44190',
    email: 'dan@gwcoolrooms.com.au',
    isTradeApproved: true,
  },
];

export default function AdminUsersPage() {
  const [accounts, setAccounts] = useState(INITIAL_ACCOUNTS);
  const [liveLoaded, setLiveLoaded] = useState(false);

  useEffect(() => {
    adminService
      .getUsers()
      .then((data) => {
        if (Array.isArray(data?.users) && data.users.length > 0) {
          setAccounts(data.users);
          setLiveLoaded(true);
        }
      })
      .catch(() => {});
  }, []);

  const toggleApproval = async (acc) => {
    const next = !acc.isTradeApproved;
    const isMongoId = /^[a-f0-9]{24}$/i.test(acc._id);
    try {
      if (isMongoId) {
        await adminService.approveTradeAccount(acc._id, next);
      }
      setAccounts((prev) =>
        prev.map((a) => (a._id === acc._id ? { ...a, isTradeApproved: next } : a))
      );
      toast.success(
        `${acc.company || acc.name} ${next ? 'approved for trade pricing' : 'moved to pending'}`
      );
    } catch {
      setAccounts((prev) =>
        prev.map((a) => (a._id === acc._id ? { ...a, isTradeApproved: next } : a))
      );
      toast.success(`${acc.company || acc.name} updated (preview mode)`);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Trade Accounts & ABN Verification</h1>
        <p className="text-sm text-slate-500">
          {liveLoaded
            ? 'Live MongoDB accounts loaded.'
            : 'Review contractor ABN & ARCtick credentials before enabling wholesale pricing tiers.'}
        </p>
      </div>

      <div className="card-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Contractor</th>
                <th className="px-5 py-3">ABN</th>
                <th className="px-5 py-3">ARCtick</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {accounts.map((acc) => (
                <tr key={acc._id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-slate-900">{acc.company || acc.name}</p>
                    <p className="text-xs text-slate-500">
                      {acc.name} • {acc.email}
                    </p>
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs text-slate-700">{acc.abn || '—'}</td>
                  <td className="px-5 py-3.5 font-mono text-xs text-sky-700">
                    {acc.arcLicence || '—'}
                  </td>
                  <td className="px-5 py-3.5">
                    {acc.isTradeApproved ? (
                      <Badge tone="emerald">
                        <CheckCircle2 className="h-3 w-3" />
                        Approved
                      </Badge>
                    ) : (
                      <Badge tone="amber">
                        <Clock className="h-3 w-3" />
                        Pending
                      </Badge>
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <Button
                      size="sm"
                      variant={acc.isTradeApproved ? 'outline' : 'primary'}
                      onClick={() => toggleApproval(acc)}
                    >
                      {acc.isTradeApproved ? 'Revoke' : 'Approve Trade'}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
