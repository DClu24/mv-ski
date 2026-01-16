import { useState, useEffect } from 'react';
import { RevenueCenter, getRevenueCenters } from '../api';

const RC_STORAGE_KEY = 'selectedRevenueCenter';

export function useRevenueCenter() {
  const [revenueCenters, setRevenueCenters] = useState<RevenueCenter[]>([]);
  const [selectedRC, setSelectedRC] = useState<RevenueCenter | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadRevenueCenters();
  }, []);

  async function loadRevenueCenters() {
    try {
      setLoading(true);
      const centers = await getRevenueCenters();
      setRevenueCenters(centers);

      // Try to restore from localStorage
      const savedId = localStorage.getItem(RC_STORAGE_KEY);
      if (savedId) {
        const saved = centers.find(rc => rc.id === parseInt(savedId));
        if (saved) {
          setSelectedRC(saved);
        } else if (centers.length > 0) {
          setSelectedRC(centers[0]);
        }
      } else if (centers.length > 0) {
        setSelectedRC(centers[0]);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function selectRevenueCenter(rc: RevenueCenter) {
    setSelectedRC(rc);
    localStorage.setItem(RC_STORAGE_KEY, rc.id.toString());
  }

  return {
    revenueCenters,
    selectedRC,
    selectRevenueCenter,
    loading,
    error,
  };
}
