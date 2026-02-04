import { useEffect, useState, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Exercise } from '../types';
import { PoseCamera } from '../components/PoseCamera';
import { ArrowLeft, Sparkles, Clock, Target } from 'lucide-react';

// Exercise data (should match Exercises.tsx)
const exerciseData: Record<string, Exercise> = {
  '1': {
    id: '1',
    name: 'Omuz Stretch',
    description: 'Omuz kaslarını esnetmek için yapılan germe hareketi',
    imageUrl: '/images/exercises/Shoulder Stretch Exercise Illustration.gif',
    videoUrl: '',
    isCompleted: false,
    aiValidated: false,
    category: 'Üst Vücut',
    duration: 300,
  },
  '2': {
    id: '2',
    name: 'Hamstring Stretch',
    description: 'Arka bacak kaslarını esnetmek için yapılan germe hareketi',
    imageUrl: '/images/exercises/Hamstring Stretch Exercise Illustration.gif',
    videoUrl: '',
    isCompleted: false,
    aiValidated: false,
    category: 'Alt Vücut',
    duration: 300,
  },
  '3': {
    id: '3',
    name: 'Quadriceps Stretch',
    description: 'Ön bacak kaslarını esnetmek için yapılan germe hareketi',
    imageUrl: '/images/exercises/Quad Stretch Exercise Illustration.gif',
    videoUrl: '',
    isCompleted: false,
    aiValidated: false,
    category: 'Alt Vücut',
    duration: 300,
  },
  '4': {
    id: '4',
    name: 'Triceps Stretch',
    description: 'Kol arkası kaslarını esnetmek için yapılan germe hareketi',
    imageUrl: '/images/exercises/Triceps Stretch Exercise Illustration.gif',
    videoUrl: '',
    isCompleted: false,
    aiValidated: false,
    category: 'Üst Vücut',
    duration: 300,
  },
  '5': {
    id: '5',
    name: 'Butterfly Stretch',
    description: 'İç bacak kaslarını esnetmek için yapılan germe hareketi',
    imageUrl: '/images/exercises/Butterfly Stretch Exercise Illustration.gif',
    videoUrl: '',
    isCompleted: false,
    aiValidated: false,
    category: 'Alt Vücut',
    duration: 300,
  },
  '6': {
    id: '6',
    name: 'Çapraz Germe',
    description: 'Vücudu çapraz şekilde esnetmek için yapılan germe hareketi',
    imageUrl: '/images/exercises/Obliques Stretch Exercise Illustration.gif',
    videoUrl: '',
    isCompleted: false,
    aiValidated: false,
    category: 'Tüm Vücut',
    duration: 300,
  },
  '7': {
    id: '7',
    name: 'Yan Germe',
    description: 'Yan kasları esnetmek için yapılan germe hareketi',
    imageUrl: '/images/exercises/Obliques Stretch Exercise Illustration.gif',
    videoUrl: '',
    isCompleted: false,
    aiValidated: false,
    category: 'Tüm Vücut',
    duration: 300,
  },
};

export function AIPractice() {
  const navigate = useNavigate();
  const { exerciseId } = useParams<{ exerciseId: string }>();
  const [exercise, setExercise] = useState<Exercise | null>(null);

  useEffect(() => {
    if (exerciseId && exerciseData[exerciseId]) {
      setExercise(exerciseData[exerciseId]);
    } else {
      navigate('/exercises');
    }
  }, [exerciseId, navigate]);

  const handleValidated = useCallback(() => {
    // Store validation in session/local storage or context
    if (exerciseId) {
      const completedExercises = JSON.parse(localStorage.getItem('completedExercises') || '[]');
      if (!completedExercises.includes(exerciseId)) {
        completedExercises.push(exerciseId);
        localStorage.setItem('completedExercises', JSON.stringify(completedExercises));
      }
    }
    // Navigate back after celebration animation
    setTimeout(() => {
      navigate('/exercises');
    }, 2500);
  }, [exerciseId, navigate]);

  const handleBack = () => {
    navigate('/exercises');
  };

  if (!exercise) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-primary-50 via-white to-primary-100 flex flex-col h-screen overflow-hidden">
      {/* Compact Header */}
      <header className="flex-shrink-0 px-4 py-3 bg-white/80 backdrop-blur-md border-b border-primary-100 safe-area-top">
        <div className="flex items-center justify-between max-w-4xl mx-auto">
          <button
            onClick={handleBack}
            className="flex items-center gap-2 text-primary-600 hover:text-primary-800 transition-colors touch-target"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="text-sm font-medium hidden sm:inline">Geri</span>
          </button>

          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div className="text-left">
              <h1 className="text-sm sm:text-base font-semibold text-primary-900 leading-tight">
                {exercise.name}
              </h1>
              <p className="text-xs text-primary-500 hidden sm:block">AI Pratik</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-primary-500">
              <Clock className="w-3.5 h-3.5" />
              <span>{Math.floor(exercise.duration / 60)} dk</span>
            </div>
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary-100 text-xs font-medium text-primary-700">
              <Target className="w-3.5 h-3.5" />
              <span>{exercise.category}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content - Fill remaining space */}
      <main className="flex-1 flex flex-col min-h-0 p-3 sm:p-4">
        <div className="flex-1 flex flex-col max-w-4xl mx-auto w-full min-h-0">
          <PoseCamera
            exercise={exercise}
            onValidated={handleValidated}
          />
        </div>
      </main>
    </div>
  );
}
