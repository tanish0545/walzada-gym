import { useEffect, useState } from 'react';
import { CheckCircle2, Save, Upload } from 'lucide-react';
import { api } from '../../../services/api';
import AnatomyDiagram2D from '../../../components/AnatomyDiagram2D';

export default function WorkoutCategoriesTab({ onSiteChanged }) {
  const [categories, setCategories] = useState([]);
  const [editing, setEditing] = useState(null);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const load = async () => {
    try {
      const res = await api.getAdminWorkouts();
      setCategories(res.data || []);
    } catch (e) {
      setErr(e.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleUploadImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    try {
      const res = await api.uploadMedia(file, 'workout_categories', editing.name);
      if (res?.asset?.file_path) {
        setEditing((prev) => ({ ...prev, illustration_url: res.asset.file_path }));
        setMsg('Category image uploaded. Click Save Category to apply.');
      }
    } catch (error) {
      setErr(error.message);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setMsg('');
    setErr('');
    try {
      const res = await api.updateWorkoutCategory(editing.id, {
        name: editing.name,
        subtitle: editing.subtitle,
        description: editing.description,
        illustration_url: editing.illustration_url,
        accent_color: editing.accent_color,
        is_active: Number(editing.is_active) === 1,
      });
      setCategories(res.data || []);
      setEditing(null);
      setMsg(res.message || 'Workout category updated.');
      await onSiteChanged?.();
    } catch (error) {
      setErr(error.message);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold text-[#191B24]">Workout Categories</h2>
        <p className="text-xs text-[#5F6577]">
          Manage category titles, descriptions, accent colours, and custom 2D images across the six splits.
        </p>
      </div>

      {msg && (
        <div className="rounded-2xl bg-[#F1FAF4] border border-[#4CAF78]/35 px-4 py-3 text-xs text-[#2F7D4E] flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" /> {msg}
        </div>
      )}
      {err && <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-xs text-red-700">{err}</div>}

      {editing && (
        <form onSubmit={handleSave} className="rounded-3xl bg-white border border-[#E8EAF0] p-6 space-y-4 shadow-xs">
          <h3 className="font-display text-lg font-bold text-[#191B24]">
            Edit Category: {editing.name}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-[#5F6577] mb-1">Category Name</label>
              <input
                type="text"
                required
                value={editing.name}
                onChange={(e) => setEditing((x) => ({ ...x, name: e.target.value }))}
                className="w-full rounded-xl bg-[#F8F9FC] border border-[#E8EAF0] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-[#5F6577] mb-1">Subtitle</label>
              <input
                type="text"
                value={editing.subtitle}
                onChange={(e) => setEditing((x) => ({ ...x, subtitle: e.target.value }))}
                className="w-full rounded-xl bg-[#F8F9FC] border border-[#E8EAF0] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-[#5F6577] mb-1">Illustration URL / Upload</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={editing.illustration_url || ''}
                  onChange={(e) => setEditing((x) => ({ ...x, illustration_url: e.target.value }))}
                  className="flex-1 rounded-xl bg-[#F8F9FC] border border-[#E8EAF0] px-3 py-2 text-xs"
                />
                <label className="inline-flex items-center gap-1 rounded-xl bg-[#FFF7F2] border border-[#F04438]/30 px-3 py-2 text-xs font-bold text-[#F04438] cursor-pointer">
                  <Upload className="h-3.5 w-3.5" />
                  <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleUploadImage} />
                </label>
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-[#5F6577] mb-1">Accent Colour</label>
              <input
                type="text"
                value={editing.accent_color || '#F04438'}
                onChange={(e) => setEditing((x) => ({ ...x, accent_color: e.target.value }))}
                className="w-full rounded-xl bg-[#F8F9FC] border border-[#E8EAF0] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#5F6577] mb-1">Description</label>
            <textarea
              rows={2}
              value={editing.description}
              onChange={(e) => setEditing((x) => ({ ...x, description: e.target.value }))}
              className="w-full rounded-xl bg-[#F8F9FC] border border-[#E8EAF0] px-3 py-2 text-sm"
            />
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-bold text-[#191B24] cursor-pointer">
            <input
              type="checkbox"
              checked={Number(editing.is_active) === 1}
              onChange={(e) => setEditing((x) => ({ ...x, is_active: e.target.checked ? 1 : 0 }))}
              className="accent-[#F04438]"
            />
            Visible on Public Website
          </label>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-xl bg-[#F8F9FC] border border-[#E8EAF0] px-4 py-2 text-xs font-bold text-[#5F6577] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl brand-gradient-bg px-5 py-2 text-xs font-bold text-white cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" /> Save Category
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((cat) => (
          <div key={cat.id} className="rounded-3xl bg-white border border-[#E8EAF0] p-4 flex flex-col justify-between gap-3">
            <div>
              <div className="h-40">
                <AnatomyDiagram2D categorySlug={cat.slug} compact />
              </div>
              <h3 className="mt-3 font-display text-lg font-bold text-[#191B24]">{cat.name}</h3>
              <p className="text-xs text-[#F04438] font-semibold">{cat.subtitle}</p>
              <p className="mt-1 text-xs text-[#5F6577] line-clamp-2">{cat.description}</p>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-[#E8EAF0]">
              <span className="text-xs font-semibold text-[#5F6577]">
                {cat.exercises?.length || 0} exercises
              </span>
              <button
                type="button"
                onClick={() => setEditing(cat)}
                className="rounded-xl bg-[#FFF7F2] border border-[#F04438]/25 px-3.5 py-1.5 text-xs font-bold text-[#F04438] hover:bg-[#F04438] hover:text-white transition-colors cursor-pointer"
              >
                Edit Category
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
