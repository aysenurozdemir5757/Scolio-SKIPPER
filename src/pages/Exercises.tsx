import { useState } from 'react';
import { ExerciseCard } from '../components/ExerciseCard';
import { PoseCamera } from '../components/PoseCamera';
import { Exercise } from '../types';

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

export function Exercises() {
  const [exercises, setExercises] = useState<Exercise[]>(defaultExercises);
  const [showCamera, setShowCamera] = useState<boolean>(false);
  const [selectedExerciseId, setSelectedExerciseId] = useState<string | null>(null);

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

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Egzersiz Kütüphanesi</h1>
        <div className="flex items-center gap-4">
          <select className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option value="">Tüm Kategoriler</option>
            <option value="Üst Vücut">Üst Vücut</option>
            <option value="Alt Vücut">Alt Vücut</option>
            <option value="Tüm Vücut">Tüm Vücut</option>
          </select>
        </div>
      </div>
      
      {showCamera && selectedExercise && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg max-w-4xl w-full">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">
                {selectedExercise.name}
              </h2>
              <button
                onClick={() => {
                  setShowCamera(false);
                  setSelectedExerciseId(null);
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>
            <PoseCamera
              exercise={selectedExercise}
              onValidated={handlePoseValidated}
            />
            <p className="mt-4 text-sm text-gray-600">
              {selectedExercise.description}
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {exercises.map(exercise => (
          <ExerciseCard
            key={exercise.id}
            exercise={exercise}
            onComplete={handleComplete}
            onStartCamera={handleStartCamera}
          />
        ))}
      </div>
    </div>
  );
}