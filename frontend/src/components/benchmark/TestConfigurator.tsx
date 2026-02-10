/**
 * Test Configurator Component
 * Configure benchmark test scenarios and parameters
 */

import React, { useState, useMemo } from "react";
import type { BenchmarkConfig, EndpointInfo } from "../../types/benchmark.types";

interface TestConfiguratorProps {
  onConfigChange: (config: BenchmarkConfig) => void;
  initialConfig?: Partial<BenchmarkConfig>;
  endpoints?: EndpointInfo[];
}

const SCENARIOS = [
  {
    id: "smoke",
    name: "Smoke Test",
    shortDesc: "1-5 VUs, 1 min",
    icon: "🔍",
    color: "#10b981",
    bgColor: "rgba(16, 185, 129, 0.1)",
    explanation: "Quick sanity check to verify your API is working. Uses minimal load to confirm basic functionality and connectivity before running more intensive tests.",
    useCase: "Run after deployments or as a quick health check",
  },
  {
    id: "load",
    name: "Load Test",
    shortDesc: "50-500 VUs, 5 min",
    icon: "📊",
    color: "#3b82f6",
    bgColor: "rgba(59, 130, 246, 0.1)",
    explanation: "Simulates expected normal traffic conditions. Tests how your API performs under typical daily usage patterns with realistic concurrent users.",
    useCase: "Validate performance under normal operating conditions",
  },
  {
    id: "stress",
    name: "Stress Test",
    shortDesc: "500-2000 VUs, 10 min",
    icon: "⚡",
    color: "#f59e0b",
    bgColor: "rgba(245, 158, 11, 0.1)",
    explanation: "Pushes your API beyond normal limits to find its breaking point. Helps identify the maximum capacity and how the system behaves under extreme load.",
    useCase: "Capacity planning and finding system limits",
  },
  {
    id: "spike",
    name: "Spike Test",
    shortDesc: "0-1000 VUs instant",
    icon: "📈",
    color: "#8b5cf6",
    bgColor: "rgba(139, 92, 246, 0.1)",
    explanation: "Simulates sudden traffic surges with instant load increase. Tests how your system handles unexpected bursts like viral content or flash sales.",
    useCase: "Black Friday, product launches, viral events",
  },
  {
    id: "soak",
    name: "Soak Test",
    shortDesc: "100 VUs, 30 min",
    icon: "🔥",
    color: "#ef4444",
    bgColor: "rgba(239, 68, 68, 0.1)",
    explanation: "Extended duration test to uncover memory leaks, resource exhaustion, and degradation over time. Runs at moderate load for an extended period.",
    useCase: "Detect memory leaks and long-term stability issues",
  },
];

const styles = {
  container: {
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
  },
  section: {
    marginBottom: "32px",
  },
  sectionTitle: {
    fontSize: "18px",
    fontWeight: "700" as const,
    color: "#1f2937",
    marginBottom: "8px",
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  sectionSubtitle: {
    fontSize: "14px",
    color: "#6b7280",
    marginBottom: "20px",
  },
  inputGroup: {
    marginBottom: "20px",
  },
  label: {
    display: "block",
    fontSize: "14px",
    fontWeight: "600" as const,
    color: "#374151",
    marginBottom: "8px",
  },
  input: {
    width: "100%",
    padding: "14px 18px",
    borderWidth: "2px",
    borderStyle: "solid",
    borderColor: "#e5e7eb",
    borderRadius: "12px",
    fontSize: "15px",
    transition: "all 0.2s ease",
    outline: "none",
    boxSizing: "border-box" as const,
  },
  scenariosGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: "16px",
  },
  scenarioCard: (selected: boolean, color: string, bgColor: string) => ({
    position: "relative" as const,
    padding: "20px",
    borderRadius: "16px",
    border: `2px solid ${selected ? color : "#e5e7eb"}`,
    background: selected ? bgColor : "white",
    cursor: "pointer",
    transition: "all 0.2s ease",
    overflow: "hidden" as const,
  }),
  scenarioHeader: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: "12px",
  },
  scenarioIcon: (color: string) => ({
    width: "48px",
    height: "48px",
    borderRadius: "12px",
    background: color,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "24px",
  }),
  checkbox: (selected: boolean, color: string) => ({
    width: "24px",
    height: "24px",
    borderRadius: "50%",
    border: `2px solid ${selected ? color : "#d1d5db"}`,
    background: selected ? color : "white",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "white",
    fontSize: "14px",
    fontWeight: "bold" as const,
  }),
  scenarioName: {
    fontSize: "16px",
    fontWeight: "700" as const,
    color: "#1f2937",
    marginBottom: "4px",
  },
  scenarioShortDesc: {
    fontSize: "13px",
    color: "#6b7280",
    marginBottom: "12px",
  },
  scenarioExplanation: {
    fontSize: "13px",
    color: "#4b5563",
    lineHeight: "1.5",
    marginBottom: "12px",
    padding: "12px",
    background: "rgba(0,0,0,0.03)",
    borderRadius: "8px",
  },
  scenarioUseCase: {
    fontSize: "12px",
    color: "#667eea",
    fontWeight: "600" as const,
    display: "flex",
    alignItems: "center",
    gap: "6px",
  },
  advancedToggle: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    padding: "16px 20px",
    background: "#f8fafc",
    border: "2px solid #e2e8f0",
    borderRadius: "12px",
    cursor: "pointer",
    fontSize: "15px",
    fontWeight: "600" as const,
    color: "#475569",
    width: "100%",
    transition: "all 0.2s ease",
  },
  advancedContent: {
    marginTop: "20px",
    padding: "24px",
    background: "#f8fafc",
    borderRadius: "16px",
    border: "1px solid #e2e8f0",
  },
  configGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: "16px",
    marginBottom: "24px",
  },
  configItem: {
    display: "flex",
    flexDirection: "column" as const,
    gap: "8px",
  },
  configLabel: {
    fontSize: "13px",
    fontWeight: "600" as const,
    color: "#64748b",
  },
  configInput: {
    padding: "12px 16px",
    border: "2px solid #e2e8f0",
    borderRadius: "10px",
    fontSize: "14px",
    outline: "none",
    transition: "all 0.2s ease",
  },
  authSection: {
    marginTop: "24px",
    padding: "20px",
    background: "white",
    borderRadius: "12px",
    border: "1px solid #e2e8f0",
  },
  authHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: "16px",
  },
  authTitle: {
    fontSize: "15px",
    fontWeight: "600" as const,
    color: "#374151",
  },
  toggle: (enabled: boolean) => ({
    width: "48px",
    height: "26px",
    borderRadius: "13px",
    background: enabled ? "#667eea" : "#e5e7eb",
    cursor: "pointer",
    position: "relative" as const,
    transition: "all 0.2s ease",
  }),
  toggleKnob: (enabled: boolean) => ({
    width: "22px",
    height: "22px",
    borderRadius: "50%",
    background: "white",
    position: "absolute" as const,
    top: "2px",
    left: enabled ? "24px" : "2px",
    transition: "all 0.2s ease",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
  }),
  summary: {
    marginTop: "24px",
    padding: "24px",
    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    borderRadius: "16px",
    color: "white",
  },
  summaryTitle: {
    fontSize: "16px",
    fontWeight: "700" as const,
    marginBottom: "16px",
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  summaryGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
    gap: "16px",
  },
  summaryItem: {
    background: "rgba(255,255,255,0.15)",
    padding: "12px 16px",
    borderRadius: "10px",
  },
  summaryLabel: {
    fontSize: "11px",
    opacity: 0.8,
    marginBottom: "4px",
    textTransform: "uppercase" as const,
    letterSpacing: "0.5px",
  },
  summaryValue: {
    fontSize: "14px",
    fontWeight: "600" as const,
  },
  infoBox: {
    marginTop: "24px",
    padding: "16px 20px",
    background: "#eff6ff",
    border: "1px solid #bfdbfe",
    borderRadius: "12px",
    display: "flex",
    gap: "12px",
  },
  infoIcon: {
    fontSize: "20px",
    flexShrink: 0,
  },
  infoText: {
    fontSize: "13px",
    color: "#1e40af",
    lineHeight: "1.5",
  },
};

export const TestConfigurator: React.FC<TestConfiguratorProps> = ({
  onConfigChange,
  initialConfig,
  endpoints = [],
}) => {
  const [config, setConfig] = useState<BenchmarkConfig>({
    name: initialConfig?.name || "",
    scenarios: initialConfig?.scenarios || ["load"],
    duration: initialConfig?.duration || "",
    vus: initialConfig?.vus || undefined,
    thresholds: initialConfig?.thresholds || {},
    selectedEndpoints: initialConfig?.selectedEndpoints,
    auth: initialConfig?.auth,
  });

  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showEndpoints, setShowEndpoints] = useState(false);
  const [authEnabled, setAuthEnabled] = useState(!!initialConfig?.auth);
  const [hoveredScenario, setHoveredScenario] = useState<string | null>(null);
  const [endpointFilter, setEndpointFilter] = useState("");
  const [methodFilter, setMethodFilter] = useState<string>("all");

  const updateConfig = (updates: Partial<BenchmarkConfig>) => {
    const newConfig = { ...config, ...updates };
    setConfig(newConfig);
    onConfigChange(newConfig);
  };

  const toggleScenario = (scenarioId: string) => {
    const scenarios = config.scenarios.includes(scenarioId)
      ? config.scenarios.filter((s) => s !== scenarioId)
      : [...config.scenarios, scenarioId];

    updateConfig({ scenarios });
  };

  const getEndpointKey = (endpoint: EndpointInfo) => `${endpoint.method.toUpperCase()} ${endpoint.path}`;

  const filteredEndpoints = useMemo(() => {
    return endpoints.filter(ep => {
      const matchesSearch = endpointFilter === "" ||
        ep.path.toLowerCase().includes(endpointFilter.toLowerCase()) ||
        (ep.summary?.toLowerCase().includes(endpointFilter.toLowerCase()));
      const matchesMethod = methodFilter === "all" || ep.method.toUpperCase() === methodFilter;
      return matchesSearch && matchesMethod;
    });
  }, [endpoints, endpointFilter, methodFilter]);

  const selectedEndpoints = config.selectedEndpoints || endpoints.map(getEndpointKey);
  const allSelected = selectedEndpoints.length === endpoints.length;

  const toggleEndpoint = (endpoint: EndpointInfo) => {
    const key = getEndpointKey(endpoint);
    const newSelected = selectedEndpoints.includes(key)
      ? selectedEndpoints.filter(e => e !== key)
      : [...selectedEndpoints, key];
    updateConfig({ selectedEndpoints: newSelected });
  };

  const toggleAllEndpoints = () => {
    if (allSelected) {
      updateConfig({ selectedEndpoints: [] });
    } else {
      updateConfig({ selectedEndpoints: endpoints.map(getEndpointKey) });
    }
  };

  const selectFilteredEndpoints = () => {
    const filteredKeys = filteredEndpoints.map(getEndpointKey);
    const newSelected = [...new Set([...selectedEndpoints, ...filteredKeys])];
    updateConfig({ selectedEndpoints: newSelected });
  };

  const deselectFilteredEndpoints = () => {
    const filteredKeys = filteredEndpoints.map(getEndpointKey);
    const newSelected = selectedEndpoints.filter(e => !filteredKeys.includes(e));
    updateConfig({ selectedEndpoints: newSelected });
  };

  const getSelectedScenarioNames = () => {
    return SCENARIOS.filter(s => config.scenarios.includes(s.id)).map(s => s.name).join(", ");
  };

  const getMethodColor = (method: string) => {
    const colors: Record<string, string> = {
      GET: "#10b981",
      POST: "#3b82f6",
      PUT: "#f59e0b",
      PATCH: "#8b5cf6",
      DELETE: "#ef4444",
    };
    return colors[method.toUpperCase()] || "#6b7280";
  };

  return (
    <div style={styles.container}>
      {/* Test Name */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>
          <span>📝</span> Test Name
        </div>
        <input
          type="text"
          placeholder="My API Benchmark"
          value={config.name}
          onChange={(e) => updateConfig({ name: e.target.value })}
          style={styles.input}
        />
      </div>

      {/* Base URL - Required */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>
          <span>🌐</span> Base URL <span style={{ color: "#ef4444", marginLeft: "4px" }}>*</span>
        </div>
        <p style={styles.sectionSubtitle}>
          Enter your actual API base URL (required)
        </p>
        <input
          type="text"
          placeholder="https://your-api.com"
          value={config.baseUrl || ""}
          onChange={(e) => updateConfig({ baseUrl: e.target.value || undefined })}
          style={{
            ...styles.input,
            borderColor: !config.baseUrl ? "#f59e0b" : "#e5e7eb",
          }}
          onFocus={(e) => {
            e.currentTarget.style.borderColor = "#667eea";
            e.currentTarget.style.boxShadow = "0 0 0 3px rgba(102, 126, 234, 0.1)";
          }}
          onBlur={(e) => {
            e.currentTarget.style.borderColor = "#e5e7eb";
            e.currentTarget.style.boxShadow = "none";
          }}
        />
      </div>

      {/* Test Scenarios */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>
          <span>🎯</span> Test Scenarios
        </div>
        <p style={styles.sectionSubtitle}>
          Select one or more scenarios. Each test type simulates different traffic patterns.
        </p>

        <div style={styles.scenariosGrid}>
          {SCENARIOS.map((scenario) => {
            const isSelected = config.scenarios.includes(scenario.id);
            const isHovered = hoveredScenario === scenario.id;

            return (
              <div
                key={scenario.id}
                style={{
                  ...styles.scenarioCard(isSelected, scenario.color, scenario.bgColor),
                  transform: isHovered ? "translateY(-2px)" : "none",
                  boxShadow: isHovered ? "0 8px 25px rgba(0,0,0,0.1)" : "none",
                }}
                onClick={() => toggleScenario(scenario.id)}
                onMouseEnter={() => setHoveredScenario(scenario.id)}
                onMouseLeave={() => setHoveredScenario(null)}
              >
                <div style={styles.scenarioHeader}>
                  <div style={styles.scenarioIcon(scenario.color)}>
                    {scenario.icon}
                  </div>
                  <div style={styles.checkbox(isSelected, scenario.color)}>
                    {isSelected && "✓"}
                  </div>
                </div>

                <div style={styles.scenarioName}>{scenario.name}</div>
                <div style={styles.scenarioShortDesc}>{scenario.shortDesc}</div>

                <div style={styles.scenarioExplanation}>
                  {scenario.explanation}
                </div>

                <div style={styles.scenarioUseCase}>
                  <span>💡</span> {scenario.useCase}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Info Box */}
      <div style={styles.infoBox}>
        <span style={styles.infoIcon}>ℹ️</span>
        <div style={styles.infoText}>
          <strong>Tip:</strong> Start with a <strong>Smoke Test</strong> to verify basic functionality,
          then run a <strong>Load Test</strong> to measure normal performance.
          Use <strong>Stress</strong> and <strong>Spike</strong> tests for capacity planning.
        </div>
      </div>

      {/* Endpoint Selection */}
      {endpoints.length > 0 && (
        <div style={{ ...styles.section, marginTop: "24px" }}>
          <button
            style={styles.advancedToggle}
            onClick={() => setShowEndpoints(!showEndpoints)}
            onMouseOver={(e) => {
              e.currentTarget.style.background = "#f1f5f9";
              e.currentTarget.style.borderColor = "#cbd5e1";
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.background = "#f8fafc";
              e.currentTarget.style.borderColor = "#e2e8f0";
            }}
          >
            <span style={{
              transform: showEndpoints ? "rotate(90deg)" : "rotate(0deg)",
              transition: "transform 0.2s ease",
              display: "inline-block"
            }}>▶</span>
            <span>🎯 Select Endpoints</span>
            <span style={{ marginLeft: "auto", fontSize: "12px", color: "#94a3b8" }}>
              {selectedEndpoints.length} of {endpoints.length} selected
            </span>
          </button>

          {showEndpoints && (
            <div style={styles.advancedContent}>
              {/* Filter Controls */}
              <div style={{ display: "flex", gap: "12px", marginBottom: "16px", flexWrap: "wrap" }}>
                <input
                  type="text"
                  placeholder="🔍 Search endpoints..."
                  value={endpointFilter}
                  onChange={(e) => setEndpointFilter(e.target.value)}
                  style={{ ...styles.configInput, flex: "1", minWidth: "200px" }}
                />
                <select
                  value={methodFilter}
                  onChange={(e) => setMethodFilter(e.target.value)}
                  style={{ ...styles.configInput, width: "120px", cursor: "pointer" }}
                >
                  <option value="all">All Methods</option>
                  <option value="GET">GET</option>
                  <option value="POST">POST</option>
                  <option value="PUT">PUT</option>
                  <option value="PATCH">PATCH</option>
                  <option value="DELETE">DELETE</option>
                </select>
              </div>

              {/* Bulk Actions */}
              <div style={{ display: "flex", gap: "8px", marginBottom: "16px", flexWrap: "wrap" }}>
                <button
                  onClick={toggleAllEndpoints}
                  style={{
                    padding: "8px 16px",
                    borderRadius: "8px",
                    border: "1px solid #e2e8f0",
                    background: allSelected ? "#667eea" : "white",
                    color: allSelected ? "white" : "#475569",
                    cursor: "pointer",
                    fontSize: "13px",
                    fontWeight: "600",
                  }}
                >
                  {allSelected ? "✓ All Selected" : "Select All"}
                </button>
                {endpointFilter || methodFilter !== "all" ? (
                  <>
                    <button
                      onClick={selectFilteredEndpoints}
                      style={{
                        padding: "8px 16px",
                        borderRadius: "8px",
                        border: "1px solid #10b981",
                        background: "white",
                        color: "#10b981",
                        cursor: "pointer",
                        fontSize: "13px",
                        fontWeight: "600",
                      }}
                    >
                      Select Filtered ({filteredEndpoints.length})
                    </button>
                    <button
                      onClick={deselectFilteredEndpoints}
                      style={{
                        padding: "8px 16px",
                        borderRadius: "8px",
                        border: "1px solid #ef4444",
                        background: "white",
                        color: "#ef4444",
                        cursor: "pointer",
                        fontSize: "13px",
                        fontWeight: "600",
                      }}
                    >
                      Deselect Filtered
                    </button>
                  </>
                ) : null}
                <span style={{ marginLeft: "auto", fontSize: "13px", color: "#64748b", alignSelf: "center" }}>
                  Showing {filteredEndpoints.length} of {endpoints.length} endpoints
                </span>
              </div>

              {/* Endpoint List */}
              <div style={{
                maxHeight: "400px",
                overflowY: "auto",
                border: "1px solid #e2e8f0",
                borderRadius: "12px",
                background: "white",
              }}>
                {filteredEndpoints.length === 0 ? (
                  <div style={{ padding: "24px", textAlign: "center", color: "#94a3b8" }}>
                    No endpoints match your filter
                  </div>
                ) : (
                  filteredEndpoints.map((endpoint, index) => {
                    const key = getEndpointKey(endpoint);
                    const isSelected = selectedEndpoints.includes(key);
                    return (
                      <div
                        key={key}
                        onClick={() => toggleEndpoint(endpoint)}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          padding: "12px 16px",
                          borderBottom: index < filteredEndpoints.length - 1 ? "1px solid #f1f5f9" : "none",
                          cursor: "pointer",
                          background: isSelected ? "rgba(102, 126, 234, 0.05)" : "transparent",
                          transition: "background 0.15s ease",
                        }}
                        onMouseOver={(e) => {
                          if (!isSelected) e.currentTarget.style.background = "#f8fafc";
                        }}
                        onMouseOut={(e) => {
                          e.currentTarget.style.background = isSelected ? "rgba(102, 126, 234, 0.05)" : "transparent";
                        }}
                      >
                        {/* Checkbox */}
                        <div style={{
                          width: "20px",
                          height: "20px",
                          borderRadius: "4px",
                          border: `2px solid ${isSelected ? "#667eea" : "#d1d5db"}`,
                          background: isSelected ? "#667eea" : "white",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          marginRight: "12px",
                          flexShrink: 0,
                        }}>
                          {isSelected && <span style={{ color: "white", fontSize: "12px" }}>✓</span>}
                        </div>

                        {/* Method Badge */}
                        <span style={{
                          padding: "4px 8px",
                          borderRadius: "4px",
                          fontSize: "11px",
                          fontWeight: "700",
                          color: "white",
                          background: getMethodColor(endpoint.method),
                          marginRight: "12px",
                          minWidth: "60px",
                          textAlign: "center",
                        }}>
                          {endpoint.method.toUpperCase()}
                        </span>

                        {/* Path and Summary */}
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{
                            fontSize: "14px",
                            fontWeight: "500",
                            color: "#1f2937",
                            fontFamily: "monospace",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}>
                            {endpoint.path}
                          </div>
                          {endpoint.summary && (
                            <div style={{
                              fontSize: "12px",
                              color: "#64748b",
                              marginTop: "2px",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                            }}>
                              {endpoint.summary}
                            </div>
                          )}
                        </div>

                        {/* Tags */}
                        {endpoint.tags && endpoint.tags.length > 0 && (
                          <div style={{ display: "flex", gap: "4px", marginLeft: "12px" }}>
                            {endpoint.tags.slice(0, 2).map(tag => (
                              <span key={tag} style={{
                                padding: "2px 8px",
                                borderRadius: "12px",
                                fontSize: "10px",
                                background: "#f1f5f9",
                                color: "#64748b",
                              }}>
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              {/* Selection Info */}
              <div style={{
                marginTop: "16px",
                padding: "12px 16px",
                background: selectedEndpoints.length === 0 ? "#fef2f2" : "#f0fdf4",
                borderRadius: "8px",
                fontSize: "13px",
                color: selectedEndpoints.length === 0 ? "#991b1b" : "#166534",
                display: "flex",
                alignItems: "center",
                gap: "8px",
              }}>
                <span>{selectedEndpoints.length === 0 ? "⚠️" : "✓"}</span>
                {selectedEndpoints.length === 0
                  ? "No endpoints selected. Please select at least one endpoint to test."
                  : `${selectedEndpoints.length} endpoint${selectedEndpoints.length !== 1 ? "s" : ""} will be tested`}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Advanced Configuration */}
      <div style={{ ...styles.section, marginTop: "24px" }}>
        <button
          style={styles.advancedToggle}
          onClick={() => setShowAdvanced(!showAdvanced)}
          onMouseOver={(e) => {
            e.currentTarget.style.background = "#f1f5f9";
            e.currentTarget.style.borderColor = "#cbd5e1";
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.background = "#f8fafc";
            e.currentTarget.style.borderColor = "#e2e8f0";
          }}
        >
          <span style={{
            transform: showAdvanced ? "rotate(90deg)" : "rotate(0deg)",
            transition: "transform 0.2s ease",
            display: "inline-block"
          }}>▶</span>
          <span>Advanced Configuration</span>
          <span style={{ marginLeft: "auto", fontSize: "12px", color: "#94a3b8" }}>
            Duration, VUs, Thresholds, Authentication
          </span>
        </button>

        {showAdvanced && (
          <div style={styles.advancedContent}>
            <div style={styles.configGrid}>
              <div style={styles.configItem}>
                <label style={styles.configLabel}>Custom Duration</label>
                <input
                  type="text"
                  placeholder="e.g., 10m, 30s"
                  value={config.duration || ""}
                  onChange={(e) => updateConfig({ duration: e.target.value })}
                  style={styles.configInput}
                />
              </div>

              <div style={styles.configItem}>
                <label style={styles.configLabel}>Virtual Users (VUs)</label>
                <input
                  type="number"
                  placeholder="e.g., 100"
                  value={config.vus || ""}
                  onChange={(e) =>
                    updateConfig({ vus: parseInt(e.target.value) || undefined })
                  }
                  style={styles.configInput}
                />
              </div>

              <div style={styles.configItem}>
                <label style={styles.configLabel}>Ramp-up Time</label>
                <input
                  type="text"
                  placeholder="e.g., 2m"
                  value={config.rampUp || ""}
                  onChange={(e) => updateConfig({ rampUp: e.target.value })}
                  style={styles.configInput}
                />
              </div>
            </div>

            {/* Authentication Section */}
            <div style={styles.authSection}>
              <div style={styles.authHeader}>
                <span style={styles.authTitle}>🔐 Authentication</span>
                <div
                  style={styles.toggle(authEnabled)}
                  onClick={() => {
                    setAuthEnabled(!authEnabled);
                    if (authEnabled) {
                      updateConfig({ auth: undefined });
                    }
                  }}
                >
                  <div style={styles.toggleKnob(authEnabled)} />
                </div>
              </div>

              {authEnabled && (
                <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                  <div style={styles.configItem}>
                    <label style={styles.configLabel}>Auth Type</label>
                    <select
                      value={config.auth?.type || "bearer"}
                      onChange={(e) =>
                        updateConfig({
                          auth: { ...config.auth, type: e.target.value as any },
                        })
                      }
                      style={{ ...styles.configInput, cursor: "pointer" }}
                    >
                      <option value="bearer">Bearer Token (JWT)</option>
                      <option value="apiKey">API Key</option>
                      <option value="basic">Basic Auth</option>
                      <option value="oauth2">OAuth 2.0</option>
                    </select>
                  </div>

                  {config.auth?.type === "bearer" && (
                    <div style={styles.configItem}>
                      <label style={styles.configLabel}>Token</label>
                      <input
                        type="password"
                        placeholder="Enter JWT token"
                        value={config.auth?.token || ""}
                        onChange={(e) =>
                          updateConfig({
                            auth: { ...config.auth, type: "bearer", token: e.target.value },
                          })
                        }
                        style={styles.configInput}
                      />
                    </div>
                  )}

                  {config.auth?.type === "apiKey" && (
                    <>
                      <div style={styles.configItem}>
                        <label style={styles.configLabel}>API Key</label>
                        <input
                          type="password"
                          placeholder="Enter API key"
                          value={config.auth?.apiKey || ""}
                          onChange={(e) =>
                            updateConfig({
                              auth: { ...config.auth, type: "apiKey", apiKey: e.target.value },
                            })
                          }
                          style={styles.configInput}
                        />
                      </div>
                      <div style={styles.configItem}>
                        <label style={styles.configLabel}>Header Name</label>
                        <input
                          type="text"
                          placeholder="X-API-Key"
                          value={config.auth?.header || "X-API-Key"}
                          onChange={(e) =>
                            updateConfig({
                              auth: { ...config.auth, type: "apiKey", header: e.target.value },
                            })
                          }
                          style={styles.configInput}
                        />
                      </div>
                    </>
                  )}

                  {config.auth?.type === "basic" && (
                    <>
                      <div style={styles.configItem}>
                        <label style={styles.configLabel}>Username</label>
                        <input
                          type="text"
                          placeholder="Enter username"
                          value={config.auth?.username || ""}
                          onChange={(e) =>
                            updateConfig({
                              auth: { ...config.auth, type: "basic", username: e.target.value },
                            })
                          }
                          style={styles.configInput}
                        />
                      </div>
                      <div style={styles.configItem}>
                        <label style={styles.configLabel}>Password</label>
                        <input
                          type="password"
                          placeholder="Enter password"
                          value={config.auth?.password || ""}
                          onChange={(e) =>
                            updateConfig({
                              auth: { ...config.auth, type: "basic", password: e.target.value },
                            })
                          }
                          style={styles.configInput}
                        />
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Configuration Summary */}
      <div style={styles.summary}>
        <div style={styles.summaryTitle}>
          <span>📋</span> Configuration Summary
        </div>
        <div style={styles.summaryGrid}>
          <div style={styles.summaryItem}>
            <div style={styles.summaryLabel}>Selected Tests</div>
            <div style={styles.summaryValue}>{config.scenarios.length} scenario(s)</div>
          </div>
          <div style={styles.summaryItem}>
            <div style={styles.summaryLabel}>Scenarios</div>
            <div style={styles.summaryValue}>{getSelectedScenarioNames() || "None"}</div>
          </div>
          {config.duration && (
            <div style={styles.summaryItem}>
              <div style={styles.summaryLabel}>Duration</div>
              <div style={styles.summaryValue}>{config.duration}</div>
            </div>
          )}
          {config.vus && (
            <div style={styles.summaryItem}>
              <div style={styles.summaryLabel}>Virtual Users</div>
              <div style={styles.summaryValue}>{config.vus} VUs</div>
            </div>
          )}
          <div style={styles.summaryItem}>
            <div style={styles.summaryLabel}>Authentication</div>
            <div style={styles.summaryValue}>
              {authEnabled ? `✓ ${config.auth?.type || "bearer"}` : "Not configured"}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TestConfigurator;
