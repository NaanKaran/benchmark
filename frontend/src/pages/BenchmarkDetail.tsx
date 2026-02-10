import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import benchmarkService from "../services/benchmark.service";
import type { BenchmarkResult } from "../types/benchmark.types";
import ReportViewer from "../components/benchmark/ReportViewer";

export const BenchmarkDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [benchmark, setBenchmark] = useState<BenchmarkResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadBenchmark = async () => {
      if (!id) return;

      try {
        const data = await benchmarkService.getBenchmark(id);
        setBenchmark(data);
      } catch (err: any) {
        setError(err.message || "Failed to load benchmark");
      } finally {
        setLoading(false);
      }
    };

    loadBenchmark();
  }, [id]);

  if (loading) {
    return (
      <div style={{ padding: "48px", textAlign: "center" }}>
        <div style={{ fontSize: "18px", color: "#6b7280" }}>
          Loading benchmark...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: "48px", textAlign: "center" }}>
        <div
          style={{ fontSize: "18px", color: "#ef4444", marginBottom: "16px" }}
        >
          {error}
        </div>
        <Link to="/" style={{ color: "#3b82f6", textDecoration: "none" }}>
          ← Back to Dashboard
        </Link>
      </div>
    );
  }

  if (!benchmark) {
    return (
      <div style={{ padding: "48px", textAlign: "center" }}>
        <div
          style={{ fontSize: "18px", color: "#6b7280", marginBottom: "16px" }}
        >
          Benchmark not found
        </div>
        <Link to="/" style={{ color: "#3b82f6", textDecoration: "none" }}>
          ← Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div style={{ padding: "24px", maxWidth: "1400px", margin: "0 auto" }}>
      <div style={{ marginBottom: "24px" }}>
        <Link
          to="/"
          style={{
            color: "#3b82f6",
            textDecoration: "none",
            marginBottom: "16px",
            display: "inline-block",
          }}
        >
          ← Back to Dashboard
        </Link>
      </div>

      <div
        style={{
          backgroundColor: "white",
          borderRadius: "8px",
          border: "1px solid #e5e7eb",
          overflow: "hidden",
        }}
      >
        <ReportViewer benchmark={benchmark} />
      </div>
    </div>
  );
};

export default BenchmarkDetail;
