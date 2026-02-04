import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  Calendar, Dumbbell, Users, ArrowRight,
  Activity, Target, TrendingUp, Sparkles
} from 'lucide-react';

export function Home() {
  const { user } = useAuth();

  // Extract first name from email for greeting
  const userName = user?.email?.split('@')[0] || 'Kullanıcı';
  const capitalizedName = userName.charAt(0).toUpperCase() + userName.slice(1);

  const quickActions = [
    {
      title: 'Günlük Takip',
      description: 'Bugünkü egzersiz programınızı görüntüleyin ve tamamlayın.',
      href: '/daily-tracker',
      icon: Calendar,
      color: 'primary',
      badge: 'Bugün',
    },
    {
      title: 'Egzersiz Kütüphanesi',
      description: 'Tüm egzersizleri görüntüleyin ve AI destekli pratik yapın.',
      href: '/exercises',
      icon: Dumbbell,
      color: 'success',
      badge: 'AI Destekli',
    },
    {
      title: 'Fizyoterapistler',
      description: 'Uzman fizyoterapistlerle iletişime geçin.',
      href: '/physiotherapists',
      icon: Users,
      color: 'warning',
      badge: null,
    },
  ];

  const stats = [
    { label: 'Toplam Egzersiz', value: '24', icon: Activity },
    { label: 'Bu Hafta', value: '5', icon: Target },
    { label: 'İlerleme', value: '%78', icon: TrendingUp },
  ];

  const getColorClasses = (color: string) => {
    const colors = {
      primary: {
        bg: 'bg-primary-100',
        icon: 'bg-primary-600',
        text: 'text-primary-600',
        hover: 'hover:bg-primary-50',
        badge: 'bg-primary-100 text-primary-700',
      },
      success: {
        bg: 'bg-success-100',
        icon: 'bg-success-600',
        text: 'text-success-600',
        hover: 'hover:bg-success-50',
        badge: 'bg-success-100 text-success-700',
      },
      warning: {
        bg: 'bg-warning-100',
        icon: 'bg-warning-600',
        text: 'text-warning-700',
        hover: 'hover:bg-warning-50',
        badge: 'bg-warning-100 text-warning-700',
      },
    };
    return colors[color as keyof typeof colors] || colors.primary;
  };

  return (
    <div className="space-y-6 sm:space-y-8 py-2">
      {/* Hero Section */}
      <section className="animate-fade-in">
        <div className="card p-6 sm:p-8 bg-gradient-to-br from-primary-600 via-primary-700 to-primary-800 text-white overflow-hidden relative">
          {/* Decorative elements */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-32 translate-x-32" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-24 -translate-x-24" />

          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-5 h-5 text-primary-200" />
              <span className="text-sm font-medium text-primary-200">Hoş geldiniz</span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold font-heading mb-3">
              Merhaba, {capitalizedName}!
            </h1>
            <p className="text-primary-100 text-sm sm:text-base max-w-xl leading-relaxed">
              Skolyoz takip uygulamanıza hoş geldiniz. Günlük egzersizlerinizi takip edin,
              AI destekli antrenman yapın ve ilerlemenizi izleyin.
            </p>

            {/* Quick Stats */}
            <div className="mt-6 flex flex-wrap gap-4 sm:gap-6">
              {stats.map((stat) => (
                <div key={stat.label} className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                    <stat.icon className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-xl sm:text-2xl font-bold">{stat.value}</p>
                    <p className="text-xs sm:text-sm text-primary-200">{stat.label}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="animate-slide-up" style={{ animationDelay: '100ms' }}>
        <h2 className="text-lg sm:text-xl font-semibold font-heading text-primary-900 mb-4">
          Hızlı Erişim
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {quickActions.map((action, index) => {
            const colors = getColorClasses(action.color);
            return (
              <Link
                key={action.href}
                to={action.href}
                className="card-interactive p-5 sm:p-6 group"
                style={{ animationDelay: `${(index + 1) * 100}ms` }}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-12 h-12 rounded-xl ${colors.icon} flex items-center justify-center shadow-button`}>
                    <action.icon className="w-6 h-6 text-white" />
                  </div>
                  {action.badge && (
                    <span className={`badge ${colors.badge}`}>
                      {action.badge}
                    </span>
                  )}
                </div>
                <h3 className="text-lg font-semibold font-heading text-primary-900 mb-2">
                  {action.title}
                </h3>
                <p className="text-sm text-primary-600 mb-4 line-clamp-2">
                  {action.description}
                </p>
                <div className={`flex items-center gap-1 text-sm font-medium ${colors.text} group-hover:gap-2 transition-all duration-200`}>
                  <span>Görüntüle</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Tips Section */}
      <section className="animate-slide-up" style={{ animationDelay: '200ms' }}>
        <div className="card p-5 sm:p-6 bg-gradient-to-br from-success-50 to-primary-50 border border-success-200">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-success-600 flex items-center justify-center flex-shrink-0">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-semibold font-heading text-primary-900 mb-1">
                Günün İpucu
              </h3>
              <p className="text-sm text-primary-700 leading-relaxed">
                Egzersizlerinizi her gün aynı saatte yaparak bir rutin oluşturun.
                Düzenli egzersiz, skolyoz tedavisinde en önemli faktörlerden biridir.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
