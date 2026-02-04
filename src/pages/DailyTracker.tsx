import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isToday, isSameDay, getDay } from 'date-fns';
import { tr } from 'date-fns/locale';
import { ChevronLeft, ChevronRight, Calendar, Check, AlertCircle, Clock, Loader2 } from 'lucide-react';
import type { DailyExercise } from '../types';

export function DailyTracker() {
  const { user } = useAuth();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [exercises, setExercises] = useState<DailyExercise[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchMonthlyExercises = useCallback(async () => {
    const userId = user?.id;
    if (!userId) return;

    try {
      setLoading(true);
      const startDate = startOfMonth(currentDate);
      const endDate = endOfMonth(currentDate);

      const { data, error } = await supabase
        .from('daily_exercises')
        .select('*')
        .eq('user_id', userId)
        .gte('date', format(startDate, 'yyyy-MM-dd'))
        .lte('date', format(endDate, 'yyyy-MM-dd'));

      if (error) throw error;
      setExercises(data || []);
    } catch (error) {
      console.error('Error fetching exercises:', error);
    } finally {
      setLoading(false);
    }
  }, [currentDate, user?.id]);

  useEffect(() => {
    if (user) {
      void fetchMonthlyExercises();
    }
  }, [user, fetchMonthlyExercises]);

  const getDayStatus = (date: Date) => {
    const dayExercises = exercises.filter(ex =>
      isSameDay(new Date(ex.date), date)
    );

    if (dayExercises.length === 0) return 'none';

    const completedCount = dayExercises.filter(ex => ex.completed).length;
    const totalCount = dayExercises.length;
    const completionRate = completedCount / totalCount;

    if (completionRate === 1) return 'complete';
    if (completionRate > 0) return 'partial';
    return 'incomplete';
  };

  const getStatusStyles = (status: string) => {
    switch (status) {
      case 'complete':
        return {
          bg: 'bg-success-100',
          ring: 'ring-success-500',
          text: 'text-success-700',
          dot: 'bg-success-500',
        };
      case 'partial':
        return {
          bg: 'bg-warning-100',
          ring: 'ring-warning-500',
          text: 'text-warning-700',
          dot: 'bg-warning-500',
        };
      case 'incomplete':
        return {
          bg: 'bg-error-100',
          ring: 'ring-error-500',
          text: 'text-error-700',
          dot: 'bg-error-500',
        };
      default:
        return {
          bg: 'bg-transparent',
          ring: '',
          text: 'text-primary-600',
          dot: 'bg-primary-200',
        };
    }
  };

  const days = eachDayOfInterval({
    start: startOfMonth(currentDate),
    end: endOfMonth(currentDate)
  });

  // Calculate empty cells for the first week
  const firstDayOfMonth = getDay(startOfMonth(currentDate));
  const emptyDays = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1;

  const previousMonth = () => {
    setCurrentDate(date => new Date(date.getFullYear(), date.getMonth() - 1));
  };

  const nextMonth = () => {
    setCurrentDate(date => new Date(date.getFullYear(), date.getMonth() + 1));
  };

  const monthStats = {
    complete: exercises.filter(ex => ex.completed).length,
    total: exercises.length,
  };

  return (
    <div className="space-y-6 py-2">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="page-title flex items-center gap-3">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl gradient-primary flex items-center justify-center shadow-button">
              <Calendar className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
            </div>
            Günlük Takip
          </h1>
          <p className="page-subtitle">
            Egzersiz geçmişinizi takip edin
          </p>
        </div>

        {/* Month Stats */}
        {monthStats.total > 0 && (
          <div className="card px-4 py-2.5 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-success-100 flex items-center justify-center">
              <Check className="w-4 h-4 text-success-600" />
            </div>
            <div>
              <p className="text-xs text-primary-500">Bu Ay</p>
              <p className="font-semibold text-primary-900">
                {monthStats.complete}/{monthStats.total} Egzersiz
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Calendar Card */}
      <div className="card p-4 sm:p-6">
        {/* Month Navigation */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg sm:text-xl font-semibold font-heading text-primary-900 capitalize">
            {format(currentDate, 'MMMM yyyy', { locale: tr })}
          </h2>
          <div className="flex items-center gap-2">
            <button
              onClick={previousMonth}
              className="w-10 h-10 rounded-xl bg-primary-50 hover:bg-primary-100 flex items-center justify-center text-primary-600 transition-colors cursor-pointer touch-target"
              aria-label="Önceki ay"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={nextMonth}
              className="w-10 h-10 rounded-xl bg-primary-50 hover:bg-primary-100 flex items-center justify-center text-primary-600 transition-colors cursor-pointer touch-target"
              aria-label="Sonraki ay"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Day Headers */}
        <div className="grid grid-cols-7 gap-1 sm:gap-2 mb-2">
          {['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'].map(day => (
            <div
              key={day}
              className="text-center text-xs sm:text-sm font-medium text-primary-500 py-2"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-1 sm:gap-2">
          {/* Empty cells for alignment */}
          {Array.from({ length: emptyDays }).map((_, index) => (
            <div key={`empty-${index}`} className="aspect-square" />
          ))}

          {/* Days */}
          {days.map((day) => {
            const status = getDayStatus(day);
            const styles = getStatusStyles(status);
            const today = isToday(day);

            return (
              <div
                key={day.toString()}
                className={`aspect-square flex items-center justify-center relative rounded-xl transition-all duration-200 ${
                  styles.bg
                } ${
                  today ? `ring-2 ${styles.ring || 'ring-primary-500'}` : ''
                }`}
              >
                <span className={`text-sm sm:text-base font-medium ${
                  today ? 'font-bold' : ''
                } ${styles.text}`}>
                  {format(day, 'd')}
                </span>

                {/* Status indicator dot */}
                {status !== 'none' && (
                  <div className={`absolute bottom-1 sm:bottom-1.5 w-1.5 h-1.5 rounded-full ${styles.dot}`} />
                )}
              </div>
            );
          })}
        </div>

        {/* Loading State */}
        {loading && (
          <div className="mt-6 flex items-center justify-center gap-2 text-primary-500">
            <Loader2 className="w-5 h-5 animate-spin" />
            <span className="text-sm">Yükleniyor...</span>
          </div>
        )}

        {/* Legend */}
        <div className="mt-6 pt-6 border-t border-primary-100">
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-success-100 flex items-center justify-center">
                <div className="w-1.5 h-1.5 rounded-full bg-success-500" />
              </div>
              <span className="text-sm text-primary-600">Tamamlandı</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-warning-100 flex items-center justify-center">
                <div className="w-1.5 h-1.5 rounded-full bg-warning-500" />
              </div>
              <span className="text-sm text-primary-600">Kısmen</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-error-100 flex items-center justify-center">
                <div className="w-1.5 h-1.5 rounded-full bg-error-500" />
              </div>
              <span className="text-sm text-primary-600">Yapılmadı</span>
            </div>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {!loading && exercises.length === 0 && (
        <div className="card p-6 sm:p-8 text-center">
          <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-primary-100 flex items-center justify-center">
            <Clock className="w-7 h-7 text-primary-400" />
          </div>
          <h3 className="text-lg font-semibold text-primary-900 mb-2">
            Bu ay henüz egzersiz kaydı yok
          </h3>
          <p className="text-sm text-primary-600 max-w-sm mx-auto">
            Egzersiz yaparak günlük takibinizi başlatın. Her gün düzenli egzersiz yapmak
            tedavi sürecinizi hızlandırır.
          </p>
        </div>
      )}
    </div>
  );
}
