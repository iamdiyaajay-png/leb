import { useCallback, useState } from 'react';
import { GameHud } from './components/hud/GameHud';
import { SceneCanvas } from './components/world/SceneCanvas';
import { INITIAL_PLAYER_STATUS } from './data/cityLayout';
import type { CameraMode, LandmarkId } from './types/world';

export function App() {
  const [selectedLandmark, setSelectedLandmark] = useState<LandmarkId>('university');
  const [cameraMode, setCameraMode] = useState<CameraMode>('eye-level');
  const [focusRequestTick, setFocusRequestTick] = useState(0);

  const handleSelectLandmark = useCallback((id: LandmarkId) => {
    setSelectedLandmark(id);
    setFocusRequestTick((tick) => tick + 1);
  }, []);

  const handleChangeCameraMode = useCallback((mode: CameraMode) => {
    setCameraMode(mode);
    setFocusRequestTick((tick) => tick + 1);
  }, []);

  const handleResetCamera = useCallback(() => {
    setSelectedLandmark('university');
    setCameraMode('eye-level');
    setFocusRequestTick((tick) => tick + 1);
  }, []);

  return (
    <main className="app-shell">
      <SceneCanvas
        selectedLandmark={selectedLandmark}
        cameraMode={cameraMode}
        focusRequestTick={focusRequestTick}
        onSelectLandmark={handleSelectLandmark}
      />
      <GameHud
        selectedLandmark={selectedLandmark}
        cameraMode={cameraMode}
        player={INITIAL_PLAYER_STATUS}
        onSelectLandmark={handleSelectLandmark}
        onChangeCameraMode={handleChangeCameraMode}
        onResetCamera={handleResetCamera}
      />
    </main>
  );
}

export default App;
