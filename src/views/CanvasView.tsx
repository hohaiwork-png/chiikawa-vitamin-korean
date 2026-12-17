import React, { useState } from 'react';
import { getUnit } from '../data/curriculum';
import { useProgress } from '../context/ProgressContext';
import { SmartHangulCanvas } from '../components/SmartHangulCanvas';

export const CanvasView: React.FC = () => {
  const { state } = useProgress();
  const [unitId, setUnitId] = useState(state.activeUnitId);
  const unit = getUnit(unitId);

  return (
    <div className="animate-fade max-w-4xl mx-auto space-y-5 pb-20 lg:pb-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-black text-[#564238]">✍️ Xưởng Luyện Viết Tay Hangul</h1>
          <p className="text-xs sm:text-sm text-[#7D6654]">
            Đã hoàn thành viết tay <strong>{state.writtenWords.length}</strong> từ/câu trên Canvas. Bấm &quot;Xem thứ tự nét&quot; để học đúng chiều bút chuẩn Hàn Quốc!
          </p>
        </div>
      </div>

      <SmartHangulCanvas
        unit={unit}
        isStandalone
        onChangeUnit={(nextId) => setUnitId(nextId)}
      />
    </div>
  );
};
