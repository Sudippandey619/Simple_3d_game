import { ArrowLeft, Check } from 'lucide-react';

export interface VehicleConfig {
  id: string;
  name: string;
  type: 'sports' | 'suv' | 'truck' | 'police';
  speed: number;
  handling: number;
  color: number;
}

interface VehicleSelectorProps {
  onSelectVehicle: (vehicle: VehicleConfig, customColor: number) => void;
  onBack: () => void;
}

export function VehicleSelector({ onSelectVehicle, onBack }: VehicleSelectorProps) {
  const vehicles: VehicleConfig[] = [
    {
      id: 'sports',
      name: 'Sports Car',
      type: 'sports',
      speed: 1.8,
      handling: 0.2,
      color: 0xff4444,
    },
    {
      id: 'suv',
      name: 'SUV',
      type: 'suv',
      speed: 1.3,
      handling: 0.12,
      color: 0x333333,
    },
    {
      id: 'truck',
      name: 'Pickup Truck',
      type: 'truck',
      speed: 1.0,
      handling: 0.1,
      color: 0x0066ff,
    },
    {
      id: 'police',
      name: 'Police Car',
      type: 'police',
      speed: 1.6,
      handling: 0.18,
      color: 0x000000,
    },
  ];

  const colors = [
    { name: 'Red', hex: 0xff4444 },
    { name: 'Blue', hex: 0x4444ff },
    { name: 'Green', hex: 0x44ff44 },
    { name: 'Yellow', hex: 0xffff44 },
    { name: 'Purple', hex: 0xff44ff },
    { name: 'Orange', hex: 0xff8844 },
    { name: 'White', hex: 0xffffff },
    { name: 'Black', hex: 0x222222 },
  ];

  const [selectedVehicle, setSelectedVehicle] = React.useState(vehicles[0]);
  const [selectedColor, setSelectedColor] = React.useState(vehicles[0].color);

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-900 flex items-center justify-center p-6 overflow-auto">
      <button
        onClick={onBack}
        className="absolute top-6 left-6 flex items-center gap-2 text-white bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
        Back
      </button>

      <div className="max-w-6xl w-full">
        <h1 className="text-6xl font-bold text-center text-white mb-4">
          Choose Your Vehicle
        </h1>
        <p className="text-xl text-center text-white/80 mb-12">
          Select a car and customize its color
        </p>

        {/* Vehicle Selection */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-white mb-6">Vehicle Type</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {vehicles.map((vehicle) => (
              <button
                key={vehicle.id}
                onClick={() => {
                  setSelectedVehicle(vehicle);
                  setSelectedColor(vehicle.color);
                }}
                className={`bg-white/10 backdrop-blur-sm rounded-xl p-6 text-white hover:bg-white/20 transition-all ${
                  selectedVehicle.id === vehicle.id
                    ? 'ring-4 ring-blue-500 bg-white/20'
                    : ''
                }`}
              >
                <div className="text-4xl mb-3">
                  {vehicle.type === 'sports' && '🏎️'}
                  {vehicle.type === 'suv' && '🚙'}
                  {vehicle.type === 'truck' && '🚐'}
                  {vehicle.type === 'police' && '🚓'}
                </div>
                <h3 className="font-bold text-lg mb-2">{vehicle.name}</h3>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="opacity-75">Speed:</span>
                    <span>{Math.round(vehicle.speed * 100)}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="opacity-75">Handling:</span>
                    <span>{Math.round(vehicle.handling * 100)}%</span>
                  </div>
                </div>
                {selectedVehicle.id === vehicle.id && (
                  <div className="mt-3 flex justify-center">
                    <div className="bg-blue-500 rounded-full p-1">
                      <Check className="w-4 h-4" />
                    </div>
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Color Selection */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-white mb-6">Paint Color</h2>
          <div className="grid grid-cols-4 md:grid-cols-8 gap-4">
            {colors.map((color) => (
              <button
                key={color.name}
                onClick={() => setSelectedColor(color.hex)}
                className={`aspect-square rounded-xl transition-all hover:scale-110 ${
                  selectedColor === color.hex ? 'ring-4 ring-white scale-110' : ''
                }`}
                style={{
                  backgroundColor: `#${color.hex.toString(16).padStart(6, '0')}`,
                }}
                title={color.name}
              >
                {selectedColor === color.hex && (
                  <div className="flex items-center justify-center h-full">
                    <Check className="w-6 h-6 text-white drop-shadow-lg" />
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Confirm Button */}
        <div className="flex justify-center">
          <button
            onClick={() => onSelectVehicle(selectedVehicle, selectedColor)}
            className="bg-gradient-to-r from-blue-500 to-purple-500 text-white px-12 py-4 rounded-full text-2xl font-bold hover:from-blue-600 hover:to-purple-600 transition-all transform hover:scale-105 active:scale-95 shadow-2xl"
          >
            Start Driving
          </button>
        </div>
      </div>
    </div>
  );
}

// Add React import
import React from 'react';
