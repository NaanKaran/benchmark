import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import benchmarkService from "../services/benchmark.service";
import type { BenchmarkResult } from "../types/benchmark.types";
import { Bar } from "react-chartjs-2";
import { Button } from "../components/common/Button";
import { Card } from "../components/common/Card";
import { Badge } from "../components/common/Badge";
import { colors, spacing, typography, borderRadius, shadows } from "../styles/design-system";

interface ComparisonResult {
  id: string;
  name: string;
  benchmarks: ComparisonMetric[];
  winner: {
    overall: string;
    latency: string;
    throughput: string;
    reliability: string;
  };
  recommendations: string[];
}

interface ComparisonMetric {
  benchmarkId: string;
  benchmarkName: string;
  p95Latency: number;
  rps: number;
  errorRate: number;
  successRate: number;
  performanceGrade?: string;
  stabilityScore?: number;
}

export const ComparisonPage: React.FC = () => {
  const [benchmarks, setBenchmarks] = useState<BenchmarkResult[]>([]);
  const [selectedBenchmarks, setSelectedBenchmarks] = useState<string[]>([]);
  const [comparison, setComparison] = useState<ComparisonResult | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadBenchmarks();
  }, []);

  const loadBenchmarks = async () => {
    try {
      const data = await benchmarkService.listBenchmarks(50);
      setBenchmarks(data.filter((b) => b.status === "completed"));
    } catch (error) {
      console.error("Failed to load benchmarks:", error);
    }
  };

  const toggleBenchmark = (id: string) => {
    setSelectedBenchmarks((prev) =>
      prev.includes(id) ? prev.filter((b) => b !== id) : [...prev, id]
    );
  };

  const runComparison = async () => {
    if (selectedBenchmarks.length < 2) {
      alert("Please select at least 2 benchmarks to compare");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(
        "http://localhost:3000/api/benchmark/compare-multiple",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ benchmarkIds: selectedBenchmarks }),
        }
      );
      const result = await response.json();
      setComparison(result.data);
    } catch (error) {
      console.error("Comparison failed:", error);
      alert("Failed to run comparison");
    } finally {
      setLoading(false);
    }
  };

  const getGradeColor = (grade?: string) => {
    return colors.grade[grade as keyof typeof colors.grade] || colors.gray[500];
  };

  const comparisonChartData = comparison
    ? {
        labels: comparison.benchmarks.map((b) => b.benchmarkName),
        datasets: [
          {
            label: "P95 Latency (ms)",
            data: comparison.benchmarks.map((b) => b.p95Latency),
            backgroundColor: "rgba(59, 130, 246, 0.6)",
          },
        ],
      }
    : null;

  const rpsChartData = comparison
    ? {
        labels: comparison.benchmarks.map((b) => b.benchmarkName),
        datasets: [
          {
            label: "Requests per Second",
            data: comparison.benchmarks.map((b) => b.rps),
            backgroundColor: "rgba(16, 185, 129, 0.6)",
          },
        ],
      }
    : null;

  // Styles
  const containerStyle: React.CSSProperties = {
    padding: spacing[6],
    maxWidth: "1400px",
    margin: "0 auto",
    fontFamily: typography.fontFamily.sans,
  };

  const headerStyle: React.CSSProperties = {
    marginBottom: spacing[8],
  };

  const backLinkStyle: React.CSSProperties = {
    color: colors.primary[600],
    textDecoration: "none",
    marginBottom: spacing[4],
    display: "inline-flex",
    alignItems: "center",
    gap: spacing[2],
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    transition: "color 0.2s ease",
  };

  const titleStyle: React.CSSProperties = {
    fontSize: typography.fontSize['4xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing[2],
  };

  const subtitleStyle: React.CSSProperties = {
    fontSize: typography.fontSize.lg,
    color: colors.text.secondary,
  };

  const selectionGridStyle: React.CSSProperties = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
    gap: spacing[4],
    marginBottom: spacing[6],
  };

  const benchmarkCardStyle = (isSelected: boolean): React.CSSProperties => ({
    padding: spacing[4],
    border: isSelected ? `2px solid ${colors.primary[500]}` : `1px solid ${colors.gray[300]}`,
    borderRadius: borderRadius.lg,
    cursor: "pointer",
    backgroundColor: isSelected ? colors.primary[50] : colors.surface,
    transition: "all 0.2s ease",
  });

  const cardHeaderStyle: React.CSSProperties = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing[2],
  };

  const benchmarkNameStyle: React.CSSProperties = {
    fontWeight: typography.fontWeight.semibold,
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
  };

  const benchmarkDateStyle: React.CSSProperties = {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginTop: spacing[2],
  };

  const gradeCircleStyle = (grade: string): React.CSSProperties => ({
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: "36px",
    height: "36px",
    borderRadius: borderRadius.full,
    backgroundColor: getGradeColor(grade),
    color: colors.text.inverse,
    fontWeight: typography.fontWeight.bold,
    fontSize: typography.fontSize.sm,
  });

  const winnerGridStyle: React.CSSProperties = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: spacing[4],
    marginBottom: spacing[6],
  };

  const winnerCardStyle: React.CSSProperties = {
    padding: spacing[4],
    backgroundColor: colors.success[50],
    borderRadius: borderRadius.lg,
    border: `1px solid ${colors.success[200]}`,
    textAlign: "center",
  };

  const winnerIconStyle: React.CSSProperties = {
    fontSize: "32px",
    marginBottom: spacing[2],
  };

  const winnerLabelStyle: React.CSSProperties = {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginBottom: spacing[1],
  };

  const winnerNameStyle: React.CSSProperties = {
    fontWeight: typography.fontWeight.semibold,
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
  };

  const tableStyle: React.CSSProperties = {
    width: "100%",
    borderCollapse: "separate",
    borderSpacing: "0",
  };

  const thStyle: React.CSSProperties = {
    padding: spacing[3],
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    backgroundColor: colors.gray[50],
    borderBottom: `2px solid ${colors.gray[200]}`,
    textAlign: "left",
  };

  const tdStyle: React.CSSProperties = {
    padding: spacing[3],
    fontSize: typography.fontSize.sm,
    color: colors.text.primary,
    borderBottom: `1px solid ${colors.gray[200]}`,
  };

  const chartContainerStyle: React.CSSProperties = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
    gap: spacing[6],
    marginBottom: spacing[6],
  };

  const recommendationCardStyle: React.CSSProperties = {
    padding: spacing[3],
    backgroundColor: colors.primary[50],
    borderRadius: borderRadius.lg,
    borderLeft: `4px solid ${colors.primary[500]}`,
  };

  return (
    <div style={containerStyle}>
      {/* Header */}
      <div style={headerStyle}>
        <Link
          to="/"
          style={backLinkStyle}
          onMouseEnter={(e) => (e.currentTarget.style.color = colors.primary[700])}
          onMouseLeave={(e) => (e.currentTarget.style.color = colors.primary[600])}
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
          </svg>
          Back to Dashboard
        </Link>
        <h1 style={titleStyle}>API Comparison</h1>
        <p style={subtitleStyle}>
          Compare multiple API benchmarks across performance, reliability, and resource usage
        </p>
      </div>

      {/* Benchmark Selection */}
      <Card padding={6} style={{ marginBottom: spacing[6] }}>
        <h2 style={{ fontSize: typography.fontSize['2xl'], fontWeight: typography.fontWeight.bold, marginBottom: spacing[4], color: colors.text.primary }}>
          Select Benchmarks to Compare
        </h2>
        <div style={selectionGridStyle}>
          {benchmarks.map((benchmark) => (
            <div
              key={benchmark._id}
              onClick={() => toggleBenchmark(benchmark._id)}
              style={benchmarkCardStyle(selectedBenchmarks.includes(benchmark._id))}
              onMouseEnter={(e) => {
                if (!selectedBenchmarks.includes(benchmark._id)) {
                  e.currentTarget.style.borderColor = colors.primary[300];
                  e.currentTarget.style.transform = "translateY(-2px)";
                  e.currentTarget.style.boxShadow = shadows.md;
                }
              }}
              onMouseLeave={(e) => {
                if (!selectedBenchmarks.includes(benchmark._id)) {
                  e.currentTarget.style.borderColor = colors.gray[300];
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "none";
                }
              }}
            >
              <div style={cardHeaderStyle}>
                <span style={benchmarkNameStyle}>{benchmark.name}</span>
                {benchmark.performanceGrade && (
                  <span style={gradeCircleStyle(benchmark.performanceGrade)}>
                    {benchmark.performanceGrade}
                  </span>
                )}
              </div>
              <div style={benchmarkDateStyle}>
                {new Date(benchmark.createdAt).toLocaleDateString()}
              </div>
            </div>
          ))}
        </div>
        <Button
          onClick={runComparison}
          disabled={selectedBenchmarks.length < 2 || loading}
          loading={loading}
          variant="primary"
          size="lg"
        >
          {loading ? "Comparing..." : `Compare ${selectedBenchmarks.length} Benchmarks`}
        </Button>
      </Card>

      {/* Comparison Results */}
      {comparison && (
        <>
          {/* Winners Section */}
          <Card padding={6} style={{ marginBottom: spacing[6] }}>
            <h2 style={{ fontSize: typography.fontSize['2xl'], fontWeight: typography.fontWeight.bold, marginBottom: spacing[4], color: colors.text.primary }}>
              Winners by Category
            </h2>
            <div style={winnerGridStyle}>
              {[
                { title: "Overall", key: "overall", icon: "🏆" },
                { title: "Best Latency", key: "latency", icon: "⚡" },
                { title: "Best Throughput", key: "throughput", icon: "🚀" },
                { title: "Best Reliability", key: "reliability", icon: "✅" },
              ].map((category) => {
                const winnerId = comparison.winner[category.key as keyof typeof comparison.winner];
                const winner = comparison.benchmarks.find((b) => b.benchmarkId === winnerId);
                return (
                  <div key={category.key} style={winnerCardStyle}>
                    <div style={winnerIconStyle}>{category.icon}</div>
                    <div style={winnerLabelStyle}>{category.title}</div>
                    <div style={winnerNameStyle}>{winner?.benchmarkName || "N/A"}</div>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Metrics Comparison Table */}
          <Card padding={6} style={{ marginBottom: spacing[6], overflowX: "auto" }}>
            <h2 style={{ fontSize: typography.fontSize['2xl'], fontWeight: typography.fontWeight.bold, marginBottom: spacing[4], color: colors.text.primary }}>
              Detailed Metrics
            </h2>
            <table style={tableStyle}>
              <thead>
                <tr>
                  <th style={thStyle}>Benchmark</th>
                  <th style={{ ...thStyle, textAlign: "center" }}>Grade</th>
                  <th style={{ ...thStyle, textAlign: "right" }}>P95 Latency</th>
                  <th style={{ ...thStyle, textAlign: "right" }}>RPS</th>
                  <th style={{ ...thStyle, textAlign: "right" }}>Success Rate</th>
                  <th style={{ ...thStyle, textAlign: "right" }}>Stability</th>
                </tr>
              </thead>
              <tbody>
                {comparison.benchmarks.map((metric) => (
                  <tr key={metric.benchmarkId}>
                    <td style={tdStyle}>{metric.benchmarkName}</td>
                    <td style={{ ...tdStyle, textAlign: "center" }}>
                      {metric.performanceGrade && (
                        <span style={gradeCircleStyle(metric.performanceGrade)}>
                          {metric.performanceGrade}
                        </span>
                      )}
                    </td>
                    <td style={{ ...tdStyle, textAlign: "right", fontFamily: typography.fontFamily.mono }}>
                      {metric.p95Latency.toFixed(2)} ms
                    </td>
                    <td style={{ ...tdStyle, textAlign: "right", fontFamily: typography.fontFamily.mono }}>
                      {metric.rps.toFixed(0)}
                    </td>
                    <td style={{ ...tdStyle, textAlign: "right", fontFamily: typography.fontFamily.mono }}>
                      {(metric.successRate * 100).toFixed(2)}%
                    </td>
                    <td style={{ ...tdStyle, textAlign: "right", fontFamily: typography.fontFamily.mono }}>
                      {metric.stabilityScore || 0}/100
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>

          {/* Charts */}
          {comparisonChartData && rpsChartData && (
            <div style={chartContainerStyle}>
              <Card padding={6}>
                <h3 style={{ fontSize: typography.fontSize.xl, fontWeight: typography.fontWeight.semibold, marginBottom: spacing[4], color: colors.text.primary }}>
                  Latency Comparison
                </h3>
                <Bar data={comparisonChartData} options={{ responsive: true }} />
              </Card>
              <Card padding={6}>
                <h3 style={{ fontSize: typography.fontSize.xl, fontWeight: typography.fontWeight.semibold, marginBottom: spacing[4], color: colors.text.primary }}>
                  Throughput Comparison
                </h3>
                <Bar data={rpsChartData} options={{ responsive: true }} />
              </Card>
            </div>
          )}

          {/* Recommendations */}
          <Card padding={6}>
            <h2 style={{ fontSize: typography.fontSize['2xl'], fontWeight: typography.fontWeight.bold, marginBottom: spacing[4], color: colors.text.primary }}>
              Recommendations
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: spacing[3] }}>
              {comparison.recommendations.map((rec, index) => (
                <div key={index} style={recommendationCardStyle}>
                  {rec}
                </div>
              ))}
            </div>
          </Card>
        </>
      )}
    </div>
  );
};

export default ComparisonPage;
