// MARK: src/App.tsx
import React, { useState } from "react";
import { BrowserRouter as Router } from "react-router-dom";
import { Map as MapIcon } from "lucide-react";

import MapViewer from "./components/MapViewer";
import MapSelector from "./components/MapSelector";
import LoadingSpinner from "./components/LoadingSpinner";
import ErrorMessage from "./components/ErrorMessage";

import { useMapData } from "./hooks/useMapData";
import { MapSelectOption } from "./types/types";

// -----------------------
// Available Maps
// -----------------------
const AVAILABLE_MAPS: MapSelectOption[] = [
  { key: "reserve", displayName: "Reserve" },
  { key: "streets-of-tarkov", displayName: "Streets of Tarkov" },
  { key: "factory", displayName: "Factory" },
  { key: "interchange", displayName: "Interchange" },
  { key: "shoreline", displayName: "Shoreline" },
  { key: "customs", displayName: "Customs" },
  { key: "ground-zero", displayName: "Ground Zero" },
  { key: "lighthouse", displayName: "Lighthouse" },
  { key: "woods", displayName: "Woods" },
];

function App() {
  const [selectedMap, setSelectedMap] = useState<string | null>(null);
  const { mapData, loading, error, retryCount, refetch } = useMapData(selectedMap);

  return (
    <Router>
      <div className="w-screen h-screen relative overflow-hidden bg-gray-900">
        {/* -----------------------
            Header (immer im Vordergrund)
        ------------------------ */}
        <header className="fixed top-0 left-0 right-0 z-500 bg-gray-900/90 backdrop-blur-sm border-b border-gray-700">
          <div className="container mx-auto px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 bg-green-600 rounded-lg">
                <MapIcon className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white leading-tight">Escape from Tarkov</h1>
                <p className="text-gray-400 text-xs">Interactive Map Explorer</p>
              </div>
            </div>

            {/* Map Selector */}
            <div className="max-w-xs">
              <MapSelector availableMaps={AVAILABLE_MAPS} selectedMap={selectedMap || ""} onMapChange={setSelectedMap} loading={loading} />
            </div>
          </div>
        </header>

        {/* -----------------------
            Landing Page (Parallax)
        ------------------------ */}
        {!selectedMap && (
          <main className="absolute inset-0 w-full h-full">
            {/* Layer 1 */}
            <div
              className="absolute inset-0 bg-cover bg-center animate-parallax-slow"
              style={{
                backgroundImage: "url(/src/assets/images/paralaxe_bg_1.jpg)",
                zIndex: 0,
              }}
            />
            {/* Layer 2 */}
            <div
              className="absolute inset-0 bg-cover bg-center animate-parallax-medium opacity-80"
              style={{
                backgroundImage: "url(/src/assets/images/paralaxe_bg_2.jpg)",
                zIndex: 1,
              }}
            />
            {/* Layer 3 */}
            <div
              className="absolute inset-0 bg-cover bg-center animate-parallax-fast mix-blend-screen"
              style={{
                backgroundImage: "url(/src/assets/images/paralaxe_bg_3.jpg)",
                zIndex: 2,
              }}
            />
            {/* Overlay Text */}
            <div className="absolute inset-0 bg-black/40 z-10 flex items-center justify-center">
              <div className="text-center text-white space-y-6 px-6">
                <h2 className="text-4xl md:text-6xl font-extrabold drop-shadow-lg">Escape from Tarkov Maps</h2>
                <p className="text-lg text-gray-300 max-w-2xl mx-auto">Explore every detail of Tarkov's maps – extracts, spawns, and more. Select a map above to begin.</p>
              </div>
            </div>
          </main>
        )}

        {/* -----------------------
            Map Viewer (100% Fläche)
        ------------------------ */}
        {selectedMap && (
          <main className="absolute inset-0 w-full h-full">
            {loading && (
              <div className="flex items-center justify-center w-full h-full">
                <LoadingSpinner message="Loading map data..." retryCount={retryCount} />
              </div>
            )}

            {error && !loading && (
              <div className="flex items-center justify-center w-full h-full">
                <ErrorMessage error={error} onRetry={refetch} loading={loading} />
              </div>
            )}

            {mapData && !loading && !error && <MapViewer mapName={selectedMap} />}
          </main>
        )}
      </div>
    </Router>
  );
}

export default App;
