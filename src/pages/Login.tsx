import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Mail, Lock, AlertCircle, Loader2, User, ArrowRight } from 'lucide-react';

export function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { signIn } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setError('');
      setLoading(true);
      await signIn(email, password);
      navigate('/');
    } catch {
      setError('Giriş yapılamadı. Lütfen bilgilerinizi kontrol edin.');
    } finally {
      setLoading(false);
    }
  };

  const demoUsers = [
    { name: 'Ahmet Yılmaz', email: 'demo1@vertebrai.com', type: 'C-Skolyoz', icon: '👨' },
    { name: 'Elif Kaya', email: 'demo2@vertebrai.com', type: 'S-Skolyoz', icon: '👩' },
    { name: 'Zeynep Demir', email: 'demo3@vertebrai.com', type: 'Ters S-Skolyoz', icon: '👩' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-primary-100 flex flex-col justify-center px-4 py-8 sm:py-12">
      {/* Logo & Header */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center mb-6 sm:mb-8 animate-fade-in">
        {/* Logo */}
        <div className="flex justify-center mb-4">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl gradient-primary flex items-center justify-center shadow-card">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="w-8 h-8 sm:w-10 sm:h-10 text-white"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 2v4M12 18v4M12 9a3 3 0 1 0 0 6M8 12H4M20 12h-4" />
            </svg>
          </div>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold font-heading text-primary-900 text-balance">
          VertebrAI'ya Hoş Geldiniz
        </h1>
        <p className="mt-2 text-primary-600 text-sm sm:text-base">
          Hesabınıza giriş yaparak devam edin
        </p>
      </div>

      {/* Login Card */}
      <div className="sm:mx-auto w-full sm:max-w-md animate-slide-up">
        <div className="card p-6 sm:p-8">
          <form className="space-y-5" onSubmit={handleSubmit}>
            {/* Error Message */}
            {error && (
              <div className="flex items-start gap-3 p-4 bg-error-50 border border-error-200 rounded-xl animate-scale-in">
                <AlertCircle className="w-5 h-5 text-error-500 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-error-700">{error}</p>
              </div>
            )}

            {/* Email Field */}
            <div>
              <label htmlFor="email" className="label">
                E-posta Adresi
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Mail className="w-5 h-5 text-primary-400" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ornek@email.com"
                  className="input pl-12"
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label htmlFor="password" className="label">
                Şifre
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock className="w-5 h-5 text-primary-400" />
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="input pl-12"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full h-12 text-base touch-target"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Giriş yapılıyor...</span>
                </>
              ) : (
                <>
                  <span>Giriş Yap</span>
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>

          {/* Demo Users Section */}
          {import.meta.env.VITE_ENABLE_DEMO_LOGIN === 'true' && (
            <div className="mt-6 pt-6 border-t border-primary-100">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-px flex-1 bg-primary-100" />
                <span className="text-sm font-medium text-primary-500">Demo Kullanıcılar</span>
                <div className="h-px flex-1 bg-primary-100" />
              </div>

              <div className="space-y-2">
                {demoUsers.map((user) => (
                  <button
                    key={user.email}
                    type="button"
                    onClick={() => {
                      setEmail(user.email);
                      setPassword('Demo123!');
                    }}
                    className="w-full flex items-center gap-3 px-4 py-3 bg-primary-50 hover:bg-primary-100 active:bg-primary-150 border border-primary-200 rounded-xl transition-all duration-200 cursor-pointer touch-target group"
                  >
                    <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm">
                      <User className="w-5 h-5 text-primary-600" />
                    </div>
                    <div className="flex-1 text-left">
                      <p className="font-medium text-primary-800">{user.name}</p>
                      <p className="text-xs text-primary-500">{user.type}</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-primary-400 group-hover:text-primary-600 transition-colors" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Register Link */}
          <div className="mt-6 text-center">
            <p className="text-sm text-primary-600">
              Hesabınız yok mu?{' '}
              <Link
                to="/register"
                className="font-semibold text-primary-700 hover:text-primary-800 underline underline-offset-2 cursor-pointer transition-colors"
              >
                Kayıt Olun
              </Link>
            </p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <p className="mt-8 text-center text-xs text-primary-400">
        © 2024 VertebrAI. Tüm hakları saklıdır.
      </p>
    </div>
  );
}
