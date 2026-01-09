import React, { useState } from 'react';
import { Battery, Zap, AlertCircle, Settings2, Power } from 'lucide-react';
import { CircuitVisualizer } from './components/CircuitVisualizer';
import { ConnectionType } from './types';

const App: React.FC = () => {
  const [batteryCount, setBatteryCount] = useState<number>(1);
  const [connectionType, setConnectionType] = useState<ConnectionType>(ConnectionType.SERIES);
  const [isSwitchOn, setIsSwitchOn] = useState<boolean>(false);

  // Stats calculation
  const baseVoltage = 1.5;
  const totalVoltage = connectionType === ConnectionType.SERIES 
    ? baseVoltage * batteryCount 
    : baseVoltage;
  
  // Theoretical Brightness Level (relative to 1 battery)
  // Power = V^2 / R. Since R is constant, P ~ V^2.
  // We display relative brightness compared to a single battery circuit.
  const relativeBrightness = (totalVoltage * totalVoltage) / (baseVoltage * baseVoltage);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center py-8 px-4">
      {/* Header */}
      <header className="mb-8 text-center max-w-2xl">
        <h1 className="text-3xl md:text-4xl font-extrabold text-slate-800 mb-3 flex items-center justify-center gap-3">
          <Zap className="text-amber-500 w-8 h-8 fill-current" />
          전구 밝기 비교 실험실
        </h1>
        <p className="text-slate-600">
          전지의 연결 방법(직렬, 병렬)과 개수에 따라 전구의 밝기가 어떻게 변하는지 관찰해보세요.
        </p>
      </header>

      <main className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Controls */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 h-fit space-y-8">
          
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <Settings2 className="w-5 h-5" />
              실험 설정
            </h2>

            {/* Connection Type Toggle */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-500">연결 방법</label>
              <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-lg">
                <button
                  onClick={() => {
                    setConnectionType(ConnectionType.SERIES);
                    setIsSwitchOn(false); // Reset switch for safety/realism
                  }}
                  className={`py-2 px-4 rounded-md text-sm font-medium transition-all ${
                    connectionType === ConnectionType.SERIES
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  직렬 (Series)
                </button>
                <button
                  onClick={() => {
                    setConnectionType(ConnectionType.PARALLEL);
                    setIsSwitchOn(false);
                  }}
                  className={`py-2 px-4 rounded-md text-sm font-medium transition-all ${
                    connectionType === ConnectionType.PARALLEL
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  병렬 (Parallel)
                </button>
              </div>
            </div>

            {/* Battery Count Slider */}
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <label className="text-sm font-medium text-slate-500">전지 개수</label>
                <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-xs font-bold">
                  {batteryCount}개
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="3"
                step="1"
                value={batteryCount}
                onChange={(e) => {
                   setBatteryCount(parseInt(e.target.value));
                   setIsSwitchOn(false);
                }}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <div className="flex justify-between text-xs text-slate-400">
                <span>1개</span>
                <span>2개</span>
                <span>3개</span>
              </div>
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Main Switch */}
          <div className="space-y-3">
            <label className="text-sm font-medium text-slate-500">스위치 조작</label>
            <button
              onClick={() => setIsSwitchOn(!isSwitchOn)}
              className={`w-full py-4 rounded-xl font-bold text-lg shadow-sm flex items-center justify-center gap-3 transition-all transform active:scale-95 ${
                isSwitchOn
                  ? 'bg-red-500 hover:bg-red-600 text-white ring-4 ring-red-100'
                  : 'bg-green-500 hover:bg-green-600 text-white ring-4 ring-green-100'
              }`}
            >
              <Power className="w-6 h-6" />
              {isSwitchOn ? '스위치 끄기 (OFF)' : '스위치 켜기 (ON)'}
            </button>
            <p className="text-xs text-center text-slate-400">
              * 설정을 변경하면 안전을 위해 스위치가 자동으로 꺼집니다.
            </p>
          </div>

        </div>

        {/* Center: Visualizer */}
        <div className="lg:col-span-2 space-y-4">
            {/* Simulation Canvas */}
            <div className="h-[400px] md:h-[500px] w-full bg-white rounded-2xl shadow-lg border-2 border-slate-100 overflow-hidden relative">
               <CircuitVisualizer 
                  batteryCount={batteryCount} 
                  connectionType={connectionType} 
                  isSwitchOn={isSwitchOn} 
               />
               
               {/* Overlay Info Badge */}
               <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-4 py-2 rounded-lg shadow-sm border border-slate-200 text-sm font-mono text-slate-600">
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${isSwitchOn ? 'bg-green-500 animate-pulse' : 'bg-red-400'}`}></span>
                    {isSwitchOn ? '전류 흐름 중' : '회로 끊김'}
                  </div>
               </div>
            </div>

            {/* Stats Dashboard */}
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 text-center">
                <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">전체 전압</p>
                <p className={`text-2xl font-black ${isSwitchOn ? 'text-slate-800' : 'text-slate-300'}`}>
                  {isSwitchOn ? `${totalVoltage.toFixed(1)}V` : '0V'}
                </p>
              </div>
              <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 text-center">
                <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">상대적 밝기</p>
                <div className="flex items-center justify-center gap-1">
                  <p className={`text-2xl font-black ${isSwitchOn ? 'text-amber-500' : 'text-slate-300'}`}>
                    {isSwitchOn ? `x${relativeBrightness.toFixed(0)}` : '-'}
                  </p>
                </div>
              </div>
              <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 text-center">
                <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">전류 속도</p>
                <p className={`text-2xl font-black ${isSwitchOn ? 'text-blue-500' : 'text-slate-300'}`}>
                   {isSwitchOn ? (totalVoltage > 1.5 ? '빠름' : '보통') : '정지'}
                </p>
              </div>
            </div>
        </div>

      </main>

      {/* Educational Footer */}
      <footer className="mt-12 max-w-4xl w-full bg-blue-50 border border-blue-100 rounded-xl p-6">
        <h3 className="text-blue-900 font-bold flex items-center gap-2 mb-3">
          <AlertCircle className="w-5 h-5" />
          핵심 정리
        </h3>
        <ul className="grid md:grid-cols-2 gap-4 text-sm text-blue-800">
          <li className="flex gap-2">
            <span className="font-bold bg-blue-200 px-2 rounded h-fit text-blue-800">직렬 연결</span>
            <span>
              전지를 직렬로 연결하면 전압이 합해져서 높아집니다. 전압이 높을수록 전류가 세게 흘러 <strong>전구가 더 밝아집니다.</strong> (전지 수명은 1개일 때와 같음)
            </span>
          </li>
          <li className="flex gap-2">
            <span className="font-bold bg-blue-200 px-2 rounded h-fit text-blue-800">병렬 연결</span>
            <span>
              전지를 병렬로 연결하면 전압은 1개일 때와 같습니다. 따라서 <strong>전구의 밝기는 변하지 않습니다.</strong> 대신 전지를 더 오래 사용할 수 있습니다.
            </span>
          </li>
        </ul>
      </footer>
    </div>
  );
};

export default App;