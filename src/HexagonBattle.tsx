import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import './style.css';

type Tool = {
  name: string;
  short: string;
  color: string;
  glow: string;
  rank: number;
  total: number;
  stats: [number, number, number, number, number, number];
  label: string;
};

const labels = ['理解', '代码', '多模态', '速度', '生态', '创造'];

const tools: Tool[] = [
  {
    name: 'ChatGPT',
    short: 'GPT',
    color: '#00f5d4',
    glow: '#7bfff0',
    rank: 1,
    total: 96,
    stats: [98, 94, 96, 90, 98, 96],
    label: '全能主控',
  },
  {
    name: 'Claude',
    short: 'CLD',
    color: '#ffb347',
    glow: '#ffe2a8',
    rank: 2,
    total: 93,
    stats: [97, 91, 88, 87, 92, 97],
    label: '长文思考',
  },
  {
    name: 'Gemini',
    short: 'GEM',
    color: '#69a7ff',
    glow: '#b6d2ff',
    rank: 3,
    total: 91,
    stats: [90, 87, 98, 91, 90, 88],
    label: '多模态突进',
  },
  {
    name: 'DeepSeek',
    short: 'DS',
    color: '#ff4d8d',
    glow: '#ffaad0',
    rank: 4,
    total: 89,
    stats: [88, 96, 78, 94, 82, 89],
    label: '推理爆发',
  },
  {
    name: 'Codex',
    short: 'CODEX',
    color: '#b7ff53',
    glow: '#e1ffb0',
    rank: 5,
    total: 88,
    stats: [84, 99, 76, 86, 91, 85],
    label: '代码战神',
  },
  {
    name: 'Grok',
    short: 'GRK',
    color: '#d98cff',
    glow: '#efc8ff',
    rank: 6,
    total: 85,
    stats: [86, 84, 82, 93, 78, 87],
    label: '实时火力',
  },
];

const battleStart = 52;
const battleStep = 24;
const battleExitStart = 26;
const battleEnd = 36;
const finaleStart = 218;

const clamp01 = (value: number) => Math.max(0, Math.min(1, value));

const hexPoints = (
  stats: Tool['stats'],
  cx: number,
  cy: number,
  radius: number,
  progress: number
) =>
  stats
    .map((stat, index) => {
      const angle = -Math.PI / 2 + (Math.PI * 2 * index) / stats.length;
      const r = radius * (stat / 100) * progress;
      return `${cx + Math.cos(angle) * r},${cy + Math.sin(angle) * r}`;
    })
    .join(' ');

const ringPoints = (cx: number, cy: number, radius: number) =>
  labels
    .map((_, index) => {
      const angle = -Math.PI / 2 + (Math.PI * 2 * index) / labels.length;
      return `${cx + Math.cos(angle) * radius},${cy + Math.sin(angle) * radius}`;
    })
    .join(' ');

const ToolRadar = ({
  tool,
  progress,
  pulse,
}: {
  tool: Tool;
  progress: number;
  pulse: number;
}) => {
  const cx = 330;
  const cy = 330;
  const radius = 248;

  return (
    <svg className="radar" viewBox="0 0 660 660">
      <defs>
        <radialGradient id={`fill-${tool.short}`}>
          <stop offset="0%" stopColor={tool.glow} stopOpacity="0.75" />
          <stop offset="100%" stopColor={tool.color} stopOpacity="0.12" />
        </radialGradient>
        <filter id={`glow-${tool.short}`} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="8" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {[1, 0.8, 0.6, 0.4, 0.2].map((level) => (
        <polygon
          key={level}
          points={ringPoints(cx, cy, radius * level)}
          className="radar-ring"
          style={{opacity: 0.1 + level * 0.2}}
        />
      ))}
      {labels.map((label, index) => {
        const angle = -Math.PI / 2 + (Math.PI * 2 * index) / labels.length;
        const x = cx + Math.cos(angle) * (radius + 48);
        const y = cy + Math.sin(angle) * (radius + 48);
        return (
          <g key={label}>
            <line
              x1={cx}
              y1={cy}
              x2={cx + Math.cos(angle) * radius}
              y2={cy + Math.sin(angle) * radius}
              className="radar-axis"
            />
            <text x={x} y={y} className="radar-label" textAnchor="middle">
              {label}
            </text>
          </g>
        );
      })}
      <polygon
        points={hexPoints(tool.stats, cx, cy, radius, progress)}
        fill={`url(#fill-${tool.short})`}
        stroke={tool.color}
        strokeWidth={8 + pulse * 4}
        filter={`url(#glow-${tool.short})`}
      />
      {tool.stats.map((stat, index) => {
        const angle = -Math.PI / 2 + (Math.PI * 2 * index) / tool.stats.length;
        const r = radius * (stat / 100) * progress;
        return (
          <circle
            key={`${tool.short}-${index}`}
            cx={cx + Math.cos(angle) * r}
            cy={cy + Math.sin(angle) * r}
            r={8 + pulse * 5}
            fill={tool.glow}
          />
        );
      })}
    </svg>
  );
};

const Background = () => {
  const frame = useCurrentFrame();
  const scan = (frame * 9) % 1080;
  const drift = Math.sin(frame / 22) * 18;

  return (
    <AbsoluteFill className="bg">
      <div className="grid" style={{transform: `translateY(${(frame % 30) * -1}px)`}} />
      <div className="vignette" />
      <div className="scanline" style={{top: scan}} />
      <div className="core core-a" style={{transform: `translate(${drift}px, ${-drift}px)`}} />
      <div className="core core-b" style={{transform: `translate(${-drift}px, ${drift}px)`}} />
      {Array.from({length: 24}).map((_, index) => (
        <div
          key={index}
          className="particle"
          style={{
            left: `${(index * 83 + frame * (2 + (index % 4))) % 1920}px`,
            top: `${120 + ((index * 47 + frame * (index % 5)) % 820)}px`,
            opacity: 0.18 + (index % 5) * 0.08,
          }}
        />
      ))}
    </AbsoluteFill>
  );
};

const TitleBurst = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enter = spring({frame, fps, config: {damping: 100, stiffness: 180}});
  const out = interpolate(frame, [42, 58], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.in(Easing.quad),
  });
  const slam = interpolate(frame, [0, 10, 25], [1.18, 0.92, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const flash = interpolate(frame, [0, 8, 18, 32], [0, 1, 0.15, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const glitch = Math.sin(frame * 1.7) * (1 - clamp01(frame / 52)) * 18;

  return (
    <AbsoluteFill className="title-scene">
      <div className="flash" style={{opacity: flash}} />
      <div
        className="title-stack"
        style={{
          opacity: clamp01(enter * 1.2) * out,
          transform: `translateX(${glitch}px) scale(${slam})`,
        }}
      >
        <div className="kicker">AI TOOL BATTLE 2026</div>
        <div className="headline">这些AI工具</div>
        <div className="headline hot">谁才是真正的六边形战士?</div>
        <div className="subtitle">ChatGPT / Claude / Gemini / DeepSeek / Codex / Grok</div>
      </div>
      <div className="versus" style={{opacity: out}}>
        VS
      </div>
    </AbsoluteFill>
  );
};

const BattleCard = ({tool, index}: {tool: Tool; index: number}) => {
  const frame = useCurrentFrame();
  const local = frame - battleStart - index * battleStep;
  const active = local >= 0 && local < battleEnd;
  const enter = spring({
    frame: Math.max(0, local),
    fps: 30,
    config: {damping: 120, stiffness: 240},
  });
  const exit = interpolate(local, [battleExitStart, battleEnd], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.in(Easing.quad),
  });
  const progress = clamp01(enter * exit);
  const pulse = (Math.sin(frame / 2 + index) + 1) / 2;
  const score = Math.round(
    interpolate(progress, [0, 1], [Math.max(52, tool.total - 34), tool.total], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );

  if (!active && progress <= 0) {
    return null;
  }

  return (
    <AbsoluteFill
      className="battle-card"
      style={{
        opacity: progress,
        transform: `translateX(${(1 - progress) * 180}px) scale(${0.92 + progress * 0.08})`,
      }}
    >
      <div className="rank-chip" style={{borderColor: tool.color, color: tool.glow}}>
        RANK 0{tool.rank}
      </div>
      <div className="tool-copy">
        <div className="tool-short" style={{color: tool.color}}>
          {tool.short}
        </div>
        <div className="tool-name">{tool.name}</div>
        <div className="tool-label">{tool.label}</div>
      </div>
      <div className="radar-wrap">
        <ToolRadar tool={tool} progress={progress} pulse={pulse} />
      </div>
      <div className="score-panel">
        <div className="score-label">COMBAT SCORE</div>
        <div className="score" style={{color: tool.glow}}>
          {score}
        </div>
        <div className="bar-list">
          {labels.map((label, statIndex) => {
            const value = Math.round(tool.stats[statIndex] * progress);
            return (
              <div className="metric" key={label}>
                <div className="metric-top">
                  <span>{label}</span>
                  <b>{value}</b>
                </div>
                <div className="metric-track">
                  <div
                    className="metric-fill"
                    style={{
                      width: `${tool.stats[statIndex] * progress}%`,
                      background: `linear-gradient(90deg, ${tool.color}, ${tool.glow})`,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const RankingFinal = () => {
  const frame = useCurrentFrame();
  const local = frame - finaleStart;
  const reveal = spring({frame: Math.max(0, local), fps: 30, config: {damping: 120}});
  const winnerPulse = (Math.sin(frame / 3) + 1) / 2;

  return (
    <AbsoluteFill className="finale" style={{opacity: clamp01(reveal)}}>
      <div className="final-title">六边形综合战力榜</div>
      <div className="final-subtitle">能力维度：理解 / 代码 / 多模态 / 速度 / 生态 / 创造</div>
      <div className="leaderboard">
        {tools.map((tool, index) => {
          const rowProgress = spring({
            frame: Math.max(0, local - index * 7),
            fps: 30,
            config: {damping: 120},
          });
          const score = Math.round(interpolate(rowProgress, [0, 1], [0, tool.total]));
          return (
            <div
              className="leader-row"
              key={tool.name}
              style={{
                opacity: rowProgress,
                transform: `translateX(${(1 - rowProgress) * -120}px)`,
                borderColor: index === 0 ? tool.glow : 'rgba(255,255,255,0.14)',
                boxShadow:
                  index === 0
                    ? `0 0 ${32 + winnerPulse * 26}px rgba(0,245,212,0.45)`
                    : 'none',
              }}
            >
              <div className="leader-rank">0{tool.rank}</div>
              <div className="leader-name" style={{color: tool.color}}>
                {tool.name}
              </div>
              <div className="leader-tag">{tool.label}</div>
              <div className="leader-bar">
                <div
                  className="leader-fill"
                  style={{
                    width: `${tool.total * rowProgress}%`,
                    background: `linear-gradient(90deg, ${tool.color}, ${tool.glow})`,
                  }}
                />
              </div>
              <div className="leader-score">{score}</div>
            </div>
          );
        })}
      </div>
      <div className="final-callout">真正的答案：看场景，也看你的打法</div>
    </AbsoluteFill>
  );
};

const BeatOverlay = () => {
  const frame = useCurrentFrame();
  const beat = frame % 15 === 0 ? 1 : interpolate(frame % 15, [0, 15], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const cut = [48, 76, 100, 124, 148, 172, 196, finaleStart].includes(frame) ? 1 : 0;

  return (
    <AbsoluteFill className="beat-layer">
      <div className="beat-border" style={{opacity: beat * 0.35}} />
      <div className="cut-flash" style={{opacity: cut}} />
      <div
        className="hud-time"
        style={{
          transform: `translateX(${Math.sin(frame / 5) * 4}px)`,
        }}
      >
        T+{(frame / 30).toFixed(2)} / 10.00
      </div>
    </AbsoluteFill>
  );
};

export const HexagonBattle = () => {
  return (
    <AbsoluteFill>
      <Background />
      <TitleBurst />
      {tools.map((tool, index) => (
        <BattleCard key={tool.name} tool={tool} index={index} />
      ))}
      <RankingFinal />
      <BeatOverlay />
    </AbsoluteFill>
  );
};
