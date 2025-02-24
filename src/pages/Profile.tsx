import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { UserProfile } from '../types';
import { supabase } from '../lib/supabase';
import { Save, Edit2, X } from 'lucide-react';
import { PostgrestError } from '@supabase/supabase-js';

export function Profile() {
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [formData, setFormData] = useState<Partial<UserProfile>>({});
  const [error, setError] = useState<string | null>(null);

  const getDefaultProfile = useCallback(() => {
    if (!user) return null;
    
    const today = new Date();
    const defaultBirthDate = new Date(today.getFullYear() - 18, today.getMonth(), today.getDate())
      .toISOString()
      .split('T')[0];

    return {
      id: user.id,
      full_name: '',
      birth_date: defaultBirthDate,
      gender: 'ERKEK',
      cobb_angle: 0,
      scoliosis_type: 'C_SKOLYOZ',
      created_at: today.toISOString(),
      updated_at: today.toISOString(),
    };
  }, [user]);

  const loadProfile = useCallback(async () => {
    if (!user) return;
    setError(null);

    try {
      const { data: existingProfile, error: fetchError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (fetchError) {
        if (fetchError.code === 'PGRST116') {
          const newProfile = getDefaultProfile();
          if (!newProfile) return;

          try {
            const { data: createdProfile, error: createError } = await supabase
              .from('profiles')
              .insert([newProfile])
              .select()
              .single();

            if (createError) {
              if (createError.code === '42501') {
                setError('Profil oluşturma izni yok. Lütfen Supabase yöneticinize başvurun.');
              } else {
                throw createError;
              }
              return;
            }

            if (!createdProfile) {
              throw new Error('Profil oluşturulamadı');
            }

            setProfile(createdProfile);
            setFormData(createdProfile);
            return;
          } catch (createErr) {
            console.error('Error creating profile:', createErr);
            if (createErr instanceof PostgrestError) {
              setError(`Profil oluşturulurken hata: ${createErr.message}`);
            } else {
              setError('Profil oluşturulurken beklenmeyen bir hata oluştu');
            }
            return;
          }
        }
        throw fetchError;
      }

      if (!existingProfile) {
        throw new Error('Profil bulunamadı');
      }

      setProfile(existingProfile);
      setFormData(existingProfile);
    } catch (err) {
      console.error('Error loading profile:', err);
      if (err instanceof PostgrestError) {
        if (err.code === '42501') {
          setError('Profil erişim izni yok. Lütfen Supabase yöneticinize başvurun.');
        } else {
          setError(`Profil yüklenirken hata: ${err.message}`);
        }
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Profil yüklenirken beklenmeyen bir hata oluştu');
      }
    }
  }, [user, getDefaultProfile]);

  useEffect(() => {
    if (user) {
      loadProfile();
    }
  }, [user, loadProfile]);

  const validateFormData = (data: Partial<UserProfile>): string | null => {
    if (!data.full_name?.trim()) {
      return 'Ad Soyad alanı zorunludur';
    }
    if (!data.birth_date) {
      return 'Doğum tarihi zorunludur';
    }
    if (!data.gender) {
      return 'Cinsiyet seçimi zorunludur';
    }
    if (typeof data.cobb_angle !== 'number' || data.cobb_angle < 0) {
      return 'Geçerli bir Cobb açısı giriniz';
    }
    if (!data.scoliosis_type) {
      return 'Skolyoz tipi seçimi zorunludur';
    }
    return null;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'cobb_angle' ? (value ? parseFloat(value) : 0) : value,
    }));
  };

  const handleSave = async () => {
    if (!user) return;

    const validationError = validateFormData(formData);
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsSaving(true);
    setError(null);

    try {
      const { error: updateError } = await supabase
        .from('profiles')
        .update({
          ...formData,
          updated_at: new Date().toISOString(),
        })
        .eq('id', user.id);

      if (updateError) throw updateError;

      setProfile(formData as UserProfile);
      setIsEditing(false);
    } catch (err) {
      console.error('Error saving profile:', err);
      if (err instanceof PostgrestError) {
        setError(`Profil kaydedilirken hata: ${err.message}`);
      } else {
        setError('Profil kaydedilirken bir hata oluştu');
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData(profile || {});
    setIsEditing(false);
    setError(null);
  };

  if (!profile) {
    return (
      <div className="max-w-2xl mx-auto p-4">
        <div className="bg-white shadow-sm rounded-lg p-6">
          {error ? (
            <div className="text-red-600 text-center">
              <p>{error}</p>
              <button
                onClick={loadProfile}
                className="mt-4 px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200"
              >
                Tekrar Dene
              </button>
            </div>
          ) : (
            <div className="animate-pulse space-y-4">
              <div className="h-8 bg-gray-200 rounded w-1/3"></div>
              <div className="space-y-3">
                <div className="h-4 bg-gray-200 rounded"></div>
                <div className="h-4 bg-gray-200 rounded"></div>
                <div className="h-4 bg-gray-200 rounded"></div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-4">
      <div className="bg-white shadow-sm rounded-lg p-6">
        {error && (
          <div className="mb-4 p-4 bg-red-50 text-red-600 rounded-lg">
            {error}
          </div>
        )}

        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Profil Bilgileri</h1>
          {!isEditing ? (
            <button
              onClick={() => setIsEditing(true)}
              className="flex items-center px-3 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100"
            >
              <Edit2 className="w-4 h-4 mr-2" />
              Düzenle
            </button>
          ) : (
            <div className="flex gap-2">
              <button
                onClick={handleCancel}
                className="flex items-center px-3 py-2 bg-gray-50 text-gray-600 rounded-lg hover:bg-gray-100"
              >
                <X className="w-4 h-4 mr-2" />
                İptal
              </button>
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="flex items-center px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50"
              >
                <Save className="w-4 h-4 mr-2" />
                {isSaving ? 'Kaydediliyor...' : 'Kaydet'}
              </button>
            </div>
          )}
        </div>
        
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              E-posta
            </label>
            <p className="text-gray-900">{user?.email}</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Ad Soyad
            </label>
            {isEditing ? (
              <input
                type="text"
                name="full_name"
                value={formData.full_name || ''}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            ) : (
              <p className="text-gray-900">{profile.full_name}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Doğum Tarihi
            </label>
            {isEditing ? (
              <input
                type="date"
                name="birth_date"
                value={formData.birth_date || ''}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            ) : (
              <p className="text-gray-900">
                {new Date(profile.birth_date).toLocaleDateString('tr-TR')}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Cinsiyet
            </label>
            {isEditing ? (
              <select
                name="gender"
                value={formData.gender || ''}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Seçiniz</option>
                <option value="ERKEK">Erkek</option>
                <option value="KADIN">Kadın</option>
                <option value="DIGER">Diğer</option>
              </select>
            ) : (
              <p className="text-gray-900">{profile.gender}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Cobb Açısı
            </label>
            {isEditing ? (
              <input
                type="number"
                name="cobb_angle"
                value={formData.cobb_angle || ''}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            ) : (
              <p className="text-gray-900">{profile.cobb_angle}°</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Skolyoz Tipi
            </label>
            {isEditing ? (
              <select
                name="scoliosis_type"
                value={formData.scoliosis_type || ''}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Seçiniz</option>
                <option value="C_SKOLYOZ">C Skolyoz</option>
                <option value="TERS_SKOLYOZ">Ters Skolyoz</option>
                <option value="S_SKOLYOZ">S Skolyoz</option>
                <option value="TERS_S_SKOLYOZ">Ters S Skolyoz</option>
              </select>
            ) : (
              <p className="text-gray-900">
                {profile.scoliosis_type.replace(/_/g, ' ')}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Son Güncelleme
            </label>
            <p className="text-gray-500 text-sm">
              {new Date(profile.updated_at).toLocaleString('tr-TR')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}