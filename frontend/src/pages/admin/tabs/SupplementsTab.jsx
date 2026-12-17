import { useEffect, useState } from 'react';
import { CheckCircle2, Package, Plus, Save, Trash2, Upload } from 'lucide-react';
import { api, resolveAssetUrl } from '../../../services/api';

const SUPPLEMENT_CATEGORIES = [
  'Protein Supplements',
  'Creatine',
  'Pre-workout',
  'Post-workout',
  'Other Sports Nutrition',
];

export default function SupplementsTab({ onSiteChanged }) {
  const [items, setItems] = useState([]);
  const [filterCat, setFilterCat] = useState('All');
  const [editing, setEditing] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const load = async () => {
    try {
      const res = await api.getAdminSupplements();
      setItems(res.data || []);
    } catch (e) {
      setErr(e.message || 'Unable to load supplements.');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered =
    filterCat === 'All'
      ? items
      : items.filter((item) => item.category === filterCat);

  const startNew = () => {
    setEditing({
      id: null,
      category: SUPPLEMENT_CATEGORIES[0],
      name: '',
      general_purpose: '',
      description: '',
      usage_notes: '',
      image_url: '/images/supp-whey-pouch.webp',
      is_stock_confirmed: 0,
      display_order: items.length + 1,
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
        'supplements',
        editing.name || 'Sports nutrition item'
      );
      if (res?.asset?.file_path) {
        setEditing((prev) => ({ ...prev, image_url: res.asset.file_path }));
        setMsg('Supplement photo uploaded.');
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
      category: editing.category,
      name: editing.name.trim(),
      general_purpose: editing.general_purpose.trim(),
      description: editing.description.trim(),
      usage_notes: editing.usage_notes.trim(),
      image_url: editing.image_url.trim(),
      is_stock_confirmed: editing.is_stock_confirmed ? 1 : 0,
      display_order: Math.max(1, Number(editing.display_order || 1)),
      is_published: editing.is_published ? 1 : 0,
    };

    try {
      const res = editing.id
        ? await api.updateSupplement(editing.id, payload)
        : await api.createSupplement(payload);
      setItems(res.data || []);
      setEditing(null);
      setMsg(editing.id ? 'Supplement item updated.' : 'Supplement item added.');
      onSiteChanged?.();
    } catch (e2) {
      setErr(e2.message || 'Unable to save supplement item.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this educational supplement item?')) return;
    setMsg('');
    setErr('');
    try {
      const res = await api.deleteSupplement(id);
      setItems(res.data || []);
      setMsg('Supplement item removed.');
      onSiteChanged?.();
    } catch (e) {
      setErr(e.message || 'Unable to delete item.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-[#18212F]">
            Sports Supplement Showcase (Educational)
          </h2>
          <p className="text-xs text-[#697386]">
            Manage educational supplement reference items. Never invent prices or unconfirmed club stock.
          </p>
        </div>
        <button
          type="button"
          onClick={startNew}
          className="inline-flex items-center gap-2 rounded-xl bg-[#EF4444] hover:bg-[#DC2626] px-4 py-2.5 text-sm font-bold text-white cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Add Supplement Card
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

      <div className="flex flex-wrap gap-2">
        {['All', ...SUPPLEMENT_CATEGORIES].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilterCat(cat)}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold border cursor-pointer ${
              filterCat === cat
                ? 'bg-[#18212F] text-white border-[#18212F]'
                : 'bg-white text-[#697386] border-[#E5E7EB]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {editing && (
        <form
          onSubmit={handleSave}
          className="rounded-3xl bg-white border border-[#E5E7EB] p-6 space-y-4 shadow-sm"
        >
          <h3 className="font-display text-lg font-bold text-[#18212F]">
            {editing.id ? `Edit Supplement: ${editing.name}` : 'New Educational Supplement'}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-[#697386] mb-1">
                Category
              </label>
              <select
                value={editing.category}
                onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                className="w-full rounded-xl bg-[#F3F4F6]/60 border border-[#E5E7EB] px-3 py-2 text-sm"
              >
                {SUPPLEMENT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-[#697386] mb-1">
                Product Name *
              </label>
              <input
                type="text"
                required
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                className="w-full rounded-xl bg-[#F3F4F6]/60 border border-[#E5E7EB] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#697386] mb-1">
              General Purpose
            </label>
            <input
              type="text"
              placeholder="e.g., Convenient daily protein intake support"
              value={editing.general_purpose || ''}
              onChange={(e) => setEditing({ ...editing, general_purpose: e.target.value })}
              className="w-full rounded-xl bg-[#F3F4F6]/60 border border-[#E5E7EB] px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-[#697386] mb-1">
                Educational Description
              </label>
              <textarea
                rows={3}
                value={editing.description || ''}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className="w-full rounded-xl bg-[#F3F4F6]/60 border border-[#E5E7EB] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-[#697386] mb-1">
                Usage &amp; Hydration Awareness Notes
              </label>
              <textarea
                rows={3}
                value={editing.usage_notes || ''}
                onChange={(e) => setEditing({ ...editing, usage_notes: e.target.value })}
                className="w-full rounded-xl bg-[#F3F4F6]/60 border border-[#E5E7EB] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end gap-4">
            <div className="flex-1">
              <label className="block text-xs font-bold uppercase text-[#697386] mb-1">
                Product Image URL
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
            <div className="flex flex-wrap gap-5">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#18212F] cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(editing.is_published)}
                  onChange={(e) =>
                    setEditing({ ...editing, is_published: e.target.checked ? 1 : 0 })
                  }
                />
                Published
              </label>
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#18212F] cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(editing.is_stock_confirmed)}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      is_stock_confirmed: e.target.checked ? 1 : 0,
                    })
                  }
                />
                Confirmed Club Stock
              </label>
            </div>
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
                {saving ? 'Saving...' : 'Save Item'}
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="rounded-2xl bg-white border border-[#E5E7EB] overflow-hidden flex flex-col justify-between"
          >
            <div>
              <div className="h-36 bg-[#FFF9F5] flex items-center justify-center p-4 border-b border-[#E5E7EB]">
                <img
                  src={resolveAssetUrl(item.image_url) || '/images/supp-whey-pouch.webp'}
                  alt={item.name}
                  className="max-h-full max-w-full object-contain"
                />
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                  <span className="inline-flex items-center gap-1 text-[#EF4444]">
                    <Package className="h-3.5 w-3.5" /> {item.category}
                  </span>
                  <span className="text-[#697386]">
                    {Number(item.is_published) === 1 ? 'Published' : 'Draft'}
                  </span>
                </div>
                <h4 className="mt-1 font-display text-sm font-bold text-[#18212F]">
                  {item.name}
                </h4>
                <p className="mt-1 text-xs text-[#697386] line-clamp-2">
                  {item.general_purpose || item.description}
                </p>
              </div>
            </div>

            <div className="px-4 py-3 border-t border-[#E5E7EB] flex items-center justify-between text-xs font-bold">
              <button
                type="button"
                onClick={() => setEditing({ ...item })}
                className="text-[#18212F] hover:text-[#EF4444] cursor-pointer"
              >
                Edit Item
              </button>
              <button
                type="button"
                onClick={() => handleDelete(item.id)}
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
