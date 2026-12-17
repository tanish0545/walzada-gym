import { useEffect, useState } from 'react';
import { Plus, Save, Trash2, Upload, CheckCircle2 } from 'lucide-react';
import { api } from '../../../services/api';

const NUTRITION_CATS = ['Protein', 'Creatine', 'Pre-workout', 'Post-workout', 'General Nutrition'];

export default function NutritionTab({ onSiteChanged }) {
  const [articles, setArticles] = useState([]);
  const [editing, setEditing] = useState(null);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const load = async () => {
    try {
      const res = await api.getAdminNutrition();
      setArticles(res.data || []);
    } catch (e) {
      setErr(e.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const startNew = () => {
    setEditing({
      id: null,
      category: 'General Nutrition',
      title: '',
      summary: '',
      image_url: '/images/nutrition-supplements.webp',
      sectionsText: 'Key Overview\nWrite informative nutrition guidance here.',
      keyPointsText: 'Prioritize whole foods first\nConsult a qualified professional for individualized guidance',
      is_published: 1,
      display_order: articles.length + 1,
    });
  };

  const startEdit = (art) => {
    const sectionsText = (art.sections || [])
      .map((s) => `${s.heading}\n${s.body}`)
      .join('\n\n');
    setEditing({
      ...art,
      sectionsText,
      keyPointsText: (art.key_points || []).join('\n'),
    });
  };

  const handleUploadImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await api.uploadMedia(file, 'nutrition', editing?.title || 'Nutrition guide');
      if (res?.asset?.file_path) {
        setEditing((prev) => ({ ...prev, image_url: res.asset.file_path }));
        setMsg('Nutrition image uploaded. Click Save Article.');
      }
    } catch (error) {
      setErr(error.message);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setMsg('');
    setErr('');

    const parsedSections = editing.sectionsText
      .split(/\n\s*\n/)
      .map((block) => {
        const lines = block.trim().split('\n');
        const heading = lines[0]?.trim() || 'Overview';
        const body = lines.slice(1).join(' ').trim() || heading;
        return { heading, body };
      })
      .filter((s) => s.body);

    const payload = {
      category: editing.category,
      title: editing.title,
      summary: editing.summary,
      image_url: editing.image_url,
      sections: parsedSections,
      key_points: editing.keyPointsText
        .split('\n')
        .map((x) => x.trim())
        .filter(Boolean),
      faq: editing.faq || [],
      is_published: Number(editing.is_published) === 1,
      display_order: Number(editing.display_order || 1),
    };

    try {
      const res = editing.id
        ? await api.updateNutrition(editing.id, payload)
        : await api.createNutrition(payload);
      setArticles(res.data || []);
      setEditing(null);
      setMsg(res.message || 'Article saved.');
      await onSiteChanged?.();
    } catch (error) {
      setErr(error.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this nutrition educational article?')) return;
    const res = await api.deleteNutrition(id);
    setArticles(res.data || []);
    setMsg('Article deleted.');
    await onSiteChanged?.();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-[#171923]">Nutrition &amp; Supplement Education</h2>
          <p className="text-xs text-[#656B78]">Edit educational articles, upload imagery, and publish or unpublish.</p>
        </div>
        <button
          type="button"
          onClick={startNew}
          className="inline-flex items-center gap-1.5 rounded-xl gradient-brand-bg px-4 py-2.5 text-xs font-bold text-white cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Add Article
        </button>
      </div>

      {msg && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs text-emerald-700 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" /> {msg}
        </div>
      )}
      {err && <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-xs text-red-700">{err}</div>}

      {editing && (
        <form onSubmit={handleSave} className="rounded-3xl bg-white border border-[#E9EAF0] p-6 space-y-4 shadow-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-[#656B78] mb-1">Category</label>
              <select
                value={editing.category}
                onChange={(e) => setEditing((x) => ({ ...x, category: e.target.value }))}
                className="w-full rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3 py-2 text-sm"
              >
                {NUTRITION_CATS.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-[#656B78] mb-1">Image URL / Upload</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={editing.image_url || ''}
                  onChange={(e) => setEditing((x) => ({ ...x, image_url: e.target.value }))}
                  className="flex-1 rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3 py-2 text-xs"
                />
                <label className="inline-flex items-center gap-1 rounded-xl bg-[#FFF8F5] border border-[#F04438]/30 px-3 py-2 text-xs font-bold text-[#F04438] cursor-pointer">
                  <Upload className="h-3.5 w-3.5" />
                  <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleUploadImage} />
                </label>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#656B78] mb-1">Title *</label>
            <input
              type="text"
              required
              value={editing.title}
              onChange={(e) => setEditing((x) => ({ ...x, title: e.target.value }))}
              className="w-full rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#656B78] mb-1">Summary</label>
            <textarea
              rows={2}
              value={editing.summary}
              onChange={(e) => setEditing((x) => ({ ...x, summary: e.target.value }))}
              className="w-full rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#656B78] mb-1">
              Content Sections (separate sections with blank line; first line of each block is heading)
            </label>
            <textarea
              rows={6}
              value={editing.sectionsText}
              onChange={(e) => setEditing((x) => ({ ...x, sectionsText: e.target.value }))}
              className="w-full rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3 py-2 text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#656B78] mb-1">Key Takeaways (1 per line)</label>
            <textarea
              rows={3}
              value={editing.keyPointsText}
              onChange={(e) => setEditing((x) => ({ ...x, keyPointsText: e.target.value }))}
              className="w-full rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3 py-2 text-xs"
            />
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-bold text-[#171923] cursor-pointer">
            <input
              type="checkbox"
              checked={Number(editing.is_published) === 1}
              onChange={(e) => setEditing((x) => ({ ...x, is_published: e.target.checked ? 1 : 0 }))}
              className="accent-[#F04438]"
            />
            Published on Public Website
          </label>

          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditing(null)} className="rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-4 py-2 text-xs font-bold text-[#656B78] cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="inline-flex items-center gap-1.5 rounded-xl gradient-brand-bg px-5 py-2 text-xs font-bold text-white cursor-pointer">
              <Save className="h-3.5 w-3.5" /> Save Article
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {articles.map((art) => (
          <div key={art.id} className="rounded-2xl bg-white border border-[#E9EAF0] p-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs">
                <span className="font-bold text-[#FF7043]">{art.category}</span>
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${Number(art.is_published) === 1 ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-[#656B78]'}`}>
                  {Number(art.is_published) === 1 ? 'Published' : 'Draft'}
                </span>
              </div>
              <h3 className="mt-1 font-display font-bold text-[#171923]">{art.title}</h3>
              <p className="text-xs text-[#656B78] line-clamp-1">{art.summary}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => startEdit(art)}
                className="rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3 py-1.5 text-xs font-bold text-[#171923] cursor-pointer"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(art.id)}
                className="rounded-xl bg-red-50 border border-red-200 p-1.5 text-red-600 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
