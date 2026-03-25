import { useState } from 'react';
import { DrivingGame, GameStats } from './components/DrivingGame';
import { GameUI } from './components/GameUI';
import { GameModeSelector, GameMode } from './components/GameModeSelector';
import { VehicleSelector, VehicleConfig } from './components/VehicleSelector';
import { Trophy, ArrowLeft } from 'lucide-react';

type Screen = 'start' | 'mode' | 'vehicle' | 'game';

export default function App() {
  const [screen, setScreen] = useState<Screen>('start');
  const [selectedMode, setSelectedMode] = useState<GameMode>('endless');
  const [selectedVehicle, setSelectedVehicle] = useState<VehicleConfig | null>(null);
  const [selectedColor, setSelectedColor] = useState<number>(0xff4444);
  const [stats, setStats] = useState<GameStats>({
    score: 0,
    speed: 0,
    distance: 0,
    collisions: 0,
    coins: 0,
  });

  const handleStart = () => {
    setScreen('mode');
  };

  const handleModeSelect = (mode: GameMode) => {
    setSelectedMode(mode);
    setScreen('vehicle');
  };

  const handleVehicleSelect = (vehicle: VehicleConfig, color: number) => {
    setSelectedVehicle(vehicle);
    setSelectedColor(color);
    setScreen('game');
  };

  const handleBack = () => {
    if (screen === 'mode') {
      setScreen('start');
    } else if (screen === 'vehicle') {
      setScreen('mode');
    }
  };

  // Start Screen
  if (screen === 'start') {
    return (
      <div className="fixed inset-0 bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 flex items-center justify-center overflow-auto">
        <div className="text-center text-white max-w-3xl px-6 py-8">
          <div className="text-8xl mb-4 animate-bounce">🚗</div>
          <h1 className="text-7xl md:text-8xl font-bold mb-6 animate-pulse drop-shadow-2xl">
            Drive Master 3D
          </h1>
          <p className="text-2xl md:text-3xl mb-8 opacity-90">
            Ultimate 3D Driving Experience
          </p>
          
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 mb-8 shadow-2xl">
            <h2 className="text-2xl font-bold mb-6">Game Features</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
              <div className="bg-white/10 rounded-lg p-4">
                <div className="text-3xl mb-2">🎮</div>
                <h3 className="font-bold mb-2">4 Game Modes</h3>
                <p className="text-sm opacity-90">Endless, Parking, Time Trial, Missions</p>
              </div>
              <div className="bg-white/10 rounded-lg p-4">
                <div className="text-3xl mb-2">🚙</div>
                <h3 className="font-bold mb-2">4 Vehicles</h3>
                <p className="text-sm opacity-90">Sports, SUV, Truck, Police Car</p>
              </div>
              <div className="bg-white/10 rounded-lg p-4">
                <div className="text-3xl mb-2">⚡</div>
                <h3 className="font-bold mb-2">Power-Ups</h3>
                <p className="text-sm opacity-90">Speed Boost, Shield, Magnet, Slow-Mo</p>
              </div>
              <div className="bg-white/10 rounded-lg p-4">
                <div className="text-3xl mb-2">💰</div>
                <h3 className="font-bold mb-2">Collectibles</h3>
                <p className="text-sm opacity-90">Coins, Stars, and Rewards</p>
              </div>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 mb-8 shadow-2xl">
            <h2 className="text-xl font-bold mb-4">How to Play</h2>
            <div className="space-y-3 text-left max-w-xl mx-auto">
              <div className="flex items-start gap-3">
                <span className="text-2xl">🎯</span>
                <div className="text-sm">
                  <strong>Choose your mode:</strong> Each mode offers unique challenges
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-2xl">🚗</span>
                <div className="text-sm">
                  <strong>Pick your vehicle:</strong> Different stats for different styles
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-2xl">⌨️</span>
                <div className="text-sm">
                  <strong>Controls:</strong> WASD or Arrow Keys to drive
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-2xl">💎</span>
                <div className="text-sm">
                  <strong>Collect:</strong> Grab coins and power-ups on the road
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={handleStart}
            className="bg-white text-purple-600 px-16 py-6 rounded-full text-3xl font-bold hover:bg-gray-100 transition-all transform hover:scale-110 active:scale-95 shadow-2xl"
          >
            🏁 Start Game
          </button>
          
          <p className="mt-6 text-sm opacity-75">
            Powered by Three.js • Realistic 3D Graphics
          </p>
        </div>
      </div>
    );
  }

  // Mode Selection Screen
  if (screen === 'mode') {
    return <GameModeSelector onSelectMode={handleModeSelect} onBack={handleBack} />;
  }

  // Vehicle Selection Screen
  if (screen === 'vehicle') {
    return <VehicleSelector onSelectVehicle={handleVehicleSelect} onBack={handleBack} />;
  }

  // Game Screen
  if (screen === 'game' && selectedVehicle) {
    return (
      <div className="relative w-screen h-screen overflow-hidden bg-black">
        <button
          onClick={() => {
            if (window.confirm('Are you sure you want to quit? Your progress will be lost.')) {
              setScreen('start');
            }
          }}
          className="absolute top-4 left-4 z-50 flex items-center gap-2 text-white bg-black/60 hover:bg-black/80 backdrop-blur-sm px-4 py-2 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Quit
        </button>

        <DrivingGame
          onStatsUpdate={setStats}
          onGameComplete={(finalScore) => {
            console.log('Game complete! Final score:', finalScore);
          }}
          gameMode={selectedMode}
          vehicle={selectedVehicle}
          vehicleColor={selectedColor}
        />
        <GameUI {...stats} gameMode={selectedMode} />
      </div>
    );
  }

  return null;
}
