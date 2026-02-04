import { PhysiotherapistCard } from '../components/PhysiotherapistCard';
import { Users, Search } from 'lucide-react';
import { useState } from 'react';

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
  const [searchQuery, setSearchQuery] = useState('');

  const filteredPhysiotherapists = physiotherapists.filter(physio =>
    physio.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    physio.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
    physio.specialization.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 py-2">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="page-title flex items-center gap-3">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl gradient-primary flex items-center justify-center shadow-button">
              <Users className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
            </div>
            Fizyoterapistler
          </h1>
          <p className="page-subtitle">
            Uzman fizyoterapistlerle iletişime geçin
          </p>
        </div>

        {/* Count Badge */}
        <div className="card px-4 py-2.5">
          <p className="text-sm text-primary-600">
            <span className="font-semibold text-primary-900">{filteredPhysiotherapists.length}</span> fizyoterapist bulundu
          </p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="card p-4">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search className="w-5 h-5 text-primary-400" />
          </div>
          <input
            type="text"
            placeholder="İsim, konum veya uzmanlık alanı ile ara..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input pl-12"
          />
        </div>
      </div>

      {/* Physiotherapists Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
        {filteredPhysiotherapists.map((physio, index) => (
          <div
            key={physio.id}
            className="animate-slide-up"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <PhysiotherapistCard {...physio} />
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredPhysiotherapists.length === 0 && (
        <div className="card p-8 sm:p-12 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-primary-100 flex items-center justify-center">
            <Users className="w-8 h-8 text-primary-400" />
          </div>
          <h3 className="text-lg font-semibold text-primary-900 mb-2">
            Fizyoterapist bulunamadı
          </h3>
          <p className="text-sm text-primary-600">
            Farklı arama kriterleri deneyin
          </p>
        </div>
      )}
    </div>
  );
}
