import { Exercise } from '../types';
import { CheckCircle, Circle, Info } from 'lucide-react';

interface PoseGuideProps {
  exercise: Exercise;
  currentStep?: number;
  isCorrect?: boolean;
}

export function PoseGuide({ exercise, currentStep = 0, isCorrect = false }: PoseGuideProps) {
  const getGuideText = () => {
    switch (exercise.name) {
      case 'Omuz Stretch':
        return {
          title: 'Omuz Germe Egzersizi',
          steps: [
            'Kollarınızı omuz hizasında yanlara doğru açın',
            'Kollarınızı yere paralel tutun',
            'Pozisyonu 10-15 saniye koruyun',
          ],
          tips: 'Omuzlarınızı rahat tutun, zorlamayın.',
        };

      case 'Hamstring Stretch':
        return {
          title: 'Arka Bacak Germe',
          steps: [
            'Bir bacağınızı düz şekilde öne uzatın',
            'Diğer bacağınızı hafifçe bükün',
            'Öne doğru eğilerek germe hissini arttırın',
          ],
          tips: 'Dizinizi kilitlemeden düz tutun.',
        };

      case 'Quadriceps Stretch':
        return {
          title: 'Ön Bacak Germe',
          steps: [
            'Bir bacağınızı arkaya doğru bükün',
            'Dengenizi korumak için gerekirse bir yere tutunun',
            'Kalçanızı öne doğru itin',
          ],
          tips: 'Sırtınızı dik tutmaya özen gösterin.',
        };

      case 'Triceps Stretch':
        return {
          title: 'Kol Arkası Germe',
          steps: [
            'Bir kolunuzu başınızın arkasına doğru bükün',
            'Diğer elinizle dirseğinizden destekleyin',
            'Nazikçe germe hissini arttırın',
          ],
          tips: 'Baş ve boyun rahat konumda olmalı.',
        };

      case 'Butterfly Stretch':
        return {
          title: 'Kelebek Germe',
          steps: [
            'Ayak tabanlarınızı birleştirin',
            'Dizlerinizi yanlara doğru açın',
            'Üst vücudunuzu hafifçe öne eğin',
          ],
          tips: 'Sırtınızı düz tutarak eğilin.',
        };

      case 'Çapraz Germe':
        return {
          title: 'Çapraz Germe',
          steps: [
            'Bir kolunuzu göğsünüzün önünden karşı tarafa uzatın',
            'Diğer elinizle dirseğinizden destekleyin',
            'Omzunuzda germe hissini kontrol edin',
          ],
          tips: 'Omzunuzu aşağıda tutun.',
        };

      case 'Yan Germe':
        return {
          title: 'Yan Germe',
          steps: [
            'Ayaklarınızı omuz genişliğinde açın',
            'Bir kolunuzu başınızın üzerinden yana doğru uzatın',
            'Vücudunuzu yavaşça yana doğru eğin',
          ],
          tips: 'Kalçanızı sabit tutun, sadece üst gövde eğilsin.',
        };

      default:
        return {
          title: exercise.name,
          steps: [exercise.description],
          tips: '',
        };
    }
  };

  const guide = getGuideText();

  return (
    <div className={`rounded-xl p-3 transition-all duration-300 ${
      isCorrect
        ? 'bg-success-50 border border-success-200'
        : 'bg-white border border-primary-100'
    }`}>
      <div className="flex items-center justify-between gap-2 mb-2">
        <h3 className={`text-sm font-semibold font-heading ${
          isCorrect ? 'text-success-700' : 'text-primary-800'
        }`}>
          {guide.title}
        </h3>
        {isCorrect && (
          <span className="px-2 py-0.5 rounded-full bg-success-500 text-white text-xs font-medium flex items-center gap-1 animate-scale-in">
            <CheckCircle className="w-3 h-3" />
            Doğru!
          </span>
        )}
      </div>

      {/* Compact steps - horizontal on larger screens */}
      <div className="flex flex-wrap gap-x-4 gap-y-1">
        {guide.steps.map((step, index) => {
          const isCompleted = isCorrect || index < currentStep;
          const isCurrent = index === currentStep && !isCorrect;

          return (
            <div
              key={index}
              className={`flex items-center gap-1.5 text-xs transition-all duration-200 ${
                isCompleted
                  ? 'text-success-600'
                  : isCurrent
                    ? 'text-primary-800 font-medium'
                    : 'text-primary-400'
              }`}
            >
              {isCompleted ? (
                <CheckCircle className="w-3.5 h-3.5 text-success-500 flex-shrink-0" />
              ) : (
                <Circle className={`w-3.5 h-3.5 flex-shrink-0 ${isCurrent ? 'text-primary-500' : 'text-primary-300'}`} />
              )}
              <span className="line-clamp-1">{step}</span>
            </div>
          );
        })}
      </div>

      {/* Compact tips */}
      {guide.tips && !isCorrect && (
        <div className={`mt-2 pt-2 border-t flex items-center gap-1.5 ${
          isCorrect ? 'border-success-200' : 'border-primary-100'
        }`}>
          <Info className="w-3.5 h-3.5 flex-shrink-0 text-primary-400" />
          <p className="text-xs text-primary-500 line-clamp-1">
            <span className="font-medium">İpucu:</span> {guide.tips}
          </p>
        </div>
      )}
    </div>
  );
}
