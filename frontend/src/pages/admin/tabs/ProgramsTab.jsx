import { useEffect, useState } from 'react';
import { CheckCircle2, Plus, Save, Target, Trash2, Upload } from 'lucide-react';
import { api, resolveAssetUrl } from '../../../services/api';

const WORKOUT_CATEGORY_OPTIONS = [
  'Chest Day',
  'Back Day',
  'Shoulder Day',
  'Arm Day',
  'Leg Day',
  'Full Body',
];

export default function ProgramsTab({ onSiteChanged }) {
  const [programs, setPrograms] = useState([]);
  const [editing, setEditing] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const load = async () => {
    try {
      const res = await api.getAdminPrograms();
      setPrograms(res.data || []);
    } catch (e) {
      setErr(e.message || 'Unable to load fitness programs.');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const startNew = () => {
    setEditing({
      id: null,
      title: '',
      tagline: '',
      introduction: '',
      target_audience: '',
      training_focus: '',
      relevant_categories: ['Full Body'],
      coaching_approach: '',
      educational_note:
        'Educational program overview tailored alongside Walzade Health & Fitness Club floor coaches.',
      image_url: '/images/gym-interior.webp',
      accent_color: '#EF4444',
      display_order: programs.length + 1,
      is_active: 1,
    });
  };

  const toggleCategory = (cat) => {
    if (!editing) return;
    const current = editing.relevant_categories || [];
    const exists = current.includes(cat);
    setEditing({
      ...editing,
      relevant_categories: exists
        ? current.filter((c) => c !== cat)
        : [...current, cat],
    });
  };

  const handleUploadImage = async (file) => {
    if (!file || !editing) return;
    setUploading(true);
    setErr('');
    try {
      const res = await api.uploadMedia(file, 'programs', editing.title || 'Fitness program');
      if (res?.asset?.file_path) {
        setEditing((prev) => ({ ...prev, image_url: res.asset.file_path }));
        setMsg('Program photo uploaded.');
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
      tagline: editing.tagline.trim(),
      introduction: editing.introduction.trim(),
      target_audience: editing.target_audience.trim(),
      training_focus: editing.training_focus.trim(),
      relevant_categories: editing.relevant_categories || [],
      coaching_approach: editing.coaching_approach.trim(),
      educational_note: editing.educational_note.trim(),
      image_url: editing.image_url.trim(),
      accent_color: editing.accent_color || '#EF4444',
      display_order: Math.max(1, Number(editing.display_order || 1)),
      is_active: editing.is_active ? 1 : 0,
    };

    try {
      const res = editing.id
        ? await api.updateProgram(editing.id, payload)
        : await api.createProgram(payload);
      setPrograms(res.data || []);
      setEditing(null);
      setMsg(editing.id ? 'Program updated.' : 'Program created.');
      onSiteChanged?.();
    } catch (e2) {
      setErr(e2.message || 'Unable to save program.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this fitness program?')) return;
    setMsg('');
    setErr('');
    try {
      const res = await api.deleteProgram(id);
      setPrograms(res.data || []);
      setMsg('Program removed.');
      onSiteChanged?.();
    } catch (e) {
      setErr(e.message || 'Unable to delete program.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-[#18212F]">
            Fitness Programs
          </h2>
          <p className="text-xs text-[#697386]">
            Manage structured training programs, target audience notes, coaching approach, and linked workout days.
          </p>
        </div>
        <button
          type="button"
          onClick={startNew}
          className="inline-flex items-center gap-2 rounded-xl bg-[#EF4444] hover:bg-[#DC2626] px-4 py-2.5 text-sm font-bold text-white cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Add Program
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
            {editing.id ? `Edit Program: ${editing.title}` : 'New Fitness Program'}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-[#697386] mb-1">
                Program Title *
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
                Tagline
              </label>
              <input
                type="text"
                value={editing.tagline || ''}
                onChange={(e) => setEditing({ ...editing, tagline: e.target.value })}
                className="w-full rounded-xl bg-[#F3F4F6]/60 border border-[#E5E7EB] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#697386] mb-1">
              Program Introduction
            </label>
            <textarea
              rows={2}
              value={editing.introduction || ''}
              onChange={(e) => setEditing({ ...editing, introduction: e.target.value })}
              className="w-full rounded-xl bg-[#F3F4F6]/60 border border-[#E5E7EB] px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-[#697386] mb-1">
                Target Audience
              </label>
              <input
                type="text"
                value={editing.target_audience || ''}
                onChange={(e) =>
                  setEditing({ ...editing, target_audience: e.target.value })
                }
                className="w-full rounded-xl bg-[#F3F4F6]/60 border border-[#E5E7EB] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-[#697386] mb-1">
                Training Focus
              </label>
              <input
                type="text"
                value={editing.training_focus || ''}
                onChange={(e) =>
                  setEditing({ ...editing, training_focus: e.target.value })
                }
                className="w-full rounded-xl bg-[#F3F4F6]/60 border border-[#E5E7EB] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#697386] mb-1">
              Suggested Coaching Approach
            </label>
            <textarea
              rows={2}
              value={editing.coaching_approach || ''}
              onChange={(e) =>
                setEditing({ ...editing, coaching_approach: e.target.value })
              }
              className="w-full rounded-xl bg-[#F3F4F6]/60 border border-[#E5E7EB] px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#697386] mb-2">
              Relevant Workout Categories
            </label>
            <div className="flex flex-wrap gap-2">
              {WORKOUT_CATEGORY_OPTIONS.map((cat) => {
                const selected = (editing.relevant_categories || []).includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => toggleCategory(cat)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold border cursor-pointer ${
                      selected
                        ? 'bg-[#18212F] text-white border-[#18212F]'
                        : 'bg-[#FFF9F5] text-[#697386] border-[#E5E7EB]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end gap-4">
            <div className="flex-1">
              <label className="block text-xs font-bold uppercase text-[#697386] mb-1">
                Program Photo URL
              </label>
              <input
                type="text"
                value={editing.image_url || ''}
                onChange={(e) => setEditing({ ...editing, image_url: e.target.value })}
                className="w-full rounded-xl bg-[#F3F4F6]/60 border border-[#E5E7EB] px-3 py-2 text-sm"
              />
            </div>
            <label className="inline-flex items-center gap-2 rounded-xl bg-[#FFF9F5] border border-[#EF4444]/30 px-4 py-2 text-xs font-bold text-[#EF4444] cursor-pointer">
              <Upload className="h-4 w-4" />
              {uploading ? 'Uploading...' : 'Upload Photo'}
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
                checked={Boolean(editing.is_active)}
                onChange={(e) =>
                  setEditing({ ...editing, is_active: e.target.checked ? 1 : 0 })
                }
              />
              Published on Website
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
                {saving ? 'Saving...' : 'Save Program'}
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {programs.map((prog) => (
          <div
            key={prog.id}
            className="rounded-3xl bg-white border border-[#E5E7EB] overflow-hidden flex flex-col justify-between"
          >
            <div>
              <div className="h-40 bg-[#F3F4F6] overflow-hidden">
                <img
                  src={resolveAssetUrl(prog.image_url) || '/images/gym-interior.webp'}
                  alt={prog.title}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#EF4444]">
                    <Target className="h-3.5 w-3.5" /> Program #{prog.display_order}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      Number(prog.is_active) === 1
                        ? 'bg-[#F1FAF4] text-[#319B70]'
                        : 'bg-[#F3F4F6] text-[#697386]'
                    }`}
                  >
                    {Number(prog.is_active) === 1 ? 'Active' : 'Hidden'}
                  </span>
                </div>
                <h3 className="font-display text-lg font-bold text-[#18212F]">
                  {prog.title}
                </h3>
                <p className="text-xs text-[#697386] line-clamp-2">
                  {prog.introduction || prog.tagline}
                </p>
              </div>
            </div>

            <div className="px-5 py-3 border-t border-[#E5E7EB] flex items-center justify-between text-xs font-bold">
              <button
                type="button"
                onClick={() => setEditing({ ...prog })}
                className="text-[#18212F] hover:text-[#EF4444] cursor-pointer"
              >
                Edit Program
              </button>
              <button
                type="button"
                onClick={() => handleDelete(prog.id)}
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
