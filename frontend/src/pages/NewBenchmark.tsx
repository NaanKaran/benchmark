import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import SpecUploader from "../components/benchmark/SpecUploader";
import TestConfigurator from "../components/benchmark/TestConfigurator";
import LiveMetrics from "../components/benchmark/LiveMetrics";
import benchmarkService from "../services/benchmark.service";
import type { ParsedSpec, BenchmarkConfig, SpecSource } from "../types/benchmark.types";

type Step = "upload" | "configure" | "running";

const styles = {
  container: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    padding: "40px 24px",
  },
  inner: {
    maxWidth: "900px",
    margin: "0 auto",
  },
  header: {
    textAlign: "center" as const,
    marginBottom: "40px",
  },
  title: {
    fontSize: "42px",
    fontWeight: "800",
    color: "white",
    marginBottom: "12px",
    textShadow: "0 2px 4px rgba(0,0,0,0.1)",
  },
  subtitle: {
    fontSize: "18px",
    color: "rgba(255,255,255,0.85)",
    fontWeight: "400",
  },
  stepper: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: "40px",
    gap: "0",
  },
  stepItem: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  stepCircle: (active: boolean, completed: boolean) => ({
    width: "50px",
    height: "50px",
    borderRadius: "50%",
    background: active ? "white" : completed ? "rgba(255,255,255,0.9)" : "rgba(255,255,255,0.3)",
    color: active ? "#667eea" : completed ? "#667eea" : "rgba(255,255,255,0.7)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "700",
    fontSize: "18px",
    boxShadow: active ? "0 4px 15px rgba(0,0,0,0.2)" : "none",
    transition: "all 0.3s ease",
  }),
  stepLabel: (active: boolean) => ({
    color: active ? "white" : "rgba(255,255,255,0.7)",
    fontWeight: active ? "600" : "400",
    fontSize: "15px",
  }),
  stepConnector: {
    width: "60px",
    height: "3px",
    background: "rgba(255,255,255,0.3)",
    margin: "0 16px",
    borderRadius: "2px",
  },
  card: {
    background: "white",
    borderRadius: "20px",
    boxShadow: "0 25px 50px rgba(0,0,0,0.15)",
    padding: "40px",
    backdropFilter: "blur(10px)",
  },
  errorBox: {
    padding: "16px 20px",
    background: "linear-gradient(135deg, #ff6b6b 0%, #ee5a5a 100%)",
    borderRadius: "12px",
    marginBottom: "24px",
    color: "white",
    display: "flex",
    alignItems: "center",
    gap: "12px",
    fontSize: "15px",
    fontWeight: "500",
  },
  successBox: {
    padding: "20px 24px",
    background: "linear-gradient(135deg, #11998e 0%, #38ef7d 100%)",
    borderRadius: "16px",
    marginBottom: "28px",
    color: "white",
  },
  successTitle: {
    fontSize: "20px",
    fontWeight: "700",
    marginBottom: "16px",
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  successGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: "16px",
  },
  successItem: {
    background: "rgba(255,255,255,0.2)",
    padding: "12px 16px",
    borderRadius: "10px",
  },
  successLabel: {
    fontSize: "12px",
    opacity: 0.9,
    marginBottom: "4px",
    textTransform: "uppercase" as const,
    letterSpacing: "0.5px",
  },
  successValue: {
    fontSize: "16px",
    fontWeight: "600",
  },
  buttonRow: {
    display: "flex",
    gap: "16px",
    marginTop: "32px",
    justifyContent: "flex-end",
  },
  backButton: {
    padding: "14px 28px",
    background: "transparent",
    border: "2px solid #e5e7eb",
    borderRadius: "12px",
    cursor: "pointer",
    fontSize: "15px",
    fontWeight: "600",
    color: "#6b7280",
    transition: "all 0.2s ease",
  },
  primaryButton: {
    padding: "14px 32px",
    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    color: "white",
    border: "none",
    borderRadius: "12px",
    cursor: "pointer",
    fontSize: "15px",
    fontWeight: "700",
    boxShadow: "0 4px 15px rgba(102, 126, 234, 0.4)",
    transition: "all 0.2s ease",
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
};

export const NewBenchmark: React.FC = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>("upload");
  const [parsedSpec, setParsedSpec] = useState<ParsedSpec | null>(null);
  const [specSource, setSpecSource] = useState<SpecSource | null>(null);
  const [config, setConfig] = useState<BenchmarkConfig>({
    scenarios: ["load"],
  });
  const [benchmarkId, setBenchmarkId] = useState<string>("");
  const [error, setError] = useState<string>("");

  const handleSpecParsed = (spec: ParsedSpec, source: SpecSource) => {
    setParsedSpec(spec);
    setSpecSource(source);
    setStep("configure");
    setError("");
  };

  const handleRunBenchmark = async () => {
    if (!parsedSpec || !specSource) return;

    if (!config.baseUrl?.trim()) {
      setError("Base URL is required. Please enter your API's base URL.");
      return;
    }

    try {
      const result = await benchmarkService.runBenchmark({
        spec: specSource,
        config,
      });

      setBenchmarkId((result as any).id || result._id);
      setStep("running");
    } catch (err: any) {
      setError(err.message || "Failed to start benchmark");
    }
  };

  const handleComplete = () => {
    navigate(`/benchmark/${benchmarkId}`);
  };

  const getStepIndex = () => {
    switch (step) {
      case "upload": return 0;
      case "configure": return 1;
      case "running": return 2;
      default: return 0;
    }
  };

  const steps = [
    { label: "Upload Spec", icon: "1" },
    { label: "Configure", icon: "2" },
    { label: "Run Tests", icon: "3" },
  ];

  return (
    <div style={styles.container}>
      <div style={styles.inner}>
        {/* Header */}
        <div style={styles.header}>
          <h1 style={styles.title}>API Benchmark</h1>
          <p style={styles.subtitle}>
            Run automated performance tests on your REST APIs
          </p>
        </div>

        {/* Stepper */}
        <div style={styles.stepper}>
          {steps.map((s, index) => (
            <React.Fragment key={s.label}>
              <div style={styles.stepItem}>
                <div style={styles.stepCircle(index === getStepIndex(), index < getStepIndex())}>
                  {index < getStepIndex() ? "✓" : s.icon}
                </div>
                <span style={styles.stepLabel(index === getStepIndex())}>{s.label}</span>
              </div>
              {index < steps.length - 1 && <div style={styles.stepConnector} />}
            </React.Fragment>
          ))}
        </div>

        {/* Main Card */}
        <div style={styles.card}>
          {error && (
            <div style={styles.errorBox}>
              <span style={{ fontSize: "20px" }}>⚠️</span>
              <span>{error}</span>
            </div>
          )}

          {step === "upload" && (
            <SpecUploader onSpecParsed={handleSpecParsed} onError={setError} />
          )}

          {step === "configure" && parsedSpec && (
            <>
              <div style={styles.successBox}>
                <div style={styles.successTitle}>
                  <span>✅</span> Spec Parsed Successfully
                </div>
                <div style={styles.successGrid}>
                  <div style={styles.successItem}>
                    <div style={styles.successLabel}>API Name</div>
                    <div style={styles.successValue}>{parsedSpec.name}</div>
                  </div>
                  <div style={styles.successItem}>
                    <div style={styles.successLabel}>Version</div>
                    <div style={styles.successValue}>{parsedSpec.version}</div>
                  </div>
                  <div style={styles.successItem}>
                    <div style={styles.successLabel}>Endpoints</div>
                    <div style={styles.successValue}>{parsedSpec.endpointCount}</div>
                  </div>
                </div>
              </div>

              <TestConfigurator
                onConfigChange={setConfig}
                initialConfig={config}
                endpoints={parsedSpec?.endpoints || []}
              />

              <div style={styles.buttonRow}>
                <button
                  onClick={() => setStep("upload")}
                  style={styles.backButton}
                  onMouseOver={(e) => {
                    e.currentTarget.style.borderColor = "#667eea";
                    e.currentTarget.style.color = "#667eea";
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.borderColor = "#e5e7eb";
                    e.currentTarget.style.color = "#6b7280";
                  }}
                >
                  ← Back
                </button>
                <button
                  onClick={handleRunBenchmark}
                  style={styles.primaryButton}
                  onMouseOver={(e) => {
                    e.currentTarget.style.transform = "translateY(-2px)";
                    e.currentTarget.style.boxShadow = "0 6px 20px rgba(102, 126, 234, 0.5)";
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.boxShadow = "0 4px 15px rgba(102, 126, 234, 0.4)";
                  }}
                >
                  <span>Run Benchmark</span>
                  <span>🚀</span>
                </button>
              </div>
            </>
          )}

          {step === "running" && (
            <LiveMetrics
              benchmarkId={benchmarkId}
              onComplete={handleComplete}
              onError={setError}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default NewBenchmark;
