import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Building2,
  Mail,
  Lock,
  ArrowRight,
  ArrowLeft,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Eye,
  EyeOff,
  ShieldCheck,
} from 'lucide-react';
import { authApi } from '../../api/auth.api';
import { useToast } from '../../context/ToastContext';
import { validateEmail, validatePassword } from '../../utils/validation';

export const ForgotPassword: React.FC = () => {
  const [step, setStep] = useState<'EMAIL' | 'RESET' | 'SUCCESS'>('EMAIL');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [challengeId, setChallengeId] = useState('');
  const [destinationMasked, setDestinationMasked] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Validation & Error States
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [confirmError, setConfirmError] = useState<string | null>(null);
  const [otpError, setOtpError] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [countdown, setCountdown] = useState(0);

  const { showSuccess, showError } = useToast();
  const navigate = useNavigate();

  // Resend Countdown Timer
  useEffect(() => {
    let timer: ReturnType<typeof setInterval>;
    if (countdown > 0) {
      timer = setInterval(() => {
        setCountdown((p) => p - 1);
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [countdown]);

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setEmailError(null);

    const check = validateEmail(email);
    if (!check.isValid) {
      setEmailError(check.error || 'Please enter a valid email address');
      return;
    }

    try {
      setLoading(true);
      const res = await authApi.forgotPassword(email.trim());
      if (res.success && res.data) {
        if (res.data.challengeId) {
          setChallengeId(res.data.challengeId);
          setDestinationMasked(res.data.destinationMasked || email);
          setCountdown(30);
          setStep('RESET');
          showSuccess('Password reset verification code sent to your email!');
        } else {
          // Anti-enumeration: Account not found message
          showSuccess(res.data.message || 'If an account exists, a code was sent.');
          setStep('RESET');
        }
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to send reset code. Please try again.';
      setErrorMessage(msg);
      showError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (countdown > 0 || resending) return;
    try {
      setResending(true);
      setErrorMessage(null);
      const res = await authApi.forgotPassword(email.trim());
      if (res.success && res.data?.challengeId) {
        setChallengeId(res.data.challengeId);
        setDestinationMasked(res.data.destinationMasked || email);
        setCountdown(30);
        showSuccess('New verification code sent to your email!');
      }
    } catch (err: any) {
      showError(err.response?.data?.message || 'Failed to resend code');
    } finally {
      setResending(false);
    }
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setPasswordError(null);
    setConfirmError(null);
    setOtpError(null);

    if (!otp || otp.trim().length < 6) {
      setOtpError('Please enter the 6-digit verification code sent to your email.');
      return;
    }

    const pwCheck = validatePassword(newPassword);
    if (!pwCheck.isValid) {
      setPasswordError(pwCheck.error || 'Password does not meet complexity requirements');
      return;
    }

    if (newPassword !== confirmPassword) {
      setConfirmError('Passwords do not match.');
      return;
    }

    try {
      setLoading(true);
      const res = await authApi.resetPassword({
        challengeId,
        otp: otp.trim(),
        newPassword,
      });

      if (res.success) {
        setStep('SUCCESS');
        showSuccess('Your password has been successfully reset!');
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to reset password. Please check your OTP code.';
      setErrorMessage(msg);
      if (msg.toLowerCase().includes('verification code') || msg.toLowerCase().includes('otp')) {
        setOtpError(msg);
      }
      showError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background Decorative Gradients */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Main Container */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        {/* Header Branding */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2.5 group">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-amber-600 flex items-center justify-center text-slate-950 font-black shadow-lg shadow-amber-500/20 group-hover:scale-105 transition-transform">
              <Building2 className="w-6 h-6" />
            </div>
            <div className="text-left">
              <span className="text-xl font-extrabold text-white tracking-tight block">
                ANS <span className="text-amber-500">Tax</span>
              </span>
              <span className="text-[10px] text-slate-400 font-semibold tracking-wider uppercase block">
                Client Portal
              </span>
            </div>
          </Link>
          <h1 className="text-2xl font-black text-white tracking-tight mt-6">
            {step === 'SUCCESS' ? 'Password Reset Complete' : 'Reset Your Password'}
          </h1>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            {step === 'EMAIL' && 'Enter your registered email to receive a secure password reset code.'}
            {step === 'RESET' && `Enter the 6-digit code sent to ${destinationMasked || email} and choose a new password.`}
            {step === 'SUCCESS' && 'Your password has been changed. You can now sign in with your new credentials.'}
          </p>
        </div>

        {/* Card Box */}
        <div className="bg-slate-900/90 backdrop-blur-xl border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl">
          {errorMessage && (
            <div className="mb-6 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs font-semibold flex items-start gap-3">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* STEP 1: REQUEST OTP */}
          {step === 'EMAIL' && (
            <form onSubmit={handleEmailSubmit} className="space-y-5 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Registered Email Address <span className="text-amber-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    required
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setEmailError(null);
                    }}
                    className={`w-full pl-10 pr-4 py-3 rounded-xl bg-slate-800/80 border text-white placeholder-slate-500 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all ${
                      emailError ? 'border-rose-500 focus:ring-rose-500' : 'border-slate-700'
                    }`}
                  />
                </div>
                {emailError && (
                  <p className="text-[11px] text-rose-400 font-semibold mt-1.5 flex items-center gap-1">
                    <span>•</span> {emailError}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={loading || !email}
                className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs tracking-wider uppercase shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <span>Sending Verification Code...</span>
                ) : (
                  <>
                    <span>Send Reset Code</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <div className="text-center pt-2">
                <Link
                  to="/portal/login"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-amber-400 transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Sign In</span>
                </Link>
              </div>
            </form>
          )}

          {/* STEP 2: ENTER OTP & NEW PASSWORD */}
          {step === 'RESET' && (
            <form onSubmit={handleResetSubmit} className="space-y-4 text-xs">
              {/* 6-digit OTP code */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="font-semibold text-slate-300 uppercase tracking-wider">
                    6-Digit Verification Code <span className="text-amber-500">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setStep('EMAIL')}
                    className="text-[11px] text-amber-400 hover:underline cursor-pointer"
                  >
                    Change Email
                  </button>
                </div>
                <div className="relative">
                  <KeyRound className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    required
                    maxLength={6}
                    placeholder="123456"
                    value={otp}
                    onChange={(e) => {
                      setOtp(e.target.value.replace(/\D/g, ''));
                      setOtpError(null);
                    }}
                    className={`w-full pl-10 pr-4 py-3 rounded-xl bg-slate-800/80 border text-white tracking-widest text-center text-sm font-mono placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all ${
                      otpError ? 'border-rose-500 focus:ring-rose-500' : 'border-slate-700'
                    }`}
                  />
                </div>
                {otpError && (
                  <p className="text-[11px] text-rose-400 font-semibold mt-1.5 flex items-center gap-1">
                    <span>•</span> {otpError}
                  </p>
                )}
              </div>

              {/* Resend Action */}
              <div className="flex items-center justify-between text-xs py-1">
                <span className="text-slate-400">Didn't receive email?</span>
                {countdown > 0 ? (
                  <span className="text-slate-500 font-semibold text-[11px]">
                    Resend in <span className="text-amber-400 font-bold">{countdown}s</span>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={handleResendCode}
                    disabled={resending}
                    className="text-amber-400 hover:text-amber-300 font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50 text-xs"
                  >
                    <RefreshCw className={`w-3 h-3 ${resending ? 'animate-spin' : ''}`} />
                    <span>Resend Code</span>
                  </button>
                )}
              </div>

              {/* New Password */}
              <div>
                <label className="block font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  New Password <span className="text-amber-500">*</span>
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="Min. 8 chars with uppercase, number & symbol"
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      setPasswordError(null);
                    }}
                    className={`w-full pl-10 pr-10 py-3 rounded-xl bg-slate-800/80 border text-white placeholder-slate-500 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all ${
                      passwordError ? 'border-rose-500 focus:ring-rose-500' : 'border-slate-700'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-1"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {passwordError && (
                  <p className="text-[11px] text-rose-400 font-semibold mt-1.5 flex items-center gap-1">
                    <span>•</span> {passwordError}
                  </p>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Confirm New Password <span className="text-amber-500">*</span>
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    placeholder="Re-enter your new password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      setConfirmError(null);
                    }}
                    className={`w-full pl-10 pr-10 py-3 rounded-xl bg-slate-800/80 border text-white placeholder-slate-500 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all ${
                      confirmError ? 'border-rose-500 focus:ring-rose-500' : 'border-slate-700'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-1"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {confirmError && (
                  <p className="text-[11px] text-rose-400 font-semibold mt-1.5 flex items-center gap-1">
                    <span>•</span> {confirmError}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={loading || otp.length < 6 || !newPassword}
                className="w-full mt-2 py-3.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs tracking-wider uppercase shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <span>Resetting Password...</span>
                ) : (
                  <>
                    <span>Confirm &amp; Reset Password</span>
                    <ShieldCheck className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* STEP 3: SUCCESS */}
          {step === 'SUCCESS' && (
            <div className="text-center py-4 space-y-6">
              <div className="w-16 h-16 rounded-3xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div>
                <h3 className="text-lg font-bold text-white">Password Updated!</h3>
                <p className="text-xs text-slate-400 mt-2">
                  Your password has been changed securely. You can now use your new credentials to access your account.
                </p>
              </div>

              <button
                type="button"
                onClick={() => navigate('/portal/login')}
                className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs tracking-wider uppercase shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Go to Portal Login</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
