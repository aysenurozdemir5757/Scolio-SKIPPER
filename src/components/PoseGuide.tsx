import { Exercise } from '../types';

interface PoseGuideProps {
  exercise: Exercise;
}

export function PoseGuide({ exercise }: PoseGuideProps) {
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
        };

      case 'Hamstring Stretch':
        return {
          title: 'Arka Bacak Germe',
          steps: [
            'Bir bacağınızı düz şekilde öne uzatın',
            'Diğer bacağınızı hafifçe bükün',
            'Öne doğru eğilerek germe hissini arttırın',
          ],
        };

      case 'Quadriceps Stretch':
        return {
          title: 'Ön Bacak Germe',
          steps: [
            'Bir bacağınızı arkaya doğru bükün',
            'Dengenizi korumak için gerekirse bir yere tutunun',
            'Kalçanızı öne doğru itin',
          ],
        };

      case 'Triceps Stretch':
        return {
          title: 'Kol Arkası Germe',
          steps: [
            'Bir kolunuzu başınızın arkasına doğru bükün',
            'Diğer elinizle dirseğinizden destekleyin',
            'Nazikçe germe hissini arttırın',
          ],
        };

      case 'Butterfly Stretch':
        return {
          title: 'Kelebek Germe',
          steps: [
            'Ayak tabanlarınızı birleştirin',
            'Dizlerinizi yanlara doğru açın',
            'Üst vücudunuzu hafifçe öne eğin',
          ],
        };

      case 'Çapraz Germe':
        return {
          title: 'Çapraz Germe',
          steps: [
            'Bir kolunuzu göğsünüzün önünden karşı tarafa uzatın',
            'Diğer elinizle dirseğinizden destekleyin',
            'Omzunuzda germe hissini kontrol edin',
          ],
        };

      case 'Yan Germe':
        return {
          title: 'Yan Germe',
          steps: [
            'Ayaklarınızı omuz genişliğinde açın',
            'Bir kolunuzu başınızın üzerinden yana doğru uzatın',
            'Vücudunuzu yavaşça yana doğru eğin',
          ],
        };

      default:
        return {
          title: exercise.name,
          steps: [exercise.description],
        };
    }
  };

  const guide = getGuideText();

  return (
    <div className="bg-blue-50 p-4 rounded-lg mb-4">
      <h3 className="text-lg font-semibold text-blue-800 mb-2">
        {guide.title}
      </h3>
      <ol className="list-decimal list-inside space-y-2">
        {guide.steps.map((step, index) => (
          <li key={index} className="text-blue-700">
            {step}
          </li>
        ))}
      </ol>
    </div>
  );
} 