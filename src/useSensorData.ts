export type SensorValues = {
  oxygen: number;
  ph: number;
  turbidity: number;
  temperature: number;
  conductivity: number;
  connected: boolean;
};

const DISCONNECTED_VALUES: SensorValues = {
  oxygen: 0,
  ph: 0,
  turbidity: 0,
  temperature: 0,
  conductivity: 0,
  connected: false,
};

export function useSensorData(_pondId: string) {
  return {
    ...DISCONNECTED_VALUES,
  };
}
