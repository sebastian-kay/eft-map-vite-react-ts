// MARK: src/hooks/useMapData.ts
import { useEffect, useState, useCallback } from "react";
import { MapData } from "../types/types";

interface UseMapDataResult {
  mapData: MapData | null;
  loading: boolean;
  error: string | null;
  retryCount: number;
  refetch: () => void;
}

export function useMapData(mapName: string | null): UseMapDataResult {
  const [mapData, setMapData] = useState<MapData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState<number>(0);

  const fetchMapData = useCallback(async () => {
    if (!mapName) {
      setMapData(null);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`https://sebastiankay-eft-group-map-websocket.hf.space/api/map/${mapName}`);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: MapData = await response.json();
      setMapData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
      setMapData(null);
      setRetryCount((prev) => prev + 1);
    } finally {
      setLoading(false);
    }
  }, [mapName]);

  useEffect(() => {
    fetchMapData();
  }, [fetchMapData]);

  return { mapData, loading, error, retryCount, refetch: fetchMapData };
}
