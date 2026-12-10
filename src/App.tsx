import { lazy, Suspense, useMemo } from 'react';
import { Loader2 } from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';

const GuestInvitationView = lazy(() => import('./components/GuestInvitationView'));
const StudioEditorApp = lazy(() => import('./StudioEditorApp'));

function RouteLoader({ lightGuest }: { lightGuest: boolean }) {
  return (
    <div
      className={`min-h-[100dvh] w-full flex flex-col items-center justify-center p-6 ${
        lightGuest ? 'de-velvet-surface text-[#f8f1e8]' : 'bg-slate-950 text-slate-200'
      }`}
    >
      <Loader2 className="w-6 h-6 animate-spin opacity-80 mb-2" aria-hidden="true" />
      <p className="text-xs opacity-75">
        {lightGuest ? 'Đang mở thiệp cưới...' : 'Đang khởi tạo MQ Studio...'}
      </p>
    </div>
  );
}

export default function App() {
  const route = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    const inviteSlug = params.get('invite')?.trim() || null;
    const localReviewMode = params.get('review') === 'local';
    const guestParam = params.get('guest')?.trim() || '';
    return { inviteSlug, localReviewMode, guestParam };
  }, []);

  const isGuestMode = Boolean(route.inviteSlug || route.localReviewMode);

  return (
    <ErrorBoundary>
      <Suspense fallback={<RouteLoader lightGuest={isGuestMode} />}>
        {isGuestMode ? (
          <GuestInvitationView
            inviteSlug={route.inviteSlug}
            localReviewMode={route.localReviewMode}
            guestParam={route.guestParam}
          />
        ) : (
          <StudioEditorApp />
        )}
      </Suspense>
    </ErrorBoundary>
  );
}
