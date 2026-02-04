import { useState } from 'react';
import { ExerciseCard } from '../components/ExerciseCard';
import { PoseCamera } from '../components/PoseCamera';
import { Exercise } from '../types';
import {
  Dumbbell, X, Filter, ChevronDown, Sparkles,
  Check, AlertCircle
} from 'lucide-react';

const defaultExercises: Exercise[] = [
  {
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
  {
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
  {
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
  {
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
  {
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
  {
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
  {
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
];

const categories = ['Tüm Kategoriler', 'Üst Vücut', 'Alt Vücut', 'Tüm Vücut'];

export function Exercises() {
  const [exercises, setExercises] = useState<Exercise[]>(defaultExercises);
  const [showCamera, setShowCamera] = useState<boolean>(false);
  const [selectedExerciseId, setSelectedExerciseId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('Tüm Kategoriler');

  const handleComplete = (id: string) => {
    setExercises(prevExercises =>
      prevExercises.map(exercise =>
        exercise.id === id
          ? { ...exercise, isCompleted: !exercise.isCompleted }
          : exercise
      )
    );
  };

  const handleStartCamera = (id: string) => {
    setSelectedExerciseId(id);
    setShowCamera(true);
  };

  const handlePoseValidated = () => {
    if (selectedExerciseId) {
      setExercises(prevExercises =>
        prevExercises.map(exercise =>
          exercise.id === selectedExerciseId
            ? { ...exercise, aiValidated: true, isCompleted: true }
            : exercise
        )
      );
      setTimeout(() => {
        setShowCamera(false);
        setSelectedExerciseId(null);
      }, 1000);
    }
  };

  const selectedExercise = exercises.find(ex => ex.id === selectedExerciseId);

  const filteredExercises = selectedCategory === 'Tüm Kategoriler'
    ? exercises
    : exercises.filter(ex => ex.category === selectedCategory);

  const completedCount = exercises.filter(ex => ex.isCompleted).length;
  const totalCount = exercises.length;

  return (
    <div className="space-y-6 py-2">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="page-title flex items-center gap-3">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl gradient-primary flex items-center justify-center shadow-button">
              <Dumbbell className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
            </div>
            Egzersiz Kütüphanesi
          </h1>
          <p className="page-subtitle">
            AI destekli egzersizlerle doğru pozisyonu öğrenin
          </p>
        </div>

        {/* Progress Badge */}
        <div className="flex items-center gap-3">
          <div className="card px-4 py-2.5 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-success-100 flex items-center justify-center">
              <Check className="w-4 h-4 text-success-600" />
            </div>
            <div>
              <p className="text-xs text-primary-500">Tamamlanan</p>
              <p className="font-semibold text-primary-900">{completedCount}/{totalCount}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Section */}
      <div className="card p-4 flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="flex items-center gap-2 text-primary-600">
          <Filter className="w-5 h-5" />
          <span className="font-medium">Filtrele:</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer touch-target ${
                selectedCategory === category
                  ? 'bg-primary-600 text-white shadow-button'
                  : 'bg-primary-50 text-primary-600 hover:bg-primary-100'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Camera Modal */}
      {showCamera && selectedExercise && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-primary-950/60 backdrop-blur-sm"
            onClick={() => {
              setShowCamera(false);
              setSelectedExerciseId(null);
            }}
          />

          {/* Modal Content */}
          <div className="relative w-full max-w-4xl card p-0 overflow-hidden animate-scale-in">
            {/* Header */}
            <div className="flex items-center justify-between p-4 sm:p-6 border-b border-primary-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary-100 flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-primary-600" />
                </div>
                <div>
                  <h2 className="text-lg sm:text-xl font-semibold font-heading text-primary-900">
                    {selectedExercise.name}
                  </h2>
                  <p className="text-sm text-primary-500">AI Destekli Pratik</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setShowCamera(false);
                  setSelectedExerciseId(null);
                }}
                className="w-10 h-10 rounded-xl bg-primary-100 hover:bg-primary-200 flex items-center justify-center text-primary-600 transition-colors cursor-pointer touch-target"
                aria-label="Kapat"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Camera View */}
            <div className="p-4 sm:p-6">
              <PoseCamera
                exercise={selectedExercise}
                onValidated={handlePoseValidated}
              />

              {/* Instructions */}
              <div className="mt-4 p-4 bg-primary-50 rounded-xl flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-primary-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-primary-700">
                  {selectedExercise.description}. Kamera önünde pozisyonu doğru şekilde
                  tutun, AI otomatik olarak değerlendirecektir.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Exercises Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {filteredExercises.map((exercise, index) => (
          <div
            key={exercise.id}
            className="animate-slide-up"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <ExerciseCard
              exercise={exercise}
              onComplete={handleComplete}
              onStartCamera={handleStartCamera}
            />
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredExercises.length === 0 && (
        <div className="card p-8 sm:p-12 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-primary-100 flex items-center justify-center">
            <Dumbbell className="w-8 h-8 text-primary-400" />
          </div>
          <h3 className="text-lg font-semibold text-primary-900 mb-2">
            Bu kategoride egzersiz bulunamadı
          </h3>
          <p className="text-sm text-primary-600">
            Farklı bir kategori seçmeyi deneyin
          </p>
        </div>
      )}
    </div>
  );
}
