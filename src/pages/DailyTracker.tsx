import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isToday, isSameDay } from 'date-fns';
import { tr } from 'date-fns/locale';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { DailyExercise } from '../types';

export function DailyTracker() {
  const { user } = useAuth();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [exercises, setExercises] = useState<DailyExercise[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchMonthlyExercises();
    }
  }, [user, currentDate]);

  const fetchMonthlyExercises = async () => {
    try {
      setLoading(true);
      const startDate = startOfMonth(currentDate);
      const endDate = endOfMonth(currentDate);

      const { data, error } = await supabase
        .from('daily_exercises')
        .select('*')
        .eq('user_id', user?.id)
        .gte('date', format(startDate, 'yyyy-MM-dd'))
        .lte('date', format(endDate, 'yyyy-MM-dd'));

      if (error) throw error;
      setExercises(data || []);
    } catch (error) {
      console.error('Error fetching exercises:', error);
    } finally {
      setLoading(false);
    }
  };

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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'complete':
        return 'bg-green-500';
      case 'partial':
        return 'bg-orange-500';
      case 'incomplete':
        return 'bg-red-500';
      default:
        return 'bg-gray-200';
    }
  };

  const days = eachDayOfInterval({
    start: startOfMonth(currentDate),
    end: endOfMonth(currentDate)
  });

  const previousMonth = () => {
    setCurrentDate(date => new Date(date.getFullYear(), date.getMonth() - 1));
  };

  const nextMonth = () => {
    setCurrentDate(date => new Date(date.getFullYear(), date.getMonth() + 1));
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Günlük Egzersiz Takibi</h1>

        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-700">
            {format(currentDate, 'MMMM yyyy', { locale: tr })}
          </h2>
          <div className="flex space-x-2">
            <button
              onClick={previousMonth}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              onClick={nextMonth}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-2 mb-2">
          {['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'].map(day => (
            <div key={day} className="text-center text-sm font-medium text-gray-500">
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-2">
          {days.map((day, index) => {
            const status = getDayStatus(day);
            return (
              <div
                key={day.toString()}
                className={`aspect-square flex items-center justify-center relative ${
                  isToday(day) ? 'border-2 border-blue-500 rounded-lg' : ''
                }`}
              >
                <div
                  className={`w-full h-full absolute rounded-lg ${getStatusColor(status)} opacity-20`}
                />
                <span className={`relative z-10 text-sm ${
                  isToday(day) ? 'font-bold text-blue-600' : 'text-gray-700'
                }`}>
                  {format(day, 'd')}
                </span>
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex items-center justify-center space-x-4">
          <div className="flex items-center">
            <div className="w-4 h-4 rounded bg-green-500 opacity-20 mr-2" />
            <span className="text-sm text-gray-600">Tamamlandı</span>
          </div>
          <div className="flex items-center">
            <div className="w-4 h-4 rounded bg-orange-500 opacity-20 mr-2" />
            <span className="text-sm text-gray-600">Kısmen Tamamlandı</span>
          </div>
          <div className="flex items-center">
            <div className="w-4 h-4 rounded bg-red-500 opacity-20 mr-2" />
            <span className="text-sm text-gray-600">Tamamlanmadı</span>
          </div>
        </div>
      </div>
    </div>
  );
}