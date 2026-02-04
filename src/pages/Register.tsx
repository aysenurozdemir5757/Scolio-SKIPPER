import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import type { ScoliosisType } from '../types';
import {
  Mail, Lock, User, Calendar, Users, Activity,
  AlertCircle, Loader2, ArrowRight, ChevronDown
} from 'lucide-react';

export function Register() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [gender, setGender] = useState<'ERKEK' | 'KADIN' | 'DIGER'>('ERKEK');
  const [cobbAngle, setCobbAngle] = useState('');
  const [scoliosisType, setScoliosisType] = useState<ScoliosisType>('C_SKOLYOZ');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);

  const navigate = useNavigate();
  const { signUp } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setError('');
      setLoading(true);
      await signUp(email, password);
      navigate('/');
    } catch {
      setError('Kayıt oluşturulamadı. Lütfen bilgilerinizi kontrol edin.');
    } finally {
      setLoading(false);
    }
  };

  const canProceedToStep2 = email && password && fullName;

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
          Yeni Hesap Oluşturun
        </h1>
        <p className="mt-2 text-primary-600 text-sm sm:text-base">
          Kişiselleştirilmiş egzersiz programınızı başlatın
        </p>
      </div>

      {/* Progress Steps */}
      <div className="sm:mx-auto w-full sm:max-w-md mb-6 animate-fade-in">
        <div className="flex items-center justify-center gap-3">
          <div className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
              step >= 1 ? 'bg-primary-600 text-white' : 'bg-primary-200 text-primary-500'
            }`}>
              1
            </div>
            <span className="hidden sm:inline text-sm text-primary-600">Hesap Bilgileri</span>
          </div>
          <div className={`w-8 sm:w-12 h-0.5 transition-colors ${step >= 2 ? 'bg-primary-600' : 'bg-primary-200'}`} />
          <div className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
              step >= 2 ? 'bg-primary-600 text-white' : 'bg-primary-200 text-primary-500'
            }`}>
              2
            </div>
            <span className="hidden sm:inline text-sm text-primary-600">Sağlık Bilgileri</span>
          </div>
        </div>
      </div>

      {/* Register Card */}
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

            {/* Step 1: Account Information */}
            {step === 1 && (
              <div className="space-y-5 animate-fade-in">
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
                      autoComplete="new-password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="input pl-12"
                    />
                  </div>
                  <p className="mt-1.5 text-xs text-primary-500">
                    En az 8 karakter, bir büyük harf ve rakam içermeli
                  </p>
                </div>

                {/* Full Name Field */}
                <div>
                  <label htmlFor="fullName" className="label">
                    Ad Soyad
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <User className="w-5 h-5 text-primary-400" />
                    </div>
                    <input
                      id="fullName"
                      name="fullName"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Adınız Soyadınız"
                      className="input pl-12"
                    />
                  </div>
                </div>

                {/* Next Button */}
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  disabled={!canProceedToStep2}
                  className="btn-primary w-full h-12 text-base touch-target"
                >
                  <span>Devam Et</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            )}

            {/* Step 2: Health Information */}
            {step === 2 && (
              <div className="space-y-5 animate-fade-in">
                {/* Birth Date Field */}
                <div>
                  <label htmlFor="birthDate" className="label">
                    Doğum Tarihi
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Calendar className="w-5 h-5 text-primary-400" />
                    </div>
                    <input
                      id="birthDate"
                      name="birthDate"
                      type="date"
                      required
                      value={birthDate}
                      onChange={(e) => setBirthDate(e.target.value)}
                      className="input pl-12"
                    />
                  </div>
                </div>

                {/* Gender Field */}
                <div>
                  <label htmlFor="gender" className="label">
                    Cinsiyet
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Users className="w-5 h-5 text-primary-400" />
                    </div>
                    <select
                      id="gender"
                      name="gender"
                      required
                      value={gender}
                      onChange={(e) => setGender(e.target.value as 'ERKEK' | 'KADIN' | 'DIGER')}
                      className="input pl-12 pr-10 appearance-none cursor-pointer"
                    >
                      <option value="ERKEK">Erkek</option>
                      <option value="KADIN">Kadın</option>
                      <option value="DIGER">Diğer</option>
                    </select>
                    <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                      <ChevronDown className="w-5 h-5 text-primary-400" />
                    </div>
                  </div>
                </div>

                {/* Cobb Angle Field */}
                <div>
                  <label htmlFor="cobbAngle" className="label">
                    Cobb Açısı (derece)
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Activity className="w-5 h-5 text-primary-400" />
                    </div>
                    <input
                      id="cobbAngle"
                      name="cobbAngle"
                      type="number"
                      min="0"
                      max="180"
                      required
                      value={cobbAngle}
                      onChange={(e) => setCobbAngle(e.target.value)}
                      placeholder="Ör: 25"
                      className="input pl-12"
                    />
                  </div>
                  <p className="mt-1.5 text-xs text-primary-500">
                    Doktorunuzun belirlediği eğrilik açısı
                  </p>
                </div>

                {/* Scoliosis Type Field */}
                <div>
                  <label htmlFor="scoliosisType" className="label">
                    Skolyoz Tipi
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Activity className="w-5 h-5 text-primary-400" />
                    </div>
                    <select
                      id="scoliosisType"
                      name="scoliosisType"
                      required
                      value={scoliosisType}
                      onChange={(e) => setScoliosisType(e.target.value as ScoliosisType)}
                      className="input pl-12 pr-10 appearance-none cursor-pointer"
                    >
                      <option value="C_SKOLYOZ">C Skolyoz</option>
                      <option value="TERS_SKOLYOZ">Ters Skolyoz</option>
                      <option value="S_SKOLYOZ">S Skolyoz</option>
                      <option value="TERS_S_SKOLYOZ">Ters S Skolyoz</option>
                    </select>
                    <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                      <ChevronDown className="w-5 h-5 text-primary-400" />
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="btn-secondary flex-1 h-12 touch-target"
                  >
                    Geri
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-success flex-1 h-12 text-base touch-target"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>Kaydediliyor...</span>
                      </>
                    ) : (
                      <>
                        <span>Kayıt Ol</span>
                        <ArrowRight className="w-5 h-5" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </form>

          {/* Login Link */}
          <div className="mt-6 text-center">
            <p className="text-sm text-primary-600">
              Zaten hesabınız var mı?{' '}
              <Link
                to="/login"
                className="font-semibold text-primary-700 hover:text-primary-800 underline underline-offset-2 cursor-pointer transition-colors"
              >
                Giriş Yapın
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
