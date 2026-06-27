import React from "react";
import {
  Chart as ChartJS,
  TimeScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Line } from "react-chartjs-2";
import { Price } from "../interfaces/dto/Price";
import "chartjs-adapter-date-fns";

ChartJS.register(
  TimeScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface PriceLineChartProps {
  prices: Price[];
  isDark?: boolean;
}

const roundToMinute = (timestamp: number): number =>
  Math.round(timestamp / 60) * 60;

const PriceLineChart: React.FC<PriceLineChartProps> = ({
  prices,
  isDark = true,
}) => {
  const gridColor = isDark
    ? "rgba(255, 255, 255, 0.04)"
    : "rgba(0, 0, 0, 0.055)";
  const textColor = isDark ? "#3d4a60" : "#94a3b8";
  const lineColor = isDark ? "#3b82f6" : "#2563eb";
  const bgColor = isDark
    ? "rgba(59, 130, 246, 0.12)"
    : "rgba(37, 99, 235, 0.07)";
  const tooltipBg = isDark
    ? "rgba(13, 17, 28, 0.96)"
    : "rgba(255, 255, 255, 0.96)";
  const tooltipTitle = isDark ? "#e2e8f0" : "#0f172a";
  const tooltipBody = isDark ? "#8892a4" : "#475569";
  const tooltipBorder = isDark
    ? "rgba(255,255,255,0.09)"
    : "rgba(0,0,0,0.09)";

  const closePrices = prices.map((p) => p.Close);
  const minPrice = closePrices.length > 0 ? Math.min(...closePrices) : 0;
  const maxPrice = closePrices.length > 0 ? Math.max(...closePrices) : 0;
  const padding = (maxPrice - minPrice) * 0.12 || 1;

  const data = {
    labels: prices.map((p) => roundToMinute(p.Timestamp)),
    datasets: [
      {
        label: "Close Price",
        data: closePrices,
        fill: true,
        backgroundColor: bgColor,
        borderColor: lineColor,
        borderWidth: 2.5,
        pointRadius: 0,
        pointHoverRadius: 5,
        pointHoverBackgroundColor: lineColor,
        tension: 0.4,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: "index" as const, intersect: false },
    plugins: {
      legend: { display: false },
      title: { display: false },
      tooltip: {
        backgroundColor: tooltipBg,
        titleColor: tooltipTitle,
        bodyColor: tooltipBody,
        borderColor: tooltipBorder,
        borderWidth: 1,
        padding: 10,
        cornerRadius: 10,
        titleFont: { family: "Inter", size: 11, weight: "bold" as const },
        bodyFont: { family: "Inter", size: 11 },
        callbacks: {
          label: (ctx: { parsed: { y: number } }) =>
            ` $${ctx.parsed.y.toFixed(2)}`,
        },
      },
    },
    scales: {
      x: {
        type: "time" as const,
        ticks: {
          source: "data" as const,
          color: textColor,
          font: { family: "Inter", size: 10 },
          callback: (value: string | number) =>
            new Date(Number(value) * 1000).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
              hour12: false,
            }),
        },
        grid: { color: gridColor },
        border: { color: "transparent" },
      },
      y: {
        suggestedMin: minPrice - padding,
        suggestedMax: maxPrice + padding,
        ticks: {
          color: textColor,
          font: { family: "Inter", size: 10 },
          callback: (value: string | number) =>
            `$${Number(value).toFixed(2)}`,
        },
        grid: { color: gridColor },
        border: { color: "transparent" },
      },
    },
  };

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <Line options={options} data={data} />
    </div>
  );
};

export default PriceLineChart;
