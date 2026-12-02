import { Link } from 'react-router-dom';
import Button from '@/components/ui/Button';

export default function NotFound() {
  return (
    <div className="min-h-screen grid place-items-center bg-bg">
      <div className="text-center">
        <p className="text-6xl font-display font-bold text-primary-600">404</p>
        <p className="mt-2 text-lg font-semibold">Page not found</p>
        <p className="mt-1 text-sm text-muted">The page you're looking for doesn't exist.</p>
        <Link to="/"><Button className="mt-6">Go home</Button></Link>
      </div>
    </div>
  );
}