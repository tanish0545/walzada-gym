import { useEffect, useState } from 'react';
import { CheckCircle2, Film, Save, Trash2, Upload, Eye, EyeOff } from 'lucide-react';
import { api } from '../../../services/api';

const VIDEO_CATEGORIES = [
  'Chest Training',
  'Back Training',
  'Leg Training',
  'General Fitness',
  'Shoulder Training',
  'Arm Training',
  'Chest Workout',
  'Back Workout',
  'Leg Workout',
];

export default function VideosTab({ onSiteChanged }) {
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploadingSlot, setUploadingSlot] = useState(null);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.getAdminVideos();
      setSlots(res.data || []);
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const updateSlotLocal = (slotNumber, field, val) => {
    setSlots((prev) =>
      prev.map((s) => (Number(s.slot_number) === Number(slotNumber) ? { ...s, [field]: val } : s))
    );
  };

  const handleSaveMeta = async (slot) => {
    setMsg('');
    setErr('');
    try {
      const res = await api.updateVideoSlot(slot.slot_number, {
        title: slot.title,
        category: slot.category,
        description: slot.description,
        thumbnail_url: slot.thumbnail_url || '',
        is_published: Number(slot.is_published) === 1,
      });
      setSlots(res.data || []);
      setMsg(res.message || `Slot ${slot.slot_number} updated.`);
      await onSiteChanged?.();
    } catch (error) {
      setErr(error.message);
    }
  };

  const handleUploadVideo = async (slot, videoFile, thumbFile = null) => {
    if (!videoFile && !thumbFile) return;
    setMsg('');
    setErr('');
    setUploadingSlot(slot.slot_number);

    const fd = new FormData();
    if (videoFile) fd.append('video', videoFile);
    if (thumbFile) fd.append('thumbnail', thumbFile);
    fd.append('title', slot.title || '');
    fd.append('category', slot.category || 'General Fitness');
    fd.append('description', slot.description || '');
    fd.append('is_published', videoFile ? '1' : String(Number(slot.is_published) === 1 ? 1 : 0));

    try {
      const res = await api.uploadVideoToSlot(slot.slot_number, fd);
      setSlots(res.data || []);
      setMsg(`Slot ${slot.slot_number} updated with uploaded media.`);
      await onSiteChanged?.();
    } catch (error) {
      setErr(error.message || 'Video upload failed.');
    } finally {
      setUploadingSlot(null);
    }
  };

  const handleDeleteSlotVideo = async (slotNumber) => {
    if (!window.confirm(`Remove the video file from Slot ${slotNumber}?`)) return;
    setMsg('');
    setErr('');
    try {
      const res = await api.deleteVideoFromSlot(slotNumber);
      setSlots(res.data || []);
      setMsg(`Cleared video from Slot ${slotNumber}.`);
      await onSiteChanged?.();
    } catch (error) {
      setErr(error.message);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold text-[#171923]">
          Training Videos Management (Maximum 4 Slots)
        </h2>
        <p className="text-xs text-[#656B78]">
          Upload MP4 or WebM videos directly into Slots 1–4. Uploading a new video into an occupied slot cleanly replaces the previous file.
        </p>
      </div>

      {msg && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs text-emerald-700 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" /> {msg}
        </div>
      )}
      {err && <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-xs text-red-700">{err}</div>}

      {loading ? (
        <div className="text-sm text-[#656B78]">Loading 4 video slots...</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {slots.map((slot) => {
            const hasVideo = Boolean(slot.video_url);
            const isPub = Number(slot.is_published) === 1;
            const isBusy = uploadingSlot === slot.slot_number;

            return (
              <div
                key={slot.slot_number}
                className="rounded-3xl bg-white border border-[#E9EAF0] p-5 sm:p-6 space-y-4 shadow-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF8F5] border border-[#F04438]/25 px-3 py-1 text-xs font-bold text-[#F04438]">
                    <Film className="h-3.5 w-3.5" /> Slot {slot.slot_number}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      isPub && hasVideo
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-slate-100 text-[#656B78]'
                    }`}
                  >
                    {isPub && hasVideo ? 'Published' : hasVideo ? 'Uploaded (Unpublished)' : 'Empty Slot'}
                  </span>
                </div>

                {/* Preview */}
                <div className="overflow-hidden rounded-2xl bg-[#F7F8FC] border border-[#E9EAF0] aspect-video flex items-center justify-center">
                  {hasVideo ? (
                    <video
                      key={slot.video_url}
                      controls
                      poster={slot.thumbnail_url || undefined}
                      className="h-full w-full object-contain"
                    >
                      <source src={slot.video_url} type={slot.mime_type || 'video/mp4'} />
                    </video>
                  ) : (
                    <div className="relative h-full w-full">
                      {slot.thumbnail_url && (
                        <img
                          src={slot.thumbnail_url}
                          alt={slot.title}
                          className="h-full w-full object-cover opacity-75"
                        />
                      )}
                      <div className="absolute inset-0 flex items-center justify-center bg-white/55">
                        <span className="rounded-xl bg-white border border-[#E9EAF0] px-3 py-1.5 text-xs font-bold text-[#656B78]">
                          No video uploaded in Slot {slot.slot_number}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Metadata Inputs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-[#656B78] mb-1">Title</label>
                    <input
                      type="text"
                      value={slot.title || ''}
                      onChange={(e) => updateSlotLocal(slot.slot_number, 'title', e.target.value)}
                      className="w-full rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3 py-2 text-xs text-[#171923]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase text-[#656B78] mb-1">Category</label>
                    <select
                      value={slot.category || 'General Fitness'}
                      onChange={(e) => updateSlotLocal(slot.slot_number, 'category', e.target.value)}
                      className="w-full rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3 py-2 text-xs text-[#171923]"
                    >
                      {VIDEO_CATEGORIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-[#656B78] mb-1">Description</label>
                  <textarea
                    rows={2}
                    value={slot.description || ''}
                    onChange={(e) => updateSlotLocal(slot.slot_number, 'description', e.target.value)}
                    className="w-full rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3 py-2 text-xs text-[#171923]"
                  />
                </div>

                {/* Upload Controls */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <label className="inline-flex items-center gap-1.5 rounded-xl gradient-brand-bg px-3.5 py-2 text-xs font-bold text-white cursor-pointer hover:opacity-95">
                    <Upload className="h-3.5 w-3.5" />
                    {isBusy ? 'Uploading...' : hasVideo ? 'Replace Video (MP4/WebM)' : 'Upload Video (MP4/WebM)'}
                    <input
                      type="file"
                      accept="video/mp4,video/webm"
                      disabled={isBusy}
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleUploadVideo(slot, f, null);
                        e.target.value = '';
                      }}
                    />
                  </label>

                  <label className="inline-flex items-center gap-1.5 rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3 py-2 text-xs font-bold text-[#171923] cursor-pointer hover:border-[#4A90E2]">
                    <Upload className="h-3.5 w-3.5 text-[#4A90E2]" />
                    Thumbnail
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      disabled={isBusy}
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleUploadVideo(slot, null, f);
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#E9EAF0]">
                  <button
                    type="button"
                    disabled={!hasVideo}
                    onClick={() => {
                      const next = isPub ? 0 : 1;
                      updateSlotLocal(slot.slot_number, 'is_published', next);
                      handleSaveMeta({ ...slot, is_published: next });
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold border cursor-pointer disabled:opacity-45 ${
                      isPub
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                        : 'bg-white border-[#E9EAF0] text-[#656B78]'
                    }`}
                  >
                    {isPub ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                    {isPub ? 'Published' : 'Unpublished'}
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleSaveMeta(slot)}
                      className="inline-flex items-center gap-1 rounded-xl bg-[#171923] px-3.5 py-1.5 text-xs font-bold text-white cursor-pointer"
                    >
                      <Save className="h-3.5 w-3.5" /> Save Info
                    </button>
                    {hasVideo && (
                      <button
                        type="button"
                        onClick={() => handleDeleteSlotVideo(slot.slot_number)}
                        className="inline-flex items-center gap-1 rounded-xl bg-red-50 border border-red-200 px-3 py-1.5 text-xs font-bold text-red-600 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Clear Video
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
