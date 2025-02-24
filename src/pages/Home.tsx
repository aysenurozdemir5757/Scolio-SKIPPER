import React from 'react';
import { useAuth } from '../contexts/AuthContext';

export function Home() {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">
          Hoş Geldiniz, {user?.email}
        </h1>
        <p className="text-gray-600">
          Skolyoz takip uygulamanıza hoş geldiniz. Günlük egzersizlerinizi takip edebilir,
          fizyoterapistinizle iletişime geçebilir ve ilerlemenizi görebilirsiniz.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-2">Günlük Egzersizler</h2>
          <p className="text-gray-600 mb-4">Bugünkü egzersiz programınızı görüntüleyin ve tamamlayın.</p>
          <a href="/daily-tracker" className="text-blue-600 hover:text-blue-800 font-medium">
            Egzersizlere Git →
          </a>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-2">Egzersiz Kütüphanesi</h2>
          <p className="text-gray-600 mb-4">Tüm egzersizleri görüntüleyin ve yeni egzersizler keşfedin.</p>
          <a href="/exercises" className="text-blue-600 hover:text-blue-800 font-medium">
            Kütüphaneye Git →
          </a>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-2">Fizyoterapistler</h2>
          <p className="text-gray-600 mb-4">Fizyoterapistinizle iletişime geçin ve randevu planlayın.</p>
          <a href="/physiotherapists" className="text-blue-600 hover:text-blue-800 font-medium">
            Fizyoterapistlere Git →
          </a>
        </div>
      </div>
    </div>
  );
}