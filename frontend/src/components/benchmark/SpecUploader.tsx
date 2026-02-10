/**
 * Spec Uploader Component
 * Upload OpenAPI spec via URL, file upload, or auto-discovery
 */

import React, { useState } from "react";
import benchmarkService from "../../services/benchmark.service";
import type { SpecSource, ParsedSpec } from "../../types/benchmark.types";

interface SpecUploaderProps {
  onSpecParsed: (spec: ParsedSpec, source: SpecSource) => void;
  onError: (error: string) => void;
}

const styles = {
  container: {
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
  },
  tabs: {
    display: "flex",
    gap: "8px",
    marginBottom: "32px",
    background: "#f3f4f6",
    padding: "6px",
    borderRadius: "14px",
  },
  tab: (active: boolean) => ({
    flex: 1,
    padding: "14px 20px",
    border: "none",
    borderRadius: "10px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "600" as const,
    transition: "all 0.2s ease",
    background: active ? "white" : "transparent",
    color: active ? "#667eea" : "#6b7280",
    boxShadow: active ? "0 2px 8px rgba(0,0,0,0.08)" : "none",
  }),
  tabIcon: {
    marginRight: "8px",
    fontSize: "16px",
  },
  content: {
    minHeight: "280px",
  },
  inputGroup: {
    marginBottom: "20px",
  },
  label: {
    display: "block",
    marginBottom: "10px",
    fontSize: "14px",
    fontWeight: "600" as const,
    color: "#374151",
  },
  input: {
    width: "100%",
    padding: "16px 20px",
    borderWidth: "2px",
    borderStyle: "solid",
    borderColor: "#e5e7eb",
    borderRadius: "12px",
    fontSize: "15px",
    transition: "all 0.2s ease",
    outline: "none",
    boxSizing: "border-box" as const,
  },
  inputFocus: {
    borderColor: "#667eea",
    boxShadow: "0 0 0 3px rgba(102, 126, 234, 0.1)",
  },
  button: (disabled: boolean) => ({
    width: "100%",
    padding: "16px 24px",
    background: disabled
      ? "#e5e7eb"
      : "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    color: disabled ? "#9ca3af" : "white",
    border: "none",
    borderRadius: "12px",
    fontSize: "16px",
    fontWeight: "700" as const,
    cursor: disabled ? "not-allowed" : "pointer",
    transition: "all 0.2s ease",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "10px",
    boxShadow: disabled ? "none" : "0 4px 15px rgba(102, 126, 234, 0.3)",
  }),
  hint: {
    marginTop: "16px",
    fontSize: "13px",
    color: "#9ca3af",
    display: "flex",
    alignItems: "center",
    gap: "6px",
  },
  dropzone: (active: boolean) => ({
    border: `2px dashed ${active ? "#667eea" : "#d1d5db"}`,
    borderRadius: "16px",
    padding: "48px 32px",
    textAlign: "center" as const,
    cursor: "pointer",
    transition: "all 0.2s ease",
    background: active ? "rgba(102, 126, 234, 0.05)" : "#fafafa",
  }),
  dropzoneIcon: {
    width: "64px",
    height: "64px",
    margin: "0 auto 20px",
    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    borderRadius: "16px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "white",
  },
  dropzoneText: {
    fontSize: "16px",
    fontWeight: "600" as const,
    color: "#374151",
    marginBottom: "8px",
  },
  dropzoneSubtext: {
    fontSize: "14px",
    color: "#9ca3af",
    marginBottom: "20px",
  },
  browseButton: {
    display: "inline-block",
    padding: "12px 28px",
    background: "white",
    border: "2px solid #667eea",
    borderRadius: "10px",
    color: "#667eea",
    fontWeight: "600" as const,
    fontSize: "14px",
    cursor: "pointer",
    transition: "all 0.2s ease",
  },
  fileTypes: {
    marginTop: "20px",
    display: "flex",
    justifyContent: "center",
    gap: "12px",
  },
  fileType: {
    padding: "6px 14px",
    background: "#f3f4f6",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "600" as const,
    color: "#6b7280",
  },
  exampleUrl: {
    marginTop: "12px",
    padding: "12px 16px",
    background: "#f8fafc",
    borderRadius: "10px",
    border: "1px solid #e2e8f0",
  },
  exampleLabel: {
    fontSize: "11px",
    textTransform: "uppercase" as const,
    letterSpacing: "0.5px",
    color: "#94a3b8",
    marginBottom: "6px",
    fontWeight: "600" as const,
  },
  exampleValue: {
    fontSize: "13px",
    color: "#667eea",
    fontFamily: "monospace",
    cursor: "pointer",
  },
  spinner: {
    width: "20px",
    height: "20px",
    border: "3px solid rgba(255,255,255,0.3)",
    borderTop: "3px solid white",
    borderRadius: "50%",
    animation: "spin 1s linear infinite",
  },
};

export const SpecUploader: React.FC<SpecUploaderProps> = ({
  onSpecParsed,
  onError,
}) => {
  const [activeTab, setActiveTab] = useState<"url" | "file" | "autodiscover">(
    "url"
  );
  const [loading, setLoading] = useState(false);
  const [specUrl, setSpecUrl] = useState("");
  const [baseUrl, setBaseUrl] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [inputFocused, setInputFocused] = useState(false);

  const handleParseFromUrl = async () => {
    if (!specUrl.trim()) {
      onError("Please enter a valid URL");
      return;
    }

    setLoading(true);
    try {
      const source: SpecSource = {
        source: "url",
        url: specUrl,
      };

      const parsedSpec = await benchmarkService.parseSpec(source);
      onSpecParsed(parsedSpec, source);
    } catch (error: any) {
      onError(error.message || "Failed to parse spec from URL");
    } finally {
      setLoading(false);
    }
  };

  const handleAutoDiscover = async () => {
    if (!baseUrl.trim()) {
      onError("Please enter a valid base URL");
      return;
    }

    setLoading(true);
    try {
      const source: SpecSource = {
        source: "auto-discover",
        url: baseUrl,
      };

      const parsedSpec = await benchmarkService.parseSpec(source);
      onSpecParsed(parsedSpec, source);
    } catch (error: any) {
      onError(error.message || "Failed to auto-discover spec");
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (file: File) => {
    setLoading(true);
    try {
      const content = await file.text();
      let specData;

      if (file.name.endsWith(".json")) {
        specData = JSON.parse(content);
      } else if (file.name.endsWith(".yaml") || file.name.endsWith(".yml")) {
        const yaml = await import("js-yaml");
        specData = yaml.load(content);
      } else {
        throw new Error(
          "Unsupported file type. Please upload .json, .yaml, or .yml file"
        );
      }

      const source: SpecSource = {
        source: "object",
        data: specData,
      };

      const parsedSpec = await benchmarkService.parseSpec(source);
      onSpecParsed(parsedSpec, source);
    } catch (error: any) {
      onError(error.message || "Failed to parse uploaded file");
    } finally {
      setLoading(false);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileUpload(e.target.files[0]);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent, action: () => void) => {
    if (e.key === "Enter") {
      action();
    }
  };

  return (
    <div style={styles.container}>
      <style>
        {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}
      </style>

      {/* Tabs */}
      <div style={styles.tabs}>
        <button
          style={styles.tab(activeTab === "url")}
          onClick={() => setActiveTab("url")}
        >
          <span style={styles.tabIcon}>🔗</span>
          URL
        </button>
        <button
          style={styles.tab(activeTab === "file")}
          onClick={() => setActiveTab("file")}
        >
          <span style={styles.tabIcon}>📄</span>
          Upload File
        </button>
        <button
          style={styles.tab(activeTab === "autodiscover")}
          onClick={() => setActiveTab("autodiscover")}
        >
          <span style={styles.tabIcon}>🔍</span>
          Auto-Discover
        </button>
      </div>

      {/* Content */}
      <div style={styles.content}>
        {activeTab === "url" && (
          <div>
            <div style={styles.inputGroup}>
              <label style={styles.label}>OpenAPI/Swagger Specification URL</label>
              <input
                type="text"
                placeholder="https://api.example.com/swagger.json"
                value={specUrl}
                onChange={(e) => setSpecUrl(e.target.value)}
                onFocus={() => setInputFocused(true)}
                onBlur={() => setInputFocused(false)}
                onKeyPress={(e) => handleKeyPress(e, handleParseFromUrl)}
                disabled={loading}
                style={{
                  ...styles.input,
                  ...(inputFocused ? styles.inputFocus : {}),
                }}
              />
            </div>

            <div style={styles.exampleUrl}>
              <div style={styles.exampleLabel}>Try an example</div>
              <div
                style={styles.exampleValue}
                onClick={() => setSpecUrl("https://petstore.swagger.io/v2/swagger.json")}
              >
                https://petstore.swagger.io/v2/swagger.json
              </div>
            </div>

            <button
              onClick={handleParseFromUrl}
              disabled={loading || !specUrl.trim()}
              style={styles.button(loading || !specUrl.trim())}
            >
              {loading ? (
                <>
                  <div style={styles.spinner} />
                  Parsing Specification...
                </>
              ) : (
                <>
                  <span>Parse Specification</span>
                  <span>→</span>
                </>
              )}
            </button>

            <div style={styles.hint}>
              <span>💡</span>
              Supports OpenAPI 2.0 (Swagger), OpenAPI 3.0, and OpenAPI 3.1
            </div>
          </div>
        )}

        {activeTab === "file" && (
          <div
            style={styles.dropzone(dragActive)}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <div style={styles.dropzoneIcon}>
              <svg
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
            </div>
            <p style={styles.dropzoneText}>
              {dragActive ? "Drop your file here!" : "Drag & drop your spec file"}
            </p>
            <p style={styles.dropzoneSubtext}>or click to browse</p>

            <label>
              <input
                type="file"
                accept=".json,.yaml,.yml"
                onChange={handleFileInputChange}
                disabled={loading}
                style={{ display: "none" }}
              />
              <span
                style={styles.browseButton}
                onMouseOver={(e) => {
                  e.currentTarget.style.background = "#667eea";
                  e.currentTarget.style.color = "white";
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.background = "white";
                  e.currentTarget.style.color = "#667eea";
                }}
              >
                {loading ? "Uploading..." : "Browse Files"}
              </span>
            </label>

            <div style={styles.fileTypes}>
              <span style={styles.fileType}>.json</span>
              <span style={styles.fileType}>.yaml</span>
              <span style={styles.fileType}>.yml</span>
            </div>
          </div>
        )}

        {activeTab === "autodiscover" && (
          <div>
            <div style={styles.inputGroup}>
              <label style={styles.label}>API Base URL</label>
              <input
                type="text"
                placeholder="https://api.example.com"
                value={baseUrl}
                onChange={(e) => setBaseUrl(e.target.value)}
                onFocus={() => setInputFocused(true)}
                onBlur={() => setInputFocused(false)}
                onKeyPress={(e) => handleKeyPress(e, handleAutoDiscover)}
                disabled={loading}
                style={{
                  ...styles.input,
                  ...(inputFocused ? styles.inputFocus : {}),
                }}
              />
            </div>

            <button
              onClick={handleAutoDiscover}
              disabled={loading || !baseUrl.trim()}
              style={styles.button(loading || !baseUrl.trim())}
            >
              {loading ? (
                <>
                  <div style={styles.spinner} />
                  Discovering...
                </>
              ) : (
                <>
                  <span>🔍</span>
                  <span>Auto-Discover Specification</span>
                </>
              )}
            </button>

            <div style={styles.hint}>
              <span>💡</span>
              We'll check common paths: /swagger.json, /openapi.json, /api-docs, /v2/api-docs, /v3/api-docs
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SpecUploader;
