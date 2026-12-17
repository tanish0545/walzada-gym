import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';
import {
  DEFAULT_EQUIPMENT_CATEGORIES,
  DEFAULT_GALLERY_PHOTOS,
  DEFAULT_NUTRITION_ARTICLES,
  DEFAULT_PLANS,
  DEFAULT_PROGRAMS,
  DEFAULT_SETTINGS,
  DEFAULT_SUPPLEMENTS,
  DEFAULT_VIDEO_SLOTS,
  DEFAULT_WORKOUT_CATEGORIES,
} from '../data/brandDefaults';

const SiteDataContext = createContext(null);

export function SiteDataProvider({ children }) {
  const [data, setData] = useState({
    settings: DEFAULT_SETTINGS,
    plans: DEFAULT_PLANS,
    programs: DEFAULT_PROGRAMS,
    equipmentCategories: DEFAULT_EQUIPMENT_CATEGORIES,
    workoutCategories: DEFAULT_WORKOUT_CATEGORIES,
    supplements: DEFAULT_SUPPLEMENTS,
    nutritionArticles: DEFAULT_NUTRITION_ARTICLES,
    galleryPhotos: DEFAULT_GALLERY_PHOTOS,
    videos: [],
    coaches: [],
  });
  const [loading, setLoading] = useState(true);
  const [backendConnected, setBackendConnected] = useState(false);
  const [apiError, setApiError] = useState('');

  const refreshSiteData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getBootstrap();
      if (res?.data) {
        setData({
          settings: { ...DEFAULT_SETTINGS, ...(res.data.settings || {}) },
          plans: Array.isArray(res.data.plans) ? res.data.plans : DEFAULT_PLANS,
          programs:
            Array.isArray(res.data.programs) && res.data.programs.length > 0
              ? res.data.programs
              : DEFAULT_PROGRAMS,
          equipmentCategories:
            Array.isArray(res.data.equipment_categories) && res.data.equipment_categories.length > 0
              ? res.data.equipment_categories
              : DEFAULT_EQUIPMENT_CATEGORIES,
          workoutCategories:
            Array.isArray(res.data.workout_categories) && res.data.workout_categories.length > 0
              ? res.data.workout_categories
              : DEFAULT_WORKOUT_CATEGORIES,
          supplements: Array.isArray(res.data.supplements)
            ? res.data.supplements
            : DEFAULT_SUPPLEMENTS,
          nutritionArticles: Array.isArray(res.data.nutrition_articles)
            ? res.data.nutrition_articles
            : DEFAULT_NUTRITION_ARTICLES,
          galleryPhotos: Array.isArray(res.data.gallery_photos)
            ? res.data.gallery_photos
            : DEFAULT_GALLERY_PHOTOS,
          videos: Array.isArray(res.data.videos) ? res.data.videos : [],
          coaches: Array.isArray(res.data.coaches) ? res.data.coaches : [],
        });
        setBackendConnected(true);
        setApiError('');
      }
    } catch (err) {
      setBackendConnected(false);
      setApiError(
        err?.message || 'Live club database is currently unreachable. Showing offline baseline club information.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSiteData();
  }, [refreshSiteData]);

  return (
    <SiteDataContext.Provider
      value={{
        ...data,
        defaultVideoSlots: DEFAULT_VIDEO_SLOTS,
        loading,
        backendConnected,
        apiError,
        refreshSiteData,
      }}
    >
      {children}
    </SiteDataContext.Provider>
  );
}

export function useSiteData() {
  const ctx = useContext(SiteDataContext);
  if (!ctx) {
    throw new Error('useSiteData must be used inside SiteDataProvider');
  }
  return ctx;
}
