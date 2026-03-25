import { Car, Gauge, Trophy, AlertTriangle, Coins, Timer, Target, Zap, Shield, Magnet, Clock } from 'lucide-react';
import { GameStats } from './DrivingGame';

interface GameUIProps extends GameStats {
  gameMode: 'endless' | 'parking' | 'timetrial' | 'mission';
}

export function GameUI({ score, speed, distance, collisions, coins, checkpoints, timeRemaining, mission, parkingAccuracy, gameMode }: GameUIProps) {
  return (
    <div className="absolute inset-0 pointer-events-none">
      {/* Top HUD */}
      <div className="absolute top-0 left-0 right-0 p-4">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {/* Score */}
          <div className="bg-black/60 backdrop-blur-sm text-white rounded-lg p-3 pointer-events-auto">
            <div className="flex items-center gap-2 mb-1">
              <Trophy className="w-4 h-4 text-yellow-400" />
              <span className="text-xs opacity-80">Score</span>
            </div>
            <div className="text-2xl font-bold">{score}</div>
          </div>

          {/* Speed */}
          <div className="bg-black/60 backdrop-blur-sm text-white rounded-lg p-3 pointer-events-auto">
            <div className="flex items-center gap-2 mb-1">
              <Gauge className="w-4 h-4 text-green-400" />
              <span className="text-xs opacity-80">Speed</span>
            </div>
            <div className="text-2xl font-bold">{Math.round(speed)}</div>
            <div className="text-xs opacity-60">km/h</div>
          </div>

          {/* Coins */}
          <div className="bg-black/60 backdrop-blur-sm text-white rounded-lg p-3 pointer-events-auto">
            <div className="flex items-center gap-2 mb-1">
              <Coins className="w-4 h-4 text-yellow-400" />
              <span className="text-xs opacity-80">Coins</span>
            </div>
            <div className="text-2xl font-bold text-yellow-400">{coins}</div>
          </div>

          {/* Mode-specific stat */}
          {gameMode === 'timetrial' && (
            <>
              <div className="bg-black/60 backdrop-blur-sm text-white rounded-lg p-3 pointer-events-auto">
                <div className="flex items-center gap-2 mb-1">
                  <Target className="w-4 h-4 text-blue-400" />
                  <span className="text-xs opacity-80">Checkpoints</span>
                </div>
                <div className="text-2xl font-bold text-blue-400">{checkpoints}/10</div>
              </div>
              <div className="bg-black/60 backdrop-blur-sm text-white rounded-lg p-3 pointer-events-auto">
                <div className="flex items-center gap-2 mb-1">
                  <Timer className="w-4 h-4 text-orange-400" />
                  <span className="text-xs opacity-80">Time</span>
                </div>
                <div className="text-2xl font-bold text-orange-400">
                  {Math.floor(timeRemaining || 0)}s
                </div>
              </div>
            </>
          )}

          {gameMode === 'parking' && (
            <>
              <div className="bg-black/60 backdrop-blur-sm text-white rounded-lg p-3 pointer-events-auto">
                <div className="flex items-center gap-2 mb-1">
                  <Timer className="w-4 h-4 text-orange-400" />
                  <span className="text-xs opacity-80">Time</span>
                </div>
                <div className="text-2xl font-bold text-orange-400">
                  {Math.floor(timeRemaining || 0)}s
                </div>
              </div>
              <div className="bg-black/60 backdrop-blur-sm text-white rounded-lg p-3 pointer-events-auto">
                <div className="flex items-center gap-2 mb-1">
                  <Target className="w-4 h-4 text-green-400" />
                  <span className="text-xs opacity-80">Accuracy</span>
                </div>
                <div className="text-2xl font-bold text-green-400">
                  {Math.round(parkingAccuracy || 0)}%
                </div>
              </div>
            </>
          )}

          {gameMode === 'endless' && (
            <>
              <div className="bg-black/60 backdrop-blur-sm text-white rounded-lg p-3 pointer-events-auto">
                <div className="flex items-center gap-2 mb-1">
                  <Car className="w-4 h-4 text-blue-400" />
                  <span className="text-xs opacity-80">Distance</span>
                </div>
                <div className="text-2xl font-bold">{distance}m</div>
              </div>
              <div className="bg-black/60 backdrop-blur-sm text-white rounded-lg p-3 pointer-events-auto">
                <div className="flex items-center gap-2 mb-1">
                  <AlertTriangle className="w-4 h-4 text-red-400" />
                  <span className="text-xs opacity-80">Crashes</span>
                </div>
                <div className="text-2xl font-bold text-red-400">{collisions}/5</div>
              </div>
            </>
          )}

          {gameMode === 'mission' && collisions < 5 && (
            <div className="col-span-2 bg-black/60 backdrop-blur-sm text-white rounded-lg p-3 pointer-events-auto">
              <div className="flex items-center gap-2 mb-1">
                <Target className="w-4 h-4 text-purple-400" />
                <span className="text-xs opacity-80">Mission</span>
              </div>
              <div className="text-lg font-bold text-purple-400">{mission}</div>
            </div>
          )}
        </div>
      </div>

      {/* Power-up Legend */}
      <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-sm text-white rounded-lg p-4 pointer-events-auto max-w-xs">
        <h3 className="text-sm font-bold mb-3 flex items-center gap-2">
          <Zap className="w-4 h-4 text-yellow-400" />
          Power-Ups
        </h3>
        <div className="space-y-2 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-orange-500 rounded"></div>
            <span>Speed Boost</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-cyan-500 rounded"></div>
            <span>Shield</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-pink-500 rounded"></div>
            <span>Coin Magnet</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-yellow-500 rounded"></div>
            <span>Slow-Mo</span>
          </div>
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="absolute bottom-0 left-0 right-0 p-4">
        <div className="max-w-3xl mx-auto bg-black/60 backdrop-blur-sm text-white rounded-lg p-4 pointer-events-auto">
          <div className="flex justify-between items-center">
            <div className="flex gap-4">
              <div className="flex items-center gap-2 text-sm">
                <div className="bg-green-500/30 rounded px-2 py-1 font-mono text-xs border border-green-500">AUTO</div>
                <span>Auto Drive</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <div className="bg-white/20 rounded px-2 py-1 font-mono text-xs">S/↓</div>
                <span>Brake</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <div className="bg-white/20 rounded px-2 py-1 font-mono text-xs">A/←</div>
                <span>Left</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <div className="bg-white/20 rounded px-2 py-1 font-mono text-xs">D/→</div>
                <span>Right</span>
              </div>
            </div>
            
            <div className="text-xs opacity-75 hidden md:block">
              {gameMode === 'endless' && '🎯 Drive far, collect coins, avoid crashes!'}
              {gameMode === 'parking' && '🅿️ Park perfectly in the yellow spot!'}
              {gameMode === 'timetrial' && '⏱️ Pass all checkpoints before time runs out!'}
              {gameMode === 'mission' && '🎯 Complete the mission objective!'}
            </div>
          </div>
        </div>
      </div>

      {/* Speed indicator bar */}
      <div className="absolute bottom-[100px] right-4 w-8 h-52 bg-black/60 backdrop-blur-sm rounded-full p-1.5 pointer-events-auto">
        <div className="relative h-full bg-gray-800 rounded-full overflow-hidden">
          <div
            className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-green-500 via-yellow-500 to-red-500 transition-all duration-200"
            style={{ height: `${Math.min((speed / 120) * 100, 100)}%` }}
          />
        </div>
      </div>
    </div>
  );
}