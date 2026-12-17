# Chiikawa Korean — Vitamin Korean 1+2 (v2 PWA)

Ứng dụng tự học tiếng Hàn Sơ cấp 1+2 (*Vitamin Korean 1 & 2*) theo triết lý **Output-First**, thiết kế **Chiikawa Soft Pastel × Duolingo**, kiến trúc **Vite + React + TypeScript + Tailwind CSS v3.4 + PWA**.

## Tính năng nổi bật bản v2

- **30 Bài học đầy đủ (175 từ vựng, 10 chương)** tách gọn thành `src/data/book1.ts`, `src/data/book2.ts`, `src/data/chapters.ts`.
- **Hybrid Roleplay 3 lượt (`src/data/roleplay30.ts` & `server/index.ts`):**
  - Chế độ **Kịch bản phân nhánh 3 lượt** bám sát ngữ pháp cho đủ 30 bối cảnh đời thực (100% offline/miễn phí) kèm **chấm nói theo âm vị học (`speechMatcher.ts`)**.
  - Chế độ **AI Roleplay tự do** qua Gemini API trên Express backend khi cấu hình `GEMINI_API_KEY`.
- **Smart Hangul Canvas (`src/engines/hangulStrokeEngine.ts`):**
  - Tự động sinh thứ tự nét chuẩn cho **mọi âm tiết Hangul** (19 phụ âm đầu × 21 nguyên âm × 27 patchim, 6 bố cục khối vuông `원고지`).
  - Animation vẽ từng nét có đánh số + **Chấm điểm nét viết tức thì trên thiết bị** (60fps offline, không cần server).
- **Engine Phát âm chuẩn từ điển v2 (`src/engines/pronunciationEngine.ts`):**
  - Đầy đủ 10 nhóm quy tắc `표준 발음법` (nối âm, biến âm mũi kể cả `ㄱ/ㄷ/ㅂ+ㄹ`, căng âm kể cả `-(으)ㄹ 수/거예요`, bật hơi, `ㅎ` câm, nhũ âm, ngạc âm, âm cuối đại diện, rút gọn patchim kép `읽다/읽고`, `ㄴ 첨가`, `ㅢ`) + bảng từ điển ngoại lệ kiểm chứng + tô màu từng âm tiết biến âm.
- **SRS SM-2/FSRS 4 mức + Sổ lỗi sai + Gamification (`src/engines/srsScheduler.ts`):**
  - 4 nút *Quên / Khó / Tốt / Dễ* tự xếp lịch ôn, Streak theo ngày thực + **Khiên Streak Freeze hàng tuần**, **3 Nhiệm vụ ngày** cho thói quen 15 phút và **12 Huy hiệu Chiikawa**.
- **Đấu trường TOPIK I 40 câu (`src/data/topik40.ts`):**
  - 28 câu Đọc hiểu/Ngữ pháp + 12 câu **Nghe hiểu** giới hạn 2 lượt phát mỗi câu như thi thật.
- **Tương thích ngược bản v1:** Tự động nhận diện và nhập tệp sao lưu `.json` từ bản HTML v1 (`chii_vk_output_v3`).

## Chạy cục bộ

```bash
npm install
npm run dev       # Chạy song song Vite PWA (:5173) và Express API (:3001)
```

## Tạo sẵn Audio giọng Hàn bản xứ (Tùy chọn)

```bash
pip install edge-tts
npm run gen:audio
```

Script tạo sẵn MP3 giọng Hàn nữ (`ko-KR-SunHiNeural`) và nam (`ko-KR-InJoonNeural`) vào `public/audio/` và cập nhật `src/data/audioManifest.json`. Nếu chưa tạo MP3, app tự động phát mượt qua `window.speechSynthesis` (`ko-KR`).

## Kiểm thử & Build

```bash
npm run typecheck
npm run test
npm run build
```
