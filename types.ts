export enum ConnectionType {
  SERIES = 'SERIES',
  PARALLEL = 'PARALLEL'
}

export interface CircuitState {
  batteryCount: number;
  connectionType: ConnectionType;
  isSwitchOn: boolean;
}