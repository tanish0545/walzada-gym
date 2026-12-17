import { useEffect, useState } from 'react';
import { Plus, Save, Trash2, Upload, CheckCircle2, UserCheck } from 'lucide-react';
import { api } from '../../../services/api';

export default function CoachesTab({ onSiteChanged }) {
  const [coaches, setCoaches] = useState([]);
  const [editing, setEditing] = useState(null);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const load = async () => {
    try {
      const res = await api.getAdminCoaches();
      setCoaches(res.data || []);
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
      name: '',
      designation: 'Fitness Coach',
      is_senior: 0,
      experience: '',
      specialization: '',
      bio: '',
      photo_url: '',
      display_order: coaches.length + 1,
      is_published: 1,
    });
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await api.uploadMedia(file, 'coaches', editing?.name || 'Coach photo');
      if (res?.asset?.file_path) {
        setEditing((prev) => ({ ...prev, photo_url: res.asset.file_path }));
        setMsg('Real coach photograph uploaded.');
      }
    } catch (error) {
      setErr(error.message);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setMsg('');
    setErr('');
    const payload = {
      ...editing,
      is_senior: Number(editing.is_senior) === 1,
      is_published: Number(editing.is_published) === 1,
    };

    try {
      const res = editing.id
        ? await api.updateCoach(editing.id, payload)
        : await api.createCoach(payload);
      setCoaches(res.data || []);
      setEditing(null);
      setMsg(res.message || 'Coach profile saved.');
      await onSiteChanged?.();
    } catch (error) {
      setErr(error.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this coach profile?')) return;
    const res = await api.deleteCoach(id);
    setCoaches(res.data || []);
    setMsg('Coach profile deleted.');
    await onSiteChanged?.();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-[#171923]">
            Coach Profile Management (5 Coaches + 1 Senior Coach)
          </h2>
          <p className="text-xs text-[#656B78]">
            Add verified real staff profiles and photos when supplied by the club owner.
          </p>
        </div>
        <button
          type="button"
          disabled={coaches.length >= 6}
          onClick={startNew}
          className="inline-flex items-center gap-1.5 rounded-xl gradient-brand-bg px-4 py-2.5 text-xs font-bold text-white cursor-pointer disabled:opacity-50"
        >
          <Plus className="h-4 w-4" /> Add Coach Profile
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
          <h3 className="font-display text-lg font-bold text-[#171923]">
            {editing.id ? `Edit ${editing.name}` : 'New Coach Profile'}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-[#656B78] mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={editing.name}
                onChange={(e) => setEditing((x) => ({ ...x, name: e.target.value }))}
                className="w-full rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-[#656B78] mb-1">Designation *</label>
              <input
                type="text"
                required
                value={editing.designation}
                onChange={(e) => setEditing((x) => ({ ...x, designation: e.target.value }))}
                className="w-full rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-[#656B78] mb-1">Experience</label>
              <input
                type="text"
                placeholder="e.g., 6+ Years"
                value={editing.experience}
                onChange={(e) => setEditing((x) => ({ ...x, experience: e.target.value }))}
                className="w-full rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-[#656B78] mb-1">Specialization</label>
              <input
                type="text"
                placeholder="e.g., Strength & Conditioning"
                value={editing.specialization}
                onChange={(e) => setEditing((x) => ({ ...x, specialization: e.target.value }))}
                className="w-full rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-[#656B78] mb-1">Coach Photo (Real Staff Photo Only)</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Optional uploaded photo path"
                  value={editing.photo_url || ''}
                  onChange={(e) => setEditing((x) => ({ ...x, photo_url: e.target.value }))}
                  className="flex-1 rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3 py-2 text-xs"
                />
                <label className="inline-flex items-center gap-1 rounded-xl bg-[#FFF8F5] border border-[#F04438]/30 px-3 py-2 text-xs font-bold text-[#F04438] cursor-pointer">
                  <Upload className="h-3.5 w-3.5" />
                  <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handlePhotoUpload} />
                </label>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#656B78] mb-1">Short Introduction</label>
            <textarea
              rows={3}
              value={editing.bio}
              onChange={(e) => setEditing((x) => ({ ...x, bio: e.target.value }))}
              className="w-full rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3 py-2 text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-5">
            <label className="inline-flex items-center gap-2 text-xs font-bold text-[#171923] cursor-pointer">
              <input
                type="checkbox"
                checked={Number(editing.is_senior) === 1}
                onChange={(e) => setEditing((x) => ({ ...x, is_senior: e.target.checked ? 1 : 0 }))}
                className="accent-[#F04438]"
              />
              Senior Coach Role
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-bold text-[#171923] cursor-pointer">
              <input
                type="checkbox"
                checked={Number(editing.is_published) === 1}
                onChange={(e) => setEditing((x) => ({ ...x, is_published: e.target.checked ? 1 : 0 }))}
                className="accent-[#F04438]"
              />
              Published on About Page
            </label>
          </div>

          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditing(null)} className="rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-4 py-2 text-xs font-bold text-[#656B78] cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="inline-flex items-center gap-1.5 rounded-xl gradient-brand-bg px-5 py-2 text-xs font-bold text-white cursor-pointer">
              <Save className="h-3.5 w-3.5" /> Save Profile
            </button>
          </div>
        </form>
      )}

      {coaches.length === 0 ? (
        <div className="rounded-3xl bg-white border border-[#E9EAF0] p-8 text-center space-y-2">
          <UserCheck className="h-10 w-10 text-[#F04438] mx-auto" />
          <h3 className="font-display text-lg font-bold text-[#171923]">No Individual Coach Profiles Added Yet</h3>
          <p className="text-xs sm:text-sm text-[#656B78] max-w-lg mx-auto">
            The public website currently presents the factual team overview (5 Professional Coaches + 1 Senior Coach) without fabricated identities. Add real profiles when confirmed by club management.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {coaches.map((c) => (
            <div key={c.id} className="rounded-2xl bg-white border border-[#E9EAF0] p-4 flex items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold text-[#F04438]">
                  <span>{c.designation}</span>
                  {Number(c.is_senior) === 1 && (
                    <span className="rounded-full bg-amber-50 px-2 py-0.5 text-amber-700 border border-amber-200">
                      Senior
                    </span>
                  )}
                </div>
                <h3 className="mt-1 font-display font-bold text-[#171923]">{c.name}</h3>
                <p className="text-xs text-[#656B78]">{c.specialization}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setEditing(c)}
                  className="rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3 py-1.5 text-xs font-bold text-[#171923] cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(c.id)}
                  className="rounded-xl bg-red-50 border border-red-200 p-1.5 text-red-600 cursor-pointer"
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
