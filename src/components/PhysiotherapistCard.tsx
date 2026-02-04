import { useState } from 'react';
import { MessageCircle, MapPin, Award, X, Send } from 'lucide-react';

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
    <>
      <div className="card-interactive overflow-hidden group">
        {/* Image Section */}
        <div className="relative aspect-[4/3]">
          <img
            src={imageUrl}
            alt={name}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

          {/* Info Overlay */}
          <div className="absolute bottom-0 left-0 right-0 p-4">
            <h3 className="text-lg sm:text-xl font-semibold font-heading text-white mb-1">
              {name}
            </h3>
            <div className="flex items-center gap-1.5 text-white/80 text-sm">
              <MapPin className="w-4 h-4" />
              <span>{location}</span>
            </div>
          </div>
        </div>

        {/* Content Section */}
        <div className="p-4 sm:p-5">
          {/* Specialization */}
          <div className="flex items-start gap-2 mb-4">
            <Award className="w-4 h-4 text-primary-500 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-primary-600 line-clamp-2">
              {specialization}
            </p>
          </div>

          {/* Chat Button */}
          <button
            onClick={() => setShowChat(true)}
            className="btn-primary w-full h-11 text-sm touch-target"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Mesaj Gönder</span>
          </button>
        </div>
      </div>

      {/* Chat Modal */}
      {showChat && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-primary-950/60 backdrop-blur-sm"
            onClick={() => setShowChat(false)}
          />

          {/* Modal Content */}
          <div className="relative w-full max-w-md card p-0 overflow-hidden animate-scale-in">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-primary-100">
              <div className="flex items-center gap-3">
                <img
                  src={imageUrl}
                  alt={name}
                  className="w-10 h-10 rounded-xl object-cover"
                />
                <div>
                  <h3 className="font-semibold font-heading text-primary-900">
                    {name}
                  </h3>
                  <p className="text-xs text-primary-500">{specialization}</p>
                </div>
              </div>
              <button
                onClick={() => setShowChat(false)}
                className="w-10 h-10 rounded-xl bg-primary-100 hover:bg-primary-200 flex items-center justify-center text-primary-600 transition-colors cursor-pointer touch-target"
                aria-label="Kapat"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Chat Area */}
            <div className="h-72 sm:h-80 bg-primary-50 p-4 overflow-y-auto">
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-primary-100 flex items-center justify-center">
                    <MessageCircle className="w-6 h-6 text-primary-400" />
                  </div>
                  <p className="text-sm text-primary-500">
                    Henüz mesaj yok
                  </p>
                  <p className="text-xs text-primary-400 mt-1">
                    Mesaj göndererek sohbeti başlatın
                  </p>
                </div>
              </div>
            </div>

            {/* Input Area */}
            <div className="p-4 border-t border-primary-100">
              <div className="flex gap-3">
                <input
                  type="text"
                  placeholder="Mesajınızı yazın..."
                  className="input flex-1"
                />
                <button className="btn-primary h-12 px-4 touch-target">
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
