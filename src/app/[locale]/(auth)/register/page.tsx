
'use client';

import { useState, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/routing';
import Link from 'next/link';
import { User, Mail, Lock, Eye, EyeOff, Building, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { fetchWithCsrf } from '@/lib/api';
import { toast } from 'sonner';
import zxcvbn from 'zxcvbn';

export default function RegisterPage() {
  const t = useTranslations('Auth');
  const router = useRouter();

  // Inputs
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // UI States
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [redirecting, setRedirecting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [errorMsg, setErrorMsg] = useState('');

  // Password strength calculation
  const strengthScore = useMemo(() => {
    if (!password) return -1;
    return zxcvbn(password).score;
  }, [password]);

  const strengthDetails = useMemo(() => {
    const labels = [
      t('passwordStrengthVeryWeak'),
      t('passwordStrengthWeak'),
      t('passwordStrengthFair'),
      t('passwordStrengthStrong'),
      t('passwordStrengthVeryStrong'),
    ];

    const colors = [
      'bg-red-500',
      'bg-orange-400',
      'bg-yellow-400',
      'bg-lime-400',
      'bg-green-500',
    ];

    if (strengthScore === -1) {
      return { label: t('passwordStrengthNone'), color: 'bg-muted' };
    }

    return {
      label: labels[strengthScore],
      color: colors[strengthScore],
    };
  }, [strengthScore, t]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    setLoading(true);
    setFieldErrors({});
    setErrorMsg('');
    let isRedirecting = false;

    try {
      const res = await fetchWithCsrf('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          first_name: firstName,
          last_name: lastName,
          email,
          company_name: companyName,
          password,
          password_confirmation: confirmPassword,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        isRedirecting = true;
        setRedirecting(true);

        toast.success(t('registerHeading'), {
          description: data.message || t('workspaceCreated'),
        });

        // Save token to local storage so user remains logged in
        if (data.token) {
          localStorage.setItem('token', data.token);
        }

        // Redirect straight to dashboard
        router.push('/dashboard');
      } else {
        if (res.status === 422 && data.errors) {
          setFieldErrors(data.errors);
        } else {
          setErrorMsg(data.error || t('registrationFailed'));
        }
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : t('networkErrorRegistration');
      setErrorMsg(msg);
    } finally {
      if (!isRedirecting) {
        setLoading(false);
      }
    }
  };

  if (redirecting) {
    return (
      <div className="fixed inset-0 bg-white/80 backdrop-blur-md z-50 flex flex-col items-center justify-center space-y-4 select-none pointer-events-auto">
        <div className="w-10 h-10 border-4 border-[#0A0A0A] border-t-transparent rounded-full animate-spin" />
        <p className="text-sm font-bold text-black tracking-tight animate-pulse">
          Redirecting to your workspace...
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-6 animate-fade-in">

        <div className="space-y-2">
          <h2 className="text-xl font-bold tracking-tight text-foreground">
            {t('registerHeading')}
          </h2>

          <p className="text-xs text-fg-secondary leading-relaxed">
            {t('registerSubheading')}
          </p>
        </div>

        {/* Error Banners */}
        {errorMsg && (
          <div className="flex items-start gap-2.5 p-3 rounded-lg bg-red-50 text-red-700 border border-red-100 text-xs">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <p>{errorMsg}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">

          {/* Name Fields */}
          <div className="grid grid-cols-2 gap-4">

            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-fg-secondary uppercase tracking-wider block">
                {t('firstName')}
              </label>

              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-fg-muted" />

                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder={t('firstNamePlaceholder')}
                  className="w-full text-xs h-10 pl-9 pr-3 bg-white border border-border rounded-lg focus:outline-none focus:border-foreground transition-card"
                />
              </div>

              {fieldErrors.first_name && (
                <p className="text-[10px] text-red-650 font-medium">
                  {fieldErrors.first_name[0]}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-fg-secondary uppercase tracking-wider block">
                {t('lastName')}
              </label>

              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-fg-muted" />

                <input
                  type="text"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder={t('lastNamePlaceholder')}
                  className="w-full text-xs h-10 pl-9 pr-3 bg-white border border-border rounded-lg focus:outline-none focus:border-foreground transition-card"
                />
              </div>

              {fieldErrors.last_name && (
                <p className="text-[10px] text-red-650 font-medium">
                  {fieldErrors.last_name[0]}
                </p>
              )}
            </div>

          </div>

          {/* Company Name */}
          <div className="space-y-1.5 font-sans">
            <label className="text-[11px] font-semibold text-fg-secondary uppercase tracking-wider block">
              {t('companyName')}
            </label>

            <div className="relative">
              <Building className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-fg-muted" />

              <input
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder={t('companyNamePlaceholder')}
                className="w-full text-xs h-10 pl-9 pr-3 bg-white border border-border rounded-lg focus:outline-none focus:border-foreground transition-card"
              />
            </div>

            {fieldErrors.company_name && (
              <p className="text-[10px] text-red-650 font-medium">
                {fieldErrors.company_name[0]}
              </p>
            )}
          </div>

          {/* Email Field */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold text-fg-secondary uppercase tracking-wider block">
              {t('email')}
            </label>

            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-fg-muted" />

              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t('emailPlaceholder')}
                className="w-full text-xs h-10 pl-9 pr-3 bg-white border border-border rounded-lg focus:outline-none focus:border-foreground transition-card"
              />
            </div>

            {fieldErrors.email && (
              <p className="text-[10px] text-red-650 font-medium">
                {fieldErrors.email[0]}
              </p>
            )}
          </div>

          {/* Password Field */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold text-fg-secondary uppercase tracking-wider block">
              {t('password')}
            </label>

            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-fg-muted" />

              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t('passwordPlaceholder')}
                className="w-full text-xs h-10 pl-9 pr-10 bg-white border border-border rounded-lg focus:outline-none focus:border-foreground transition-card"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-fg-muted hover:text-foreground"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>

            {fieldErrors.password && (
              <p className="text-[10px] text-red-650 font-medium">
                {fieldErrors.password[0]}
              </p>
            )}

            {/* Password Strength Indicator */}
            {password && (
              <div className="mt-2 space-y-1.5">
                <div className="flex gap-1.5">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                        i <= strengthScore ? strengthDetails.color : 'bg-bg-badge'
                      }`}
                    />
                  ))}
                </div>

                <p className="text-[10px] text-fg-secondary">
                  {t('passwordStrength')}:{' '}
                  <span className="font-semibold text-foreground">
                    {strengthDetails.label}
                  </span>
                </p>
              </div>
            )}
          </div>

          {/* Confirm Password */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold text-fg-secondary uppercase tracking-wider block">
              {t('confirmPassword')}
            </label>

            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-fg-muted" />

              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder={t('passwordPlaceholder')}
                className="w-full text-xs h-10 pl-9 pr-10 bg-white border border-border rounded-lg focus:outline-none focus:border-foreground transition-card"
              />
            </div>
          </div>

          {/* Submit */}
          <Button
            type="submit"
            disabled={loading}
            className="w-full h-10 bg-zinc-955 hover:bg-zinc-900 text-white rounded-[6px] text-xs font-semibold shadow-3xs transition-all cursor-pointer mt-2"
          >
            {loading ? t('registering') : t('register')}
          </Button>

        </form>

        {/* Redirect Login */}
        <div className="text-center text-xs text-fg-secondary">
          {t('haveAccount')}{' '}

          <Link
            href="/login"
            className="font-semibold text-emerald-700 hover:underline transition-button"
          >
            {t('login')}
          </Link>
        </div>

      </div>

      {/* Sticky Floating WhatsApp Button */}
      <a
        href="https://wa.me/8801608506640"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with us on WhatsApp"
        className="fixed bottom-6 right-6 z-[9999] flex items-center justify-center w-14 h-14 rounded-full bg-[#25D366] text-white shadow-xl hover:bg-[#20BA5A] hover:scale-110 transition-all duration-300 group"
      >
        {/* WhatsApp SVG Icon */}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="w-8 h-8"
          aria-hidden="true"
        >
          <path d="M20.52 3.48A11.87 11.87 0 0 0 12.06 0C5.5 0 .15 5.34.15 11.9c0 2.1.55 4.16 1.6 5.97L0 24l6.3-1.65a11.9 11.9 0 0 0 5.76 1.47h.01c6.56 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.45-8.44ZM12.07 21.8h-.01a9.88 9.88 0 0 1-5.03-1.37l-.36-.21-3.74.98 1-3.65-.23-.38a9.86 9.86 0 0 1-1.52-5.27c0-5.46 4.45-9.91 9.92-9.91 2.65 0 5.14 1.03 7.01 2.91a9.85 9.85 0 0 1 2.9 7.02c0 5.46-4.45 9.9-9.94 9.9Zm5.44-7.42c-.3-.15-1.77-.87-2.05-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.95 1.17-.17.2-.35.22-.65.07-.3-.15-1.27-.47-2.42-1.5-.9-.8-1.5-1.78-1.68-2.08-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.8.37-.27.3-1.05 1.02-1.05 2.5 0 1.47 1.07 2.9 1.22 3.1.15.2 2.1 3.2 5.08 4.49.71.3 1.27.49 1.7.63.71.23 1.36.2 1.87.12.57-.08 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.07-.13-.27-.2-.57-.35Z" />
        </svg>

        {/* Hover Tooltip */}
        <span className="absolute right-16 whitespace-nowrap rounded-lg bg-white px-3 py-2 text-xs font-bold text-zinc-800 shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300">
          Chat with us
        </span>
      </a>
    </>
  );
}
