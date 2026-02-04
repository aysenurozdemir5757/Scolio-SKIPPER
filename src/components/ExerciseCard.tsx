import { Exercise } from '../types';
import { Camera, Check, Sparkles, Clock, ChevronRight } from 'lucide-react';

interface ExerciseCardProps {
  exercise: Exercise;
  onComplete: (id: string) => void;
  onStartCamera: (id: string) => void;
}

const DEFAULT_IMAGE = '/images/exercises/default-exercise.png';

export function ExerciseCard({ exercise, onComplete, onStartCamera }: ExerciseCardProps) {
  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    return `${mins} dk`;
  };

  return (
    <div className="card-interactive overflow-hidden group">
      {/* Image Section */}
      <div className="relative aspect-video">
        <img
          src={exercise.imageUrl}
          alt={exercise.name}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          onError={(e) => {
            console.error(`Failed to load image: ${exercise.imageUrl}`);
            const target = e.target as HTMLImageElement;
            target.src = DEFAULT_IMAGE;
          }}
        />
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

        {/* Category Badge */}
        <div className="absolute top-3 left-3">
          <span className="badge bg-white/90 text-primary-700 backdrop-blur-sm">
            {exercise.category}
          </span>
        </div>

        {/* AI Validated Badge */}
        {exercise.aiValidated && (
          <div className="absolute top-3 right-3">
            <span className="badge bg-success-500 text-white flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              AI Onaylı
            </span>
          </div>
        )}

        {/* Title & Duration */}
        <div className="absolute bottom-0 left-0 right-0 p-4">
          <h3 className="text-lg sm:text-xl font-semibold font-heading text-white mb-1">
            {exercise.name}
          </h3>
          <div className="flex items-center gap-1 text-white/80 text-sm">
            <Clock className="w-4 h-4" />
            <span>{formatDuration(exercise.duration)}</span>
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="p-4 sm:p-5">
        <p className="text-sm text-primary-600 mb-4 line-clamp-2">
          {exercise.description}
        </p>

        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => onStartCamera(exercise.id)}
            className="btn-primary flex-1 h-11 text-sm touch-target"
            title="AI ile Pratik Yap"
          >
            <Camera className="w-4 h-4" />
            <span className="hidden sm:inline">AI Pratik</span>
            <span className="sm:hidden">Kamera</span>
          </button>

          <button
            onClick={() => onComplete(exercise.id)}
            className={`btn h-11 text-sm touch-target transition-all duration-200 ${
              exercise.isCompleted
                ? 'bg-success-600 text-white hover:bg-success-700'
                : 'btn-secondary'
            }`}
          >
            {exercise.isCompleted ? (
              <>
                <Check className="w-4 h-4" />
                <span className="hidden sm:inline">Tamamlandı</span>
              </>
            ) : (
              <>
                <span>Tamamla</span>
                <ChevronRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
