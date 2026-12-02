import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import api from '@/lib/api';

const STEPS = [
  { label: 'Name', field: 'name' },
  { label: 'Email', field: 'email' },
  { label: 'Phone', field: 'phone' },
  { label: 'Role', field: 'role' },
  { label: 'School', field: 'schoolCode' },
  { label: 'Password', field: 'password' },
];

const getErrorMessage = (error) => {
  const status = error?.response?.status;

  const message =
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message;

  if (status === 409) {
    return message || 'An account with this email already exists.';
  }
  if (status === 422 || status === 400) {
    return message || 'Please check your registration details.';
  }
  if (status === 429) {
    return 'Too many attempts. Please try again later.';
  }
  if (status >= 500) {
    return 'Server error. Please try again later.';
  }
  if (
    !error?.response &&
    (error?.code === 'ERR_NETWORK' ||
      error?.message?.toLowerCase().includes('network'))
  ) {
    return 'Unable to connect to the server. Check your internet connection.';
  }

  return message || 'Registration failed. Please try again.';
};

export default function Register() {
  const navigate = useNavigate();

  const [currentStep, setCurrentStep] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');
  const [completed, setCompleted] = useState(false);

  const {
    register,
    handleSubmit,
    trigger,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    mode: 'onTouched',
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      role: 'PARENT',
      schoolCode: '',
      password: '',
    },
  });

  const selectedRole = watch('role');
  const progress = completed ? 100 : (currentStep / STEPS.length) * 100;

  const handleContinue = async () => {
    setServerError('');
    const currentField = STEPS[currentStep].field;

    if (currentField !== 'phone') {
      const isValid = await trigger(currentField);
      if (!isValid) return;
    }

    if (currentStep < STEPS.length - 1) {
      setCurrentStep((p) => p + 1);
      return;
    }

    handleSubmit(onSubmit)();
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setServerError('');
      setCurrentStep((p) => p - 1);
    }
  };

  const onSubmit = async (values) => {
    setServerError('');

    const payload = {
      name: values.name.trim(),
      email: values.email.trim(),
      phone: values.phone.trim(),
      role: values.role,
      schoolCode: values.schoolCode.trim(),
      password: values.password,
    };

    try {
      const response = await api.post('/auth/register', payload);

      if (
        response?.data?.success === false ||
        response?.data?.status === 'error'
      ) {
        throw new Error(response?.data?.message || 'Registration failed.');
      }

      toast.success('Account created successfully.');
      setCompleted(true);
      setServerError('');
    } catch (error) {
      console.error('Registration error:', error);
      const message = getErrorMessage(error);
      setServerError(message);
      toast.error(message);
    }
  };

  const handleSignIn = () => navigate('/login');

  const inputClass = (hasError = false) =>
    `h-10 w-full border-b bg-transparent text-sm outline-none transition-colors placeholder:text-[#a1a9b8] focus:border-[#0f766e] ${
      hasError ? 'border-red-500' : 'border-[#d5dbe3]'
    }`;

  const errorClass = 'mt-1 text-[11px] text-red-600';

  const helpClass = 'mt-1 text-xs text-[#78716c]';

  const stepRegistration = register('name', {
    required: 'Please enter your name.',
    minLength: { value: 2, message: 'Name must contain at least 2 characters.' },
  });

  const emailRegistration = register('email', {
    required: 'Please enter your email address.',
    pattern: {
      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      message: 'Enter a valid email address.',
    },
  });

  const phoneRegistration = register('phone');

  const schoolRegistration = register('schoolCode', {
    required: 'Enter your school code.',
  });

  const passwordRegistration = register('password', {
    required: 'Password is required.',
    minLength: { value: 8, message: 'Use at least 8 characters.' },
  });

  return (
    <div className="flex min-h-[100dvh] w-full flex-col bg-[#FAFAF9] text-[#0f172a] lg:grid lg:grid-cols-2 lg:overflow-hidden">

      {/* LEFT — Desktop-only intro */}
      <aside className="relative hidden flex-col justify-between  px-12 py-10 text-[black] lg:flex">
        <Link to="/" className="text-lg font-bold tracking-tight">
          BusTrack
        </Link>

        <div>
          <h2 className="max-w-[420px] text-[40px]  font-semibold leading-[1.1] tracking-[-0.03em]">
            Join BusTrack today.
          </h2>
          <p className="mt-4 max-w-[400px] text-base leading-7 text-white/150">
            Create your account to track buses, mark attendance, and stay
            connected.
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
          {!completed ? (
            <span className="text-xs tabular-nums text-[#78716c]">
              Step {currentStep + 1} of {STEPS.length}
            </span>
          ) : (
            <span className="text-xs text-[#0f766e]">Completed</span>
          )}
        </header>

        {/* Mobile progress */}
        <div className="mt-3 h-[2px] overflow-hidden rounded-full bg-[#e7e5e4] lg:hidden">
          <div
            className="h-full rounded-full bg-[#0f766e] transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Form container */}
        <div className="flex flex-1 items-center justify-center py-6 lg:py-0">
          <div className="w-full max-w-[380px]">

            {/* Desktop steps indicator */}
            <div className="mb-6 hidden gap-1.5 lg:flex">
              {STEPS.map((step, index) => {
                const isCurrent = currentStep === index && !completed;
                const isDone = index < currentStep || completed;
                return (
                  <div
                    key={step.label}
                    className={`h-1 flex-1 rounded-full transition-colors ${
                      isCurrent
                        ? 'bg-[#0f766e]'
                        : isDone
                          ? 'bg-[#0f766e]/40'
                          : 'bg-[#e7e5e4]'
                    }`}
                  />
                );
              })}
            </div>

            {!completed ? (
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  handleContinue();
                }}
                noValidate
              >
                {/* Step 1: Name */}
                {currentStep === 0 && (
                  <section>
                    <h1 className="text-[26px] font-semibold leading-tight tracking-[-0.02em]">
                      What's your name?
                    </h1>
                    <div className="mt-5">
                      <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#64748b]">
                        Full name
                      </label>
                      <input
                        type="text"
                        autoComplete="name"
                        placeholder="Aarav Sharma"
                        aria-invalid={Boolean(errors.name)}
                        {...stepRegistration}
                        className={inputClass(Boolean(errors.name))}
                        autoFocus
                      />
                      {errors.name && (
                        <p className={errorClass}>{errors.name.message}</p>
                      )}
                    </div>
                  </section>
                )}

                {/* Step 2: Email */}
                {currentStep === 1 && (
                  <section>
                    <h1 className="text-[26px] font-semibold leading-tight tracking-[-0.02em]">
                      What's your email?
                    </h1>
                    <div className="mt-5">
                      <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#64748b]">
                        Email
                      </label>
                      <input
                        type="email"
                        autoComplete="email"
                        placeholder="you@example.com"
                        aria-invalid={Boolean(errors.email)}
                        {...emailRegistration}
                        className={inputClass(Boolean(errors.email))}
                        autoFocus
                      />
                      {errors.email && (
                        <p className={errorClass}>{errors.email.message}</p>
                      )}
                    </div>
                  </section>
                )}

                {/* Step 3: Phone */}
                {currentStep === 2 && (
                  <section>
                    <h1 className="text-[26px] font-semibold leading-tight tracking-[-0.02em]">
                      Phone number?
                    </h1>
                    <p className={helpClass}>Optional. You can add it later.</p>
                    <div className="mt-4">
                      <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#64748b]">
                        Phone
                      </label>
                      <input
                        type="tel"
                        autoComplete="tel"
                        placeholder="+91 90000 00000"
                        {...phoneRegistration}
                        className={inputClass()}
                        autoFocus
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setCurrentStep(3);
                        setServerError('');
                      }}
                      className="mt-3 text-xs text-[#78716c] underline underline-offset-2 hover:text-[#0f766e]"
                    >
                      Skip for now
                    </button>
                  </section>
                )}

                {/* Step 4: Role */}
                {currentStep === 3 && (
                  <section>
                    <h1 className="text-[26px] font-semibold leading-tight tracking-[-0.02em]">
                      How will you use BusTrack?
                    </h1>

                    <div className="mt-5 grid grid-cols-2 gap-3">
                      <div>
                        <input
                          type="radio"
                          id="role-parent"
                          value="PARENT"
                          {...register('role')}
                          className="peer sr-only"
                        />
                        <label
                          htmlFor="role-parent"
                          className={`flex min-h-[88px] cursor-pointer flex-col justify-center gap-1 rounded-xl border p-4 transition-all ${
                            selectedRole === 'PARENT'
                              ? 'border-[#0f766e] bg-[#ecf6f4] shadow-sm'
                              : 'border-[#e7e5e4] bg-white hover:border-[#0f766e]/50'
                          } peer-focus-visible:ring-4 peer-focus-visible:ring-[#0f766e]/20`}
                        >
                          <strong className="text-sm font-semibold">
                            Parent
                          </strong>
                          <small className="text-[11px] text-[#78716c]">
                            Follow your child's trips
                          </small>
                        </label>
                      </div>

                      <div>
                        <input
                          type="radio"
                          id="role-driver"
                          value="DRIVER"
                          {...register('role')}
                          className="peer sr-only"
                        />
                        <label
                          htmlFor="role-driver"
                          className={`flex min-h-[88px] cursor-pointer flex-col justify-center gap-1 rounded-xl border p-4 transition-all ${
                            selectedRole === 'DRIVER'
                              ? 'border-[#0f766e] bg-[#ecf6f4] shadow-sm'
                              : 'border-[#e7e5e4] bg-white hover:border-[#0f766e]/50'
                          } peer-focus-visible:ring-4 peer-focus-visible:ring-[#0f766e]/20`}
                        >
                          <strong className="text-sm font-semibold">
                            Driver
                          </strong>
                          <small className="text-[11px] text-[#78716c]">
                            Run trips and boarding
                          </small>
                        </label>
                      </div>
                    </div>
                  </section>
                )}

                {/* Step 5: School code */}
                {currentStep === 4 && (
                  <section>
                    <h1 className="text-[26px] font-semibold leading-tight tracking-[-0.02em]">
                      Your school code?
                    </h1>
                    <p className={helpClass}>
                      Ask your school administrator if you don't have it.
                    </p>
                    <div className="mt-4">
                      <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#64748b]">
                        School code
                      </label>
                      <input
                        type="text"
                        autoComplete="off"
                        placeholder="e.g. GWPS"
                        aria-invalid={Boolean(errors.schoolCode)}
                        autoCapitalize="characters"
                        {...schoolRegistration}
                        className={inputClass(Boolean(errors.schoolCode))}
                        autoFocus
                      />
                      {errors.schoolCode && (
                        <p className={errorClass}>{errors.schoolCode.message}</p>
                      )}
                    </div>
                  </section>
                )}

                {/* Step 6: Password */}
                {currentStep === 5 && (
                  <section>
                    <h1 className="text-[26px] font-semibold leading-tight tracking-[-0.02em]">
                      Create a password
                    </h1>
                    <p className={helpClass}>At least 8 characters.</p>
                    <div className="mt-4">
                      <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#64748b]">
                        Password
                      </label>
                      <div
                        className={`flex h-10 items-center border-b transition-colors focus-within:border-[#0f766e] ${
                          errors.password ? 'border-red-500' : 'border-[#d5dbe3]'
                        }`}
                      >
                        <input
                          type={showPassword ? 'text' : 'password'}
                          autoComplete="new-password"
                          placeholder="Password"
                          aria-invalid={Boolean(errors.password)}
                          {...passwordRegistration}
                          className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[#a1a9b8]"
                          autoFocus
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((p) => !p)}
                          className="ml-3 text-[11px] font-semibold uppercase tracking-wider text-[#0f766e] hover:text-[#0c5f58]"
                        >
                          {showPassword ? 'Hide' : 'Show'}
                        </button>
                      </div>
                      {errors.password && (
                        <p className={errorClass}>{errors.password.message}</p>
                      )}
                    </div>
                  </section>
                )}

                {/* API error */}
                {serverError && (
                  <div
                    role="alert"
                    className="mt-4 rounded-md bg-red-50 px-3 py-2 text-xs text-red-700"
                  >
                    {serverError}
                  </div>
                )}

                {/* Navigation actions */}
                <div className="mt-6 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={handleBack}
                    disabled={currentStep === 0 || isSubmitting}
                    className={`h-10 px-2 text-sm font-medium text-black transition-colors hover:text-[#0f766e] ${
                      currentStep === 0 ? 'invisible' : ''
                    }`}
                  >
                    Back
                  </button>

                  <button
                    type="button"
                    onClick={handleContinue}
                    disabled={isSubmitting}
                    className="flex h-10 min-w-[120px] items-center justify-center gap-2 rounded-full bg-[#ea5a0ce2] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#ea5a0c] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isSubmitting ? (
                      <>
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
                        Creating...
                      </>
                    ) : currentStep === STEPS.length - 1 ? (
                      'Create account'
                    ) : (
                      'Continue'
                    )}
                  </button>
                </div>

                {/* Sign in link */}
                <p className="mt-5 text-center text-xs text-[#64748b]">
                  Already have an account?{' '}
                  <Link
                    to="/login"
                    className="font-semibold text-[#0f766e] hover:text-[#0c5f58]"
                  >
                    Sign in
                  </Link>
                </p>
              </form>
            ) : (
              <section aria-live="polite" className="flex flex-col">
                <div className="mb-4 grid h-12 w-12 place-items-center rounded-full bg-[#ecf6f4] text-[#0f766e]">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-6 w-6"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path
                      d="m5 12 4 4L19 6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>

                <h1 className="text-[26px] font-semibold leading-tight tracking-[-0.02em]">
                  You're all set.
                </h1>
                <p className={helpClass}>
                  Your account is ready. Sign in to continue.
                </p>

                <button
                  type="button"
                  onClick={handleSignIn}
                  className="mt-6 h-10 self-start rounded-full bg-[#0f766e] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#0c5f58]"
                >
                  Sign in
                </button>
              </section>
            )}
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