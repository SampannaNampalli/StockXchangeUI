import React from "react";
import { Line } from "react-chartjs-2";
import { OrderBook } from "../interfaces/dto/OrderBook";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface OrderBookChartProps {
  orderBook: OrderBook;
  isDark?: boolean;
}

const OrderBookChart: React.FC<OrderBookChartProps> = ({
  orderBook,
  isDark = true,
}) => {
  const bidOrders = [...orderBook.bidOrders].sort((a, b) => a.price - b.price);
  const askOrders = [...orderBook.askOrders].sort((a, b) => a.price - b.price);

  const bidPrices = bidOrders.map((o) => o.price.toFixed(2));
  const bidAmounts = bidOrders.map((o) => o.quantity);
  const askPrices = askOrders.map((o) => o.price.toFixed(2));
  const askAmounts = askOrders.map((o) => o.quantity);

  const gridColor = isDark
    ? "rgba(255, 255, 255, 0.04)"
    : "rgba(0, 0, 0, 0.055)";
  const textColor = isDark ? "#3d4a60" : "#94a3b8";

  const green = isDark ? "#10b981" : "#059669";
  const greenBg = isDark ? "rgba(16, 185, 129, 0.14)" : "rgba(5, 150, 105, 0.09)";
  const red = isDark ? "#f43f5e" : "#e11d48";
  const redBg = isDark ? "rgba(244, 63, 94, 0.14)" : "rgba(225, 29, 72, 0.09)";
  const tooltipBg = isDark ? "rgba(13, 17, 28, 0.96)" : "rgba(255, 255, 255, 0.96)";
  const tooltipTitle = isDark ? "#e2e8f0" : "#0f172a";
  const tooltipBody = isDark ? "#8892a4" : "#475569";
  const tooltipBorder = isDark ? "rgba(255,255,255,0.09)" : "rgba(0,0,0,0.09)";

  const data = {
    labels: [...bidPrices, ...askPrices],
    datasets: [
      {
        label: "Bids",
        data: [...bidAmounts, ...Array(askPrices.length).fill(null)],
        fill: true,
        backgroundColor: greenBg,
        borderColor: green,
        borderWidth: 2,
        pointRadius: 3,
        pointHoverRadius: 5,
        pointBackgroundColor: green,
        tension: 0.4,
      },
      {
        label: "Asks",
        data: [...Array(bidPrices.length).fill(null), ...askAmounts],
        fill: true,
        backgroundColor: redBg,
        borderColor: red,
        borderWidth: 2,
        pointRadius: 3,
        pointHoverRadius: 5,
        pointBackgroundColor: red,
        tension: 0.4,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: "index" as const, intersect: false },
    plugins: {
      legend: {
        labels: {
          color: textColor,
          font: { family: "Inter", size: 11 },
          boxWidth: 10,
          usePointStyle: true,
          pointStyle: "circle" as const,
          padding: 16,
        },
      },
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
      },
    },
    scales: {
      x: {
        title: {
          display: true,
          text: "Price ($)",
          color: textColor,
          font: { family: "Inter", size: 11 },
        },
        ticks: { color: textColor, font: { family: "Inter", size: 10 } },
        grid: { color: gridColor },
        border: { color: "transparent" },
      },
      y: {
        title: {
          display: true,
          text: "Volume",
          color: textColor,
          font: { family: "Inter", size: 11 },
        },
        ticks: { color: textColor, font: { family: "Inter", size: 10 } },
        grid: { color: gridColor },
        border: { color: "transparent" },
      },
    },
  };

  return (
    <div style={{ width: "100%", height: "100%" }}>
      <Line data={data} options={options} />
    </div>
  );
};

export default OrderBookChart;