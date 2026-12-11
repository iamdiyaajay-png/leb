import { Canvas } from '@react-three/fiber';
import { Component, type ReactNode, Suspense, useState } from 'react';
import * as THREE from 'three';
import { INITIAL_CAMERA_POSITION } from '../../data/cityLayout';
import type { CameraMode, LandmarkId } from '../../types/world';
import { CityWorld } from './CityWorld';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class WebGLErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'Unable to initialize 3D WebGL renderer.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="canvas-fallback" role="alert">
          <div className="canvas-fallback-card">
            <span className="fallback-badge">3D RENDERER UNAVAILABLE</span>
            <h2>Unable to start the LERQORA 3D District</h2>
            <p>{this.state.message}</p>
            <p className="fallback-hint">
              Ensure hardware acceleration and WebGL are enabled in your desktop browser.
            </p>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

interface SceneCanvasProps {
  selectedLandmark: LandmarkId;
  cameraMode: CameraMode;
  focusRequestTick: number;
  onSelectLandmark: (id: LandmarkId) => void;
}

/**
 * Full-viewport responsive Three.js canvas wrapper with WebGL error boundary
 * and initial loading overlay.
 */
export function SceneCanvas({
  selectedLandmark,
  cameraMode,
  focusRequestTick,
  onSelectLandmark,
}: SceneCanvasProps) {
  const [isReady, setIsReady] = useState(false);

  return (
    <div className="scene-container">
      <WebGLErrorBoundary>
        <Suspense
          fallback={
            <div className="canvas-fallback">
              <div className="canvas-fallback-card">
                <div className="loading-spinner" aria-hidden="true" />
                <span className="fallback-badge">LERQORA ENGINE</span>
                <p>Constructing Sector 01 Career District...</p>
              </div>
            </div>
          }
        >
          <Canvas
            shadows="soft"
            dpr={[1, 2]}
            camera={{
              position: INITIAL_CAMERA_POSITION,
              fov: 44,
              near: 0.4,
              far: 500,
            }}
            gl={{
              antialias: true,
              powerPreference: 'high-performance',
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 0.94,
            }}
            onCreated={() => setIsReady(true)}
            onPointerMissed={() => onSelectLandmark('plaza')}
          >
            <CityWorld
              selectedLandmark={selectedLandmark}
              cameraMode={cameraMode}
              focusRequestTick={focusRequestTick}
              onSelectLandmark={onSelectLandmark}
            />
          </Canvas>
        </Suspense>
      </WebGLErrorBoundary>

      {!isReady && (
        <div className="canvas-loading-overlay" aria-live="polite">
          <div className="canvas-fallback-card">
            <div className="loading-spinner" aria-hidden="true" />
            <span className="fallback-badge">INITIALIZING WORLD</span>
            <p>Loading LERQORA 3D City Environment...</p>
          </div>
        </div>
      )}
    </div>
  );
}

