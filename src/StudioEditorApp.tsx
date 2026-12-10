import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { EditorSidebar } from './components/EditorSidebar';
import { ResetConfirmModal, ToastStack } from './components/Modals';
import { PublishLinkModal } from './components/PublishLinkModal';
import { ReviewModeView } from './components/ReviewModeView';
import { TopToolbar } from './components/TopToolbar';
import { WeddingCardStage } from './components/WeddingCardStage';
import { auth, googleProvider } from './firebase';
import {
  listUserInvitations,
  publishInvitation,
  setInvitationVisibility,
  type PublishResult,
  type UserInvitationSummary,
} from './services/invitationService';
import type {
  ActiveTab,
  DeviceMode,
  FontPairId,
  LayerStyle,
  MusicMode,
  ParticleEffect,
  StudioSections,
  StudioState,
  ToastMessage,
  WeddingEvent,
} from './types/studio';
import { generateStandaloneHtml } from './utils/exportHtml';
import {
  compressImageFile,
  inlineStateImagesForExport,
  readAudioAsDataUrl,
} from './utils/mediaUtils';
import { buildPublicInviteUrl, PUBLIC_ORIGIN_STORAGE_KEY } from './utils/publishOptimizer';
import {
  clamp,
  getActiveLayers,
  getDefaultState,
  sanitizeLoadedState,
  STORAGE_KEY,
  THEMES,
} from './utils/studioLogic';

const MAX_HISTORY = 35;

function loadInitialState(): StudioState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return sanitizeLoadedState(JSON.parse(raw));
    }
  } catch {
    // Fall back to defaults
  }
  return getDefaultState();
}

export default function StudioEditorApp() {
  const [state, setState] = useState<StudioState>(loadInitialState);
  const [history, setHistory] = useState<string[]>(() => [JSON.stringify(loadInitialState())]);
  const [historyIdx, setHistoryIdx] = useState(0);

  const [activeTab, setActiveTab] = useState<ActiveTab>(1);
  const [editMode, setEditMode] = useState(true);
  const [deviceMode, setDeviceMode] = useState<DeviceMode>('mobile');
  const [zoom, setZoom] = useState(1);
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null);
  const [envelopeOpen, setEnvelopeOpen] = useState(true);
  const [mobileView, setMobileView] = useState<'editor' | 'preview'>('editor');

  const [reviewModeOpen, setReviewModeOpen] = useState(false);
  const [publishModalOpen, setPublishModalOpen] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);

  // Firebase Auth & Published Link State
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [myInvitations, setMyInvitations] = useState<UserInvitationSummary[]>([]);
  const [publishedResult, setPublishedResult] = useState<PublishResult | null>(null);
  const [isPublishing, setIsPublishing] = useState(false);
  const [togglingSlug, setTogglingSlug] = useState<string | null>(null);
  const [publishError, setPublishError] = useState('');
  const [publicOrigin, setPublicOrigin] = useState<string>(() => {
    try {
      return localStorage.getItem(PUBLIC_ORIGIN_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });
  const [isExportingHtml, setIsExportingHtml] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const stateRef = useRef(state);
  stateRef.current = state;

  const showToast = useCallback((text: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, text }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2600);
  }, []);

  // Auth listener & user's published invitations loader
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!authReady || !user) {
      setMyInvitations([]);
      return;
    }
    let active = true;
    listUserInvitations(user.uid)
      .then((items) => {
        if (active) setMyInvitations(items);
      })
      .catch(() => {
        // Non-fatal in sidebar; handled by error logger
      });
    return () => {
      active = false;
    };
  }, [authReady, user]);

  const persistState = useCallback(
    (next: StudioState, pushToHistory = true) => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota warnings gracefully
      }
      if (pushToHistory) {
        const snap = JSON.stringify(next);
        setHistory((prev) => {
          const nextArr = prev.slice(0, historyIdx + 1);
          if (nextArr[nextArr.length - 1] === snap) return prev;
          nextArr.push(snap);
          if (nextArr.length > MAX_HISTORY) nextArr.shift();
          setHistoryIdx(nextArr.length - 1);
          return nextArr;
        });
      }
    },
    [historyIdx],
  );

  const commitState = useCallback(
    (updater: (prev: StudioState) => StudioState, pushToHistory = true) => {
      setState((prev) => {
        const next = updater(prev);
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore quota error
        }
        if (pushToHistory) {
          const snap = JSON.stringify(next);
          setHistory((hPrev) => {
            const base = hPrev.slice(0, historyIdx + 1);
            if (base[base.length - 1] === snap) return hPrev;
            const appended = [...base, snap];
            if (appended.length > MAX_HISTORY) appended.shift();
            setHistoryIdx(appended.length - 1);
            return appended;
          });
        }
        return next;
      });
    },
    [historyIdx],
  );

  const undo = useCallback(() => {
    if (historyIdx <= 0) return;
    const nextIdx = historyIdx - 1;
    const restored = sanitizeLoadedState(JSON.parse(history[nextIdx]));
    setHistoryIdx(nextIdx);
    setState(restored);
    persistState(restored, false);
    showToast('Đã hoàn tác');
  }, [history, historyIdx, persistState, showToast]);

  const redo = useCallback(() => {
    if (historyIdx >= history.length - 1) return;
    const nextIdx = historyIdx + 1;
    const restored = sanitizeLoadedState(JSON.parse(history[nextIdx]));
    setHistoryIdx(nextIdx);
    setState(restored);
    persistState(restored, false);
    showToast('Đã làm lại');
  }, [history, historyIdx, persistState, showToast]);

  // Keyboard shortcuts: Ctrl+Z, Ctrl+Y, Escape, Arrow nudging, Delete custom layer
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        undo();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        redo();
        return;
      }
      if (e.key === 'Escape') {
        setSelectedLayerId(null);
        setPublishModalOpen(false);
        setResetModalOpen(false);
        setReviewModeOpen(false);
        return;
      }
      if (!selectedLayerId || !editMode || reviewModeOpen) return;

      const curLayer = stateRef.current.layers[selectedLayerId] || {};
      if (curLayer.locked) return;

      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
        e.preventDefault();
        const step = e.shiftKey ? 10 : 1;
        const dx =
          (curLayer.dx || 0) + (e.key === 'ArrowRight' ? step : e.key === 'ArrowLeft' ? -step : 0);
        const dy =
          (curLayer.dy || 0) + (e.key === 'ArrowDown' ? step : e.key === 'ArrowUp' ? -step : 0);
        commitState(
          (prev) => ({
            ...prev,
            layers: {
              ...prev.layers,
              [selectedLayerId]: { ...(prev.layers[selectedLayerId] || {}), dx, dy },
            },
          }),
          true,
        );
      } else if (e.key === 'Delete' && selectedLayerId.startsWith('custom-')) {
        const idToDelete = selectedLayerId;
        setSelectedLayerId(null);
        commitState((prev) => {
          const nextLayers = { ...prev.layers };
          delete nextLayers[idToDelete];
          return {
            ...prev,
            customLayers: prev.customLayers.filter((cl) => cl.id !== idToDelete),
            layers: nextLayers,
          };
        }, true);
        showToast('Đã xóa Layer tự do');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [undo, redo, selectedLayerId, editMode, reviewModeOpen, commitState, showToast]);

  const layers = useMemo(() => getActiveLayers(state), [state]);

  // Handlers
  const handleToggleEditMode = (next: boolean) => {
    setEditMode(next);
    if (!next) setSelectedLayerId(null);
    showToast(next ? 'Đã bật Chế độ Kéo Thả Layer' : 'Đã tắt Kéo Thả (Chế độ tương tác)');
  };

  const handleApplyTheme = (themeId: string) => {
    const t = THEMES.find((x) => x.id === themeId);
    if (!t) return;
    commitState(
      (prev) => ({
        ...prev,
        theme: {
          ...prev.theme,
          id: t.id,
          primary: t.primary,
          accent: t.accent,
          bg: t.bg,
          text: t.text,
          velvet: t.velvet,
        },
      }),
      true,
    );
    showToast(`Đã áp dụng "${t.name}"`);
  };

  const handleUpdateLayerLive = useCallback(
    (id: string, patch: Partial<LayerStyle>, commitHistory: boolean) => {
      commitState(
        (prev) => {
          const existing = prev.layers[id] || {};
          const nextLayer: LayerStyle = { ...existing, ...patch };
          return {
            ...prev,
            layers: {
              ...prev.layers,
              [id]: nextLayer,
            },
          };
        },
        commitHistory,
      );
    },
    [commitState],
  );

  const handleUpdateSelectedLayer = <K extends keyof LayerStyle>(prop: K, val: LayerStyle[K]) => {
    if (!selectedLayerId) return;
    commitState((prev) => {
      const nextLayer: LayerStyle = { ...(prev.layers[selectedLayerId] || {}) };
      if (val === null || val === undefined || val === '') {
        delete nextLayer[prop];
      } else {
        nextLayer[prop] = val;
      }
      return {
        ...prev,
        layers: { ...prev.layers, [selectedLayerId]: nextLayer },
      };
    }, true);
  };

  const handleResetLayer = (id: string) => {
    commitState((prev) => {
      const nextLayers = { ...prev.layers };
      delete nextLayers[id];
      return { ...prev, layers: nextLayers };
    }, true);
    showToast('Đã đặt lại Layer');
  };

  const handleResetAllLayout = () => {
    commitState((prev) => ({ ...prev, layers: {} }), true);
    showToast('Đã đặt lại bố cục toàn bộ Layer');
  };

  const handleAddCustomText = () => {
    const id = `custom-text-${Date.now()}`;
    commitState(
      (prev) => ({
        ...prev,
        customLayers: [
          ...prev.customLayers,
          { id, kind: 'text', name: 'Chữ tự do', text: 'Nhấp đúp để sửa chữ' },
        ],
      }),
      true,
    );
    setSelectedLayerId(id);
    showToast('Đã thêm Layer chữ mới');
  };

  const handleAddCustomSticker = (char: string, name: string) => {
    const id = `custom-sticker-${Date.now()}`;
    commitState(
      (prev) => ({
        ...prev,
        customLayers: [...prev.customLayers, { id, kind: 'sticker', name, text: char }],
      }),
      true,
    );
    setSelectedLayerId(id);
    showToast(`Đã thêm ${name}`);
  };

  const handleDeleteCustomLayer = (id: string) => {
    if (!id.startsWith('custom-')) return;
    if (selectedLayerId === id) setSelectedLayerId(null);
    commitState((prev) => {
      const nextLayers = { ...prev.layers };
      delete nextLayers[id];
      return {
        ...prev,
        customLayers: prev.customLayers.filter((cl) => cl.id !== id),
        layers: nextLayers,
      };
    }, true);
    showToast('Đã xóa Layer tự do');
  };

  const handleToggleLayerProp = (id: string, prop: 'hidden' | 'locked') => {
    commitState((prev) => {
      const existing = prev.layers[id] || {};
      const nextVal = !existing[prop];
      return {
        ...prev,
        layers: {
          ...prev.layers,
          [id]: { ...existing, [prop]: nextVal },
        },
      };
    }, true);
    if (prop === 'hidden' && selectedLayerId === id) {
      setSelectedLayerId(null);
    }
  };

  const handleInlineTextCommit = (
    id: string,
    bindPath: string | undefined,
    isCustom: boolean,
    text: string,
  ) => {
    if (!text) return;
    if (isCustom) {
      commitState(
        (prev) => ({
          ...prev,
          customLayers: prev.customLayers.map((cl) => (cl.id === id ? { ...cl, text } : cl)),
        }),
        true,
      );
      return;
    }
    if (bindPath && bindPath.startsWith('couple.')) {
      const key = bindPath.slice('couple.'.length) as keyof StudioState['couple'];
      commitState(
        (prev) => ({
          ...prev,
          couple: { ...prev.couple, [key]: text },
        }),
        true,
      );
    }
  };

  const handleUploadSingleImage = async (
    file: File,
    target: 'heroPhoto' | 'groomPhoto' | 'bridePhoto',
  ) => {
    try {
      const maxDim = target === 'heroPhoto' ? 760 : 480;
      const dataUrl = await compressImageFile(file, maxDim);
      commitState(
        (prev) => ({
          ...prev,
          media: { ...prev.media, [target]: dataUrl },
        }),
        true,
      );
      showToast('Đã tải và nén ảnh siêu nhẹ cho di động!');
    } catch {
      showToast('Không thể đọc tệp ảnh này');
    }
  };

  const handleUploadAlbumImages = async (files: File[]) => {
    const remaining = Math.max(0, 6 - state.media.album.length);
    if (remaining === 0) {
      showToast('Album đã đạt tối đa 6 ảnh');
      return;
    }
    try {
      const batch = await Promise.all(
        files.slice(0, remaining).map((f) => compressImageFile(f, 560)),
      );
      commitState(
        (prev) => ({
          ...prev,
          media: { ...prev.media, album: [...prev.media.album, ...batch] },
        }),
        true,
      );
      showToast(`Đã thêm ${batch.length} ảnh tối ưu vào album`);
    } catch {
      showToast('Có lỗi khi tải ảnh album');
    }
  };

  const handleUploadAudio = async (file: File) => {
    try {
      const dataUrl = await readAudioAsDataUrl(file);
      commitState(
        (prev) => ({
          ...prev,
          media: { ...prev.media, musicUrl: dataUrl },
        }),
        true,
      );
      showToast('Đã nhúng nhạc MP3!');
    } catch {
      showToast('Không thể đọc file nhạc');
    }
  };

  const handleCopyGuestLink = (fallbackUrl: string) => {
    const targetUrl = publishedResult?.slug
      ? buildPublicInviteUrl(publishedResult.slug, state.couple.previewGuest, publicOrigin)
      : fallbackUrl;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(targetUrl)
        .then(() => showToast('Đã sao chép link khách mời!'))
        .catch(() => showToast('Đã tạo link khách mời!'));
    } else {
      showToast('Đã tạo link khách mời!');
    }
  };

  const handleChangePublicOrigin = (nextOrigin: string) => {
    setPublicOrigin(nextOrigin);
    try {
      if (nextOrigin.trim()) {
        localStorage.setItem(PUBLIC_ORIGIN_STORAGE_KEY, nextOrigin.trim());
      } else {
        localStorage.removeItem(PUBLIC_ORIGIN_STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota warnings
    }
  };

  const handleSignInGoogle = async () => {
    setPublishError('');
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('Đăng nhập Google thành công!');
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/popup-closed-by-user') return;
      setPublishError('Không thể đăng nhập Google lúc này. Vui lòng thử lại.');
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setPublishedResult(null);
    showToast('Đã đăng xuất tài khoản Google');
  };

  const handlePublishLink = async (slug: string, isPublic: boolean) => {
    setPublishError('');
    setIsPublishing(true);
    try {
      const result = await publishInvitation(state, slug, isPublic, publicOrigin);
      setPublishedResult(result);
      showToast(
        result.audioTrimmed
          ? 'Đã xuất link nhẹ <1MB (tự tối ưu nhạc nền)!'
          : result.isPublic
            ? 'Đã xuất link công khai (Public) thành công!'
            : 'Đã lưu link ở chế độ riêng tư!',
      );
      if (user) {
        listUserInvitations(user.uid)
          .then(setMyInvitations)
          .catch(() => {});
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg === 'AUTH_REQUIRED') {
        setPublishError('Vui lòng đăng nhập Google trước khi xuất link online.');
      } else if (msg === 'INVALID_SLUG') {
        setPublishError('Đường dẫn cần 3–64 ký tự không dấu, số hoặc dấu gạch ngang (-).');
      } else if (msg === 'SLUG_TAKEN') {
        setPublishError('Đường dẫn này đã được người khác sử dụng. Hãy thêm năm hoặc số phía sau nhé.');
      } else if (msg === 'PAYLOAD_TOO_LARGE') {
        setPublishError('Dung lượng ảnh tải lên vẫn vượt mức 1 MB. Hãy giảm bớt ảnh hoặc dùng ảnh nhẹ hơn.');
      } else {
        setPublishError('Không thể xuất bản link lúc này. Vui lòng kiểm tra kết nối và thử lại.');
      }
    } finally {
      setIsPublishing(false);
    }
  };

  const handleToggleLinkPublic = async (slug: string, nextPublic: boolean) => {
    setPublishError('');
    setTogglingSlug(slug);
    try {
      await setInvitationVisibility(slug, nextPublic);
      setMyInvitations((prev) =>
        prev.map((inv) => (inv.slug === slug ? { ...inv, isPublic: nextPublic } : inv)),
      );
      setPublishedResult((prev) =>
        prev && prev.slug === slug ? { ...prev, isPublic: nextPublic } : prev,
      );
      showToast(
        nextPublic
          ? `Đã bật Công khai (Public) cho link ${slug}!`
          : `Đã chuyển link ${slug} sang Riêng tư!`,
      );
    } catch {
      setPublishError('Không thể đổi quyền riêng tư cho link này lúc này. Vui lòng thử lại.');
    } finally {
      setTogglingSlug(null);
    }
  };

  const handleExportHtmlFallback = async () => {
    setIsExportingHtml(true);
    try {
      const bundle = await inlineStateImagesForExport(state);
      const html = generateStandaloneHtml(bundle.state, {
        silkBg: bundle.silkBg,
        silverTray: bundle.silverTray,
      });
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'thiep-cuoi.html';
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast('Đã tải file HTML dự phòng!');
    } finally {
      setIsExportingHtml(false);
    }
  };

  const handleConfirmFullReset = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    const fresh = getDefaultState();
    setState(fresh);
    setSelectedLayerId(null);
    setHistory([JSON.stringify(fresh)]);
    setHistoryIdx(0);
    setResetModalOpen(false);
    showToast('Đã khôi phục mặc định toàn bộ!');
  };

  const handleReplayEnvelope = () => {
    if (!state.sections.envelope) {
      commitState(
        (prev) => ({ ...prev, sections: { ...prev.sections, envelope: true } }),
        true,
      );
    }
    setSelectedLayerId(null);
    setEnvelopeOpen(false);
    setMobileView('preview');
  };

  const handleSubmitLocalWish = (name: string, msg: string, side?: string, attend?: string) => {
    commitState(
      (prev) => ({
        ...prev,
        rsvp: {
          ...prev.rsvp,
          wishes: [
            {
              id: `wish-${Date.now()}`,
              name,
              side: side || 'khách nhà trai',
              attend: attend || 'Hân hạnh tham dự',
              msg,
            },
            ...prev.rsvp.wishes,
          ],
        },
      }),
      true,
    );
    showToast('Đã gửi hồi âm & lời chúc!');
  };

  return (
    <div className="bg-slate-950 text-slate-100 font-sans h-screen flex flex-col overflow-hidden select-none">
      <TopToolbar
        editMode={editMode}
        onToggleEditMode={handleToggleEditMode}
        canUndo={historyIdx > 0}
        canRedo={historyIdx < history.length - 1}
        onUndo={undo}
        onRedo={redo}
        deviceMode={deviceMode}
        onChangeDeviceMode={setDeviceMode}
        zoom={zoom}
        onChangeZoom={setZoom}
        onReplayEnvelope={handleReplayEnvelope}
        onOpenReview={() => {
          setSelectedLayerId(null);
          setReviewModeOpen(true);
        }}
        onResetLayout={handleResetAllLayout}
        onOpenResetModal={() => setResetModalOpen(true)}
        onOpenPublish={() => {
          setPublishError('');
          setPublishModalOpen(true);
        }}
        hasPublishedLink={Boolean(publishedResult)}
        mobileView={mobileView}
        onChangeMobileView={setMobileView}
      />

      <main className="flex-1 flex overflow-hidden relative min-h-0">
        <EditorSidebar
          activeTab={activeTab}
          onChangeTab={setActiveTab}
          state={state}
          layers={layers}
          selectedLayerId={selectedLayerId}
          onSelectLayer={(id) => {
            setEditMode(true);
            setSelectedLayerId(id);
          }}
          onToggleLock390={(checked) =>
            commitState((prev) => ({ ...prev, settings: { ...prev.settings, lock390: checked } }))
          }
          onApplyTheme={handleApplyTheme}
          onUpdateThemeColor={(key, value) =>
            commitState((prev) => ({ ...prev, theme: { ...prev.theme, [key]: value } }))
          }
          onUpdateEffect={(effect: ParticleEffect) =>
            commitState((prev) => ({ ...prev, theme: { ...prev.theme, effect } }))
          }
          onToggleSection={(key: keyof StudioSections, checked: boolean) =>
            commitState((prev) => ({ ...prev, sections: { ...prev.sections, [key]: checked } }))
          }
          onUpdateSelectedLayer={handleUpdateSelectedLayer}
          onCenterSelectedLayer={() => handleUpdateSelectedLayer('dx', 0)}
          onResetLayer={handleResetLayer}
          onToggleLayerProp={handleToggleLayerProp}
          onUpdateTypography={(field, val) =>
            commitState((prev) => ({
              ...prev,
              typography: {
                ...prev.typography,
                [field]: field === 'pair' ? (val as FontPairId) : Number(val),
              },
            }))
          }
          onAddCustomText={handleAddCustomText}
          onAddCustomSticker={handleAddCustomSticker}
          onDeleteCustomLayer={handleDeleteCustomLayer}
          onChangeCouple={(field, value) =>
            commitState((prev) => ({ ...prev, couple: { ...prev.couple, [field]: value } }))
          }
          onCopyGuestLink={handleCopyGuestLink}
          onChangeScheduleMain={(field, value) =>
            commitState((prev) => ({ ...prev, schedule: { ...prev.schedule, [field]: value } }))
          }
          onChangeEvent={(evKey: 'ev1' | 'ev2', field: keyof WeddingEvent, value: string) =>
            commitState((prev) => ({
              ...prev,
              schedule: {
                ...prev.schedule,
                [evKey]: { ...prev.schedule[evKey], [field]: value },
              },
            }))
          }
          onUpdateTimeline={(timeline) =>
            commitState((prev) => ({ ...prev, schedule: { ...prev.schedule, timeline } }))
          }
          onUpdateDressColors={(dressCodeColors) =>
            commitState((prev) => ({ ...prev, schedule: { ...prev.schedule, dressCodeColors } }))
          }
          onUploadSingleImage={handleUploadSingleImage}
          onUploadAlbumImages={handleUploadAlbumImages}
          onRemoveAlbumImage={(index) =>
            commitState((prev) => ({
              ...prev,
              media: {
                ...prev.media,
                album: prev.media.album.filter((_, i) => i !== index),
              },
            }))
          }
          onChangeMusicMode={(mode: MusicMode) =>
            commitState((prev) => ({ ...prev, media: { ...prev.media, musicMode: mode } }))
          }
          onChangeMusicUrl={(url) =>
            commitState((prev) => ({ ...prev, media: { ...prev.media, musicUrl: url } }))
          }
          onUploadAudio={handleUploadAudio}
          onChangeGift={(field, value) =>
            commitState((prev) => ({ ...prev, gift: { ...prev.gift, [field]: value } }))
          }
          onChangeRsvpNote={(note) =>
            commitState((prev) => ({ ...prev, rsvp: { ...prev.rsvp, note } }))
          }
          onDeleteWish={(id) =>
            commitState((prev) => ({
              ...prev,
              rsvp: { ...prev.rsvp, wishes: prev.rsvp.wishes.filter((w) => w.id !== id) },
            }))
          }
          visibleOnMobile={mobileView === 'editor'}
        />

        <WeddingCardStage
          state={state}
          editMode={editMode}
          deviceMode={deviceMode}
          zoom={zoom}
          selectedLayerId={selectedLayerId}
          envelopeOpen={envelopeOpen}
          onOpenEnvelope={() => setEnvelopeOpen(true)}
          onSelectLayer={setSelectedLayerId}
          onUpdateLayerLive={handleUpdateLayerLive}
          onStepFontSize={(id, delta, fallback) => {
            const cur = state.layers[id]?.fontSize || fallback;
            handleUpdateLayerLive(id, { fontSize: clamp(Math.round(cur + delta), 10, 96) }, true);
          }}
          onToggleNowrap={(id) => {
            const isNowrap = state.layers[id]?.whiteSpace === 'nowrap';
            handleUpdateLayerLive(id, { whiteSpace: isNowrap ? 'normal' : 'nowrap' }, true);
          }}
          onSetAlign={(id, align) => handleUpdateLayerLive(id, { textAlign: align }, true)}
          onStepZIndex={(id, delta) => {
            const cur = state.layers[id]?.zIndex ?? 10;
            handleUpdateLayerLive(id, { zIndex: Math.max(1, cur + delta) }, true);
          }}
          onToggleLock={(id) => handleToggleLayerProp(id, 'locked')}
          onHideLayer={(id) => handleToggleLayerProp(id, 'hidden')}
          onResetLayer={handleResetLayer}
          onDeleteCustomLayer={handleDeleteCustomLayer}
          onInlineTextCommit={handleInlineTextCommit}
          onSubmitWish={handleSubmitLocalWish}
          onNotify={showToast}
          visibleOnMobile={mobileView === 'preview'}
        />
      </main>

      {/* Dedicated Full-Viewport Review Mode */}
      {reviewModeOpen && (
        <ReviewModeView
          state={state}
          onExitReview={() => setReviewModeOpen(false)}
          onOpenPublish={() => {
            setPublishError('');
            setPublishModalOpen(true);
          }}
          onSubmitWish={handleSubmitLocalWish}
          onNotify={showToast}
        />
      )}

      {/* Online Publish Link Modal (< 1MB) */}
      <PublishLinkModal
        open={publishModalOpen}
        state={state}
        user={user}
        authReady={authReady}
        publishedResult={publishedResult}
        myInvitations={myInvitations}
        isPublishing={isPublishing}
        togglingSlug={togglingSlug}
        isExportingHtml={isExportingHtml}
        publishError={publishError}
        publicOrigin={publicOrigin}
        onChangePublicOrigin={handleChangePublicOrigin}
        onClose={() => setPublishModalOpen(false)}
        onSignInGoogle={handleSignInGoogle}
        onSignOut={handleSignOut}
        onPublish={handlePublishLink}
        onToggleLinkPublic={handleToggleLinkPublic}
        onExportHtmlFallback={handleExportHtmlFallback}
        onOpenReviewMode={() => setReviewModeOpen(true)}
        onNotify={showToast}
      />

      <ResetConfirmModal
        open={resetModalOpen}
        onCancel={() => setResetModalOpen(false)}
        onConfirm={handleConfirmFullReset}
      />

      <ToastStack toasts={toasts} />
    </div>
  );
}
