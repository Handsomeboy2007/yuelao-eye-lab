import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from 'recharts';

export interface RadarDatum {
  short: string;
  score: number;
  max: number;
}

interface DimensionRadarProps {
  data: RadarDatum[];
  className?: string;
  dark?: boolean;
}

export function DimensionRadar({ data, className, dark = true }: DimensionRadarProps) {
  const chartData = data.map((item) => ({
    short: item.short,
    value: Math.round((item.score / item.max) * 1000) / 10,
    raw: `${item.score} / ${item.max}`,
  }));

  return (
    <div className={className} style={{ width: '100%', height: '100%', minWidth: 0 }}>
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        <RadarChart
          data={chartData}
          cx="50%"
          cy="50%"
          outerRadius="65%"
          margin={{ top: 18, right: 28, bottom: 18, left: 28 }}
        >
          <PolarGrid
            gridType="polygon"
            stroke={dark ? '#FFFFFF' : '#11110F'}
            strokeOpacity={dark ? 0.14 : 0.12}
          />
          <PolarAngleAxis
            dataKey="short"
            tickLine={false}
            axisLine={false}
            tick={{
              fill: dark ? '#C8C1B6' : '#55524C',
              fontSize: 11,
              fontFamily: 'Manrope, "PingFang SC", "Microsoft YaHei", sans-serif',
            }}
          />
          <PolarRadiusAxis
            domain={[0, 100]}
            tick={false}
            axisLine={false}
            tickCount={5}
            stroke="transparent"
          />
          <Radar
            name="维度完成度"
            dataKey="value"
            stroke="#DEC28C"
            strokeWidth={1.6}
            fill="#C5A368"
            fillOpacity={0.25}
            dot={{ r: 2.2, fill: '#E2C896', strokeWidth: 0 }}
            activeDot={false}
            isAnimationActive={false}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
