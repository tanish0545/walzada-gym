import { useEffect, useState } from 'react';
import { Save, Upload, MapPin, Clock, Globe, CheckCircle2 } from 'lucide-react';
import { api, resolveAssetUrl } from '../../../services/api';

export default function SettingsTab({ initialSettings, onUpdated }) {
  const [form, setForm] = useState(initialSettings || {});
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingHero, setUploadingHero] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialSettings) {
      setForm(initialSettings);
    }
  }, [initialSettings]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');
    try {
      const res = await api.updateSettings(form);
      setMessage(res.message || 'Settings saved.');
      await onUpdated?.();
    } catch (err) {
      setError(err.message || 'Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    setError('');
    try {
      const res = await api.uploadMedia(file, 'brand_logo', 'Club logo');
      if (res?.asset?.file_path) {
        setForm((f) => ({ ...f, logo_url: res.asset.file_path }));
        setMessage('Logo uploaded! Click "Save Settings" to apply.');
      }
    } catch (err) {
      setError(err.message || 'Logo upload failed.');
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleHeroUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingHero(true);
    setError('');
    try {
      const res = await api.uploadMedia(file, 'hero', 'Homepage split-screen gym interior photograph');
      if (res?.asset?.file_path) {
        setForm((f) => ({ ...f, hero_image_url: res.asset.file_path }));
        setMessage('Hero photograph uploaded! Click "Save Website Settings" to publish.');
      }
    } catch (err) {
      setError(err.message || 'Hero photograph upload failed.');
    } finally {
      setUploadingHero(false);
      e.target.value = '';
    }
  };

  const setField = (key, val) => setForm((prev) => ({ ...prev, [key]: val }));

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {message && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm font-medium text-emerald-700 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" />
          {message}
        </div>
      )}
      {error && (
        <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Brand Identity */}
      <div className="rounded-3xl bg-white border border-[#E9EAF0] p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-[#171923]">Business Identity &amp; Logo</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase text-[#656B78] mb-1">Business Name</label>
            <input
              type="text"
              required
              value={form.business_name || ''}
              onChange={(e) => setField('business_name', e.target.value)}
              className="w-full rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-[#656B78] mb-1">Tagline</label>
            <input
              type="text"
              value={form.tagline || ''}
              onChange={(e) => setField('tagline', e.target.value)}
              className="w-full rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-[#656B78] mb-1">Logo Text</label>
            <input
              type="text"
              value={form.logo_text || ''}
              onChange={(e) => setField('logo_text', e.target.value)}
              className="w-full rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-[#656B78] mb-1">Custom Logo Image URL</label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Optional uploaded logo path"
                value={form.logo_url || ''}
                onChange={(e) => setField('logo_url', e.target.value)}
                className="flex-1 rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3.5 py-2.5 text-sm"
              />
              <label className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFF8F5] border border-[#F04438]/30 px-3.5 py-2 text-xs font-bold text-[#F04438] cursor-pointer hover:bg-[#F04438] hover:text-white transition-colors">
                <Upload className="h-3.5 w-3.5" />
                {uploadingLogo ? '...' : 'Upload'}
                <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={handleLogoUpload} />
              </label>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-[#E9EAF0] flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <img
            src={resolveAssetUrl(form.hero_image_url) || '/images/hero-interior-split.webp'}
            alt="Homepage hero gym interior preview"
            className="h-20 w-32 rounded-xl object-cover border border-[#E9EAF0] bg-[#F7F8FC] shrink-0"
          />
          <div className="flex-1 w-full">
            <label className="block text-xs font-bold uppercase text-[#656B78] mb-1">
              Homepage Hero Interior Photograph
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                placeholder="/images/hero-interior-split.webp"
                value={form.hero_image_url || ''}
                onChange={(e) => setField('hero_image_url', e.target.value)}
                className="flex-1 rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3.5 py-2.5 text-sm"
              />
              <label className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#FFF8F5] border border-[#EF4444]/30 px-4 py-2.5 text-xs font-bold text-[#EF4444] cursor-pointer hover:bg-[#EF4444] hover:text-white transition-colors">
                <Upload className="h-3.5 w-3.5" />
                {uploadingHero ? 'Uploading...' : 'Upload Hero Photo'}
                <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={handleHeroUpload} />
              </label>
            </div>
            <p className="mt-1 text-[11px] text-[#656B78]">
              Also replaceable directly from Admin Media Library using &ldquo;Set as Hero&rdquo;.
            </p>
          </div>
        </div>
      </div>

      {/* Location & Maps */}
      <div className="rounded-3xl bg-white border border-[#E9EAF0] p-6 space-y-4">
        <div className="flex items-center gap-2">
          <MapPin className="h-5 w-5 text-[#F04438]" />
          <h2 className="font-display text-lg font-bold text-[#171923]">Address &amp; Google Maps</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase text-[#656B78] mb-1">City / Region</label>
            <input
              type="text"
              value={form.city_region || ''}
              onChange={(e) => setField('city_region', e.target.value)}
              className="w-full rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div className="flex items-end pb-1">
            <label className="flex items-center gap-2.5 rounded-xl bg-[#FFF8F5] border border-[#E9EAF0] px-4 py-2.5 text-xs font-bold text-[#171923] cursor-pointer w-full">
              <input
                type="checkbox"
                checked={Number(form.address_confirmed) === 1}
                onChange={(e) => setField('address_confirmed', e.target.checked ? 1 : 0)}
                className="h-4 w-4 accent-[#F04438]"
              />
              Full Street Address Confirmed for Public Display
            </label>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-[#656B78] mb-1">Full Business Address</label>
          <textarea
            rows={2}
            value={form.full_address || ''}
            onChange={(e) => setField('full_address', e.target.value)}
            className="w-full rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-2xl bg-[#F7F8FC] border border-[#E9EAF0] p-4">
          <div>
            <label className="block text-xs font-bold uppercase text-[#656B78] mb-1">
              Admin Reference Location 1
            </label>
            <input
              type="text"
              value={form.reference_location_1 || ''}
              onChange={(e) => setField('reference_location_1', e.target.value)}
              className="w-full rounded-xl bg-white border border-[#E9EAF0] px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-[#656B78] mb-1">
              Admin Reference Location 2
            </label>
            <input
              type="text"
              value={form.reference_location_2 || ''}
              onChange={(e) => setField('reference_location_2', e.target.value)}
              className="w-full rounded-xl bg-white border border-[#E9EAF0] px-3.5 py-2 text-sm"
            />
          </div>
          <p className="sm:col-span-2 text-xs text-[#656B78]">
            Internal location reference notes kept for administrator convenience until final street address confirmation.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase text-[#656B78] mb-1">Google Maps URL</label>
            <input
              type="url"
              placeholder="https://maps.google.com/..."
              value={form.google_maps_url || ''}
              onChange={(e) => setField('google_maps_url', e.target.value)}
              className="w-full rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-[#656B78] mb-1">Google Maps Embed URL</label>
            <input
              type="url"
              placeholder="https://www.google.com/maps/embed?..."
              value={form.google_maps_embed_url || ''}
              onChange={(e) => setField('google_maps_embed_url', e.target.value)}
              className="w-full rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-[#656B78] mb-1">Directions URL</label>
            <input
              type="url"
              placeholder="https://maps.google.com/..."
              value={form.directions_url || ''}
              onChange={(e) => setField('directions_url', e.target.value)}
              className="w-full rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Contact & Social */}
      <div className="rounded-3xl bg-white border border-[#E9EAF0] p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Globe className="h-5 w-5 text-[#4A90E2]" />
          <h2 className="font-display text-lg font-bold text-[#171923]">Contact &amp; Social Media</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase text-[#656B78] mb-1">Contact Number</label>
            <input
              type="text"
              placeholder="e.g., +91 98XXXXXXXX"
              value={form.contact_number || ''}
              onChange={(e) => setField('contact_number', e.target.value)}
              className="w-full rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-[#656B78] mb-1">WhatsApp Number</label>
            <input
              type="text"
              placeholder="Include country code e.g. 9198XXXXXXXX"
              value={form.whatsapp_number || ''}
              onChange={(e) => setField('whatsapp_number', e.target.value)}
              className="w-full rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-[#656B78] mb-1">Public Email</label>
            <input
              type="email"
              placeholder="info@..."
              value={form.email || ''}
              onChange={(e) => setField('email', e.target.value)}
              className="w-full rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase text-[#656B78] mb-1">Instagram URL</label>
            <input
              type="url"
              value={form.instagram_url || ''}
              onChange={(e) => setField('instagram_url', e.target.value)}
              className="w-full rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-[#656B78] mb-1">Facebook URL</label>
            <input
              type="url"
              value={form.facebook_url || ''}
              onChange={(e) => setField('facebook_url', e.target.value)}
              className="w-full rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-[#656B78] mb-1">YouTube URL</label>
            <input
              type="url"
              value={form.youtube_url || ''}
              onChange={(e) => setField('youtube_url', e.target.value)}
              className="w-full rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Working Hours */}
      <div className="rounded-3xl bg-white border border-[#E9EAF0] p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Clock className="h-5 w-5 text-[#FF7043]" />
          <h2 className="font-display text-lg font-bold text-[#171923]">Club Working Hours</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase text-[#656B78] mb-1">Working Days</label>
            <input
              type="text"
              value={form.working_days || ''}
              onChange={(e) => setField('working_days', e.target.value)}
              className="w-full rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-[#656B78] mb-1">Morning Hours</label>
            <input
              type="text"
              value={form.morning_hours || ''}
              onChange={(e) => setField('morning_hours', e.target.value)}
              className="w-full rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-[#656B78] mb-1">Evening Hours</label>
            <input
              type="text"
              value={form.evening_hours || ''}
              onChange={(e) => setField('evening_hours', e.target.value)}
              className="w-full rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-[#656B78] mb-1">Extended Closing</label>
            <input
              type="text"
              value={form.extended_closing || ''}
              onChange={(e) => setField('extended_closing', e.target.value)}
              className="w-full rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-[#656B78] mb-1">Sunday Availability Notice</label>
          <input
            type="text"
            value={form.sunday_status || ''}
            onChange={(e) => setField('sunday_status', e.target.value)}
            className="w-full rounded-xl bg-[#F7F8FC] border border-[#E9EAF0] px-3.5 py-2.5 text-sm"
          />
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-2xl gradient-brand-bg px-7 py-3.5 text-sm font-bold text-white shadow-md hover:opacity-95 disabled:opacity-60 cursor-pointer"
        >
          <Save className="h-4 w-4" />
          {saving ? 'Saving Settings...' : 'Save Website Settings'}
        </button>
      </div>
    </form>
  );
}
