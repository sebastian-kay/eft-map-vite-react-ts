// MARK: src/components/MapSelector.tsx
import React from "react";
import { MapSelectOption } from "../types/types";

interface MapSelectorProps {
  availableMaps: MapSelectOption[];
  selectedMap: string | null;
  onMapChange: (mapKey: string) => void;
  loading?: boolean;
}

const MapSelector: React.FC<MapSelectorProps> = ({ availableMaps, selectedMap, onMapChange, loading = false }) => {
  return (
    <select
      value={selectedMap || ""}
      onChange={(e) => onMapChange(e.target.value)}
      disabled={loading}
      className="bg-gray-800/80 border border-gray-700 text-sm text-white rounded-lg px-3 py-2
                focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition disabled:opacity-50"
    >
      <option value="">Select a map…</option>
      {availableMaps.map((map) => (
        <option key={map.key} value={map.key}>
          {map.displayName}
        </option>
      ))}
    </select>
  );
};

export default MapSelector;
