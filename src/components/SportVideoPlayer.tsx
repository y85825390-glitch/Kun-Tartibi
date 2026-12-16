import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { PoseShapeId, SportWorkoutRoutine } from '../data/sportWorkouts';

interface SportVideoPlayerProps {
  routine: SportWorkoutRoutine;
  onCompleteWorkout: (minutesEarned: number, workoutTitle: string) => void;
}

interface JointCoords {
  head: [number, number];
  neck: [number, number];
  hip: [number, number];
  lShoulder: [number, number];
  lElbow: [number, number];
  lHand: [number, number];
  rShoulder: [number, number];
  rElbow: [number, number];
  rHand: [number, number];
  lKnee: [number, number];
  lFoot: [number, number];
  rKnee: [number, number];
  rFoot: [number, number];
  barY?: number;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpPt(p1: [number, number], p2: [number, number], t: number): [number, number] {
  return [lerp(p1[0], p2[0], t), lerp(p1[1], p2[1], t)];
}

function getAnimatedPose(pose: PoseShapeId, phase: number): JointCoords {
  // phase oscillates 0..1 smoothly via sine wave
  const s = (Math.sin(phase) + 1) / 2;

  switch (pose) {
    case 'hang': {
      const sway = Math.sin(phase) * 5;
      return {
        barY: 44,
        head: [160 + sway, 98],
        neck: [160 + sway, 114],
        hip: [160 + sway * 1.2, 168],
        lShoulder: [144 + sway, 118],
        lElbow: [138, 82],
        lHand: [136, 44],
        rShoulder: [176 + sway, 118],
        rElbow: [182, 82],
        rHand: [184, 44],
        lKnee: [152 + sway * 1.4, 212],
        lFoot: [150 + sway * 1.5, 252],
        rKnee: [168 + sway * 1.4, 212],
        rFoot: [170 + sway * 1.5, 252],
      };
    }
    case 'pullup': {
      const lift = s * 46;
      return {
        barY: 44,
        head: [160, 98 - lift],
        neck: [160, 114 - lift],
        hip: [160, 168 - lift],
        lShoulder: [142, 118 - lift],
        lElbow: [lerp(136, 116, s), lerp(82, 92, s)],
        lHand: [130, 44],
        rShoulder: [178, 118 - lift],
        rElbow: [lerp(184, 204, s), lerp(82, 92, s)],
        rHand: [190, 44],
        lKnee: [152, 212 - lift],
        lFoot: [150, 248 - lift],
        rKnee: [168, 212 - lift],
        rFoot: [170, 248 - lift],
      };
    }
    case 'leg_raise': {
      return {
        barY: 44,
        head: [160, 96],
        neck: [160, 112],
        hip: [160, 164],
        lShoulder: [144, 116],
        lElbow: [138, 80],
        lHand: [136, 44],
        rShoulder: [176, 116],
        rElbow: [182, 80],
        rHand: [184, 44],
        lKnee: lerpPt([152, 210], [192, 146], s),
        lFoot: lerpPt([150, 252], [202, 182], s),
        rKnee: lerpPt([168, 210], [196, 152], s),
        rFoot: lerpPt([170, 252], [206, 188], s),
      };
    }
    case 'pushup': {
      const drop = s * 28;
      return {
        head: [236, 178 + drop],
        neck: [218, 186 + drop],
        hip: [154, 198 + drop * 0.5],
        lShoulder: [214, 190 + drop],
        lElbow: [210, lerp(218, 212, s) + drop * 0.3],
        lHand: [220, 246],
        rShoulder: [220, 194 + drop],
        rElbow: [224, lerp(220, 214, s) + drop * 0.3],
        rHand: [232, 246],
        lKnee: [116, 222],
        lFoot: [82, 246],
        rKnee: [116, 224],
        rFoot: [84, 246],
      };
    }
    case 'squat': {
      const down = s * 42;
      return {
        head: [160, 82 + down],
        neck: [160, 100 + down],
        hip: [lerp(160, 148, s), 160 + down],
        lShoulder: [146, 104 + down],
        lElbow: lerpPt([142, 140], [176, 128 + down], s),
        lHand: lerpPt([140, 172], [206, 126 + down], s),
        rShoulder: [174, 104 + down],
        rElbow: lerpPt([178, 140], [186, 132 + down], s),
        rHand: lerpPt([180, 172], [212, 130 + down], s),
        lKnee: lerpPt([150, 204], [178, 202], s),
        lFoot: [144, 248],
        rKnee: lerpPt([170, 204], [186, 206], s),
        rFoot: [178, 248],
      };
    }
    case 'plank': {
      const breath = Math.sin(phase) * 2;
      return {
        head: [234, 184 + breath],
        neck: [218, 190 + breath],
        hip: [152, 196],
        lShoulder: [216, 194 + breath],
        lElbow: [216, 224],
        lHand: [234, 244],
        rShoulder: [220, 196 + breath],
        rElbow: [222, 226],
        rHand: [240, 244],
        lKnee: [116, 220],
        lFoot: [84, 246],
        rKnee: [118, 222],
        rFoot: [88, 246],
      };
    }
    case 'lunge': {
      const sink = s * 20;
      return {
        head: [160, 74 + sink],
        neck: [160, 94 + sink],
        hip: [160, 154 + sink],
        lShoulder: [146, 98 + sink],
        lElbow: [148, 66 + sink * 0.5],
        lHand: [152, 34 + sink * 0.4],
        rShoulder: [174, 98 + sink],
        rElbow: [172, 66 + sink * 0.5],
        rHand: [168, 34 + sink * 0.4],
        lKnee: [198, 194 + sink * 0.5],
        lFoot: [204, 246],
        rKnee: [122, 224 + sink * 0.5],
        rFoot: [96, 246],
      };
    }
    case 'bow_stretch': {
      const arch = s * 22;
      return {
        head: [214, 182 - arch],
        neck: [198, 196 - arch * 0.7],
        hip: [146, 232],
        lShoulder: [194, 202 - arch * 0.6],
        lElbow: [162, 194 - arch * 0.5],
        lHand: [128, 174 - arch * 0.8],
        rShoulder: [198, 206 - arch * 0.6],
        rElbow: [166, 198 - arch * 0.5],
        rHand: [130, 178 - arch * 0.8],
        lKnee: [106, 228],
        lFoot: [126, 172 - arch * 0.8],
        rKnee: [110, 232],
        rFoot: [130, 176 - arch * 0.8],
      };
    }
    case 'cat_cow': {
      const curve = lerp(-18, 16, s);
      return {
        head: [222, 178 + curve * 0.3],
        neck: [204, 180 + curve * 0.5],
        hip: [126, 182 + curve * 0.4],
        lShoulder: [202, 184],
        lElbow: [202, 214],
        lHand: [202, 246],
        rShoulder: [210, 186],
        rElbow: [210, 216],
        rHand: [210, 246],
        lKnee: [124, 242],
        lFoot: [96, 246],
        rKnee: [132, 244],
        rFoot: [104, 246],
      };
    }
    case 'side_reach': {
      const lean = Math.sin(phase) * 28;
      return {
        head: [160 + lean * 0.7, 134],
        neck: [160 + lean * 0.5, 154],
        hip: [160, 224],
        lShoulder: [142 + lean * 0.5, 158],
        lElbow: [112, 194],
        lHand: [94, 238],
        rShoulder: [178 + lean * 0.5, 158],
        rElbow: [194 + lean, 114],
        rHand: [176 + lean * 1.1, 78],
        lKnee: [126, 236],
        lFoot: [152, 244],
        rKnee: [194, 236],
        rFoot: [168, 244],
      };
    }
    case 'jumping_jack': {
      return {
        head: [160, 82 - s * 14],
        neck: [160, 100 - s * 14],
        hip: [160, 160 - s * 14],
        lShoulder: [144, 106 - s * 14],
        lElbow: lerpPt([134, 138], [116, 76], s),
        lHand: lerpPt([130, 174], [140, 44], s),
        rShoulder: [176, 106 - s * 14],
        rElbow: lerpPt([186, 138], [204, 76], s),
        rHand: lerpPt([190, 174], [180, 44], s),
        lKnee: lerpPt([152, 206], [134, 196], s),
        lFoot: lerpPt([150, 248], [118, 238], s),
        rKnee: lerpPt([168, 206], [186, 196], s),
        rFoot: lerpPt([170, 248], [202, 238], s),
      };
    }
    case 'diamond_pushup': {
      const drop = s * 28;
      return {
        head: [236, 176 + drop],
        neck: [218, 184 + drop],
        hip: [152, 196 + drop * 0.5],
        lShoulder: [214, 188 + drop],
        lElbow: [204, lerp(214, 204, s) + drop * 0.3],
        lHand: [224, 246],
        rShoulder: [218, 192 + drop],
        rElbow: [230, lerp(216, 206, s) + drop * 0.3],
        rHand: [228, 246],
        lKnee: [116, 222],
        lFoot: [82, 246],
        rKnee: [116, 224],
        rFoot: [84, 246],
      };
    }
    case 'crunch': {
      const curl = s * 32;
      return {
        head: [204 - curl * 0.7, 228 - curl * 1.1],
        neck: [192 - curl * 0.5, 234 - curl * 0.8],
        hip: [148, 242],
        lShoulder: [190 - curl * 0.4, 236 - curl * 0.7],
        lElbow: [172 - curl * 0.2, 214 - curl * 0.8],
        lHand: [194 - curl * 0.6, 220 - curl * 1.0],
        rShoulder: [194 - curl * 0.4, 238 - curl * 0.7],
        rElbow: [176 - curl * 0.2, 216 - curl * 0.8],
        rHand: [198 - curl * 0.6, 222 - curl * 1.0],
        lKnee: [110, 204],
        lFoot: [76, 244],
        rKnee: [116, 206],
        rFoot: [82, 244],
      };
    }
    case 'superman_back': {
      const lift = s * 24;
      return {
        head: [232, 226 - lift],
        neck: [214, 232 - lift * 0.8],
        hip: [152, 242],
        lShoulder: [210, 234 - lift * 0.7],
        lElbow: [242, 228 - lift * 1.1],
        lHand: [272, 222 - lift * 1.3],
        rShoulder: [214, 236 - lift * 0.7],
        rElbow: [246, 230 - lift * 1.1],
        rHand: [276, 224 - lift * 1.3],
        lKnee: [112, 240 - lift * 0.5],
        lFoot: [72, 236 - lift * 1.1],
        rKnee: [116, 242 - lift * 0.5],
        rFoot: [76, 238 - lift * 1.1],
      };
    }
    case 'high_knee': {
      const alt = Math.sin(phase);
      const lUp = Math.max(0, alt);
      const rUp = Math.max(0, -alt);
      return {
        head: [160, 78],
        neck: [160, 96],
        hip: [160, 156],
        lShoulder: [144, 102],
        lElbow: lerpPt([132, 134], [134, 120], rUp),
        lHand: lerpPt([134, 166], [156, 118], rUp),
        rShoulder: [176, 102],
        rElbow: lerpPt([188, 134], [186, 120], lUp),
        rHand: lerpPt([186, 166], [164, 118], lUp),
        lKnee: lerpPt([150, 204], [148, 154], lUp),
        lFoot: lerpPt([150, 248], [146, 194], lUp),
        rKnee: lerpPt([170, 204], [172, 154], rUp),
        rFoot: lerpPt([170, 248], [174, 194], rUp),
      };
    }
    case 'calf_raise': {
      const rise = s * 16;
      return {
        head: [160, 78 - rise],
        neck: [160, 96 - rise],
        hip: [160, 156 - rise],
        lShoulder: [144, 102 - rise],
        lElbow: [138, 136 - rise],
        lHand: [138, 168 - rise],
        rShoulder: [176, 102 - rise],
        rElbow: [182, 136 - rise],
        rHand: [182, 168 - rise],
        lKnee: [152, 202 - rise],
        lFoot: [150, 248 - rise * 0.45],
        rKnee: [168, 202 - rise],
        rFoot: [170, 248 - rise * 0.45],
      };
    }
    case 'wall_sit': {
      const hold = Math.sin(phase) * 2;
      return {
        head: [122, 110 + hold],
        neck: [122, 128 + hold],
        hip: [124, 188 + hold],
        lShoulder: [122, 134 + hold],
        lElbow: [144, 158 + hold],
        lHand: [172, 160 + hold],
        rShoulder: [126, 136 + hold],
        rElbow: [148, 160 + hold],
        rHand: [176, 162 + hold],
        lKnee: [178, 190 + hold],
        lFoot: [180, 246],
        rKnee: [184, 192 + hold],
        rFoot: [186, 246],
      };
    }
    case 'neck_shoulder': {
      const tilt = Math.sin(phase) * 9;
      const roll = Math.cos(phase) * 6;
      return {
        head: [160 + tilt, 96 + Math.abs(tilt) * 0.3],
        neck: [160, 116],
        hip: [160, 182],
        lShoulder: [140, 122 + roll],
        lElbow: [128, 158 + roll],
        lHand: [136, 190],
        rShoulder: [180, 122 - roll],
        rElbow: [192, 158 - roll],
        rHand: [184, 190],
        lKnee: [150, 218],
        lFoot: [148, 248],
        rKnee: [170, 218],
        rFoot: [172, 248],
      };
    }
    case 'breath_sit':
    default: {
      const lift = s * 10;
      return {
        head: [160, 134 - lift * 0.3],
        neck: [160, 154 - lift * 0.2],
        hip: [160, 224],
        lShoulder: [140, 158],
        lElbow: [124, 196],
        lHand: [120, 226 - lift],
        rShoulder: [180, 158],
        rElbow: [196, 196],
        rHand: [200, 226 - lift],
        lKnee: [118, 238],
        lFoot: [154, 244],
        rKnee: [202, 238],
        rFoot: [166, 244],
      };
    }
  }
}

function drawAthleteFigure(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  pose: PoseShapeId,
  phase: number,
) {
  ctx.clearRect(0, 0, w, h);

  // Bright studio stage matching the clean white workout card reference
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, w, h);

  // Subtle floor mat line
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(42, 254);
  ctx.lineTo(w - 42, 254);
  ctx.stroke();

  const coords = getAnimatedPose(pose, phase);

  // Draw pullup bar if needed
  if (coords.barY !== undefined) {
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(64, coords.barY);
    ctx.lineTo(w - 64, coords.barY);
    ctx.stroke();
  }

  const drawLimb = (
    p1: [number, number],
    p2: [number, number],
    color: string,
    width: number,
  ) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(p1[0], p1[1]);
    ctx.lineTo(p2[0], p2[1]);
    ctx.stroke();
  };

  // Legs (dark slate athletic pants)
  drawLimb(coords.hip, coords.lKnee, '#1e293b', 11);
  drawLimb(coords.lKnee, coords.lFoot, '#1e293b', 9);
  drawLimb(coords.hip, coords.rKnee, '#334155', 11);
  drawLimb(coords.rKnee, coords.rFoot, '#334155', 9);

  // Torso (emerald athletic shirt)
  drawLimb(coords.neck, coords.hip, '#059669', 16);

  // Arms
  drawLimb(coords.lShoulder, coords.lElbow, '#047857', 9);
  drawLimb(coords.lElbow, coords.lHand, '#0f766e', 8);
  drawLimb(coords.rShoulder, coords.rElbow, '#10b981', 9);
  drawLimb(coords.rElbow, coords.rHand, '#0d9488', 8);

  // Head
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(coords.head[0], coords.head[1], 14, 0, Math.PI * 2);
  ctx.fill();

  // Joint accents for clear form readability
  ctx.fillStyle = '#34d399';
  for (const pt of [coords.lHand, coords.rHand]) {
    ctx.beginPath();
    ctx.arc(pt[0], pt[1], 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function SportVideoPlayer({ routine, onCompleteWorkout }: SportVideoPlayerProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedInStep, setElapsedInStep] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [completedDone, setCompletedDone] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const phaseRef = useRef(0);

  const currentStep = routine.steps[stepIdx] ?? routine.steps[0];

  const totalRoutineSeconds = useMemo(
    () => routine.steps.reduce((acc, s) => acc + s.durationSec, 0),
    [routine],
  );

  const elapsedTotalSeconds = useMemo(() => {
    const prevSec = routine.steps
      .slice(0, stepIdx)
      .reduce((acc, s) => acc + s.durationSec, 0);
    return prevSec + elapsedInStep;
  }, [routine, stepIdx, elapsedInStep]);

  const remainingTotal = Math.max(0, totalRoutineSeconds - elapsedTotalSeconds);
  const remainingMin = String(Math.floor(remainingTotal / 60)).padStart(2, '0');
  const remainingSec = String(remainingTotal % 60).padStart(2, '0');

  const playBeep = (freq = 660) => {
    if (!soundEnabled || typeof window === 'undefined') return;
    try {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.2);
    } catch {
      // ignore audio restrictions
    }
  };

  // Reset when switching routine
  useEffect(() => {
    setStepIdx(0);
    setElapsedInStep(0);
    setIsPlaying(false);
    setCompletedDone(false);
  }, [routine.id]);

  // Animate canvas figure smoothly
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      if (isPlaying) {
        phaseRef.current += dt * 3.1;
      } else {
        phaseRef.current += dt * 0.65;
      }
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          drawAthleteFigure(ctx, canvas.width, canvas.height, currentStep.pose, phaseRef.current);
        }
      }
      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);
    return () => window.cancelAnimationFrame(rafId);
  }, [currentStep.pose, isPlaying]);

  // Step timer
  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      setElapsedInStep((prev) => {
        if (prev + 1 >= currentStep.durationSec) {
          if (stepIdx < routine.steps.length - 1) {
            playBeep(780);
            setStepIdx((i) => i + 1);
            return 0;
          }
          playBeep(920);
          setIsPlaying(false);
          setCompletedDone(true);
          return currentStep.durationSec;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, stepIdx, currentStep.durationSec, routine.steps.length]);

  const stepRemaining = Math.max(0, currentStep.durationSec - elapsedInStep);
  const overallPct = Math.min(
    100,
    Math.round((elapsedTotalSeconds / Math.max(1, totalRoutineSeconds)) * 100),
  );

  return (
    <div className="rounded-2xl border border-[var(--border-highlight)] bg-[var(--bg-surface)] overflow-hidden">
      {/* Player Top Bar */}
      <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-highlight)] px-5 py-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-semibold text-[var(--accent-text)]">
            Video darslik · {routine.difficulty} · {routine.steps.length} ta mashq
          </div>
          <h2 className="text-lg font-bold text-[var(--text-primary)]">{routine.title}</h2>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-mono font-bold tabular-nums">
            {remainingMin}:{remainingSec}
          </span>
          <button
            type="button"
            onClick={() => setSoundEnabled((s) => !s)}
            aria-label={soundEnabled ? "Ovozni o'chirish" : 'Ovozni yoqish'}
            className="w-9 h-9 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center justify-center text-[var(--text-primary)]"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Main Video Stage + Current Step Guide */}
      <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-6 relative rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-inner">
          <canvas
            ref={canvasRef}
            width={320}
            height={280}
            data-testid="sport-video-canvas"
            className="w-full max-w-[360px] mx-auto block"
          />
          <div className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-slate-900/85 text-white text-xs font-semibold">
            {stepIdx + 1}/{routine.steps.length}-mashq
          </div>
          <div className="absolute bottom-3 right-3 px-3 py-1 rounded-lg bg-slate-900/85 text-white text-sm font-mono font-bold tabular-nums">
            00:{String(stepRemaining).padStart(2, '0')}
          </div>
        </div>

        <div className="lg:col-span-6 space-y-4">
          <div className="space-y-1.5">
            <span className="inline-block text-xs font-semibold text-[var(--accent-text)] bg-[var(--bg-highlight)] px-2.5 py-1 rounded-lg">
              {currentStep.targetMuscles} · {currentStep.repsLabel}
            </span>
            <h3 className="text-xl font-bold text-[var(--text-primary)]">{currentStep.name}</h3>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              {currentStep.instruction}
            </p>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-[var(--text-muted)] font-mono tabular-nums">
              <span>Umumiy mashg'ulot jarayoni</span>
              <span>{overallPct}%</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-[var(--bg-surface-muted)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
                style={{ width: `${overallPct}%` }}
              />
            </div>
          </div>

          {/* Controls */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => {
                setIsPlaying((p) => {
                  if (!p) playBeep(600);
                  return !p;
                });
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] transition-colors"
            >
              {isPlaying ? (
                <>
                  <Pause className="w-4 h-4" />
                  <span>Pauza</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  <span>{elapsedTotalSeconds > 0 ? 'Davom etish' : 'Mashqni boshlash'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              disabled={stepIdx <= 0}
              onClick={() => {
                setStepIdx((i) => Math.max(0, i - 1));
                setElapsedInStep(0);
              }}
              aria-label="Oldingi mashq"
              className="p-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] disabled:opacity-40"
            >
              <SkipBack className="w-4 h-4" />
            </button>

            <button
              type="button"
              disabled={stepIdx >= routine.steps.length - 1}
              onClick={() => {
                setStepIdx((i) => Math.min(routine.steps.length - 1, i + 1));
                setElapsedInStep(0);
              }}
              aria-label="Keyingi mashq"
              className="p-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] disabled:opacity-40"
            >
              <SkipForward className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setStepIdx(0);
                setElapsedInStep(0);
                setCompletedDone(false);
              }}
              aria-label="Qaytadan boshlash"
              className="p-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                setCompletedDone(true);
                onCompleteWorkout(routine.totalMinutesRounded, routine.title);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold bg-[var(--bg-highlight)] border border-[var(--border-highlight)] text-[var(--accent-text)] hover:opacity-90"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Yakunlash (+{routine.totalMinutesRounded} daq)</span>
            </button>
          </div>

          {completedDone && (
            <div className="rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/35 px-4 py-2.5 text-xs font-medium text-emerald-800 dark:text-emerald-200">
              Barakalla! Mashq vaqti kundalik sport hisobotingizga qo'shildi.
            </div>
          )}
        </div>
      </div>

      {/* Multi-Pose Sequence Strip (like reference thumbnail) */}
      <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
        <div className="text-xs font-semibold text-[var(--text-secondary)] mb-3">
          Mashqlar ketma-ketligi (istalgan bosqichga o'tish uchun bosing):
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {routine.steps.map((step, idx) => {
            const active = idx === stepIdx;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => {
                  setStepIdx(idx);
                  setElapsedInStep(0);
                }}
                className={`text-left rounded-xl border p-3 transition-colors ${
                  active
                    ? 'bg-[var(--bg-highlight)] border-[var(--border-highlight)] text-[var(--accent-text)]'
                    : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--accent)]'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span>{idx + 1}-holat</span>
                  <span>{step.durationSec}s</span>
                </div>
                <div className="text-xs font-semibold text-[var(--text-primary)] truncate mt-1">
                  {step.name}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
