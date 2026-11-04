import React from 'react';
import { Landmark, Loader2 } from 'lucide-react';

export const AppGlobalSkeleton: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#FBF9F5] flex flex-col items-center justify-center p-6 text-[#1A365D] select-none">
      <div className="flex flex-col items-center gap-4 text-center max-w-sm">
        {/* Biểu tượng Họa tiết Trống đồng / Men lam Di sản */}
        <div className="relative w-16 h-16 rounded-2xl bg-[#F0EBE1] border-2 border-[#E5DCCB] flex items-center justify-center shadow-sm">
          <Loader2 className="w-8 h-8 text-[#8B1E1E] animate-spin" />
          <Landmark className="w-4 h-4 text-[#B7791F] absolute top-1 right-1" />
        </div>

        <div>
          <h3 className="font-heading text-lg font-bold tracking-wide uppercase text-[#1A365D]">
            BHTT | NỀN TẢNG DI SẢN LÀNG NGHỀ
          </h3>
          <p className="text-xs text-[#718096] mt-1 font-sans">
            Đang tải dữ liệu và xác thực danh tính an toàn...
          </p>
        </div>

        {/* Thanh tiến độ */}
        <div className="w-40 h-1.5 bg-[#E5DCCB] rounded-full overflow-hidden mt-2">
          <div className="h-full bg-[#8B1E1E] rounded-full w-2/3" />
        </div>
      </div>
    </div>
  );
};
