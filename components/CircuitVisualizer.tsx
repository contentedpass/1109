import React, { useMemo } from 'react';
import { ConnectionType } from '../types';

interface CircuitVisualizerProps {
  batteryCount: number;
  connectionType: ConnectionType;
  isSwitchOn: boolean;
}

export const CircuitVisualizer: React.FC<CircuitVisualizerProps> = ({
  batteryCount,
  connectionType,
  isSwitchOn,
}) => {
  // Constants for SVG layout
  const width = 600;
  const height = 400;
  const wireColor = isSwitchOn ? "#fbbf24" : "#475569"; // Amber-400 when on, Slate-600 when off
  const wireWidth = 4;

  // Physics Simulation Logic
  // Assuming 1 Battery = 1.5V, Bulb Resistance = 1 Ohm (normalized)
  // Series: V = n * 1.5, I = n * 1.5 / 1 = 1.5n
  // Parallel: V = 1.5, I = 1.5 / 1 = 1.5
  const baseVoltage = 1.5;
  const voltage = connectionType === ConnectionType.SERIES ? baseVoltage * batteryCount : baseVoltage;
  const current = isSwitchOn ? voltage : 0; // Proportional to brightness
  
  // Animation speed: Higher current = faster animation (lower duration)
  // Base duration 2s. If current is 3x (3 batteries series), duration should be ~0.6s
  const animationDuration = current > 0 ? `${2 / (current / baseVoltage)}s` : '0s';

  // Brightness for Bulb
  // Normalize max brightness (3 batteries series = 4.5V) to 1.0 opacity/glow
  const maxVoltage = baseVoltage * 3;
  const brightnessRatio = current / maxVoltage; 
  
  // Calculate bulb glow radius
  const glowRadius = isSwitchOn ? 10 + (brightnessRatio * 60) : 0;
  const filamentColor = isSwitchOn ? `rgba(255, 220, 100, ${0.4 + brightnessRatio * 0.6})` : '#525252';

  // Helper to draw a battery
  const renderBattery = (x: number, y: number, vertical: boolean = false) => {
    if (vertical) {
      return (
        <g transform={`translate(${x}, ${y})`}>
          {/* Battery Body */}
          <rect x="-10" y="-20" width="20" height="40" fill="#e2e8f0" stroke="#334155" strokeWidth="2" rx="2" />
          {/* Positive Terminal (Top) */}
          <rect x="-5" y="-26" width="10" height="6" fill="#ef4444" />
          {/* Negative Symbol */}
          <path d="M-4 10 L4 10" stroke="#94a3b8" strokeWidth="2" />
          {/* Positive Symbol */}
          <path d="M-4 -10 L4 -10 M0 -14 L0 -6" stroke="#ef4444" strokeWidth="2" />
        </g>
      );
    }
    return (
      <g transform={`translate(${x}, ${y})`}>
        {/* Battery Body */}
        <rect x="-20" y="-10" width="40" height="20" fill="#e2e8f0" stroke="#334155" strokeWidth="2" rx="2" />
        {/* Positive Terminal (Right) */}
        <rect x="20" y="-5" width="6" height="10" fill="#ef4444" />
        {/* Negative Symbol */}
        <path d="M-12 0 L-6 0" stroke="#94a3b8" strokeWidth="2" />
        {/* Positive Symbol */}
        <path d="M10 0 L16 0 M13 -3 L13 3" stroke="#ef4444" strokeWidth="2" />
      </g>
    );
  };

  // Helper to draw bulb
  const renderBulb = (x: number, y: number) => {
    return (
      <g transform={`translate(${x}, ${y})`}>
        {/* Glow */}
        <circle cx="0" cy="-15" r={Math.max(0, glowRadius)} fill="url(#bulbGlow)" opacity={brightnessRatio > 0 ? 0.8 : 0} />
        
        {/* Glass Bulb */}
        <path d="M-15 -35 A 20 20 0 1 1 15 -35 L 10 -10 L -10 -10 Z" fill={isSwitchOn ? "#fef3c7" : "#e5e5e5"} stroke="#475569" strokeWidth="2" />
        
        {/* Filament */}
        <path d="M-5 -10 L -5 -25 L 0 -30 L 5 -25 L 5 -10" fill="none" stroke={filamentColor} strokeWidth="2" />
        
        {/* Base */}
        <rect x="-10" y="-10" width="20" height="15" fill="#94a3b8" rx="2" />
        <path d="M-10 -5 L10 -5 M-10 0 L10 0" stroke="#64748b" strokeWidth="1" />
        
        {/* Contact Point */}
        <path d="M0 5 L0 15" stroke="#475569" strokeWidth="2" />
      </g>
    );
  };

  // Path Generation Logic
  const paths = useMemo(() => {
    const p: React.ReactElement[] = [];
    
    // Common coordinates
    const switchX = 450;
    const switchY = 300;
    const bulbX = 300;
    const bulbY = 300;
    
    // Batteries area center
    const battAreaCenterX = 300;
    const battAreaCenterY = 100;

    let mainLoopPath = "";

    if (connectionType === ConnectionType.SERIES) {
      // SERIES LAYOUT
      const gap = 60;
      const totalWidth = (batteryCount - 1) * gap;
      const startX = battAreaCenterX - totalWidth / 2;

      // Draw Batteries and connecting wires between them
      for (let i = 0; i < batteryCount; i++) {
        p.push(<g key={`batt-${i}`}>{renderBattery(startX + i * gap, battAreaCenterY)}</g>);
        
        // Wire to next battery if exists
        if (i < batteryCount - 1) {
             // Small wire between batteries
             // Implicit in the battery layout, but let's draw a visual connection if needed.
             // Actually, usually in series holders they touch. 
             // Let's just assume they touch or have a tiny wire.
        }
      }

      // Main Loop Path (for current animation)
      // Left of first battery -> Down -> Bulb -> Switch -> Up -> Right of last battery
      const leftBattX = startX - 20; 
      const rightBattX = startX + (batteryCount - 1) * gap + 26;

      mainLoopPath = `
        M ${rightBattX} ${battAreaCenterY} 
        H 500 
        V ${switchY} 
        H ${switchX + 20}
      `;
      // Break for switch
      
      const afterSwitchPath = `
        M ${switchX - 20} ${switchY}
        H ${bulbX + 10} 
        V ${bulbY + 5}
      `;
      // Bulb internal logic handled visually, path continues from other side
      
      const afterBulbPath = `
        M ${bulbX - 10} ${bulbY + 5}
        H 100 
        V ${battAreaCenterY} 
        H ${leftBattX}
      `;

      // Visual Wires (Static + Flow)
      p.push(
        <path key="wire-main" d={`${mainLoopPath} ${afterSwitchPath} ${afterBulbPath}`} 
          fill="none" stroke={wireColor} strokeWidth={wireWidth} strokeLinecap="round" strokeLinejoin="round" />
      );

      // Dash overlay for animation
      if (isSwitchOn) {
        p.push(
          <path key="wire-flow" d={`${mainLoopPath} ${afterSwitchPath} ${afterBulbPath}`} 
            fill="none" stroke="#3b82f6" strokeWidth={2} strokeDasharray="10 10" 
            className="current-flow" style={{ animationDuration }} />
        );
      }

    } else {
      // PARALLEL LAYOUT
      const gap = 50;
      const startY = battAreaCenterY - ((batteryCount - 1) * gap) / 2;

      // Draw Rails
      const railTopY = startY - 30;
      const railBottomY = startY + (batteryCount - 1) * gap + 30;
      const railX = battAreaCenterX;

      // Top Rail (connects all +)
      // Bottom Rail (connects all -)
      // Actually let's do vertical batteries side-by-side or stacked?
      // Standard parallel diagram: Batteries stacked vertically, connected at ends.
      
      // Let's Stack Vertically for clarity
      for (let i = 0; i < batteryCount; i++) {
        const y = startY + i * gap;
        p.push(<g key={`batt-p-${i}`}>{renderBattery(railX, y)}</g>);
        
        // Wires from battery to rails
        // Right side (+) to Right Rail
        p.push(<path key={`w-r-${i}`} d={`M ${railX + 26} ${y} H ${railX + 60}`} stroke={wireColor} strokeWidth={wireWidth} />);
        // Left side (-) to Left Rail
        p.push(<path key={`w-l-${i}`} d={`M ${railX - 20} ${y} H ${railX - 60}`} stroke={wireColor} strokeWidth={wireWidth} />);
      }

      // Vertical Rails connecting the individual battery branches
      // Right Rail
      p.push(<path key="rail-r" d={`M ${railX + 60} ${startY} V ${startY + (batteryCount-1)*gap}`} stroke={wireColor} strokeWidth={wireWidth} />);
      // Left Rail
      p.push(<path key="rail-l" d={`M ${railX - 60} ${startY} V ${startY + (batteryCount-1)*gap}`} stroke={wireColor} strokeWidth={wireWidth} />);

      // Main Circuit Loop from center of rails
      const midY = startY + ((batteryCount - 1) * gap) / 2;
      
      // Path from Right Rail -> Switch
      const toSwitch = `M ${railX + 60} ${midY} H 500 V ${switchY} H ${switchX + 20}`;
      const fromSwitch = `M ${switchX - 20} ${switchY} H ${bulbX + 10} V ${bulbY + 5}`;
      const fromBulb = `M ${bulbX - 10} ${bulbY + 5} H 100 V ${midY} H ${railX - 60}`;

      p.push(<path key="main-loop" d={`${toSwitch} ${fromSwitch} ${fromBulb}`} stroke={wireColor} strokeWidth={wireWidth} fill="none" />);
      
      if (isSwitchOn) {
         p.push(
          <path key="flow-p" d={`${toSwitch} ${fromSwitch} ${fromBulb}`} 
            fill="none" stroke="#3b82f6" strokeWidth={2} strokeDasharray="10 10" 
            className="current-flow" style={{ animationDuration }} />
        );
      }
    }

    return p;
  }, [batteryCount, connectionType, isSwitchOn, wireColor, animationDuration]);

  return (
    <div className="w-full h-full flex items-center justify-center bg-white rounded-xl shadow-inner border border-slate-200 overflow-hidden relative">
       {/* Background Grid */}
       <div className="absolute inset-0 opacity-10 pointer-events-none" 
            style={{backgroundImage: 'radial-gradient(#94a3b8 1px, transparent 1px)', backgroundSize: '20px 20px'}}>
       </div>

      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="z-10">
        <defs>
          <radialGradient id="bulbGlow">
            <stop offset="0%" stopColor="gold" stopOpacity="1" />
            <stop offset="50%" stopColor="orange" stopOpacity="0.5" />
            <stop offset="100%" stopColor="transparent" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Draw Wires and Batteries */}
        {paths}

        {/* Draw Switch */}
        <g transform={`translate(${450}, ${300})`}>
          <circle cx="20" cy="0" r="5" fill="#64748b" />
          <circle cx="-20" cy="0" r="5" fill="#64748b" />
          {/* Switch Blade */}
          <line x1="20" y1="0" x2={isSwitchOn ? -20 : -10} y2={isSwitchOn ? 0 : -30} stroke="#475569" strokeWidth="4" strokeLinecap="round" 
                className="transition-all duration-300 ease-spring" />
          <text x="-5" y="30" textAnchor="middle" fontSize="12" fill="#64748b" className="select-none font-sans">
            {isSwitchOn ? '닫힘 (ON)' : '열림 (OFF)'}
          </text>
        </g>

        {/* Draw Bulb */}
        {renderBulb(300, 300)}

        {/* Labels */}
        <text x="300" y="50" textAnchor="middle" fontSize="14" fontWeight="bold" fill="#334155">전지 (1.5V)</text>
        <text x="300" y="360" textAnchor="middle" fontSize="14" fontWeight="bold" fill="#334155">전구 (저항 R)</text>
      </svg>
    </div>
  );
};
