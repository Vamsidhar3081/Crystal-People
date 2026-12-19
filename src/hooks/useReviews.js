import { useCallback, useEffect, useState } from 'react';
import { fetchReviews } from '../lib/reviews.js';

export function useReviews(employeeId) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setReviews(await fetchReviews({ employeeId }));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [employeeId]);

  useEffect(() => { load(); }, [load]);

  return { reviews, loading, error, reload: load, setReviews };
}
