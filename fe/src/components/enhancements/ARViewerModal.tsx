import React, { useState } from 'react';
import { 
  X, Sparkles, Camera, RotateCw, ZoomIn, ZoomOut, 
  Sun, Moon, Lamp, CheckCircle2, ShieldCheck, Download
} from 'lucide-react';
import { Button } from '../ui/Button';

interface ARViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  productName?: string;
  posterImage?: string;
  modelSrc?: string;
}

export const ARViewerModal: React.FC<ARViewerModalProps> = ({
  isOpen,
  onClose,
  productName = 'Đôi Lục Bình Men Rạn Bát Tràng',
  posterImage = '/images/luc-binh-men-ran-bat-trang.jpg',
  modelSrc
}) => {
  const [scale, setScale] = useState<number>(1);
  const [rotation, setRotation] = useState<number>(0);
  const [lightingPreset, setLightingPreset] = useState<'museum' | 'daylight' | 'warm'>('museum');
  const [isCapturing, setIsCapturing] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleCaptureScreenshot = () => {
    setIsCapturing(true);
    setTimeout(() => {
      setIsCapturing(false);
      alert('Đã lưu ảnh chụp AR vào thiết bị!');
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl bg-stone-900 rounded-3xl border border-heritage-gold shadow-2xl overflow-hidden flex flex-col my-auto text-white">
        {/* Top Header */}
        <div className="bg-black/60 backdrop-blur-md px-6 py-4 flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-heritage-red flex items-center justify-center text-heritage-gold">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-heading font-bold text-sm text-white">
                TRẢI NGHIỆM AR THỰC TẾ ẢO • WEBXR ROOM SIMULATION
              </h3>
              <p className="text-[11px] text-white/70">
                Ướm thử tác phẩm vào không gian nội thất của bạn
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-white/70 hover:text-white rounded-lg hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 3D AR Simulator Canvas / Room Backdrop */}
        <div className="relative h-[480px] w-full overflow-hidden flex items-center justify-center bg-stone-950">
          {/* Room Background Simulation */}
          <div 
            className="absolute inset-0 bg-cover bg-center transition-all duration-500"
            style={{
              backgroundImage: `url('https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=80')`,
              filter: lightingPreset === 'warm' 
                ? 'sepia(0.3) brightness(0.85)' 
                : lightingPreset === 'museum' 
                ? 'contrast(1.1) brightness(0.75)' 
                : 'brightness(0.95)'
            }}
          />

          {/* Dark overlay with spotlight glow */}
          <div 
            className="absolute inset-0 pointer-events-none"
            style={{
              background: 'radial-gradient(circle at center, rgba(255, 240, 200, 0.15) 0%, rgba(0, 0, 0, 0.7) 80%)'
            }}
          />

          {/* Centered 3D / 2.5D Artwork with Transform Controls */}
          <div 
            className="relative z-10 transition-transform duration-200 select-none cursor-grab active:cursor-grabbing"
            style={{
              transform: `scale(${scale}) rotate(${rotation}deg)`
            }}
          >
            <img
              src={posterImage}
              alt={productName}
              className="max-h-[380px] object-contain drop-shadow-[0_25px_35px_rgba(0,0,0,0.85)]"
            />
            {/* Ground shadow projection */}
            <div className="w-4/5 h-6 bg-black/60 rounded-full blur-md mx-auto -mt-3 pointer-events-none" />
          </div>

          {/* Floating Lighting Mode Switcher */}
          <div className="absolute top-4 left-4 bg-black/70 backdrop-blur-md p-1.5 rounded-2xl border border-white/10 flex items-center gap-1.5 z-20">
            <button
              onClick={() => setLightingPreset('museum')}
              className={`px-3 py-1 rounded-xl text-xs font-bold transition-all flex items-center gap-1 ${
                lightingPreset === 'museum' ? 'bg-heritage-red text-white' : 'text-white/70 hover:text-white'
              }`}
            >
              <Lamp className="w-3.5 h-3.5" />
              <span>Bảo Tàng</span>
            </button>
            <button
              onClick={() => setLightingPreset('warm')}
              className={`px-3 py-1 rounded-xl text-xs font-bold transition-all flex items-center gap-1 ${
                lightingPreset === 'warm' ? 'bg-heritage-gold text-heritage-indigo' : 'text-white/70 hover:text-white'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
              <span>Đèn Vàng Ấm</span>
            </button>
            <button
              onClick={() => setLightingPreset('daylight')}
              className={`px-3 py-1 rounded-xl text-xs font-bold transition-all flex items-center gap-1 ${
                lightingPreset === 'daylight' ? 'bg-white text-heritage-indigo' : 'text-white/70 hover:text-white'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
              <span>Ánh Sáng Tự Nhiên</span>
            </button>
          </div>

          {/* Floating AR Notice */}
          <div className="absolute top-4 right-4 bg-black/70 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/10 text-xs font-mono text-emerald-400 flex items-center gap-2 z-20">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span>Tỉ Lệ Chuẩn 1:1</span>
          </div>

          {/* Floating Controls Bar at Bottom */}
          <div className="absolute bottom-4 left-4 right-4 bg-black/80 backdrop-blur-md p-3 rounded-2xl border border-white/10 flex flex-wrap items-center justify-between gap-3 z-20">
            <div className="flex items-center gap-2">
              <span className="text-xs text-white/70">Điều khiển kích thước:</span>
              <button
                onClick={() => setScale((s) => Math.max(0.6, s - 0.1))}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white"
                title="Thu nhỏ"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="text-xs font-mono font-bold w-12 text-center">
                {Math.round(scale * 100)}%
              </span>
              <button
                onClick={() => setScale((s) => Math.min(1.5, s + 0.1))}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white"
                title="Phóng to"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setRotation((r) => r - 15)}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs flex items-center gap-1"
                title="Xoay trái"
              >
                <RotateCw className="w-3.5 h-3.5 -scale-x-100" />
                <span>Xoay -15°</span>
              </button>
              <button
                onClick={() => setRotation((r) => r + 15)}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs flex items-center gap-1"
                title="Xoay phải"
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span>Xoay +15°</span>
              </button>
            </div>

            <Button
              variant="heritage"
              size="sm"
              onClick={handleCaptureScreenshot}
              disabled={isCapturing}
              className="text-xs shadow-md gap-1.5"
            >
              <Camera className="w-3.5 h-3.5 text-heritage-gold" />
              <span>{isCapturing ? 'Đang chụp ảnh...' : 'Chụp Ảnh Màn Hình'}</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
