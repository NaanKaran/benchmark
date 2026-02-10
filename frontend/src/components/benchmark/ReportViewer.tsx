/**
 * Report Viewer Component
 * Display comprehensive benchmark results with charts
 */

import React, { useState } from "react";
import { Bar, Line, Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import type { BenchmarkResult } from "../../types/benchmark.types";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

interface ReportViewerProps {
  benchmark: BenchmarkResult;
}

export const ReportViewer: React.FC<ReportViewerProps> = ({ benchmark }) => {
  const [activeTab, setActiveTab] = useState<
    "summary" | "endpoints" | "charts" | "raw"
  >("summary");

  if (!benchmark.results?.summary) {
    return <div className="no-results">No results available yet</div>;
  }

  const { results, performanceGrade, stabilityScore } = benchmark;
  const { summary, endpoints } = results;

  // Latency distribution chart data
  const latencyChartData = {
    labels: ["Min", "P50", "P90", "P95", "P99", "Max"],
    datasets: [
      {
        label: "Latency (ms)",
        data: [
          summary.minLatency,
          summary.p50Latency,
          summary.p90Latency,
          summary.p95Latency,
          summary.p99Latency,
          summary.maxLatency,
        ],
        backgroundColor: [
          "rgba(75, 192, 192, 0.6)",
          "rgba(54, 162, 235, 0.6)",
          "rgba(255, 206, 86, 0.6)",
          "rgba(255, 159, 64, 0.6)",
          "rgba(255, 99, 132, 0.6)",
          "rgba(153, 102, 255, 0.6)",
        ],
      },
    ],
  };

  // Success vs Error rate
  const successRateData = {
    labels: ["Success", "Errors"],
    datasets: [
      {
        data: [summary.successRate * 100, summary.errorRate * 100],
        backgroundColor: ["rgba(75, 192, 192, 0.6)", "rgba(255, 99, 132, 0.6)"],
      },
    ],
  };

  const getGradeColor = (grade?: string) => {
    switch (grade) {
      case "A":
        return "#10b981";
      case "B":
        return "#3b82f6";
      case "C":
        return "#f59e0b";
      case "D":
        return "#ef4444";
      case "F":
        return "#dc2626";
      default:
        return "#6b7280";
    }
  };

  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div className="report-viewer">
      <div
        className="report-header"
        style={{
          padding: "24px",
          backgroundColor: "#f9fafb",
          borderBottom: "2px solid #e5e7eb",
        }}
      >
        <h2 style={{ fontSize: "24px", marginBottom: "16px" }}>
          {benchmark.name}
        </h2>
        <div style={{ display: "flex", gap: "16px" }}>
          <div
            style={{
              padding: "16px 24px",
              backgroundColor: getGradeColor(performanceGrade),
              color: "white",
              borderRadius: "8px",
              textAlign: "center",
            }}
          >
            <div style={{ fontSize: "12px", opacity: 0.9 }}>Grade</div>
            <div style={{ fontSize: "32px", fontWeight: "bold" }}>
              {performanceGrade || "N/A"}
            </div>
          </div>
          <div
            style={{
              padding: "16px 24px",
              backgroundColor: "#3b82f6",
              color: "white",
              borderRadius: "8px",
              textAlign: "center",
            }}
          >
            <div style={{ fontSize: "12px", opacity: 0.9 }}>
              Stability Score
            </div>
            <div style={{ fontSize: "32px", fontWeight: "bold" }}>
              {stabilityScore || 0}/100
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: "flex", borderBottom: "1px solid #e5e7eb" }}>
        {["summary", "endpoints", "charts", "raw"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab as any)}
            style={{
              padding: "12px 24px",
              border: "none",
              backgroundColor: activeTab === tab ? "#3b82f6" : "transparent",
              color: activeTab === tab ? "white" : "#6b7280",
              cursor: "pointer",
              fontWeight: activeTab === tab ? "bold" : "normal",
            }}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      <div style={{ padding: "24px" }}>
        {activeTab === "summary" && (
          <div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
                gap: "16px",
                marginBottom: "24px",
              }}
            >
              <div
                style={{
                  padding: "16px",
                  border: "1px solid #e5e7eb",
                  borderRadius: "8px",
                }}
              >
                <h3 style={{ marginBottom: "12px" }}>⏱️ Latency</h3>
                <div>
                  <span>Average:</span>{" "}
                  <strong>{summary.avgLatency.toFixed(2)} ms</strong>
                </div>
                <div>
                  <span>P95:</span>{" "}
                  <strong>{summary.p95Latency.toFixed(2)} ms</strong>
                </div>
                <div>
                  <span>P99:</span>{" "}
                  <strong>{summary.p99Latency.toFixed(2)} ms</strong>
                </div>
              </div>

              <div
                style={{
                  padding: "16px",
                  border: "1px solid #e5e7eb",
                  borderRadius: "8px",
                }}
              >
                <h3 style={{ marginBottom: "12px" }}>📊 Throughput</h3>
                <div>
                  <span>Total Requests:</span>{" "}
                  <strong>{summary.totalRequests.toLocaleString()}</strong>
                </div>
                <div>
                  <span>RPS:</span> <strong>{summary.rps.toFixed(2)}</strong>
                </div>
                <div>
                  <span>VUs:</span> <strong>{summary.vus}</strong>
                </div>
              </div>

              <div
                style={{
                  padding: "16px",
                  border: "1px solid #e5e7eb",
                  borderRadius: "8px",
                }}
              >
                <h3 style={{ marginBottom: "12px" }}>❌ Errors</h3>
                <div>
                  <span>Error Rate:</span>{" "}
                  <strong
                    style={{
                      color: summary.errorRate > 0.05 ? "#ef4444" : "#10b981",
                    }}
                  >
                    {(summary.errorRate * 100).toFixed(2)}%
                  </strong>
                </div>
                <div>
                  <span>Error Count:</span>{" "}
                  <strong>{summary.errorCount}</strong>
                </div>
                <div>
                  <span>Success Rate:</span>{" "}
                  <strong>{(summary.successRate * 100).toFixed(2)}%</strong>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "endpoints" && (
          <div>
            {/* Summary bar */}
            <div style={{
              display: "flex",
              gap: "16px",
              marginBottom: "24px",
              padding: "16px",
              background: "#f8fafc",
              borderRadius: "12px",
            }}>
              <div style={{ flex: 1, textAlign: "center" }}>
                <div style={{ fontSize: "24px", fontWeight: "700", color: "#10b981" }}>
                  {endpoints?.filter(e => e.errorRate < 0.05).length || 0}
                </div>
                <div style={{ fontSize: "12px", color: "#64748b" }}>Healthy</div>
              </div>
              <div style={{ flex: 1, textAlign: "center" }}>
                <div style={{ fontSize: "24px", fontWeight: "700", color: "#f59e0b" }}>
                  {endpoints?.filter(e => e.errorRate >= 0.05 && e.errorRate < 0.5).length || 0}
                </div>
                <div style={{ fontSize: "12px", color: "#64748b" }}>Warning</div>
              </div>
              <div style={{ flex: 1, textAlign: "center" }}>
                <div style={{ fontSize: "24px", fontWeight: "700", color: "#ef4444" }}>
                  {endpoints?.filter(e => e.errorRate >= 0.5).length || 0}
                </div>
                <div style={{ fontSize: "12px", color: "#64748b" }}>Failed</div>
              </div>
              <div style={{ flex: 1, textAlign: "center" }}>
                <div style={{ fontSize: "24px", fontWeight: "700", color: "#3b82f6" }}>
                  {endpoints?.length || 0}
                </div>
                <div style={{ fontSize: "12px", color: "#64748b" }}>Total Tested</div>
              </div>
            </div>

            {/* Endpoint cards */}
            {endpoints && endpoints.length > 0 ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {endpoints.map((endpoint, i) => {
                  const methodColors: Record<string, string> = {
                    GET: "#10b981",
                    POST: "#3b82f6",
                    PUT: "#f59e0b",
                    PATCH: "#8b5cf6",
                    DELETE: "#ef4444",
                  };
                  const methodColor = methodColors[endpoint.method.toUpperCase()] || "#6b7280";
                  const isWarning = endpoint.errorRate >= 0.05 && endpoint.errorRate < 0.5;
                  const isFailed = endpoint.errorRate >= 0.5;
                  const statusColor = isFailed ? "#ef4444" : isWarning ? "#f59e0b" : "#10b981";
                  const statusBg = isFailed ? "#fef2f2" : isWarning ? "#fffbeb" : "#f0fdf4";
                  const statusText = isFailed ? "Failed" : isWarning ? "Warning" : "Healthy";

                  return (
                    <div
                      key={i}
                      style={{
                        padding: "16px 20px",
                        border: `2px solid ${statusColor}20`,
                        borderLeft: `4px solid ${statusColor}`,
                        borderRadius: "12px",
                        background: statusBg,
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "12px" }}>
                        {/* Method badge */}
                        <span style={{
                          padding: "6px 12px",
                          backgroundColor: methodColor,
                          color: "white",
                          borderRadius: "6px",
                          fontSize: "12px",
                          fontWeight: "700",
                          minWidth: "70px",
                          textAlign: "center",
                        }}>
                          {endpoint.method.toUpperCase()}
                        </span>

                        {/* Path */}
                        <span style={{
                          flex: 1,
                          fontFamily: "monospace",
                          fontSize: "14px",
                          fontWeight: "500",
                          color: "#1f2937",
                        }}>
                          {endpoint.path}
                        </span>

                        {/* Status badge */}
                        <span style={{
                          padding: "4px 12px",
                          backgroundColor: statusColor,
                          color: "white",
                          borderRadius: "20px",
                          fontSize: "11px",
                          fontWeight: "600",
                        }}>
                          {statusText}
                        </span>
                      </div>

                      {/* Metrics row */}
                      <div style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(4, 1fr)",
                        gap: "16px",
                        padding: "12px 16px",
                        background: "white",
                        borderRadius: "8px",
                      }}>
                        <div>
                          <div style={{ fontSize: "11px", color: "#64748b", marginBottom: "4px" }}>Avg Latency</div>
                          <div style={{ fontSize: "16px", fontWeight: "600", color: "#1f2937" }}>
                            {endpoint.avgLatency?.toFixed(2) || "0"} ms
                          </div>
                        </div>
                        <div>
                          <div style={{ fontSize: "11px", color: "#64748b", marginBottom: "4px" }}>P95 Latency</div>
                          <div style={{ fontSize: "16px", fontWeight: "600", color: "#1f2937" }}>
                            {endpoint.p95?.toFixed(2) || "0"} ms
                          </div>
                        </div>
                        <div>
                          <div style={{ fontSize: "11px", color: "#64748b", marginBottom: "4px" }}>Requests</div>
                          <div style={{ fontSize: "16px", fontWeight: "600", color: "#1f2937" }}>
                            {endpoint.requestCount?.toLocaleString() || "0"}
                          </div>
                        </div>
                        <div>
                          <div style={{ fontSize: "11px", color: "#64748b", marginBottom: "4px" }}>Error Rate</div>
                          <div style={{
                            fontSize: "16px",
                            fontWeight: "600",
                            color: isFailed ? "#ef4444" : isWarning ? "#f59e0b" : "#10b981",
                          }}>
                            {((endpoint.errorRate || 0) * 100).toFixed(1)}%
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div style={{
                padding: "48px",
                textAlign: "center",
                color: "#94a3b8",
                background: "#f8fafc",
                borderRadius: "12px",
              }}>
                <div style={{ fontSize: "48px", marginBottom: "16px" }}>📊</div>
                <div style={{ fontSize: "16px" }}>No endpoint-level data available</div>
                <div style={{ fontSize: "14px", marginTop: "8px" }}>
                  Endpoint breakdown will appear after the benchmark completes
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === "charts" && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
              gap: "24px",
            }}
          >
            <div>
              <h3>Latency Distribution</h3>
              <Bar data={latencyChartData} options={{ responsive: true }} />
            </div>
            <div>
              <h3>Success vs Error Rate</h3>
              <Doughnut data={successRateData} options={{ responsive: true }} />
            </div>
          </div>
        )}

        {activeTab === "raw" && (
          <pre
            style={{
              padding: "16px",
              backgroundColor: "#f9fafb",
              borderRadius: "8px",
              overflow: "auto",
            }}
          >
            {JSON.stringify(benchmark, null, 2)}
          </pre>
        )}
      </div>
    </div>
  );
};

export default ReportViewer;
