// MARK: src/components/MapViewer.tsx
import React from "react";
import { MapContainer, ImageOverlay, Marker, Popup, LayerGroup, Polygon } from "react-leaflet";
import L from "leaflet";

import "leaflet/dist/leaflet.css";
import "../styles/leaflet-overrides.css";

import { useMapData } from "../hooks/useMapData";
import { MapData, Position3D, OutlinePoint } from "../types/types";

// ----------------------
// Assets (Extract Icons)
// ----------------------
import extractPMC from "../assets/images/marker-icons/extract_pmc.png";
import extractScav from "../assets/images/marker-icons/extract_scav.png";
import extractShared from "../assets/images/marker-icons/extract_shared.png";
import extractTransit from "../assets/images/marker-icons/extract_transit.png";
import spawnPmc from "../assets/images/marker-icons/spawn_pmc.png";
import spawnScav from "../assets/images/marker-icons/spawn_scav.png";
import spawnBoss from "../assets/images/marker-icons/spawn_boss.png";

// ----------------------
// Icons
// ----------------------
const spawnIcons: Record<string, L.Icon> = {
  pmc: L.icon({ iconUrl: spawnPmc, iconSize: [24, 24], iconAnchor: [12, 12] }),
  scav: L.icon({ iconUrl: spawnScav, iconSize: [24, 24], iconAnchor: [12, 12] }),
  boss: L.icon({ iconUrl: spawnBoss, iconSize: [28, 28], iconAnchor: [14, 14] }),
};

const extractIcons: Record<string, string> = {
  pmc: extractPMC,
  scav: extractScav,
  shared: extractShared,
  transit: extractTransit,
};

// ----------------------
// Utilities
// ----------------------
function applyRotation(latLng: L.LatLng, rotation?: number): L.LatLng {
  if (!rotation) return latLng;
  const angle = (rotation * Math.PI) / 180;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const { lng: x, lat: y } = latLng;
  const rotatedX = x * cos - y * sin;
  const rotatedY = x * sin + y * cos;
  return L.latLng(rotatedY, rotatedX);
}

function getCRS(mapData: MapData) {
  let scaleX = 1,
    scaleY = 1,
    marginX = 0,
    marginY = 0;

  if (mapData?.transform) {
    scaleX = mapData.transform[0];
    scaleY = mapData.transform[2] * -1;
    marginX = mapData.transform[1];
    marginY = mapData.transform[3];
  }

  return L.extend({}, L.CRS.Simple, {
    transformation: new L.Transformation(scaleX, marginX, scaleY, marginY),
    projection: L.extend({}, L.Projection.LonLat, {
      project: (latLng: L.LatLng) => L.Projection.LonLat.project(applyRotation(latLng, mapData.coordinateRotation)),
      unproject: (point: L.Point) => applyRotation(L.Projection.LonLat.unproject(point), (mapData.coordinateRotation ?? 0) * -1),
    }),
  });
}

function pos(position?: Position3D): [number, number] {
  if (!position) return [0, 0];
  return [position.z, position.x];
}

function outlineToPoly(outline: OutlinePoint[]): [number, number][] {
  if (!outline) return [];
  return outline.map((pt) => [pt.z, pt.x]);
}

// ----------------------
// Label Icon
// ----------------------
const createLabelIcon = (text: string) =>
  L.divIcon({
    html: `<div class="label">${text}</div>`,
    className: "map-area-label",
    iconSize: [0, 0],
  });

// ----------------------
// Control Panel
// ----------------------
interface LayerControlsProps {
  visibleLayers: Record<string, boolean>;
  setVisibleLayers: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
}

const LayerControls: React.FC<LayerControlsProps> = ({ visibleLayers, setVisibleLayers }) => (
  <div className="map-layer-controls leaflet-control p-2 ml-2 mb-2 mt-[100px]">
    <strong className="block mb-1">Layers</strong>
    {Object.keys(visibleLayers).map((layerKey) => (
      <label key={layerKey} className="flex items-center gap-1 cursor-pointer mb-1">
        <input
          type="checkbox"
          checked={visibleLayers[layerKey]}
          onChange={(e) =>
            setVisibleLayers({
              ...visibleLayers,
              [layerKey]: e.target.checked,
            })
          }
        />
        {layerKey}
      </label>
    ))}
  </div>
);

// ----------------------
// Main Component
// ----------------------
interface MapViewerProps {
  mapName: string | null;
}

const MapViewer: React.FC<MapViewerProps> = ({ mapName }) => {
  const { mapData, loading, error } = useMapData(mapName);

  const [visibleLayers, setVisibleLayers] = React.useState({
    extracts: true,
    spawns: false,
    labels: true,
  });

  if (loading) return <p className="p-4">Lade Map…</p>;
  if (error) return <p className="p-4 text-red-400">Fehler: {error}</p>;
  if (!mapData) return null;

  const bounds = mapData.bounds ? L.latLngBounds([mapData.bounds[0][1], mapData.bounds[0][0]], [mapData.bounds[1][1], mapData.bounds[1][0]]) : L.latLngBounds([0, 0], [1, 1]);

  const expandBounds = (bounds: L.LatLngBounds, factor = 0.1): L.LatLngBounds => {
    const southWest = bounds.getSouthWest();
    const northEast = bounds.getNorthEast();

    const latDiff = northEast.lat - southWest.lat;
    const lngDiff = northEast.lng - southWest.lng;

    const paddingLat = latDiff * factor;
    const paddingLng = lngDiff * factor;

    return L.latLngBounds([southWest.lat - paddingLat, southWest.lng - paddingLng], [northEast.lat + paddingLat, northEast.lng + paddingLng]);
  };

  const expandedBounds = expandBounds(bounds, 0.2);

  const crs = getCRS(mapData);

  // Extract Icon Builder
  const createExtractIcon = (name: string, type: string) =>
    L.divIcon({
      className: "extract-icon",
      html: `
        <div style="display:flex;align-items:center;gap:4px;">
          <img src="${extractIcons[type]}" class="poi-image" />
          <span class="extract-name ${type}">${name}</span>
        </div>
      `,
      iconSize: [150, 32],
      iconAnchor: [75, 16],
    });

  return (
    <div className="absolute inset-0 w-full h-full">
      <MapContainer center={[0, 0]} zoom={2} minZoom={mapData.minZoom || 1} maxZoom={mapData.maxZoom || 6} crs={crs} maxBounds={expandedBounds} className="w-full h-full" style={{ background: "#141311" }} zoomSnap={0.1} zoomDelta={0.25} wheelPxPerZoomLevel={150}>
        {/* Hintergrundbild */}
        {mapData.svgPath && <ImageOverlay url={mapData.svgPath} bounds={bounds} />}

        {/* Extracts */}
        {visibleLayers.extracts && mapData.extracts && (
          <LayerGroup>
            {mapData.extracts.map((extract, idx) => {
              if (!extract.position) return null;

              const name = extract.name?.toLowerCase() || "";
              let type = "pmc";

              if (extract.categories?.includes("transit") || name.includes("transit")) type = "transit";
              else if (extract.sides?.includes("shared") || name.includes("coop") || name.includes("shared")) type = "shared";
              else if (extract.sides?.includes("scav") || name.includes("scav")) type = "scav";
              else if (extract.sides?.includes("pmc")) type = "pmc";

              return (
                <Marker key={`extract-${idx}`} position={pos(extract.position)} icon={createExtractIcon(extract.name || "Unknown", type)}>
                  <Popup>
                    <div className="marker-popup">
                      <strong>{extract.name || "Unknown"}</strong>
                      <br />
                      {extract.requirements?.join(", ")}
                    </div>
                  </Popup>
                </Marker>
              );
            })}
          </LayerGroup>
        )}

        {/* Spawns */}
        {visibleLayers.spawns && mapData.spawns && (
          <LayerGroup>
            {mapData.spawns.map((spawn, idx) => {
              if (!spawn.position) return null;

              let type = "pmc";
              if (spawn.categories?.includes("boss")) type = "boss";
              else if (spawn.sides?.includes("scav")) type = "scav";

              return (
                <Marker key={`spawn-${idx}`} position={pos(spawn.position)} icon={spawnIcons[type] || spawnIcons.pmc}>
                  <Popup>
                    <strong>{(type || "PMC").toUpperCase()}</strong>
                    <br />
                    {spawn.zoneName || "Unknown Zone"}
                  </Popup>
                </Marker>
              );
            })}
          </LayerGroup>
        )}

        {/* Labels */}
        {visibleLayers.labels && mapData.labels && (
          <LayerGroup>
            {mapData.labels.map((label, idx) => {
              if (!label.position) return null;
              return <Marker key={`label-${idx}`} position={[label.position[1], label.position[0]]} icon={createLabelIcon(label.text || "")} interactive={false} />;
            })}
          </LayerGroup>
        )}

        {/* Hazards */}
        {mapData.hazards && (
          <LayerGroup>
            {mapData.hazards.map(
              (hazard, idx) =>
                hazard.outline && (
                  <Polygon
                    key={`hazard-${idx}`}
                    positions={outlineToPoly(hazard.outline)}
                    pathOptions={{
                      color: hazard.hazardType === "sniper" ? "red" : "yellow",
                      weight: 2,
                      dashArray: "4 4",
                    }}
                  />
                )
            )}
          </LayerGroup>
        )}

        {/* Control Panel */}
        <LayerControls visibleLayers={visibleLayers} setVisibleLayers={setVisibleLayers} />
      </MapContainer>
    </div>
  );
};

export default MapViewer;
