import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  ShieldCheck,
  Mail,
  Lock,
  Phone,
  ArrowRight,
  AlertCircle,
  Eye,
  EyeOff,
  KeyRound,
  RefreshCw,
  Edit2,
  CheckCircle2,
} from 'lucide-react';
import { useClientAuth } from '../../context/ClientAuthContext';
import { useToast } from '../../context/ToastContext';
import { authApi } from '../../api/auth.api';
import { validateEmail, validatePassword, validatePhone } from '../../utils/validation';
import { SEO } from '../../components/shared/SEO';

export const ClientLogin: React.FC = () => {
  // Mode selection: 'OTP' | 'PASSWORD'
  const [authMode, setAuthMode] = useState<'OTP' | 'PASSWORD'>('OTP');

  // OTP Flow States
  const [otpChannel, setOtpChannel] = useState<'MOBILE' | 'EMAIL'>('EMAIL');
  const [otpStep, setOtpStep] = useState<'IDENTIFIER' | 'CODE'>('IDENTIFIER');
  const [identifier, setIdentifier] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [challengeId, setChallengeId] = useState<string | null>(null);
  const [destinationMasked, setDestinationMasked] = useState<string>('');
  const [countdown, setCountdown] = useState<number>(0);
  const [isResending, setIsResending] = useState(false);

  // Password Flow States
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Validation & Error States
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [identifierError, setIdentifierError] = useState<string | null>(null);
  const [otpError, setOtpError] = useState<string | null>(null);
  const [touched, setTouched] = useState<{ email?: boolean; password?: boolean; identifier?: boolean }>({});

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { login, loginWithOtp } = useClientAuth();
  const { showSuccess } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const from = (location.state as any)?.from?.pathname || '/portal';

  // Timer countdown hook for OTP resend cooldown
  useEffect(() => {
    let timer: ReturnType<typeof setInterval>;
    if (countdown > 0) {
      timer = setInterval(() => {
        setCountdown((prev) => prev - 1);
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [countdown]);

  // Handle Identifier Validation
  const handleIdentifierChange = (val: string) => {
    setIdentifier(val);
    setErrorMessage(null);
    if (touched.identifier) {
      if (otpChannel === 'EMAIL') {
        const res = validateEmail(val);
        setIdentifierError(res.isValid ? null : res.error || null);
      } else {
        const res = validatePhone(val);
        setIdentifierError(res.isValid ? null : res.error || null);
      }
    }
  };

  const handleIdentifierBlur = () => {
    setTouched((prev) => ({ ...prev, identifier: true }));
    if (otpChannel === 'EMAIL') {
      const res = validateEmail(identifier);
      setIdentifierError(res.isValid ? null : res.error || null);
    } else {
      const res = validatePhone(identifier);
      setIdentifierError(res.isValid ? null : res.error || null);
    }
  };

  // Password Field Handlers
  const handleEmailChange = (val: string) => {
    setEmail(val);
    setErrorMessage(null);
    if (touched.email) {
      const res = validateEmail(val);
      setEmailError(res.isValid ? null : res.error || null);
    }
  };

  const handleEmailBlur = () => {
    setTouched((prev) => ({ ...prev, email: true }));
    const res = validateEmail(email);
    setEmailError(res.isValid ? null : res.error || null);
  };

  const handlePasswordChange = (val: string) => {
    setPassword(val);
    setErrorMessage(null);
    if (touched.password) {
      const res = validatePassword(val, false);
      setPasswordError(res.isValid ? null : res.error || null);
    }
  };

  const handlePasswordBlur = () => {
    setTouched((prev) => ({ ...prev, password: true }));
    const res = validatePassword(password, false);
    setPasswordError(res.isValid ? null : res.error || null);
  };

  // 1. Submit OTP Request (Step 1) -> Calls /api/v1/auth/otp/request
  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIdentifierError(null);

    setTouched((prev) => ({ ...prev, identifier: true }));
    let isValid = false;

    if (otpChannel === 'EMAIL') {
      const res = validateEmail(identifier);
      if (!res.isValid) {
        setIdentifierError(res.error || 'Please enter a valid email address');
        return;
      }
      isValid = true;
    } else {
      const res = validatePhone(identifier);
      if (!res.isValid) {
        setIdentifierError(res.error || 'Please enter a valid 10-digit mobile number');
        return;
      }
      isValid = true;
    }

    if (!isValid) return;

    setLoading(true);

    try {
      const res = await authApi.requestOtp({
        identifier: identifier.trim(),
        channel: otpChannel,
        purpose: 'LOGIN',
      });

      if (res.success && res.data) {
        setChallengeId(res.data.challengeId);
        setDestinationMasked(res.data.destinationMasked || identifier);
        setCountdown(res.data.resendCooldown || 30);
        setOtpStep('CODE');
        setOtpCode('');
        showSuccess(res.message || 'Verification code dispatched to your email.');
      } else {
        setErrorMessage(res.message || 'Unable to dispatch verification code. Please try again.');
      }
    } catch (err: any) {
      const status = err.response?.status;
      if (status === 429) {
        setErrorMessage('Too many OTP requests. Please wait a few minutes before trying again.');
      } else {
        setErrorMessage(
          err.response?.data?.message || err.message || 'Failed to send OTP. Please check your connection.'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  // 2. Verify OTP and Authenticate (Step 2) -> Calls /api/v1/auth/otp/verify
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setOtpError(null);

    if (!otpCode || otpCode.length < 4) {
      setOtpError('Please enter the 6-digit verification code.');
      return;
    }

    if (!challengeId) {
      setErrorMessage('Verification session expired. Please start over.');
      setOtpStep('IDENTIFIER');
      return;
    }

    setLoading(true);
    try {
      await loginWithOtp({
        challengeId,
        otp: otpCode.trim(),
      });

      showSuccess('Welcome back! Authentication successful.');
      navigate(from, { replace: true });
    } catch (err: any) {
      const status = err.response?.status;
      if (status === 400 || status === 401) {
        setErrorMessage(err.response?.data?.message || 'Invalid verification code. Please check and try again.');
      } else if (status === 429) {
        setErrorMessage('Too many attempts. This verification session has been locked.');
      } else {
        setErrorMessage(
          err.response?.data?.message || err.message || 'Verification failed. Please request a new code.'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  // 3. Resend OTP -> Calls /api/v1/auth/otp/resend
  const handleResendOtp = async () => {
    if (countdown > 0 || isResending || !challengeId) return;

    setIsResending(true);
    setErrorMessage(null);

    try {
      const res = await authApi.resendOtp({ challengeId });
      if (res.success) {
        setCountdown(res.data?.resendCooldown || 30);
        showSuccess('A fresh verification code has been dispatched.');
      } else {
        setErrorMessage(res.message || 'Failed to resend verification code.');
      }
    } catch (err: any) {
      setErrorMessage(
        err.response?.data?.message || err.message || 'Unable to resend OTP. Please wait before retrying.'
      );
    } finally {
      setIsResending(false);
    }
  };

  // 4. Password Login Submit
  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const emailRes = validateEmail(email);
    const passRes = validatePassword(password, false);

    setTouched({ email: true, password: true });
    setEmailError(emailRes.isValid ? null : emailRes.error || null);
    setPasswordError(passRes.isValid ? null : passRes.error || null);

    if (!emailRes.isValid || !passRes.isValid) {
      setErrorMessage('Please correct the highlighted errors before submitting.');
      return;
    }

    setLoading(true);

    try {
      await login({ email: email.trim(), password });
      showSuccess('Welcome back! Successfully authenticated.');
      navigate(from, { replace: true });
    } catch (err: any) {
      const status = err.response?.status;
      if (status === 401) {
        setErrorMessage('Incorrect email address or password. Please verify your credentials.');
      } else if (status === 429) {
        setErrorMessage('Too many login attempts. Please wait 15 minutes before trying again.');
      } else {
        setErrorMessage(
          err.response?.data?.message || err.message || 'Unable to connect to login service. Please try again.'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <SEO
        title="Client Portal Sign In | ANS Tax Consultancy"
        description="Secure client portal login for filing status, document uploads, and tax returns."
        canonicalPath="/portal/login"
        noindex={true}
      />
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link to="/" className="inline-flex items-center gap-2 mb-4 group">
          <div className="p-1.5 rounded-xl bg-white border border-amber-400/60 shadow-sm group-hover:scale-105 transition-transform">
            <img src="/logo.png" alt="ANS Logo" className="h-8 w-auto object-contain" />
          </div>
          <span className="text-xl font-extrabold text-slate-900 tracking-tight">
            ANS <span className="text-amber-600 font-bold">Tax Consultancy</span>
          </span>
        </Link>
        <h2 className="text-2xl font-black text-slate-900 tracking-tight">Client Portal Sign In</h2>
        <p className="text-xs text-slate-600 mt-1">
          Access your tax filings, financial returns, and compliance documents
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
        <div className="bg-white py-8 px-6 shadow-xl shadow-slate-200/60 rounded-3xl border border-slate-200/80 sm:px-10">
          
          {/* Main Auth Mode Switcher (OTP vs Password) */}
          <div className="flex rounded-2xl bg-slate-100 p-1 mb-6 border border-slate-200/60">
            <button
              type="button"
              onClick={() => {
                setAuthMode('OTP');
                setErrorMessage(null);
              }}
              className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                authMode === 'OTP'
                  ? 'bg-white text-slate-900 shadow-sm border border-slate-200/60 font-extrabold'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <KeyRound className="w-3.5 h-3.5 text-amber-600" />
              <span>Email OTP Fast Login</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('PASSWORD');
                setErrorMessage(null);
              }}
              className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                authMode === 'PASSWORD'
                  ? 'bg-white text-slate-900 shadow-sm border border-slate-200/60 font-extrabold'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Lock className="w-3.5 h-3.5 text-slate-500" />
              <span>Password Sign In</span>
            </button>
          </div>

          {/* Global Error Banner */}
          {errorMessage && (
            <div className="mb-5 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-start gap-2.5 animate-shake">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* ========================================================= */}
          {/* MODE 1: OTP FAST LOGIN (EMAIL OTP)                         */}
          {/* ========================================================= */}
          {authMode === 'OTP' && (
            <>
              {otpStep === 'IDENTIFIER' ? (
                <form onSubmit={handleRequestOtp} noValidate className="space-y-4 text-xs">
                  {/* Channel: Email OTP */}
                  <div>
                    <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-2">
                      Registered Email Address <span className="text-rose-500">*</span>
                    </label>

                    {/* 
                      NOTE: Mobile (SMS) OTP is commented out per requirement.
                      <div className="grid grid-cols-2 gap-2 mb-3">
                        <button
                          type="button"
                          onClick={() => {
                            setOtpChannel('MOBILE');
                            setIdentifier('');
                            setIdentifierError(null);
                          }}
                          className={`py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                            otpChannel === 'MOBILE'
                              ? 'bg-amber-50/70 border-amber-400 text-amber-900 font-bold'
                              : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          <Phone className="w-3.5 h-3.5 text-amber-600" />
                          <span>Mobile (SMS)</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOtpChannel('EMAIL');
                            setIdentifier('');
                            setIdentifierError(null);
                          }}
                          className={`py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                            otpChannel === 'EMAIL'
                              ? 'bg-amber-50/70 border-amber-400 text-amber-900 font-bold'
                              : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          <Mail className="w-3.5 h-3.5 text-amber-600" />
                          <span>Email OTP</span>
                        </button>
                      </div>
                    */}

                    {/* Email Input Field */}
                    <div className="relative">
                      <Mail
                        className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${
                          identifierError ? 'text-rose-500' : 'text-slate-400'
                        }`}
                      />
                      <input
                        type="email"
                        placeholder="name@company.com"
                        value={identifier}
                        onChange={(e) => handleIdentifierChange(e.target.value)}
                        onBlur={handleIdentifierBlur}
                        className={`w-full pl-10 pr-4 py-2.5 rounded-xl font-medium text-slate-900 placeholder-slate-400 focus:outline-none transition-all text-xs border ${
                          identifierError
                            ? 'bg-rose-50/40 border-rose-400 focus:ring-2 focus:ring-rose-300'
                            : 'bg-slate-50 border-slate-200 focus:ring-2 focus:ring-amber-500 focus:bg-white'
                        }`}
                      />
                    </div>
                    {identifierError && (
                      <p className="text-[11px] text-rose-600 font-semibold mt-1.5 flex items-center gap-1">
                        <span>•</span> {identifierError}
                      </p>
                    )}
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs tracking-wider uppercase shadow-md shadow-amber-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      {loading ? (
                        <span>Sending Code...</span>
                      ) : (
                        <>
                          <span>Send Verification Code</span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </div>
                </form>
              ) : (
                /* Step 2: Enter OTP Code */
                <form onSubmit={handleVerifyOtp} noValidate className="space-y-4 text-xs">
                  <div className="p-3.5 rounded-2xl bg-amber-50/60 border border-amber-200 text-slate-800 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                        Verification Code Sent
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setOtpStep('IDENTIFIER');
                          setErrorMessage(null);
                        }}
                        className="text-[11px] text-amber-700 hover:text-amber-900 font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Edit2 className="w-3 h-3" />
                        <span>Change</span>
                      </button>
                    </div>
                    <p className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{destinationMasked}</span>
                    </p>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                      Enter 6-Digit OTP Code <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <KeyRound
                        className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${
                          otpError ? 'text-rose-500' : 'text-slate-400'
                        }`}
                      />
                      <input
                        type="text"
                        maxLength={6}
                        autoFocus
                        placeholder="••••••"
                        value={otpCode}
                        onChange={(e) => {
                          setOtpCode(e.target.value.replace(/\D/g, ''));
                          setOtpError(null);
                        }}
                        className={`w-full pl-10 pr-4 py-3 rounded-xl font-mono text-center tracking-[0.4em] font-bold text-lg text-slate-900 placeholder-slate-300 focus:outline-none transition-all border ${
                          otpError
                            ? 'bg-rose-50/40 border-rose-400 focus:ring-2 focus:ring-rose-300'
                            : 'bg-slate-50 border-slate-200 focus:ring-2 focus:ring-amber-500 focus:bg-white'
                        }`}
                      />
                    </div>
                    {otpError && (
                      <p className="text-[11px] text-rose-600 font-semibold mt-1.5 flex items-center gap-1">
                        <span>•</span> {otpError}
                      </p>
                    )}
                  </div>

                  {/* Resend Action */}
                  <div className="flex items-center justify-between text-xs pt-1">
                    <span className="text-slate-500">Didn't receive code?</span>
                    {countdown > 0 ? (
                      <span className="text-slate-400 font-semibold text-[11px]">
                        Resend in <span className="text-amber-700 font-bold">{countdown}s</span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={handleResendOtp}
                        disabled={isResending}
                        className="text-amber-700 hover:text-amber-800 font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50 text-xs"
                      >
                        <RefreshCw className={`w-3 h-3 ${isResending ? 'animate-spin' : ''}`} />
                        <span>Resend OTP</span>
                      </button>
                    )}
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={loading || otpCode.length < 4}
                      className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs tracking-wider uppercase shadow-md shadow-amber-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      {loading ? (
                        <span>Verifying &amp; Logging In...</span>
                      ) : (
                        <>
                          <span>Verify &amp; Enter Portal</span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </>
          )}

          {/* ========================================================= */}
          {/* MODE 2: PASSWORD LOGIN                                     */}
          {/* ========================================================= */}
          {authMode === 'PASSWORD' && (
            <form onSubmit={handlePasswordSubmit} noValidate className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Registered Email Address <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Mail
                    className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${
                      emailError ? 'text-rose-500' : 'text-slate-400'
                    }`}
                  />
                  <input
                    type="email"
                    required
                    placeholder="name@company.com"
                    value={email}
                    onChange={(e) => handleEmailChange(e.target.value)}
                    onBlur={handleEmailBlur}
                    className={`w-full pl-10 pr-4 py-2.5 rounded-xl font-medium text-slate-900 placeholder-slate-400 focus:outline-none transition-all text-xs border ${
                      emailError
                        ? 'bg-rose-50/40 border-rose-400 focus:ring-2 focus:ring-rose-300'
                        : 'bg-slate-50 border-slate-200 focus:ring-2 focus:ring-amber-500 focus:bg-white'
                    }`}
                  />
                </div>
                {emailError && (
                  <p className="text-[11px] text-rose-600 font-semibold mt-1.5 flex items-center gap-1">
                    <span>•</span> {emailError}
                  </p>
                )}
              </div>

              <div>
                <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Password <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Lock
                    className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${
                      passwordError ? 'text-rose-500' : 'text-slate-400'
                    }`}
                  />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => handlePasswordChange(e.target.value)}
                    onBlur={handlePasswordBlur}
                    className={`w-full pl-10 pr-10 py-2.5 rounded-xl font-medium text-slate-900 placeholder-slate-400 focus:outline-none transition-all text-xs border ${
                      passwordError
                        ? 'bg-rose-50/40 border-rose-400 focus:ring-2 focus:ring-rose-300'
                        : 'bg-slate-50 border-slate-200 focus:ring-2 focus:ring-amber-500 focus:bg-white'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {passwordError && (
                  <p className="text-[11px] text-rose-600 font-semibold mt-1.5 flex items-center gap-1">
                    <span>•</span> {passwordError}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-end pt-0.5">
                <Link
                  to="/portal/forgot-password"
                  className="text-[11px] font-bold text-amber-700 hover:text-amber-800 transition-colors"
                >
                  Forgot your password?
                </Link>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs tracking-wider uppercase shadow-md shadow-amber-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {loading ? (
                    <span>Authenticating...</span>
                  ) : (
                    <>
                      <span>Sign In to Portal</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          <div className="mt-6 pt-5 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-600">
              New client?{' '}
              <Link to="/portal/register" className="font-bold text-amber-700 hover:text-amber-800 underline">
                Register for client account →
              </Link>
            </p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-center gap-2 text-[11px] text-slate-400">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>Secured with Email OTP, TLS Encryption &amp; RBAC Safeguards</span>
        </div>
      </div>
    </div>
  );
};
