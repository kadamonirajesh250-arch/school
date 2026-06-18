import React, { useState } from "react";

// 1. Vertical Bar Chart (e.g. for Class Average marks by subject)
export const BarChart = ({ data, maxVal = 100, title }) => {
  const [hoveredIndex, setHoveredIndex] = useState(null);
  
  const width = 500;
  const height = 250;
  const paddingLeft = 40;
  const paddingBottom = 40;
  const paddingTop = 20;
  const paddingRight = 20;
  
  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;
  
  const barCount = data.length;
  const barSpacing = chartWidth / barCount;
  const barWidth = Math.max(12, barSpacing * 0.6);

  return (
    <div className="svg-chart-container">
      {title && <h4 className="chart-title">{title}</h4>}
      <svg viewBox={`0 0 ${width} ${height}`} width="100%" height="100%" style={{ overflow: "visible" }}>
        <defs>
          <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7C3AED" />
            <stop offset="100%" stopColor="#4F46E5" />
          </linearGradient>
          <linearGradient id="barHoverGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#A78BFA" />
            <stop offset="100%" stopColor="#6366F1" />
          </linearGradient>
        </defs>
        
        {/* Gridlines */}
        {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
          const y = paddingTop + chartHeight * (1 - ratio);
          const val = Math.round(maxVal * ratio);
          return (
            <g key={i}>
              <line 
                x1={paddingLeft} 
                y1={y} 
                x2={width - paddingRight} 
                y2={y} 
                stroke="var(--glass-border-color)" 
                strokeDasharray="4,4" 
              />
              <text 
                x={paddingLeft - 8} 
                y={y + 4} 
                textAnchor="end" 
                fontSize="10" 
                fill="var(--text-muted)"
              >
                {val}
              </text>
            </g>
          );
        })}

        {/* X Axis Line */}
        <line 
          x1={paddingLeft} 
          y1={paddingTop + chartHeight} 
          x2={width - paddingRight} 
          y2={paddingTop + chartHeight} 
          stroke="var(--glass-border-color)" 
          strokeWidth="1.5"
        />

        {/* Bars */}
        {data.map((item, idx) => {
          const valueRatio = Math.min(1, item.value / maxVal);
          const barHeight = chartHeight * valueRatio;
          const x = paddingLeft + (idx * barSpacing) + (barSpacing - barWidth) / 2;
          const y = paddingTop + chartHeight - barHeight;
          const isHovered = hoveredIndex === idx;

          return (
            <g 
              key={idx} 
              onMouseEnter={() => setHoveredIndex(idx)}
              onMouseLeave={() => setHoveredIndex(null)}
              style={{ cursor: "pointer" }}
            >
              {/* Animated hover card placeholder */}
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                rx={6}
                ry={6}
                fill={isHovered ? "url(#barHoverGradient)" : "url(#barGradient)"}
                style={{ transition: "all 0.3s ease" }}
              />
              
              {/* Text Value above active bar */}
              {(isHovered || barCount <= 8) && (
                <text
                  x={x + barWidth / 2}
                  y={y - 6}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="bold"
                  fill="var(--text-color)"
                  style={{ transition: "opacity 0.2s" }}
                >
                  {Math.round(item.value)}
                </text>
              )}

              {/* X label */}
              <text
                x={x + barWidth / 2}
                y={paddingTop + chartHeight + 18}
                textAnchor="middle"
                fontSize="10"
                fill="var(--text-muted)"
                transform={`rotate(0, ${x + barWidth / 2}, ${paddingTop + chartHeight + 18})`}
              >
                {item.label.length > 10 ? `${item.label.substring(0, 8)}..` : item.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

// 2. Line Area Chart (e.g. for fee collection or subject metrics)
export const LineChart = ({ data, maxVal = 100, title }) => {
  const [hoveredIndex, setHoveredIndex] = useState(null);

  const width = 500;
  const height = 250;
  const paddingLeft = 40;
  const paddingBottom = 40;
  const paddingTop = 25;
  const paddingRight = 20;

  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  const count = data.length;
  const stepX = count > 1 ? chartWidth / (count - 1) : chartWidth;

  // Generate path points
  const points = data.map((item, idx) => {
    const x = paddingLeft + idx * stepX;
    const y = paddingTop + chartHeight * (1 - (item.value / maxVal));
    return { x, y, label: item.label, value: item.value };
  });

  // SVG Path description for the line
  const linePathD = points.reduce((acc, p, idx) => {
    return acc + `${idx === 0 ? "M" : "L"} ${p.x} ${p.y} `;
  }, "");

  // SVG Path description for the filled gradient area underneath
  const areaPathD = points.length > 0 
    ? `${linePathD} L ${points[points.length - 1].x} ${paddingTop + chartHeight} L ${points[0].x} ${paddingTop + chartHeight} Z` 
    : "";

  return (
    <div className="svg-chart-container">
      {title && <h4 className="chart-title">{title}</h4>}
      <svg viewBox={`0 0 ${width} ${height}`} width="100%" height="100%" style={{ overflow: "visible" }}>
        <defs>
          <linearGradient id="lineAreaGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4F46E5" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#4F46E5" stopOpacity="0.0" />
          </linearGradient>
          <linearGradient id="lineColorGradient" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#4F46E5" />
            <stop offset="50%" stopColor="#7C3AED" />
            <stop offset="100%" stopColor="#EC4899" />
          </linearGradient>
        </defs>

        {/* Gridlines */}
        {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
          const y = paddingTop + chartHeight * (1 - ratio);
          const val = Math.round(maxVal * ratio);
          return (
            <g key={i}>
              <line 
                x1={paddingLeft} 
                y1={y} 
                x2={width - paddingRight} 
                y2={y} 
                stroke="var(--glass-border-color)" 
                strokeDasharray="4,4" 
              />
              <text 
                x={paddingLeft - 8} 
                y={y + 4} 
                textAnchor="end" 
                fontSize="10" 
                fill="var(--text-muted)"
              >
                {val}
              </text>
            </g>
          );
        })}

        {/* Area Path */}
        {areaPathD && <path d={areaPathD} fill="url(#lineAreaGradient)" />}

        {/* Line Path */}
        {linePathD && (
          <path 
            d={linePathD} 
            fill="none" 
            stroke="url(#lineColorGradient)" 
            strokeWidth="3" 
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Interactive Dots */}
        {points.map((p, idx) => {
          const isHovered = hoveredIndex === idx;
          return (
            <g 
              key={idx}
              onMouseEnter={() => setHoveredIndex(idx)}
              onMouseLeave={() => setHoveredIndex(null)}
              style={{ cursor: "pointer" }}
            >
              {/* Visual Helper vertical line on hover */}
              {isHovered && (
                <line
                  x1={p.x}
                  y1={paddingTop}
                  x2={p.x}
                  y2={paddingTop + chartHeight}
                  stroke="var(--primary-color)"
                  strokeOpacity="0.4"
                  strokeWidth="1.5"
                  strokeDasharray="3,3"
                />
              )}

              {/* outer ring */}
              <circle 
                cx={p.x} 
                cy={p.y} 
                r={isHovered ? 8 : 4} 
                fill={isHovered ? "#7C3AED" : "#4F46E5"} 
                stroke="var(--card-bg)" 
                strokeWidth="2" 
                style={{ transition: "all 0.2s ease" }}
              />
              
              {/* Hover Value Tooltip */}
              {isHovered && (
                <g>
                  <rect
                    x={p.x - 25}
                    y={p.y - 28}
                    width="50"
                    height="18"
                    rx="4"
                    fill="var(--primary-color)"
                    stroke="var(--card-bg)"
                    strokeWidth="1"
                  />
                  <text
                    x={p.x}
                    y={p.y - 16}
                    textAnchor="middle"
                    fill="#fff"
                    fontSize="9"
                    fontWeight="bold"
                  >
                    {Math.round(p.value)}
                  </text>
                </g>
              )}

              {/* X Axis labels */}
              {idx % (Math.ceil(count / 10) || 1) === 0 && (
                <text
                  x={p.x}
                  y={paddingTop + chartHeight + 18}
                  textAnchor="middle"
                  fontSize="9.5"
                  fill="var(--text-muted)"
                >
                  {p.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
};

// 3. Horizontal Bar Chart (e.g. for Top Performers in a class)
export const HorizontalBarChart = ({ data, maxVal = 100, title }) => {
  const [hoveredIndex, setHoveredIndex] = useState(null);

  const width = 500;
  const height = 180;
  const paddingLeft = 110; // Extra left padding for student names
  const paddingRight = 40;
  const paddingTop = 15;
  const paddingBottom = 15;

  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  const barCount = data.length;
  const barHeight = Math.min(22, (chartHeight / barCount) * 0.6);
  const rowSpacing = chartHeight / barCount;

  // Colors based on rank (1st: Gold/Orange, 2nd: Purple/Blue, 3rd: Indigo/Pink)
  const getGradients = (rank) => {
    if (rank === 1) return { start: "#F59E0B", end: "#D97706" }; // Gold
    if (rank === 2) return { start: "#7C3AED", end: "#4F46E5" }; // Violet/Indigo
    return { start: "#10B981", end: "#059669" }; // Emerald
  };

  return (
    <div className="svg-chart-container horizontal-chart">
      {title && <h4 className="chart-title">{title}</h4>}
      <svg viewBox={`0 0 ${width} ${height}`} width="100%" height="100%" style={{ overflow: "visible" }}>
        
        {/* Draw rows */}
        {data.map((item, idx) => {
          const rank = item.rank || (idx + 1);
          const colorSet = getGradients(rank);
          const valueRatio = Math.min(1, item.value / maxVal);
          const barWidth = chartWidth * valueRatio;
          
          const y = paddingTop + (idx * rowSpacing) + (rowSpacing - barHeight) / 2;
          const isHovered = hoveredIndex === idx;

          const gradId = `horizGrad_${rank}_${idx}`;

          return (
            <g 
              key={idx}
              onMouseEnter={() => setHoveredIndex(idx)}
              onMouseLeave={() => setHoveredIndex(null)}
              style={{ cursor: "pointer" }}
            >
              <defs>
                <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor={colorSet.start} />
                  <stop offset="100%" stopColor={colorSet.end} />
                </linearGradient>
              </defs>

              {/* Student Name */}
              <text
                x={paddingLeft - 12}
                y={y + barHeight / 2 + 4}
                textAnchor="end"
                fontSize="11.5"
                fontWeight={rank === 1 ? "bold" : "normal"}
                fill="var(--text-color)"
              >
                {item.label}
              </text>

              {/* Background grey bar for scale comparison */}
              <rect
                x={paddingLeft}
                y={y}
                width={chartWidth}
                height={barHeight}
                rx={barHeight / 2}
                fill="var(--glass-border-color)"
                opacity="0.2"
              />

              {/* Filled status bar */}
              <rect
                x={paddingLeft}
                y={y}
                width={isHovered ? Math.min(chartWidth, barWidth * 1.05) : barWidth}
                height={barHeight}
                rx={barHeight / 2}
                fill={`url(#${gradId})`}
                style={{ transition: "width 0.4s cubic-bezier(0.16, 1, 0.3, 1), fill 0.3s" }}
              />

              {/* Value Indicator Label */}
              <text
                x={paddingLeft + (isHovered ? Math.min(chartWidth, barWidth * 1.05) : barWidth) + 8}
                y={y + barHeight / 2 + 4}
                textAnchor="start"
                fontSize="10.5"
                fontWeight="bold"
                fill="var(--text-color)"
              >
                {item.value}%
              </text>

              {/* Rank Badge Indicator */}
              <circle
                cx={20}
                cy={y + barHeight / 2}
                r={9}
                fill={rank === 1 ? "#FEF3C7" : rank === 2 ? "#E0E7FF" : "#D1FAE5"}
              />
              <text
                x={20}
                y={y + barHeight / 2 + 3}
                textAnchor="middle"
                fontSize="9"
                fontWeight="bold"
                fill={rank === 1 ? "#D97706" : rank === 2 ? "#4F46E5" : "#059669"}
              >
                #{rank}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
