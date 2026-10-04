import React from 'react';
import { 
  Building2, MapPin, Users, History, Award, Sparkles, 
  ExternalLink, Compass, ShieldCheck, ChevronDown
} from 'lucide-react';
import { Button } from '../../../components/ui/Button';

export interface VillageStorefrontInfo {
  id: number;
  name: string;
  slug: string;
  century: string;
  province: string;
  artisansCount: number;
  specialty: string;
  summary: string;
  coverImage: string;
  passportCount: number;
}

interface DigitalStorefrontHeaderProps {
  currentVillage: VillageStorefrontInfo;
  allVillages: VillageStorefrontInfo[];
  onSelectVillage: (village: VillageStorefrontInfo) => void;
  onExploreOnMap: () => void;
}

export const DigitalStorefrontHeader: React.FC<DigitalStorefrontHeaderProps> = ({
  currentVillage,
  allVillages,
  onSelectVillage,
  onExploreOnMap
}) => {
  return (
    <div className="relative rounded-3xl overflow-hidden border border-heritage-gold/50 shadow-xl bg-heritage-indigo text-white mb-10">
      {/* Background Image with Gradient Overlay */}
      <div className="absolute inset-0">
        <img
          src={currentVillage.coverImage}
          alt={currentVillage.name}
          className="w-full h-full object-cover opacity-35 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1C2D37] via-[#1C2D37]/80 to-transparent" />
      </div>

      <div className="relative z-10 p-6 sm:p-10 space-y-6">
        {/* Top Village Selector Dropdown */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
            <span className="text-xs uppercase tracking-widest text-heritage-gold font-bold font-mono">
              DIGITAL VILLAGE STOREFRONT • GIAN HÀNG DI SẢN LÀNG NGHỀ
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative inline-block">
              <select
                value={currentVillage.id}
                onChange={(e) => {
                  const selected = allVillages.find(v => v.id === Number(e.target.value));
                  if (selected) onSelectVillage(selected);
                }}
                className="appearance-none bg-black/60 hover:bg-black/80 backdrop-blur-md text-white text-xs font-bold px-4 py-2 pr-8 rounded-xl border border-white/20 focus:outline-none focus:ring-2 focus:ring-heritage-gold cursor-pointer transition-all"
              >
                {allVillages.map((v) => (
                  <option key={v.id} value={v.id} className="bg-heritage-indigo text-white">
                    {v.name} ({v.province})
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-white/70 absolute right-3 top-3 pointer-events-none" />
            </div>

            <Button
              variant="secondary"
              size="sm"
              onClick={onExploreOnMap}
              className="bg-white/10 hover:bg-white/20 text-white border-white/20 text-xs gap-1.5"
            >
              <Compass className="w-3.5 h-3.5 text-heritage-gold" />
              <span>Xem Bản Đồ GIS</span>
            </Button>
          </div>
        </div>

        {/* Village Title & Story */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-8 space-y-3">
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-heritage-gold uppercase tracking-wider flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                {currentVillage.province}
              </span>
              <span className="text-xs text-white/50">•</span>
              <span className="text-xs text-white/80 font-mono">
                Thành lập: {currentVillage.century}
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-heading font-bold text-white tracking-wide">
              {currentVillage.name}
            </h1>

            <p className="text-xs sm:text-sm text-white/80 leading-relaxed font-sans max-w-2xl">
              {currentVillage.summary}
            </p>
          </div>

          {/* Quick Metrics of Village */}
          <div className="lg:col-span-4 grid grid-cols-3 gap-3 p-4 rounded-2xl bg-black/40 backdrop-blur-md border border-white/15 text-center">
            <div>
              <span className="text-xl font-heading font-bold text-heritage-gold block">
                {currentVillage.artisansCount}
              </span>
              <span className="text-[10px] text-white/70">Nghệ nhân</span>
            </div>
            <div>
              <span className="text-xl font-heading font-bold text-emerald-400 block">
                {currentVillage.passportCount}
              </span>
              <span className="text-[10px] text-white/70">Hộ chiếu số</span>
            </div>
            <div>
              <span className="text-xl font-heading font-bold text-white block">
                100%
              </span>
              <span className="text-[10px] text-white/70">Bảo chứng</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
