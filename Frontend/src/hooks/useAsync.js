import { useCallback, useEffect, useState } from 'react';
import { normalizeError } from '../utils/formatters.js';

export function useAsync(asyncFunction, dependencies = [], options = {}) {
  const { immediate = true } = options;
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(immediate);
  const [error, setError] = useState('');

  const execute = useCallback(async (...args) => {
    setLoading(true);
    setError('');
    try {
      const result = await asyncFunction(...args);
      setData(result);
      return result;
    } catch (err) {
      const message = normalizeError(err);
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, dependencies);

  useEffect(() => {
    if (immediate) {
      execute().catch(() => {});
    }
  }, [execute, immediate]);

  return { data, setData, loading, error, execute };
}