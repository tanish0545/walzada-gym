import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  Plus,
  Save,
  ShieldAlert,
  Trash2,
  Upload,
  Wrench,
} from 'lucide-react';
import { api, resolveAssetUrl } from '../../../services/api';

export default function EquipmentTab({ onSiteChanged }) {
  const [categories, setCategories] = useState([]);
  const [selectedCatId, setSelectedCatId] = useState(null);
  const [catEdit, setCatEdit] = useState(null);
  const [itemEdit, setItemEdit] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const load = async () => {
    try {
      const res = await api.getAdminEquipment();
      const cats = res.data || [];
      setCategories(cats);
      if (cats.length > 0 && !cats.some((c) => c.id === selectedCatId)) {
        setSelectedCatId(cats[0].id);
      }
    } catch (e) {
      setErr(e.message || 'Unable to load gym equipment.');
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const activeCategory =
    categories.find((c) => Number(c.id) === Number(selectedCatId)) || categories[0];

  const handleUploadImage = async (file, onSuccess) => {
    if (!file) return;
    setUploading(true);
    setErr('');
    try {
      const res = await api.uploadMedia(file, 'equipment', 'Club equipment photo');
      if (res?.asset?.file_path) {
        onSuccess(res.asset.file_path);
        setMsg('Equipment image uploaded.');
      }
    } catch (e) {
      setErr(e.message || 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    if (!catEdit) return;
    setSaving(true);
    setMsg('');
    setErr('');
    try {
      const res = await api.updateEquipmentCategory(catEdit.id, {
        name: catEdit.name,
        subtitle: catEdit.subtitle,
        description: catEdit.description,
        image_url: catEdit.image_url,
        accent_color: catEdit.accent_color || '#EF4444',
        is_active: catEdit.is_active ? 1 : 0,
      });
      setCategories(res.data || []);
      setCatEdit(null);
      setMsg('Equipment category updated.');
      onSiteChanged?.();
    } catch (e2) {
      setErr(e2.message || 'Unable to update category.');
    } finally {
      setSaving(false);
    }
  };

  const startNewItem = () => {
    setItemEdit({
      id: null,
      category_id: activeCategory?.id || 1,
      name: '',
      target_area: '',
      description: '',
      image_url: activeCategory?.image_url || '/images/gym-equipment.webp',
      is_verified: 0,
      display_order: (activeCategory?.items?.length || 0) + 1,
      is_active: 1,
    });
  };

  const handleSaveItem = async (e) => {
    e.preventDefault();
    if (!itemEdit) return;
    setSaving(true);
    setMsg('');
    setErr('');
    const payload = {
      category_id: Number(itemEdit.category_id),
      name: itemEdit.name.trim(),
      target_area: itemEdit.target_area.trim(),
      description: itemEdit.description.trim(),
      image_url: itemEdit.image_url.trim(),
      is_verified: itemEdit.is_verified ? 1 : 0,
      display_order: Math.max(1, Number(itemEdit.display_order || 1)),
      is_active: itemEdit.is_active ? 1 : 0,
    };

    try {
      const res = itemEdit.id
        ? await api.updateEquipmentItem(itemEdit.id, payload)
        : await api.createEquipmentItem(payload);
      setCategories(res.data || []);
      setItemEdit(null);
      setMsg(itemEdit.id ? 'Equipment item updated.' : 'Equipment item added.');
      onSiteChanged?.();
    } catch (e2) {
      setErr(e2.message || 'Unable to save equipment item.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteItem = async (id) => {
    if (!window.confirm('Delete this equipment item?')) return;
    setMsg('');
    setErr('');
    try {
      const res = await api.deleteEquipmentItem(id);
      setCategories(res.data || []);
      setMsg('Equipment item removed.');
      onSiteChanged?.();
    } catch (e2) {
      setErr(e2.message || 'Unable to delete equipment item.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-[#18212F]">
            Gym Equipment &amp; Facilities
          </h2>
          <p className="text-xs text-[#697386]">
            Manage the six equipment zones, station items, photos, and club verification status.
          </p>
        </div>
        <button
          type="button"
          onClick={startNewItem}
          className="inline-flex items-center gap-2 rounded-xl bg-[#EF4444] hover:bg-[#DC2626] px-4 py-2.5 text-sm font-bold text-white cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Add Equipment Item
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

      {/* Category Zone Selector */}
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => {
          const active = Number(cat.id) === Number(activeCategory?.id);
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setSelectedCatId(cat.id);
                setCatEdit(null);
              }}
              className={`rounded-xl px-4 py-2 text-xs font-bold border transition-all cursor-pointer ${
                active
                  ? 'bg-[#18212F] text-white border-[#18212F]'
                  : 'bg-white text-[#697386] border-[#E5E7EB] hover:border-[#18212F]/30'
              }`}
            >
              {cat.name} ({cat.items?.length || 0})
            </button>
          );
        })}
      </div>

      {/* Category Details Header Card */}
      {activeCategory && !catEdit && (
        <div className="rounded-3xl bg-white border border-[#E5E7EB] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <img
              src={resolveAssetUrl(activeCategory.image_url) || '/images/gym-equipment.webp'}
              alt={activeCategory.name}
              className="h-16 w-24 rounded-xl object-cover border border-[#E5E7EB] shrink-0"
            />
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#EF4444]">
                Equipment Zone Overview
              </span>
              <h3 className="font-display text-lg font-bold text-[#18212F]">
                {activeCategory.name}
              </h3>
              <p className="text-xs text-[#697386] line-clamp-2 max-w-2xl">
                {activeCategory.subtitle || activeCategory.description}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setCatEdit({ ...activeCategory })}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFF9F5] border border-[#E5E7EB] px-4 py-2 text-xs font-bold text-[#18212F] hover:border-[#EF4444]/40 shrink-0 cursor-pointer"
          >
            <Edit3 className="h-3.5 w-3.5 text-[#EF4444]" /> Edit Category Zone
          </button>
        </div>
      )}

      {/* Edit Category Form */}
      {catEdit && (
        <form
          onSubmit={handleSaveCategory}
          className="rounded-3xl bg-white border border-[#E5E7EB] p-6 space-y-4 shadow-sm"
        >
          <h3 className="font-display text-lg font-bold text-[#18212F]">
            Edit Equipment Zone — {catEdit.name}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-[#697386] mb-1">
                Category Name
              </label>
              <input
                type="text"
                required
                value={catEdit.name || ''}
                onChange={(e) => setCatEdit({ ...catEdit, name: e.target.value })}
                className="w-full rounded-xl bg-[#F3F4F6]/60 border border-[#E5E7EB] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-[#697386] mb-1">
                Subtitle
              </label>
              <input
                type="text"
                value={catEdit.subtitle || ''}
                onChange={(e) => setCatEdit({ ...catEdit, subtitle: e.target.value })}
                className="w-full rounded-xl bg-[#F3F4F6]/60 border border-[#E5E7EB] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#697386] mb-1">
              Zone Description
            </label>
            <textarea
              rows={2}
              value={catEdit.description || ''}
              onChange={(e) => setCatEdit({ ...catEdit, description: e.target.value })}
              className="w-full rounded-xl bg-[#F3F4F6]/60 border border-[#E5E7EB] px-3 py-2 text-sm"
            />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end gap-4">
            <div className="flex-1">
              <label className="block text-xs font-bold uppercase text-[#697386] mb-1">
                Category Image URL
              </label>
              <input
                type="text"
                value={catEdit.image_url || ''}
                onChange={(e) => setCatEdit({ ...catEdit, image_url: e.target.value })}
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
                onChange={(e) =>
                  handleUploadImage(e.target.files?.[0], (url) =>
                    setCatEdit((prev) => ({ ...prev, image_url: url }))
                  )
                }
              />
            </label>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setCatEdit(null)}
              className="rounded-xl border border-[#E5E7EB] px-4 py-2 text-xs font-bold text-[#697386] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-[#18212F] px-5 py-2 text-xs font-bold text-white cursor-pointer"
            >
              <Save className="h-4 w-4" />
              {saving ? 'Saving...' : 'Save Zone'}
            </button>
          </div>
        </form>
      )}

      {/* Create / Edit Item Form */}
      {itemEdit && (
        <form
          onSubmit={handleSaveItem}
          className="rounded-3xl bg-white border border-[#E5E7EB] p-6 space-y-4 shadow-sm"
        >
          <h3 className="font-display text-lg font-bold text-[#18212F]">
            {itemEdit.id ? `Edit Equipment: ${itemEdit.name}` : 'Add Equipment Station'}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-[#697386] mb-1">
                Equipment Zone
              </label>
              <select
                value={itemEdit.category_id}
                onChange={(e) =>
                  setItemEdit({ ...itemEdit, category_id: Number(e.target.value) })
                }
                className="w-full rounded-xl bg-[#F3F4F6]/60 border border-[#E5E7EB] px-3 py-2 text-sm"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-[#697386] mb-1">
                Station / Machine Name *
              </label>
              <input
                type="text"
                required
                value={itemEdit.name}
                onChange={(e) => setItemEdit({ ...itemEdit, name: e.target.value })}
                className="w-full rounded-xl bg-[#F3F4F6]/60 border border-[#E5E7EB] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-[#697386] mb-1">
                Target Area
              </label>
              <input
                type="text"
                placeholder="e.g., Mid Chest & Triceps"
                value={itemEdit.target_area || ''}
                onChange={(e) => setItemEdit({ ...itemEdit, target_area: e.target.value })}
                className="w-full rounded-xl bg-[#F3F4F6]/60 border border-[#E5E7EB] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#697386] mb-1">
              Description
            </label>
            <textarea
              rows={2}
              value={itemEdit.description || ''}
              onChange={(e) => setItemEdit({ ...itemEdit, description: e.target.value })}
              className="w-full rounded-xl bg-[#F3F4F6]/60 border border-[#E5E7EB] px-3 py-2 text-sm"
            />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end gap-4">
            <div className="flex-1">
              <label className="block text-xs font-bold uppercase text-[#697386] mb-1">
                Photo URL
              </label>
              <input
                type="text"
                value={itemEdit.image_url || ''}
                onChange={(e) => setItemEdit({ ...itemEdit, image_url: e.target.value })}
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
                onChange={(e) =>
                  handleUploadImage(e.target.files?.[0], (url) =>
                    setItemEdit((prev) => ({ ...prev, image_url: url }))
                  )
                }
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-1">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#18212F] cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(itemEdit.is_verified)}
                onChange={(e) =>
                  setItemEdit({ ...itemEdit, is_verified: e.target.checked ? 1 : 0 })
                }
              />
              Verified Club Floor Inventory
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#18212F] cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(itemEdit.is_active)}
                onChange={(e) =>
                  setItemEdit({ ...itemEdit, is_active: e.target.checked ? 1 : 0 })
                }
              />
              Visible on Website
            </label>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setItemEdit(null)}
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
        </form>
      )}

      {/* Items Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {(activeCategory?.items || []).map((item) => (
          <div
            key={item.id}
            className="rounded-2xl bg-white border border-[#E5E7EB] overflow-hidden flex flex-col justify-between"
          >
            <div>
              <div className="relative h-36 bg-[#F3F4F6] overflow-hidden">
                <img
                  src={resolveAssetUrl(item.image_url) || '/images/gym-equipment.webp'}
                  alt={item.name}
                  className="h-full w-full object-cover"
                />
                <span
                  className={`absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                    Number(item.is_verified) === 1
                      ? 'bg-[#319B70] text-white'
                      : 'bg-white/95 text-[#697386] border border-[#E5E7EB]'
                  }`}
                >
                  {Number(item.is_verified) === 1 ? (
                    <>
                      <CheckCircle2 className="h-3 w-3" /> Verified Floor Item
                    </>
                  ) : (
                    <>
                      <ShieldAlert className="h-3 w-3 text-[#EF4444]" /> Proposed Example
                    </>
                  )}
                </span>
              </div>
              <div className="p-4">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#EF4444]">
                  <Wrench className="h-3.5 w-3.5" />
                  {item.target_area || activeCategory?.name}
                </div>
                <h4 className="mt-1 font-display text-sm font-bold text-[#18212F]">
                  {item.name}
                </h4>
                <p className="mt-1 text-xs text-[#697386] line-clamp-2">
                  {item.description}
                </p>
              </div>
            </div>

            <div className="px-4 py-3 border-t border-[#E5E7EB] flex items-center justify-between text-xs font-bold">
              <button
                type="button"
                onClick={() => setItemEdit({ ...item })}
                className="text-[#18212F] hover:text-[#EF4444] cursor-pointer"
              >
                Edit Item
              </button>
              <button
                type="button"
                onClick={() => handleDeleteItem(item.id)}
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
