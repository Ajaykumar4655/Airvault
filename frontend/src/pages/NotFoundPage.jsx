import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';
import Button from '../components/common/Button';

export default function NotFoundPage() {
  return (
    <div className="container-page flex min-h-[65vh] flex-col items-center justify-center py-16 text-center">
      <p className="text-sm font-bold uppercase tracking-widest text-sky-600">Error 404</p>
      <h1 className="mt-2 text-3xl font-black text-slate-900 sm:text-4xl">Page not found</h1>
      <p className="mt-2 max-w-md text-sm text-slate-500">
        The HVAC part or portal page you requested doesn&apos;t exist on AirVault.
      </p>
      <Link to="/" className="mt-6">
        <Button leftIcon={Home}>Back to Home</Button>
      </Link>
    </div>
  );
}
