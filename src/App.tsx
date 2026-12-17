import React, { Suspense, lazy, useState } from 'react';
import { ProgressProvider, useProgress } from './context/ProgressContext';
import { Header } from './components/Header';
import { BackupModal, BadgesModal, HeartsModal } from './components/Modals';
import { QuickSearchModal } from './components/QuickSearchModal';
import { RoadmapView } from './views/RoadmapView';
import { Mascot } from './components/Mascot';

const LessonStudioView = lazy(() =>
  import('./views/LessonStudioView').then((m) => ({ default: m.LessonStudioView })),
);
const TopicsHubView = lazy(() =>
  import('./views/TopicsHubView').then((m) => ({ default: m.TopicsHubView })),
);
const CafeArcadeView = lazy(() =>
  import('./views/CafeArcadeView').then((m) => ({ default: m.CafeArcadeView })),
);
const CanvasView = lazy(() =>
  import('./views/CanvasView').then((m) => ({ default: m.CanvasView })),
);
const FlashcardsSrsView = lazy(() =>
  import('./views/FlashcardsSrsView').then((m) => ({ default: m.FlashcardsSrsView })),
);
const PhoneticsView = lazy(() =>
  import('./views/PhoneticsView').then((m) => ({ default: m.PhoneticsView })),
);
const TopikView = lazy(() =>
  import('./views/TopikView').then((m) => ({ default: m.TopikView })),
);

const LoadingPane: React.FC = () => (
  <div className="chii-card p-10 max-w-md mx-auto mt-10 text-center space-y-3">
    <div className="flex justify-center">
      <Mascot who="chiikawa" mood="happy" className="w-14 h-14 float-slow" />
    </div>
    <div className="text-sm font-black text-[#564238]">Đang tải bài học cùng Chiikawa...</div>
  </div>
);

const AppShell: React.FC = () => {
  const { state, toast } = useProgress();
  const [backupOpen, setBackupOpen] = useState(false);
  const [heartsOpen, setHeartsOpen] = useState(false);
  const [badgesOpen, setBadgesOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        onOpenBackup={() => setBackupOpen(true)}
        onOpenHearts={() => setHeartsOpen(true)}
        onOpenBadges={() => setBadgesOpen(true)}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 py-5">
        <Suspense fallback={<LoadingPane />}>
          {state.activeView === 'roadmap' && <RoadmapView onOpenBadges={() => setBadgesOpen(true)} />}
          {state.activeView === 'lesson' && <LessonStudioView />}
          {state.activeView === 'topics' && <TopicsHubView />}
          {state.activeView === 'cafe' && <CafeArcadeView />}
          {state.activeView === 'canvas' && <CanvasView />}
          {state.activeView === 'flashcards' && <FlashcardsSrsView />}
          {state.activeView === 'phonetics' && <PhoneticsView />}
          {state.activeView === 'topik' && <TopikView />}
        </Suspense>
      </main>

      {/* Toast Notification */}
      <div
        role="status"
        aria-live="polite"
        className={`fixed bottom-20 xl:bottom-5 right-5 z-50 pointer-events-none transition-all duration-300 bg-[#564238] text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-2xl shadow-xl ${
          toast.visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
        }`}
      >
        {toast.message}
      </div>

      <QuickSearchModal />
      <BackupModal open={backupOpen} onClose={() => setBackupOpen(false)} />
      <HeartsModal open={heartsOpen} onClose={() => setHeartsOpen(false)} />
      <BadgesModal open={badgesOpen} onClose={() => setBadgesOpen(false)} />
    </div>
  );
};

export const App: React.FC = () => (
  <ProgressProvider>
    <AppShell />
  </ProgressProvider>
);

export default App;
