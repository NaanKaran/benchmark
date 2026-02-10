/**
 * Live Metrics Component
 * Real-time benchmark progress and metrics display
 */

import React, { useEffect, useState } from "react";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import benchmarkService from "../../services/benchmark.service";
import type { BenchmarkProgress } from "../../types/benchmark.types";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

interface LiveMetricsProps {
  benchmarkId: string;
  onComplete?: () => void;
  onError?: (error: string) => void;
}

export const LiveMetrics: React.FC<LiveMetricsProps> = ({
  benchmarkId,
  onComplete,
  onError,
}) => {
  const [progress, setProgress] = useState<BenchmarkProgress | null>(null);
  const [history, setHistory] = useState<{ time: number; progress: number }[]>(
    []
  );

  useEffect(() => {
    if (!benchmarkId) return;

    let interval: ReturnType<typeof setInterval>;

    const pollProgress = async () => {
      try {
        const currentProgress = await benchmarkService.getProgress(benchmarkId);
        setProgress(currentProgress);

        // Add to history
        setHistory((prev) => [
          ...prev,
          { time: Date.now(), progress: currentProgress.progress },
        ]);

        if (currentProgress.status === "completed") {
          clearInterval(interval);
          if (onComplete) onComplete();
        } else if (currentProgress.status === "failed") {
          clearInterval(interval);
          if (onError) onError(currentProgress.error || "Benchmark failed");
        }
      } catch (error: any) {
        clearInterval(interval);
        if (onError) onError(error.message);
      }
    };

    interval = setInterval(pollProgress, 2000);
    pollProgress(); // Initial call

    return () => clearInterval(interval);
  }, [benchmarkId, onComplete, onError]);

  if (!progress) {
    return <div className="loading">Loading metrics...</div>;
  }

  const chartData = {
    labels: history.map((_, i) => `${i * 2}s`),
    datasets: [
      {
        label: "Progress",
        data: history.map((h) => h.progress),
        borderColor: "rgb(75, 192, 192)",
        backgroundColor: "rgba(75, 192, 192, 0.2)",
        tension: 0.4,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: true,
        text: "Test Progress Over Time",
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
      },
    },
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "running":
        return "blue";
      case "completed":
        return "green";
      case "failed":
        return "red";
      default:
        return "gray";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "running":
        return "🔄";
      case "completed":
        return "✅";
      case "failed":
        return "❌";
      default:
        return "⏳";
    }
  };

  return (
    <div className="live-metrics">
      <div className="status-header">
        <div
          className={`status-badge status-${progress.status}`}
          style={{ color: getStatusColor(progress.status) }}
        >
          <span className="status-icon">{getStatusIcon(progress.status)}</span>
          <span className="status-text">{progress.status.toUpperCase()}</span>
        </div>
      </div>

      <div className="progress-section">
        <div className="progress-bar-container">
          <div
            className="progress-bar"
            style={{
              width: `${progress.progress}%`,
              backgroundColor: getStatusColor(progress.status),
            }}
          />
        </div>
        <div className="progress-text">{progress.progress}%</div>
      </div>

      {progress.status === "running" && (
        <div className="live-chart">
          <Line data={chartData} options={chartOptions} />
        </div>
      )}

      {progress.error && (
        <div className="error-message">
          <strong>Error:</strong> {progress.error}
        </div>
      )}

      {progress.status === "running" && (
        <div className="status-messages">
          <p>🔄 Running benchmark tests...</p>
          <p>
            ⏱️ This may take several minutes depending on the test scenarios.
          </p>
        </div>
      )}

      {progress.status === "completed" && (
        <div className="status-messages success">
          <p>✅ Benchmark completed successfully!</p>
          <p>📊 Generating detailed report...</p>
        </div>
      )}
    </div>
  );
};

export default LiveMetrics;
