import { Exercise } from '../types';
import { Camera } from 'lucide-react';

interface ExerciseCardProps {
  exercise: Exercise;
  onComplete: (id: string) => void;
  onStartCamera: (id: string) => void;
}

const DEFAULT_IMAGE = '/images/exercises/default-exercise.png';

export function ExerciseCard({ exercise, onComplete, onStartCamera }: ExerciseCardProps) {
  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      <div className="relative aspect-video">
        <img
          src={exercise.imageUrl}
          alt={exercise.name}
          className="w-full h-full object-cover"
          onError={(e) => {
            console.error(`Failed to load image: ${exercise.imageUrl}`);
            const target = e.target as HTMLImageElement;
            target.src = DEFAULT_IMAGE;
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-4">
          <h3 className="text-xl font-semibold text-white">{exercise.name}</h3>
        </div>
      </div>

      <div className="p-4">
        <p className="text-gray-600 mb-4">{exercise.description}</p>

        <div className="flex items-center justify-between">
          <button
            onClick={() => onStartCamera(exercise.id)}
            className="flex items-center px-3 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors"
            title="Start Camera"
          >
            <Camera className="w-4 h-4 mr-2" />
            Kamera
          </button>

          <button
            onClick={() => onComplete(exercise.id)}
            className={`flex items-center px-4 py-2 rounded-lg transition-colors ${
              exercise.isCompleted
                ? 'bg-green-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {exercise.isCompleted ? 'Tamamlandı' : 'Tamamla'}
          </button>
        </div>

        {exercise.aiValidated && (
          <div className="mt-4">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
              AI Onaylı ✓
            </span>
          </div>
        )}
      </div>
    </div>
  );
} 