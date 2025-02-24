import { PhysiotherapistCard } from '../components/PhysiotherapistCard';

const physiotherapists = [
  {
    id: '1',
    name: 'Dr. Ayşe Yılmaz',
    location: 'İstanbul, Kadıköy',
    imageUrl: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?q=80&w=800&h=600&fit=crop',
    specialization: 'Skolyoz ve Postür Bozuklukları Uzmanı',
  },
  {
    id: '2',
    name: 'Dr. Mehmet Demir',
    location: 'İstanbul, Şişli',
    imageUrl: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?q=80&w=800&h=600&fit=crop',
    specialization: 'Pediatrik Fizyoterapi Uzmanı',
  },
  {
    id: '3',
    name: 'Dr. Zeynep Kaya',
    location: 'İstanbul, Beşiktaş',
    imageUrl: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?q=80&w=800&h=600&fit=crop',
    specialization: 'Omurga Rehabilitasyonu Uzmanı',
  },
  {
    id: '4',
    name: 'Dr. Can Özkan',
    location: 'İstanbul, Bakırköy',
    imageUrl: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?q=80&w=800&h=600&fit=crop',
    specialization: 'Spor Fizyoterapisti',
  },
];

export function Physiotherapists() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Fizyoterapistler</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {physiotherapists.map(physio => (
          <PhysiotherapistCard
            key={physio.id}
            {...physio}
          />
        ))}
      </div>
    </div>
  );
}