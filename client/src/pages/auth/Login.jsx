import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '@/hooks/useAuth';

const getRememberedEmail = () => {
  try {
    return localStorage.getItem('bustrack_remembered_email') || '';
  } catch {
    return '';
  }
};

const getErrorMessage = (error) => {
  console.log('Error:', error);

  const status = error?.response?.status;

  const backendMessage =
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message;

  if (status === 401 || status === 403) {
    return 'Invalid email or password. Please try again.';
  }
  if (status === 429) {
    return 'Too many login attempts. Please try again later.';
  }
  if (status >= 500) {
    return 'Server error. Please try again later.';
  }
  if (!error?.response && error?.code === 'ERR_NETWORK') {
    return 'Unable to connect to the server. Check your internet connection.';
  }

  return backendMessage || 'Unable to sign in. Please try again.';
};

export default function Login() {
  const { login } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      email: getRememberedEmail(),
      password: '',
      remember: Boolean(getRememberedEmail()),
    },
  });

  const emailField = register('email', {
    required: 'Email is required',
    pattern: {
      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      message: 'Please enter a valid email address',
    },
  });

  const passwordField = register('password', {
    required: 'Password is required',
  });

  const rememberField = register('remember');

  const onSubmit = async (formData) => {
    setServerError('');

    try {
      const result = await login({
        email: formData.email.trim(),
        password: formData.password,
      });

      if (
        result === false ||
        result?.success === false ||
        result?.data?.success === false
      ) {
        throw new Error(
          result?.message ||
            result?.data?.message ||
            'Invalid email or password.'
        );
      }

      try {
        if (formData.remember) {
          localStorage.setItem(
            'bustrack_remembered_email',
            formData.email.trim()
          );
        } else {
          localStorage.removeItem('bustrack_remembered_email');
        }
      } catch {
        // ignore storage errors
      }
    } catch (error) {
      setServerError(getErrorMessage(error));
    }
  };

  const apiUrl = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

  return (
    <div className="flex min-h-[100dvh] w-full flex-col bg-[#FAFAF9] text-[#0f172a] lg:grid lg:grid-cols-2 lg:overflow-hidden">

      {/* LEFT — Desktop-only intro */}
      <aside className="relative hidden flex-col justify-between bg-[#fffff] px-12 py-10 text-black lg:flex">
        <Link to="/" className="text-lg font-bold tracking-tight">
          BusTrack
        </Link>

        <div>
          <h2 className="max-w-[420px] text-[40px] font-semibold leading-[1.1] tracking-[-0.03em]">
            Every child's journey, in view.
          </h2>
          <p className="mt-4 max-w-[400px] text-base leading-7 text-white/150">
            Track buses, mark attendance with QR, and keep parents informed.
          </p>
        </div>

        <p className="text-xs text-white/60">
          © {new Date().getFullYear()} BusTrack
        </p>
      </aside>

      {/* RIGHT — Form */}
      <main className="flex flex-1 flex-col px-6 py-6 sm:px-10 lg:px-16 lg:py-8">
        {/* Header (mobile only) */}
        <header className="flex items-center justify-between lg:hidden">
          <Link to="/" className="text-lg font-bold tracking-tight">
            BusTrack
          </Link>
          <a
            href="#help"
            className="text-sm text-[#64748b] transition-colors hover:text-[#0f766e]"
          >
            Need help?
          </a>
        </header>

        {/* Form container */}
        <div className="flex flex-1 items-center justify-center py-6 lg:py-0">
          <div className="w-full max-w-[380px]">
            <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.02em] sm:text-[32px]">
              Sign in
            </h1>
            <p className="mt-1.5 text-sm text-[#64748b]">
              Welcome back. Enter your details to continue.
            </p>

            {serverError && (
              <div
                role="alert"
                className="mt-3 rounded-md bg-red-50 px-3 py-2 text-xs text-red-700"
              >
                {serverError}
              </div>
            )}

            <form
              onSubmit={handleSubmit(onSubmit)}
              className="mt-6 space-y-5"
              noValidate
            >
              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#64748b]"
                >
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@school.com"
                  aria-invalid={Boolean(errors.email)}
                  {...emailField}
                  onChange={(event) => {
                    emailField.onChange(event);
                    setServerError('');
                  }}
                  className={`h-10 w-full border-b bg-transparent text-sm outline-none transition-colors placeholder:text-[#a1a9b8] focus:border-[#0f766e] ${
                    errors.email
                      ? 'border-red-500'
                      : 'border-[#d5dbe3]'
                  }`}
                />
                {errors.email && (
                  <p className="mt-1 text-[11px] text-red-600">
                    {errors.email.message}
                  </p>
                )}
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#64748b]"
                >
                  Password
                </label>
                <div
                  className={`flex h-10 items-center border-b transition-colors focus-within:border-[#0f766e] ${
                    errors.password
                      ? 'border-red-500'
                      : 'border-[#d5dbe3]'
                  }`}
                >
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    aria-invalid={Boolean(errors.password)}
                    {...passwordField}
                    onChange={(event) => {
                      passwordField.onChange(event);
                      setServerError('');
                    }}
                    className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[#a1a9b8]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((c) => !c)}
                    className="ml-3 text-[11px] font-semibold uppercase tracking-wider text-[#0f766e] hover:text-[#0c5f58]"
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1 text-[11px] text-red-600">
                    {errors.password.message}
                  </p>
                )}
              </div>

              {/* Remember + Forgot */}
              <div className="flex items-center justify-between text-xs">
                <label className="flex cursor-pointer items-center gap-2 text-[#64748b]">
                  <input
                    type="checkbox"
                    {...rememberField}
                    className="h-3.5 w-3.5 cursor-pointer accent-[#0f766e]"
                  />
                  Remember me
                </label>
                <a
                  href="#forgot"
                  className="font-medium text-[#0f766e] hover:text-[#0c5f58]"
                >
                  Forgot password?
                </a>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex h-11 w-full items-center justify-center rounded-full bg-[#ea5a0c] text-sm font-semibold text-white transition-colors hover:bg-[#d14f0a] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? (
                  <span className="flex items-center gap-2">
                    <svg
                      className="h-4 w-4 animate-spin"
                      viewBox="0 0 24 24"
                      fill="none"
                    >
                      <circle
                        cx="12"
                        cy="12"
                        r="9"
                        stroke="currentColor"
                        strokeWidth="3"
                        className="opacity-25"
                      />
                      <path
                        d="M21 12a9 9 0 0 0-9-9"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                    </svg>
                    Signing in...
                  </span>
                ) : (
                  'Sign in'
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="my-5 flex items-center gap-3 text-[11px] font-medium uppercase tracking-wider text-[#a1a9b8]">
              <span className="h-px flex-1 bg-[#e5e9ef]" />
              or
              <span className="h-px flex-1 bg-[#e5e9ef]" />
            </div>

            {/* Google sign in */}
            <a
              href={`${apiUrl}/auth/google`}
              className="flex h-11 w-full items-center justify-center gap-2.5 rounded-full border border-[#d5dbe3] text-sm font-medium transition-colors hover:bg-[#f8fafc]"
            >
              <svg viewBox="0 0 48 48" className="h-4 w-4" aria-hidden="true">
                <path
                  fill="#EA4335"
                  d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"
                />
                <path
                  fill="#4285F4"
                  d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.91c-.58 2.96-2.26 5.48-4.72 7.18l7.63 5.92c4.46-4.13 7.16-10.21 7.16-17.57Z"
                />
                <path
                  fill="#FBBC05"
                  d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.88.93 7.55 2.56 10.78l7.97-6.19Z"
                />
                <path
                  fill="#34A853"
                  d="M24 48c6.48 0 11.93-2.13 15.91-5.88l-7.63-5.92c-2.12 1.42-4.84 2.27-8.28 2.27-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"
                />
              </svg>
              Continue with Google
            </a>

            {/* Register link */}
            <p className="mt-5 text-center text-xs text-[#64748b]">
              New here?{' '}
              <Link
                to="/register"
                className="font-semibold text-[#0f766e] hover:text-[#0c5f58]"
              >
                Create an account
              </Link>
            </p>
          </div>
        </div>

        {/* Footer (mobile only) */}
        <footer className="pt-4 text-center text-[11px] text-[#a1a9b8] lg:hidden">
          © {new Date().getFullYear()} BusTrack
        </footer>
      </main>
    </div>
  );
}