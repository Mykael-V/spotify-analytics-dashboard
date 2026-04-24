import { useState, useCallback, useEffect } from 'react';
import { processData, parseCSV, fetchAndParseCSV } from '../utils/dataProcessor';

export function useSpotifyData() {
  const [state, setState] = useState({
    status: 'idle', // idle | loading | ready | error
    data: null,
    error: null,
    progress: 0,
    fileName: null,
  });

  const loadFile = useCallback(async (file) => {
    setState(s => ({ ...s, status: 'loading', progress: 10, fileName: file.name }));
    try {
      const raw = await parseCSV(file);
      setState(s => ({ ...s, progress: 60 }));
      const processed = processData(raw);
      setState({ status: 'ready', data: processed, error: null, progress: 100, fileName: file.name });
    } catch (err) {
      setState(s => ({ ...s, status: 'error', error: err.message }));
    }
  }, []);

  const loadFromURL = useCallback(async (url, name) => {
    setState(s => ({ ...s, status: 'loading', progress: 20, fileName: name }));
    try {
      const raw = await fetchAndParseCSV(url);
      setState(s => ({ ...s, progress: 70 }));
      const processed = processData(raw);
      setState({ status: 'ready', data: processed, error: null, progress: 100, fileName: name });
    } catch (err) {
      setState(s => ({ ...s, status: 'error', error: err.message }));
    }
  }, []);

  const reset = useCallback(() => {
    setState({ status: 'idle', data: null, error: null, progress: 0, fileName: null });
  }, []);

  return { ...state, loadFile, loadFromURL, reset };
}
