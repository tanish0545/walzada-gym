import { useEffect, useState } from 'react';
import { Plus, Save, Trash2, Upload, CheckCircle2 } from 'lucide-react';
import { api } from '../../../services/api';

export default function WorkoutsTab({ onSiteChanged }) {
  const [categories, setCategories] = useState([]);
  const [activeCatId, setActiveCatId] = useState(1);
  const [loading, setLoading] = useState(true);
  const [editingEx, setEditingEx] = useState(null);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.getAdminWorkouts();
      const list = res.data || [];
      setCategories(list);
      if (list.length > 0 && !list.some((c) => Number(c.id) === Number(activeCatId))) {
        setActiveCatId(list[0].id);
      }
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const currentCat = categories.find((c) => Number(c.id) === Number(activeCatId)) || categories[0];

  const startNewExercise = () => {
    setEditingEx({
      id: null,
      category_id: currentCat?.id || 1,
      name: '',
      target_muscle: '',
      equipment_required: '',
      difficulty: 'Beginner',
      image_url: currentCat?.illustration_url || '/images/anatomy-fullbody.svg',
      instructionsText: 'Set starting posture with braced core.\nMove smoothly through controlled range of motion.\nReturn slowly to starting position.',
      posture_cues: '',
      common_mistakes: '',
      beginner_guidance: '',
      suggested_sets: '3 Sets',
      suggested_reps: '10–12 Reps',
      rest_interval: '60–90 sec',
      display_order: (currentCat?.exercises?.length || 0) + 1,
      is_active: 1,
    });
  };

  const startEditExercise = (ex) => {
    setEditingEx({
      ...ex,
      instructionsText: (ex.instructions || []).join('\n'),
    });
  };

  const handleUploadImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await api.uploadMedia(file, 'exercises', editingEx?.name || 'Exercise illustration');
      if (res?.asset?.file_path) {
        setEditingEx((prev) => ({ ...prev, image_url: res.asset.file_path }));
        setMsg('Exercise image uploaded. Save to apply.');
      }
    } catch (error) {
      setErr(error.message);
    }
  };

  const handleSaveExercise = async (e) => {
    e.preventDefault();
    setMsg('');
    setErr('');
    const payload = {
      ...editingEx,
      category_id: Number(editingEx.category_id),
      instructions: editingEx.instructionsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      is_active: Number(editingEx.is_active) === 1,
    };

    try {
      const res = editingEx.id
        ? await api.updateExercise(editingEx.id, payload)
        : await api.createExercise(payload);
      setCategories(res.data || []);
      setEditingEx(null);
      setMsg(res.message || 'Exercise saved.');
      await onSiteChanged?.();
    } catch (error) {
      setErr(error.message);
    }
  };

  const handleDeleteExercise = async (id) => {
    if (!window.confirm('Remove this exercise from the Workout Guide?')) return;
    try {
      const res = await api.deleteExercise(id);
      setCategories(res.data || []);
      setMsg('Exercise deleted.');
      await onSiteChanged?.();
    } catch (error) {
      setErr(error.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-[#171923]">Workout Guide Management</h2>
          <p className="text-xs text-[#656B78]">
            Manage the 6 workout categories, exercise details, images, sets, reps, and cues.
          </p>
        </div>
        <button
          type="button"
          onClick={startNewExercise}
          className="inline-flex items-center gap-1.5 rounded-xl gradient-brand-bg px-4 py-2.5 text-xs font-bold text-white shadow-sm cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Add Exercise
        </button>
      </div>

      {msg && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-medium text-emerald-700 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" /> {msg}
        </div>
      )}
      {err && <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-xs text-red-700">{err}</div>}

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => {
              setActiveCatId(cat.id);
              setEditingEx(null);
            }}
            className={`rounded-xl px-4 py-2 text-xs font-bold border transition-colors cursor-pointer ${
              Number(cat.id) === Number(activeCatId)
                ? 'bg-[#171923] text-white border-[#171923]'
                : 'bg-white text-[#171923] border-[#E9EAF0] hover:border-[#F04438]/40'
            }`}
          >
            {cat.name} ({cat.exercises?.length || 0})
          </button>
        ))}
      </div>

      {editingEx && (
        <form onSubmit={handleSaveExercise} className="rounded-3xl bg-white border border-[#E9EAF0] p-6 space-y-4 shadow-sm">
          <h3 className="font-display text-lg font-bold text-[#171923]">
            {editingEx.id ? `Edit: ${editingEx.name}` : 'New Exercise'}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-[#656B78] mb-1">Category</label>
              <select
                value={editingEx.category_id}
                onChange={(e) => setEditingEx((x) => ({ ...x, category_id: e.target.value }))}
                className="w-full rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3 py-2 text-sm"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-[#656B78] mb-1">Exercise Name *</label>
              <input
                type="text"
                required
                value={editingEx.name}
                onChange={(e) => setEditingEx((x) => ({ ...x, name: e.target.value }))}
                className="w-full rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-[#656B78] mb-1">Difficulty</label>
              <select
                value={editingEx.difficulty}
                onChange={(e) => setEditingEx((x) => ({ ...x, difficulty: e.target.value }))}
                className="w-full rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3 py-2 text-sm"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="All Levels">All Levels</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-[#656B78] mb-1">Target Muscle *</label>
              <input
                type="text"
                required
                value={editingEx.target_muscle}
                onChange={(e) => setEditingEx((x) => ({ ...x, target_muscle: e.target.value }))}
                className="w-full rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-[#656B78] mb-1">Equipment Required *</label>
              <input
                type="text"
                required
                value={editingEx.equipment_required}
                onChange={(e) => setEditingEx((x) => ({ ...x, equipment_required: e.target.value }))}
                className="w-full rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-[#656B78] mb-1">Image URL / Upload</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={editingEx.image_url || ''}
                  onChange={(e) => setEditingEx((x) => ({ ...x, image_url: e.target.value }))}
                  className="flex-1 rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3 py-2 text-xs"
                />
                <label className="inline-flex items-center gap-1 rounded-xl bg-[#FFF8F5] border border-[#F04438]/30 px-3 py-2 text-xs font-bold text-[#F04438] cursor-pointer">
                  <Upload className="h-3.5 w-3.5" />
                  <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleUploadImage} />
                </label>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-[#656B78] mb-1">Suggested Sets</label>
              <input
                type="text"
                value={editingEx.suggested_sets}
                onChange={(e) => setEditingEx((x) => ({ ...x, suggested_sets: e.target.value }))}
                className="w-full rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-[#656B78] mb-1">Suggested Reps</label>
              <input
                type="text"
                value={editingEx.suggested_reps}
                onChange={(e) => setEditingEx((x) => ({ ...x, suggested_reps: e.target.value }))}
                className="w-full rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-[#656B78] mb-1">Rest Interval</label>
              <input
                type="text"
                value={editingEx.rest_interval}
                onChange={(e) => setEditingEx((x) => ({ ...x, rest_interval: e.target.value }))}
                className="w-full rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#656B78] mb-1">Step-by-Step Instructions (1 per line)</label>
            <textarea
              rows={4}
              value={editingEx.instructionsText}
              onChange={(e) => setEditingEx((x) => ({ ...x, instructionsText: e.target.value }))}
              className="w-full rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-[#656B78] mb-1">Correct Posture</label>
              <textarea
                rows={2}
                value={editingEx.posture_cues}
                onChange={(e) => setEditingEx((x) => ({ ...x, posture_cues: e.target.value }))}
                className="w-full rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-[#656B78] mb-1">Common Mistakes</label>
              <textarea
                rows={2}
                value={editingEx.common_mistakes}
                onChange={(e) => setEditingEx((x) => ({ ...x, common_mistakes: e.target.value }))}
                className="w-full rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-[#656B78] mb-1">Beginner Guidance</label>
              <textarea
                rows={2}
                value={editingEx.beginner_guidance}
                onChange={(e) => setEditingEx((x) => ({ ...x, beginner_guidance: e.target.value }))}
                className="w-full rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditingEx(null)}
              className="rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-4 py-2 text-xs font-bold text-[#656B78] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl gradient-brand-bg px-5 py-2 text-xs font-bold text-white cursor-pointer"
            >
              <Save className="h-3.5 w-3.5" /> Save Exercise
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="text-sm text-[#656B78]">Loading exercises...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(currentCat?.exercises || []).map((ex) => (
            <div key={ex.id} className="rounded-2xl bg-white border border-[#E9EAF0] p-4 flex items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-[11px] font-bold text-[#F04438]">
                  <span>{ex.difficulty}</span>
                  <span>·</span>
                  <span>{ex.suggested_sets} / {ex.suggested_reps}</span>
                </div>
                <h3 className="mt-1 font-display font-bold text-[#171923]">{ex.name}</h3>
                <p className="text-xs text-[#656B78] line-clamp-1">{ex.target_muscle}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => startEditExercise(ex)}
                  className="rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3 py-1.5 text-xs font-bold text-[#171923] cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteExercise(ex.id)}
                  className="rounded-xl bg-red-50 border border-red-200 p-1.5 text-red-600 hover:bg-red-600 hover:text-white cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
