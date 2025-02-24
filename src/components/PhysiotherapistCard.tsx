import { useState } from 'react';
import { MessageCircle } from 'lucide-react';

interface PhysiotherapistProps {
  id: string;
  name: string;
  location: string;
  imageUrl: string;
  specialization: string;
}

export function PhysiotherapistCard({ name, location, imageUrl, specialization }: PhysiotherapistProps) {
  const [showChat, setShowChat] = useState(false);

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      <div className="relative">
        <img
          src={imageUrl}
          alt={name}
          className="w-full h-48 object-cover"
        />
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-4">
          <h3 className="text-white text-xl font-semibold">{name}</h3>
          <p className="text-white/90 text-sm">{location}</p>
        </div>
      </div>
      
      <div className="p-4">
        <p className="text-gray-600 mb-4">{specialization}</p>
        
        <button
          onClick={() => setShowChat(true)}
          className="flex items-center justify-center w-full px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
        >
          <MessageCircle className="w-5 h-5 mr-2" />
          Mesaj Gönder
        </button>
      </div>

      {showChat && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">
                {name} ile Sohbet
              </h3>
              <button
                onClick={() => setShowChat(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>
            
            <div className="h-64 bg-gray-50 rounded-lg mb-4 p-4 overflow-y-auto">
              {/* Chat messages will go here */}
              <p className="text-gray-500 text-center">
                Henüz mesaj yok
              </p>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Mesajınızı yazın..."
                className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
              >
                Gönder
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 