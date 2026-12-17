import { useEffect, useState } from 'react';
import { Copy, Image as ImageIcon, Sparkles, Trash2, Upload, CheckCircle2 } from 'lucide-react';
import { api, resolveAssetUrl } from '../../../services/api';

export default function MediaTab({ settings, onSiteChanged }) {
  const [assets, setAssets] = useState([]);
  const [sectionTag, setSectionTag] = useState('general');
  const [altText, setAltText] = useState('');
  const [uploading, setUploading] = useState(false);
  const [applyingId, setApplyingId] = useState(null);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const load = async () => {
    try {
      const res = await api.getMediaAssets();
      setAssets(res.data || []);
    } catch (e) {
      setErr(e.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setMsg('');
    setErr('');
    try {
      const res = await api.uploadMedia(file, sectionTag, altText || file.name);
      setAssets(res.data || []);
      setAltText('');
      setMsg('Image uploaded and registered in media library.');
    } catch (error) {
      setErr(error.message);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this uploaded asset file permanently?')) return;
    const res = await api.deleteMedia(id);
    setAssets(res.data || []);
    setMsg('Asset deleted.');
  };

  const copyPath = (path) => {
    navigator.clipboard?.writeText(path);
    setMsg(`Copied path: ${path}`);
  };

  const handleSetAsHero = async (asset) => {
    setApplyingId(asset.id);
    setMsg('');
    setErr('');
    try {
      await api.updateSettings({
        ...(settings || {}),
        hero_image_url: asset.file_path,
      });
      await onSiteChanged?.();
      setMsg(`Updated homepage hero photograph to ${asset.original_name}.`);
    } catch (error) {
      setErr(error.message || 'Unable to set hero photograph.');
    } finally {
      setApplyingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold text-[#171923]">Media Asset Library</h2>
        <p className="text-xs text-[#656B78]">
          Upload validated JPG, PNG, or WEBP images (up to 5 MB) for use across workouts, equipment, programs, supplements, gallery, coaches, and settings.
        </p>
      </div>

      {msg && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs text-emerald-700 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" /> {msg}
        </div>
      )}
      {err && <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-xs text-red-700">{err}</div>}

      <div className="rounded-3xl bg-white border border-[#E9EAF0] p-5 flex flex-col sm:flex-row items-stretch sm:items-end gap-4">
        <div className="flex-1">
          <label className="block text-xs font-bold uppercase text-[#656B78] mb-1">Section Tag</label>
          <select
            value={sectionTag}
            onChange={(e) => setSectionTag(e.target.value)}
            className="w-full rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3 py-2.5 text-sm"
          >
            <option value="general">General</option>
            <option value="hero">Hero Split Photograph</option>
            <option value="equipment">Gym Equipment</option>
            <option value="programs">Fitness Programs</option>
            <option value="supplements">Supplement Products</option>
            <option value="gallery">Photo Gallery</option>
            <option value="exercises">Workout Exercises</option>
            <option value="coaches">Coaches</option>
            <option value="nutrition">Nutrition</option>
            <option value="brand_logo">Brand Logo</option>
          </select>
        </div>
        <div className="flex-1">
          <label className="block text-xs font-bold uppercase text-[#656B78] mb-1">Alt Description</label>
          <input
            type="text"
            placeholder="Descriptive alt text"
            value={altText}
            onChange={(e) => setAltText(e.target.value)}
            className="w-full rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3 py-2.5 text-sm"
          />
        </div>
        <label className="inline-flex items-center justify-center gap-2 rounded-xl gradient-brand-bg px-5 py-2.5 text-sm font-bold text-white cursor-pointer">
          <Upload className="h-4 w-4" />
          {uploading ? 'Uploading...' : 'Upload Image'}
          <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleUpload} />
        </label>
      </div>

      {assets.length === 0 ? (
        <div className="rounded-3xl bg-white border border-[#E9EAF0] p-8 text-center text-sm text-[#656B78]">
          <ImageIcon className="h-9 w-9 text-[#656B78]/60 mx-auto mb-2" />
          No custom uploaded assets yet. Built-in club WebP images are stored in <code>/images/</code>, and any uploaded images or videos appear here.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {assets.map((asset) => (
            <div key={asset.id} className="rounded-2xl bg-white border border-[#E9EAF0] overflow-hidden flex flex-col justify-between">
              <div className="aspect-[16/10] bg-[#F7F8FC] overflow-hidden flex items-center justify-center">
                {asset.asset_type === 'video' ? (
                  <video src={resolveAssetUrl(asset.file_path)} className="h-full w-full object-cover" />
                ) : (
                  <img src={resolveAssetUrl(asset.file_path)} alt={asset.alt_text || asset.original_name} className="h-full w-full object-cover" />
                )}
              </div>
              <div className="p-3.5 space-y-2">
                <div className="text-xs font-bold text-[#171923] truncate">{asset.original_name}</div>
                <div className="flex items-center justify-between text-[11px] text-[#656B78]">
                  <span className="rounded-md bg-[#F7F8FC] px-2 py-0.5">{asset.section_tag}</span>
                  <span>{Math.max(1, Math.round(asset.file_size_bytes / 1024))} KB</span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E9EAF0]">
                  <button
                    type="button"
                    onClick={() => copyPath(asset.file_path)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#4A90E2] cursor-pointer"
                  >
                    <Copy className="h-3.5 w-3.5" /> Copy URL
                  </button>
                  {asset.asset_type !== 'video' && (
                    <button
                      type="button"
                      disabled={applyingId === asset.id || settings?.hero_image_url === asset.file_path}
                      onClick={() => handleSetAsHero(asset)}
                      className={`inline-flex items-center gap-1 text-xs font-bold cursor-pointer ${
                        settings?.hero_image_url === asset.file_path
                          ? 'text-[#319B70]'
                          : 'text-[#EF4444] hover:text-[#DC2626]'
                      }`}
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      {settings?.hero_image_url === asset.file_path
                        ? 'Active Hero'
                        : applyingId === asset.id
                        ? 'Applying...'
                        : 'Set as Hero'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDelete(asset.id)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-red-600 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
