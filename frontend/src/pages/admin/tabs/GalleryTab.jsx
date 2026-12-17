import { useEffect, useState } from 'react';
import { Camera, CheckCircle2, Plus, Save, Trash2, Upload } from 'lucide-react';
import { api, resolveAssetUrl } from '../../../services/api';

const GALLERY_CATEGORIES = [
  'Training Floor',
  'Free Weights',
  'Strength Machines',
  'Cardio Zone',
  'Coaching & Studio',
  'Club Facilities',
];

export default function GalleryTab({ onSiteChanged }) {
  const [photos, setPhotos] = useState([]);
  const [editing, setEditing] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const load = async () => {
    try {
      const res = await api.getAdminGallery();
      setPhotos(res.data || []);
    } catch (e) {
      setErr(e.message || 'Unable to load photo gallery.');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const startNew = () => {
    setEditing({
      id: null,
      title: '',
      category: GALLERY_CATEGORIES[0],
      caption: '',
      image_url: '/images/gym-interior.webp',
      display_order: photos.length + 1,
      is_published: 1,
    });
  };

  const handleUploadImage = async (file) => {
    if (!file || !editing) return;
    setUploading(true);
    setErr('');
    try {
      const res = await api.uploadMedia(
        file,
        'gallery',
        editing.title || 'Club gallery photo'
      );
      if (res?.asset?.file_path) {
        setEditing((prev) => ({ ...prev, image_url: res.asset.file_path }));
        setMsg('Gallery photo uploaded.');
      }
    } catch (e) {
      setErr(e.message || 'Photo upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setMsg('');
    setErr('');
    const payload = {
      title: editing.title.trim(),
      category: editing.category.trim() || 'Club Facilities',
      caption: editing.caption.trim(),
      image_url: editing.image_url.trim(),
      display_order: Math.max(1, Number(editing.display_order || 1)),
      is_published: editing.is_published ? 1 : 0,
    };

    try {
      const res = editing.id
        ? await api.updateGalleryPhoto(editing.id, payload)
        : await api.createGalleryPhoto(payload);
      setPhotos(res.data || []);
      setEditing(null);
      setMsg(editing.id ? 'Gallery photo updated.' : 'Gallery photo added.');
      onSiteChanged?.();
    } catch (e2) {
      setErr(e2.message || 'Unable to save gallery photo.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this photo from the gallery?')) return;
    setMsg('');
    setErr('');
    try {
      const res = await api.deleteGalleryPhoto(id);
      setPhotos(res.data || []);
      setMsg('Gallery photo deleted.');
      onSiteChanged?.();
    } catch (e) {
      setErr(e.message || 'Unable to delete photo.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-[#18212F]">
            Club Photo Gallery
          </h2>
          <p className="text-xs text-[#697386]">
            Upload genuine gym interior, floor zone, and equipment photography directly without changing source code.
          </p>
        </div>
        <button
          type="button"
          onClick={startNew}
          className="inline-flex items-center gap-2 rounded-xl bg-[#EF4444] hover:bg-[#DC2626] px-4 py-2.5 text-sm font-bold text-white cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Add Gallery Photo
        </button>
      </div>

      {msg && (
        <div className="rounded-2xl bg-[#F1FAF4] border border-[#319B70]/30 px-4 py-3 text-xs text-[#2F7D4E] flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" /> {msg}
        </div>
      )}
      {err && (
        <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-xs text-red-700">
          {err}
        </div>
      )}

      {editing && (
        <form
          onSubmit={handleSave}
          className="rounded-3xl bg-white border border-[#E5E7EB] p-6 space-y-4 shadow-sm"
        >
          <h3 className="font-display text-lg font-bold text-[#18212F]">
            {editing.id ? `Edit Photo: ${editing.title}` : 'Add Photo to Gallery'}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-[#697386] mb-1">
                Photo Title *
              </label>
              <input
                type="text"
                required
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                className="w-full rounded-xl bg-[#F3F4F6]/60 border border-[#E5E7EB] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-[#697386] mb-1">
                Category
              </label>
              <select
                value={editing.category}
                onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                className="w-full rounded-xl bg-[#F3F4F6]/60 border border-[#E5E7EB] px-3 py-2 text-sm"
              >
                {GALLERY_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#697386] mb-1">
              Caption
            </label>
            <textarea
              rows={2}
              value={editing.caption || ''}
              onChange={(e) => setEditing({ ...editing, caption: e.target.value })}
              className="w-full rounded-xl bg-[#F3F4F6]/60 border border-[#E5E7EB] px-3 py-2 text-sm"
            />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end gap-4">
            <div className="flex-1">
              <label className="block text-xs font-bold uppercase text-[#697386] mb-1">
                Image URL *
              </label>
              <input
                type="text"
                required
                value={editing.image_url}
                onChange={(e) => setEditing({ ...editing, image_url: e.target.value })}
                className="w-full rounded-xl bg-[#F3F4F6]/60 border border-[#E5E7EB] px-3 py-2 text-sm"
              />
            </div>
            <label className="inline-flex items-center gap-2 rounded-xl bg-[#FFF9F5] border border-[#EF4444]/30 px-4 py-2 text-xs font-bold text-[#EF4444] cursor-pointer">
              <Upload className="h-4 w-4" />
              {uploading ? 'Uploading...' : 'Upload Image'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => handleUploadImage(e.target.files?.[0])}
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#18212F] cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(editing.is_published)}
                onChange={(e) =>
                  setEditing({ ...editing, is_published: e.target.checked ? 1 : 0 })
                }
              />
              Published in Gallery
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-xl border border-[#E5E7EB] px-4 py-2 text-xs font-bold text-[#697386] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-[#EF4444] hover:bg-[#DC2626] px-5 py-2 text-xs font-bold text-white cursor-pointer"
              >
                <Save className="h-4 w-4" />
                {saving ? 'Saving...' : 'Save Photo'}
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {photos.map((photo) => (
          <div
            key={photo.id}
            className="rounded-2xl bg-white border border-[#E5E7EB] overflow-hidden flex flex-col justify-between"
          >
            <div>
              <div className="aspect-4/3 bg-[#F3F4F6] overflow-hidden">
                <img
                  src={resolveAssetUrl(photo.image_url)}
                  alt={photo.title}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between text-[11px] font-bold">
                  <span className="inline-flex items-center gap-1 text-[#319B70]">
                    <Camera className="h-3.5 w-3.5" /> {photo.category}
                  </span>
                  <span className="text-[#697386]">
                    {Number(photo.is_published) === 1 ? 'Visible' : 'Hidden'}
                  </span>
                </div>
                <h4 className="mt-1 font-display text-sm font-bold text-[#18212F]">
                  {photo.title}
                </h4>
                {photo.caption && (
                  <p className="mt-1 text-xs text-[#697386] line-clamp-2">
                    {photo.caption}
                  </p>
                )}
              </div>
            </div>

            <div className="px-4 py-3 border-t border-[#E5E7EB] flex items-center justify-between text-xs font-bold">
              <button
                type="button"
                onClick={() => setEditing({ ...photo })}
                className="text-[#18212F] hover:text-[#EF4444] cursor-pointer"
              >
                Edit Photo
              </button>
              <button
                type="button"
                onClick={() => handleDelete(photo.id)}
                className="inline-flex items-center gap-1 text-red-600 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
