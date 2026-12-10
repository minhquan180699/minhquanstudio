import { useEffect, useRef, useState } from 'react';
import { Music, Plus, Square, Upload, Volume2, X } from 'lucide-react';
import type { MusicMode, StudioState } from '../../types/studio';

interface MediaTabProps {
  media: StudioState['media'];
  onUploadSingleImage: (file: File, target: 'heroPhoto' | 'groomPhoto' | 'bridePhoto') => void;
  onUploadAlbumImages: (files: File[]) => void;
  onRemoveAlbumImage: (index: number) => void;
  onChangeMusicMode: (mode: MusicMode) => void;
  onChangeMusicUrl: (url: string) => void;
  onUploadAudio: (file: File) => void;
}

const MELODY_NOTES = [
  523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880, 698.46, 523.25, 659.25, 783.99, 1046.5,
];

export function MediaTab({
  media,
  onUploadSingleImage,
  onUploadAlbumImages,
  onRemoveAlbumImage,
  onChangeMusicMode,
  onChangeMusicUrl,
  onUploadAudio,
}: MediaTabProps) {
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<number | null>(null);
  const htmlAudioRef = useRef<HTMLAudioElement | null>(null);
  const noteIdxRef = useRef(0);

  const stopPreview = () => {
    setIsPlayingPreview(false);
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (htmlAudioRef.current) {
      htmlAudioRef.current.pause();
      htmlAudioRef.current.currentTime = 0;
    }
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      if (htmlAudioRef.current) htmlAudioRef.current.pause();
    };
  }, []);

  const toggleMusicPreview = () => {
    if (isPlayingPreview) {
      stopPreview();
      return;
    }
    if (media.musicMode === 'off') return;
    setIsPlayingPreview(true);

    if (media.musicMode === 'custom' && media.musicUrl) {
      const aud = new Audio(media.musicUrl);
      aud.loop = true;
      htmlAudioRef.current = aud;
      aud.play().catch(() => {
        stopPreview();
      });
      return;
    }

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!audioCtxRef.current && AudioCtx) {
      audioCtxRef.current = new AudioCtx();
    }
    const playStep = () => {
      const ctx = audioCtxRef.current;
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = MELODY_NOTES[noteIdxRef.current++ % MELODY_NOTES.length];
      gain.gain.setValueAtTime(0.055, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.95);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 1);
      timerRef.current = window.setTimeout(playStep, 650);
    };
    playStep();
  };

  return (
    <div className="space-y-3.5">
      {/* Ảnh bìa & Chân dung */}
      <div className="bg-slate-800/50 border border-slate-800 rounded-2xl p-3 space-y-2.5">
        <h2 className="text-[11px] font-bold tracking-wider text-slate-400">
          Ảnh bìa &amp; Chân dung
        </h2>
        <div className="grid grid-cols-3 gap-2 text-center">
          {(
            [
              { key: 'heroPhoto', label: 'Ảnh bìa', src: media.heroPhoto },
              { key: 'groomPhoto', label: 'Chú rể', src: media.groomPhoto },
              { key: 'bridePhoto', label: 'Cô dâu', src: media.bridePhoto },
            ] as const
          ).map((slot) => (
            <label
              key={slot.key}
              className="bg-slate-900 border border-slate-700 rounded-xl p-2 cursor-pointer hover:border-rose-500 transition-colors flex flex-col items-center gap-1"
            >
              <img
                src={slot.src}
                alt={slot.label}
                referrerPolicy="no-referrer"
                className="w-14 h-16 object-cover rounded-lg bg-slate-800"
              />
              <span className="text-[10px] font-semibold text-slate-200 flex items-center gap-1">
                <Upload className="w-2.5 h-2.5 text-rose-400" aria-hidden="true" />
                {slot.label}
              </span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) onUploadSingleImage(file, slot.key);
                  e.target.value = '';
                }}
              />
            </label>
          ))}
        </div>
      </div>

      {/* Album ảnh cưới */}
      <div className="bg-slate-800/50 border border-slate-800 rounded-2xl p-3 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[11px] font-bold tracking-wider text-slate-400">
            Album ảnh ({media.album.length}/6 ảnh)
          </h2>
          <label className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-semibold cursor-pointer inline-flex items-center gap-1 whitespace-nowrap transition-colors">
            <Plus className="w-3 h-3" aria-hidden="true" />
            <span>Thêm ảnh</span>
            <input
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => {
                const files = Array.from(e.target.files || []);
                if (files.length > 0) onUploadAlbumImages(files);
                e.target.value = '';
              }}
            />
          </label>
        </div>

        {media.album.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-4 bg-slate-900/60 rounded-xl">
            Chưa có ảnh nào trong album. Nhấn “Thêm ảnh” để tải lên.
          </p>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            {media.album.map((src, idx) => (
              <div
                key={`${idx}-${src.slice(-18)}`}
                className="relative aspect-square rounded-lg overflow-hidden border border-slate-700 bg-slate-900"
              >
                <img
                  src={src}
                  alt={`Ảnh album ${idx + 1}`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => onRemoveAlbumImage(idx)}
                  aria-label={`Xóa ảnh album số ${idx + 1}`}
                  className="absolute top-1 right-1 w-5 h-5 rounded-full bg-rose-600 hover:bg-rose-500 text-white flex items-center justify-center shadow"
                >
                  <X className="w-3 h-3" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Nhạc nền thiệp cưới */}
      <div className="bg-slate-800/50 border border-slate-800 rounded-2xl p-3 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="selMusicMode" className="text-[11px] font-bold tracking-wider text-slate-400">
            Nhạc nền thiệp cưới
          </label>
          {media.musicMode !== 'off' && (
            <button
              type="button"
              onClick={toggleMusicPreview}
              className={`px-2 py-1 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 transition-colors ${
                isPlayingPreview
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-slate-900 border border-slate-700 text-slate-200 hover:border-rose-500'
              }`}
            >
              {isPlayingPreview ? (
                <>
                  <Square className="w-3 h-3 fill-current" aria-hidden="true" />
                  <span>Dừng thử</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-3 h-3 text-rose-400" aria-hidden="true" />
                  <span>Nghe thử</span>
                </>
              )}
            </button>
          )}
        </div>

        <select
          id="selMusicMode"
          value={media.musicMode}
          onChange={(e) => {
            stopPreview();
            onChangeMusicMode(e.target.value as MusicMode);
          }}
          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-2 text-xs"
        >
          <option value="musicbox">Giai điệu Piano / Hộp nhạc lãng mạn (Web Audio)</option>
          <option value="custom">Tải file MP3 hoặc dán link nhạc riêng</option>
          <option value="off">Tắt nhạc nền</option>
        </select>

        {media.musicMode === 'custom' && (
          <div className="space-y-2 pt-1">
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs cursor-pointer hover:border-rose-500 transition-colors">
              <Music className="w-3.5 h-3.5 text-rose-400" aria-hidden="true" />
              <span>Tải file MP3</span>
              <input
                type="file"
                accept="audio/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) onUploadAudio(f);
                  e.target.value = '';
                }}
              />
            </label>
            <input
              type="url"
              aria-label="Đường dẫn file nhạc MP3"
              value={media.musicUrl.startsWith('data:') ? '' : media.musicUrl}
              onChange={(e) => onChangeMusicUrl(e.target.value)}
              placeholder={
                media.musicUrl.startsWith('data:')
                  ? 'Đã nhúng file MP3 nội bộ'
                  : 'Hoặc dán link .mp3...'
              }
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs"
            />
          </div>
        )}
      </div>
    </div>
  );
}
