import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { Bus, ArrowLeft, CheckCircle2 } from 'lucide-react';
import api from '@/lib/api';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';

export default function ForgotPassword() {
  const [sent, setSent] = useState(false);
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    getValues,
  } = useForm();

  const onSubmit = async ({ email }) => {
    setServerError('');
    try {
      await api.post('/auth/forgot-password', { email });
      setSent(true);
    } catch (err) {
      setServerError(err.message || 'Something went wrong');
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-bg">
      <div className="hidden lg:flex flex-col justify-between p-12 bg-primary-700 text-white">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-lg bg-white/15 grid place-items-center">
            <Bus className="w-5 h-5" />
          </div>
          <span className="font-display font-semibold text-lg">BusTrack</span>
        </div>
        <div>
          <h1 className="text-4xl font-display font-semibold leading-tight">
            Forgot your<br />password?
          </h1>
          <p className="mt-4 text-primary-100 max-w-md">
            No worries — enter your email and we'll send you a secure reset link.
          </p>
        </div>
        <p className="text-sm text-primary-200">© {new Date().getFullYear()} BusTrack</p>
      </div>

      <div className="flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="w-full max-w-sm"
        >
          <Link to="/login" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink mb-6">
            <ArrowLeft className="w-4 h-4" /> Back to sign in
          </Link>

          {sent ? (
            <div className="text-center">
              <div className="w-14 h-14 rounded-2xl bg-success/10 grid place-items-center mx-auto mb-4">
                <CheckCircle2 className="w-7 h-7 text-success" />
              </div>
              <h2 className="text-xl font-semibold font-display">Check your inbox</h2>
              <p className="mt-2 text-sm text-muted">
                We sent a reset link to <span className="font-medium text-ink">{getValues('email')}</span>.
                The link expires in 30 minutes.
              </p>
              <Button variant="secondary" className="mt-6 w-full" onClick={() => setSent(false)}>
                Didn't receive it? Try again
              </Button>
            </div>
          ) : (
            <>
              <h2 className="text-2xl font-semibold font-display">Reset password</h2>
              <p className="mt-1 text-sm text-muted">
                Enter the email associated with your account.
              </p>

              <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-4">
                <Input
                  label="Email"
                  type="email"
                  placeholder="you@example.com"
                  {...register('email', { required: 'Email is required' })}
                  error={errors.email?.message}
                />

                {serverError && (
                  <p className="text-sm text-danger bg-danger/10 px-3 py-2 rounded-input">{serverError}</p>
                )}

                <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? 'Sending…' : 'Send reset link'}
                </Button>
              </form>
            </>
          )}
        </motion.div>
      </div>
    </div>
  );
}