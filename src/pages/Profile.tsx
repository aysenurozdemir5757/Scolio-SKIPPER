import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { UserProfile } from '../types';
import { supabase } from '../lib/supabase';
import {
  Save, Edit2, X, User, Mail, Calendar, Users,
  Activity, AlertCircle, Loader2, Clock, ChevronDown
} from 'lucide-react';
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

  const formatScoliosisType = (type: string) => {
    const types: Record<string, string> = {
      'C_SKOLYOZ': 'C Skolyoz',
      'TERS_SKOLYOZ': 'Ters Skolyoz',
      'S_SKOLYOZ': 'S Skolyoz',
      'TERS_S_SKOLYOZ': 'Ters S Skolyoz',
    };
    return types[type] || type;
  };

  const formatGender = (gender: string) => {
    const genders: Record<string, string> = {
      'ERKEK': 'Erkek',
      'KADIN': 'Kadın',
      'DIGER': 'Diğer',
    };
    return genders[gender] || gender;
  };

  // Loading State
  if (!profile) {
    return (
      <div className="max-w-2xl mx-auto py-2">
        <div className="card p-6 sm:p-8">
          {error ? (
            <div className="text-center">
              <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-error-100 flex items-center justify-center">
                <AlertCircle className="w-7 h-7 text-error-500" />
              </div>
              <p className="text-error-700 mb-4">{error}</p>
              <button
                onClick={loadProfile}
                className="btn-primary touch-target"
              >
                Tekrar Dene
              </button>
            </div>
          ) : (
            <div className="animate-pulse space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-primary-200 rounded-2xl" />
                <div className="flex-1 space-y-2">
                  <div className="h-6 bg-primary-200 rounded w-1/3" />
                  <div className="h-4 bg-primary-200 rounded w-1/2" />
                </div>
              </div>
              <div className="space-y-4">
                <div className="h-12 bg-primary-200 rounded-xl" />
                <div className="h-12 bg-primary-200 rounded-xl" />
                <div className="h-12 bg-primary-200 rounded-xl" />
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto py-2 space-y-6">
      {/* Header Card */}
      <div className="card p-6 sm:p-8">
        {/* Error Message */}
        {error && (
          <div className="flex items-start gap-3 p-4 mb-6 bg-error-50 border border-error-200 rounded-xl animate-scale-in">
            <AlertCircle className="w-5 h-5 text-error-500 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-error-700">{error}</p>
          </div>
        )}

        {/* Profile Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center shadow-button">
              <User className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold font-heading text-primary-900">
                Profil Bilgileri
              </h1>
              <p className="text-sm text-primary-500">
                Kişisel ve sağlık bilgileriniz
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          {!isEditing ? (
            <button
              onClick={() => setIsEditing(true)}
              className="btn-secondary touch-target"
            >
              <Edit2 className="w-4 h-4" />
              <span>Düzenle</span>
            </button>
          ) : (
            <div className="flex gap-2">
              <button
                onClick={handleCancel}
                className="btn-ghost touch-target"
              >
                <X className="w-4 h-4" />
                <span>İptal</span>
              </button>
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="btn-success touch-target"
              >
                {isSaving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                <span>{isSaving ? 'Kaydediliyor...' : 'Kaydet'}</span>
              </button>
            </div>
          )}
        </div>

        {/* Profile Fields */}
        <div className="space-y-5">
          {/* Email (Read-only) */}
          <div className="p-4 bg-primary-50 rounded-xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-sm">
                <Mail className="w-5 h-5 text-primary-600" />
              </div>
              <div>
                <p className="text-xs text-primary-500 mb-0.5">E-posta</p>
                <p className="font-medium text-primary-900">{user?.email}</p>
              </div>
            </div>
          </div>

          {/* Full Name */}
          <div>
            <label className="label">Ad Soyad</label>
            {isEditing ? (
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <User className="w-5 h-5 text-primary-400" />
                </div>
                <input
                  type="text"
                  name="full_name"
                  value={formData.full_name || ''}
                  onChange={handleInputChange}
                  className="input pl-12"
                  placeholder="Adınız Soyadınız"
                />
              </div>
            ) : (
              <div className="p-4 bg-primary-50 rounded-xl">
                <p className="font-medium text-primary-900">
                  {profile.full_name || '-'}
                </p>
              </div>
            )}
          </div>

          {/* Birth Date */}
          <div>
            <label className="label">Doğum Tarihi</label>
            {isEditing ? (
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Calendar className="w-5 h-5 text-primary-400" />
                </div>
                <input
                  type="date"
                  name="birth_date"
                  value={formData.birth_date || ''}
                  onChange={handleInputChange}
                  className="input pl-12"
                />
              </div>
            ) : (
              <div className="p-4 bg-primary-50 rounded-xl">
                <p className="font-medium text-primary-900">
                  {new Date(profile.birth_date).toLocaleDateString('tr-TR')}
                </p>
              </div>
            )}
          </div>

          {/* Gender */}
          <div>
            <label className="label">Cinsiyet</label>
            {isEditing ? (
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Users className="w-5 h-5 text-primary-400" />
                </div>
                <select
                  name="gender"
                  value={formData.gender || ''}
                  onChange={handleInputChange}
                  className="input pl-12 pr-10 appearance-none cursor-pointer"
                >
                  <option value="">Seçiniz</option>
                  <option value="ERKEK">Erkek</option>
                  <option value="KADIN">Kadın</option>
                  <option value="DIGER">Diğer</option>
                </select>
                <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                  <ChevronDown className="w-5 h-5 text-primary-400" />
                </div>
              </div>
            ) : (
              <div className="p-4 bg-primary-50 rounded-xl">
                <p className="font-medium text-primary-900">
                  {formatGender(profile.gender)}
                </p>
              </div>
            )}
          </div>

          {/* Cobb Angle */}
          <div>
            <label className="label">Cobb Açısı (derece)</label>
            {isEditing ? (
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Activity className="w-5 h-5 text-primary-400" />
                </div>
                <input
                  type="number"
                  name="cobb_angle"
                  min="0"
                  max="180"
                  value={formData.cobb_angle || ''}
                  onChange={handleInputChange}
                  className="input pl-12"
                  placeholder="Ör: 25"
                />
              </div>
            ) : (
              <div className="p-4 bg-primary-50 rounded-xl">
                <p className="font-medium text-primary-900">{profile.cobb_angle}°</p>
              </div>
            )}
          </div>

          {/* Scoliosis Type */}
          <div>
            <label className="label">Skolyoz Tipi</label>
            {isEditing ? (
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Activity className="w-5 h-5 text-primary-400" />
                </div>
                <select
                  name="scoliosis_type"
                  value={formData.scoliosis_type || ''}
                  onChange={handleInputChange}
                  className="input pl-12 pr-10 appearance-none cursor-pointer"
                >
                  <option value="">Seçiniz</option>
                  <option value="C_SKOLYOZ">C Skolyoz</option>
                  <option value="TERS_SKOLYOZ">Ters Skolyoz</option>
                  <option value="S_SKOLYOZ">S Skolyoz</option>
                  <option value="TERS_S_SKOLYOZ">Ters S Skolyoz</option>
                </select>
                <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                  <ChevronDown className="w-5 h-5 text-primary-400" />
                </div>
              </div>
            ) : (
              <div className="p-4 bg-primary-50 rounded-xl">
                <p className="font-medium text-primary-900">
                  {formatScoliosisType(profile.scoliosis_type)}
                </p>
              </div>
            )}
          </div>

          {/* Last Updated */}
          <div className="pt-4 border-t border-primary-100">
            <div className="flex items-center gap-2 text-sm text-primary-500">
              <Clock className="w-4 h-4" />
              <span>
                Son güncelleme: {new Date(profile.updated_at).toLocaleString('tr-TR')}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
