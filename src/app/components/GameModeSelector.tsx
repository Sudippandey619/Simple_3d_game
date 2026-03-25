import { Car, Timer, Target, Infinity, ArrowLeft } from 'lucide-react';

export type GameMode = 'endless' | 'parking' | 'timetrial' | 'mission';

interface GameModeSelectorProps {
  onSelectMode: (mode: GameMode) => void;
  onBack: () => void;
}

export function GameModeSelector({ onSelectMode, onBack }: GameModeSelectorProps) {
  const modes = [
    {
      id: 'endless' as GameMode,
      name: 'Endless Drive',
      icon: Infinity,
      description: 'Drive as far as you can, avoid traffic and collect coins',
      color: 'from-blue-500 to-blue-700',
    },
    {
      id: 'parking' as GameMode,
      name: 'Parking Challenge',
      icon: Target,
      description: 'Park your car perfectly in designated spots within time limit',
      color: 'from-green-500 to-green-700',
    },
    {
      id: 'timetrial' as GameMode,
      name: 'Time Trial',
      icon: Timer,
      description: 'Race through checkpoints as fast as possible',
      color: 'from-orange-500 to-orange-700',
    },
    {
      id: 'mission' as GameMode,
      name: 'Mission Mode',
      icon: Target,
      description: 'Complete specific objectives to earn rewards',
      color: 'from-purple-500 to-purple-700',
    },
  ];

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-6">
      <button
        onClick={onBack}
        className="absolute top-6 left-6 flex items-center gap-2 text-white bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
        Back
      </button>

      <div className="max-w-6xl w-full">
        <h1 className="text-6xl font-bold text-center text-white mb-4">
          Select Game Mode
        </h1>
        <p className="text-xl text-center text-white/80 mb-12">
          Choose your driving challenge
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {modes.map((mode) => {
            const Icon = mode.icon;
            return (
              <button
                key={mode.id}
                onClick={() => onSelectMode(mode.id)}
                className={`bg-gradient-to-br ${mode.color} rounded-xl p-8 text-white text-left hover:scale-105 transition-transform shadow-2xl group`}
              >
                <div className="flex items-start gap-4 mb-4">
                  <div className="bg-white/20 rounded-lg p-4 group-hover:bg-white/30 transition-colors">
                    <Icon className="w-8 h-8" />
                  </div>
                  <div className="flex-1">
                    <h2 className="text-3xl font-bold mb-2">{mode.name}</h2>
                    <p className="text-white/90">{mode.description}</p>
                  </div>
                </div>
                <div className="flex items-center justify-end">
                  <span className="text-sm opacity-75">Click to play →</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
