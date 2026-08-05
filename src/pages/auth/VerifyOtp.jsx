import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { authApi } from '../../api/services';
import { useAuthStore } from '../../store/useAuthStore';
import toast from 'react-hot-toast';
import { KeyRound, RefreshCw, ArrowRight } from 'lucide-react';

export default function VerifyOtp() {
  const navigate = useNavigate();
  const location = useLocation();
  const setAuth = useAuthStore((state) => state.setAuth || state.setCredentials);

  // Retrieve email passed from navigate('/verify-otp', { state: { email } })
  const email = location.state?.email || '';

  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [timer, setTimer] = useState(60);

  const inputRefs = useRef([]);

  // Redirect if no email state exists
  useEffect(() => {
    if (!email) {
      toast.error('No email found to verify. Please log in or register.');
      navigate('/login', { replace: true });
    }
  }, [email, navigate]);

  // Countdown timer for Resend OTP button
  useEffect(() => {
    let interval;
    if (timer > 0) {
      interval = setInterval(() => setTimer((prev) => prev - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [timer]);

  // Handle individual digit change
  const handleChange = (index, value) => {
    if (isNaN(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value.slice(-1); // Only keep last typed digit
    setOtp(newOtp);

    // Auto-focus next input field
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  // Handle Backspace navigation
  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  // Handle Paste (e.g. pasting 6-digit code)
  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').trim();
    if (/^\d{6}$/.test(pastedData)) {
      const digits = pastedData.split('');
      setOtp(digits);
      inputRefs.current[5]?.focus();
    }
  };

  // Submit OTP Verification
  const handleSubmit = async (e) => {
    e.preventDefault();
    const fullOtp = otp.join('');

    if (fullOtp.length !== 6) {
      toast.error('Please enter the full 6-digit OTP code.');
      return;
    }

    setLoading(true);

    try {
      const res = await authApi.verifyOtp({ email, otp: fullOtp });
      toast.success(res.data?.message || 'Email verified successfully!');

      // If backend returns token + user info, update auth state directly
      if (res.data?.token && setAuth) {
        setAuth(res.data.user, res.data.token);
      }

      navigate('/', { replace: true });
    } catch (err) {
      console.error('Verify OTP error:', err);
      toast.error(err.response?.data?.message || 'Invalid or expired OTP');
    } finally {
      setLoading(false);
    }
  };

  // Resend OTP Action
  const handleResend = async () => {
    if (timer > 0) return;

    setResending(true);
    try {
      const res = await authApi.resendOtp({ email });
      toast.success(res.data?.message || 'New OTP sent to your email.');
      setTimer(60); // Reset timer
      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    } catch (err) {
      console.error('Resend OTP error:', err);
      toast.error(err.response?.data?.message || 'Failed to resend OTP');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-8 shadow-2xl space-y-6 text-slate-200">
        
        {/* Title Block */}
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 mb-2">
            <KeyRound className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight">Verify Your Email</h2>
          <p className="text-xs text-slate-400">
            We sent a 6-digit verification code to <br />
            <span className="font-semibold text-slate-200">{email}</span>
          </p>
        </div>

        {/* OTP Input Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex justify-center gap-2" onPaste={handlePaste}>
            {otp.map((digit, idx) => (
              <input
                key={idx}
                ref={(el) => (inputRefs.current[idx] = el)}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(idx, e.target.value)}
                onKeyDown={(e) => handleKeyDown(idx, e)}
                className="w-12 h-12 text-center text-lg font-bold bg-slate-950 border border-slate-700 rounded-xl text-slate-100 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all"
              />
            ))}
          </div>

          <button
            type="submit"
            disabled={loading || otp.join('').length !== 6}
            className="btn btn-primary w-full bg-indigo-600 hover:bg-indigo-500 text-white border-none flex items-center justify-center gap-2"
          >
            {loading ? (
              <span className="loading loading-spinner loading-xs"></span>
            ) : (
              <>
                Verify & Continue <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Resend OTP Section */}
        <div className="text-center border-t border-slate-800 pt-4 text-xs text-slate-400">
          Didn't receive the code?{' '}
          {timer > 0 ? (
            <span className="font-semibold text-slate-300">Resend in {timer}s</span>
          ) : (
            <button
              onClick={handleResend}
              disabled={resending}
              className="text-indigo-400 hover:underline font-semibold inline-flex items-center gap-1 ml-1"
            >
              {resending ? (
                <span className="loading loading-spinner loading-xs"></span>
              ) : (
                <>
                  <RefreshCw className="w-3 h-3" /> Resend Code
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}