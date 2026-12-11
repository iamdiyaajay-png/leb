import {
  Building2,
  Compass,
  Eye,
  Globe2,
  GraduationCap,
  MapPin,
  MousePointerClick,
  RotateCcw,
  User,
  Wrench,
} from 'lucide-react';
import { LANDMARKS, LANDMARK_ORDER } from '../../data/cityLayout';
import type { CameraMode, LandmarkId, PlayerStatus } from '../../types/world';

interface GameHudProps {
  selectedLandmark: LandmarkId;
  cameraMode: CameraMode;
  player: PlayerStatus;
  onSelectLandmark: (id: LandmarkId) => void;
  onChangeCameraMode: (mode: CameraMode) => void;
  onResetCamera: () => void;
}

function getLandmarkIcon(id: LandmarkId) {
  switch (id) {
    case 'university':
      return <GraduationCap size={14} />;
    case 'corporate':
      return <Building2 size={14} />;
    case 'training':
      return <Wrench size={14} />;
    default:
      return <Compass size={14} />;
  }
}

/**
 * Minimal dark-teal game HUD overlay with LERQORA branding, location indicator,
 * Eye-Level vs. Aerial camera mode switcher, player panel, and scene controls.
 */
export function GameHud({
  selectedLandmark,
  cameraMode,
  player,
  onSelectLandmark,
  onChangeCameraMode,
  onResetCamera,
}: GameHudProps) {
  const activeLandmark = LANDMARKS[selectedLandmark];

  return (
    <div className="hud-overlay">
      <div className="hud-top-row">
        {/* LERQORA Branding */}
        <header className="hud-card hud-brand">
          <div className="brand-emblem" aria-hidden="true">
            <span className="brand-emblem-core" />
          </div>
          <div className="brand-copy">
            <div className="brand-title-row">
              <h1 className="brand-name">LERQORA</h1>
              <span className="brand-tag">ALPHA 0.1</span>
            </div>
            <p className="brand-subtitle">Career Exploration World • District 01</p>
          </div>
        </header>

        {/* Location Indicator & Camera Mode Toggle */}
        <section className="hud-card hud-location" aria-label="Location indicator">
          <div className="location-header">
            <span className="location-dot" aria-hidden="true" />
            <MapPin size={14} className="teal-icon" />
            <span className="location-sector">{activeLandmark.districtLabel}</span>
          </div>
          <div className="location-title-row">
            <strong className="location-name">{activeLandmark.name}</strong>
            <span className="location-category">{activeLandmark.category}</span>
          </div>
          <p className="location-desc">{activeLandmark.description}</p>

          {/* Eye-Level vs Aerial Mode Switch */}
          <div className="camera-mode-row" role="group" aria-label="Camera perspective">
            <button
              type="button"
              className={`landmark-chip ${cameraMode === 'eye-level' ? 'is-active' : ''}`}
              onClick={() => onChangeCameraMode('eye-level')}
            >
              <Eye size={13} />
              <span>Eye-Level</span>
            </button>
            <button
              type="button"
              className={`landmark-chip ${cameraMode === 'aerial' ? 'is-active' : ''}`}
              onClick={() => onChangeCameraMode('aerial')}
            >
              <Globe2 size={13} />
              <span>Aerial</span>
            </button>
          </div>

          <div className="landmark-chips" role="group" aria-label="Inspect district landmarks">
            {LANDMARK_ORDER.map((id) => {
              const active = id === selectedLandmark;
              return (
                <button
                  key={id}
                  type="button"
                  className={`landmark-chip ${active ? 'is-active' : ''}`}
                  onClick={() => onSelectLandmark(id)}
                >
                  {getLandmarkIcon(id)}
                  <span>
                    {id === 'plaza'
                      ? 'Overview'
                      : id === 'university'
                        ? 'University'
                        : id === 'corporate'
                          ? 'Corporate'
                          : 'Training'}
                  </span>
                </button>
              );
            })}
            <button
              type="button"
              className="landmark-chip chip-reset"
              onClick={onResetCamera}
              title="Reset to Eye-Level University View"
            >
              <RotateCcw size={13} />
            </button>
          </div>
        </section>
      </div>

      <div className="hud-bottom-row">
        {/* Player Info Panel */}
        <aside className="hud-card hud-player" aria-label="Player information">
          <div className="player-header">
            <div className="player-avatar" aria-hidden="true">
              <User size={16} />
            </div>
            <div>
              <div className="player-name">{player.name}</div>
              <div className="player-role">
                LVL {String(player.level).padStart(2, '0')} • {player.roleTitle}
              </div>
            </div>
          </div>

          <div className="player-metrics">
            <div className="metric-block">
              <span className="metric-label">Readiness</span>
              <span className="metric-value">{player.readinessScore}%</span>
            </div>
            <div className="metric-divider" />
            <div className="metric-block">
              <span className="metric-label">District Hubs</span>
              <span className="metric-value">
                {player.discoveredDistricts}/{player.totalDistricts}
              </span>
            </div>
          </div>
        </aside>

        {/* Scene Controls */}
        <aside className="hud-card hud-controls" aria-label="Interaction instructions">
          <div className="controls-header">
            <MousePointerClick size={14} className="teal-icon" />
            <span>{cameraMode === 'eye-level' ? 'Walk Controls' : 'Aerial Controls'}</span>
          </div>
          {cameraMode === 'eye-level' ? (
            <ul className="controls-list">
              <li>
                <kbd>WASD / Arrows</kbd>
                <span>Walk Campus</span>
              </li>
              <li>
                <kbd>Left Drag</kbd>
                <span>Look Around</span>
              </li>
              <li>
                <kbd>Shift</kbd>
                <span>Walk Faster</span>
              </li>
              <li>
                <kbd>Aerial</kbd>
                <span>Inspect From Above</span>
              </li>
            </ul>
          ) : (
            <ul className="controls-list">
              <li>
                <kbd>Left Drag</kbd>
                <span>Orbit Campus</span>
              </li>
              <li>
                <kbd>Scroll</kbd>
                <span>Zoom In / Out</span>
              </li>
              <li>
                <kbd>Right Drag</kbd>
                <span>Pan View</span>
              </li>
              <li>
                <kbd>Eye-Level</kbd>
                <span>Walk Inside</span>
              </li>
            </ul>
          )}
        </aside>
      </div>
    </div>
  );
}
