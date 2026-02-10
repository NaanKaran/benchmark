import React, { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import benchmarkService from "../services/benchmark.service";
import type { BenchmarkResult } from "../types/benchmark.types";
import { Modal } from "../components/common/Modal";
import { Button } from "../components/common/Button";
import { Card } from "../components/common/Card";
import { Badge } from "../components/common/Badge";
import { Input } from "../components/common/Input";
import { Select } from "../components/common/Select";
import { colors, spacing, typography, borderRadius, shadows } from "../styles/design-system";

export const Dashboard: React.FC = () => {
  const [benchmarks, setBenchmarks] = useState<BenchmarkResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);

  // Filter states
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [gradeFilter, setGradeFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"date" | "name" | "grade">("date");

  // Modal states
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    benchmarkId: string;
    benchmarkName: string;
  }>({
    isOpen: false,
    benchmarkId: "",
    benchmarkName: "",
  });

  useEffect(() => {
    const loadBenchmarks = async () => {
      try {
        const data = await benchmarkService.listBenchmarks(20);
        setBenchmarks(data);
      } catch (error) {
        console.error("Failed to load benchmarks:", error);
      } finally {
        setLoading(false);
      }
    };

    loadBenchmarks();
  }, []);

  const openDeleteModal = (id: string, name: string) => {
    setDeleteModal({
      isOpen: true,
      benchmarkId: id,
      benchmarkName: name,
    });
  };

  const closeDeleteModal = () => {
    if (deleting) return;
    setDeleteModal({
      isOpen: false,
      benchmarkId: "",
      benchmarkName: "",
    });
  };

  const handleDeleteConfirm = async () => {
    const { benchmarkId } = deleteModal;

    setDeleting(benchmarkId);
    try {
      await benchmarkService.deleteBenchmark(benchmarkId);
      setBenchmarks(benchmarks.filter((b) => b._id !== benchmarkId));
      closeDeleteModal();
    } catch (error) {
      console.error("Failed to delete benchmark:", error);
      setDeleting(null);
    } finally {
      if (deleting) {
        setDeleting(null);
      }
    }
  };

  // Filter and sort benchmarks
  const filteredBenchmarks = useMemo(() => {
    let filtered = [...benchmarks];

    if (searchQuery) {
      filtered = filtered.filter((b) =>
        b.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter((b) => b.status === statusFilter);
    }

    if (gradeFilter !== "all") {
      filtered = filtered.filter((b) => b.performanceGrade === gradeFilter);
    }

    filtered.sort((a, b) => {
      switch (sortBy) {
        case "name":
          return a.name.localeCompare(b.name);
        case "grade":
          const gradeOrder = { A: 1, B: 2, C: 3, D: 4, F: 5 };
          const gradeA = gradeOrder[a.performanceGrade as keyof typeof gradeOrder] || 999;
          const gradeB = gradeOrder[b.performanceGrade as keyof typeof gradeOrder] || 999;
          return gradeA - gradeB;
        case "date":
        default:
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });

    return filtered;
  }, [benchmarks, searchQuery, statusFilter, gradeFilter, sortBy]);

  const getStatusVariant = (status: string): "success" | "info" | "error" | "warning" => {
    switch (status) {
      case "completed":
        return "success";
      case "running":
        return "info";
      case "failed":
        return "error";
      default:
        return "warning";
    }
  };

  const getGradeColor = (grade?: string) => {
    return colors.grade[grade as keyof typeof colors.grade] || colors.gray[500];
  };

  // Styles
  const containerStyle: React.CSSProperties = {
    padding: spacing[6],
    maxWidth: "1400px",
    margin: "0 auto",
    fontFamily: typography.fontFamily.sans,
  };

  const headerStyle: React.CSSProperties = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing[8],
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

  const filterGridStyle: React.CSSProperties = {
    display: "grid",
    gridTemplateColumns: "2fr 1fr 1fr 1fr",
    gap: spacing[4],
    alignItems: "end",
  };

  const resultsCountStyle: React.CSSProperties = {
    marginTop: spacing[4],
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  };

  const emptyStateStyle: React.CSSProperties = {
    textAlign: "center",
    padding: spacing[12],
  };

  const emptyTextStyle: React.CSSProperties = {
    fontSize: typography.fontSize.xl,
    color: colors.text.secondary,
    marginBottom: spacing[6],
  };

  const tableContainerStyle: React.CSSProperties = {
    overflowX: "auto",
    borderRadius: borderRadius.xl,
    boxShadow: shadows.sm,
  };

  const tableStyle: React.CSSProperties = {
    width: "100%",
    borderCollapse: "separate",
    borderSpacing: "0",
    backgroundColor: colors.surface,
  };

  const theadStyle: React.CSSProperties = {
    backgroundColor: colors.gray[50],
  };

  const thStyle: React.CSSProperties = {
    padding: spacing[4],
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    borderBottom: `2px solid ${colors.gray[200]}`,
    textAlign: "left",
  };

  const tdStyle: React.CSSProperties = {
    padding: spacing[4],
    borderBottom: `1px solid ${colors.gray[200]}`,
    fontSize: typography.fontSize.sm,
    color: colors.text.primary,
  };

  const gradeCircleStyle = (grade: string): React.CSSProperties => ({
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: "48px",
    height: "48px",
    borderRadius: borderRadius.full,
    backgroundColor: getGradeColor(grade),
    color: colors.text.inverse,
    fontWeight: typography.fontWeight.bold,
    fontSize: typography.fontSize.xl,
  });

  const actionButtonsStyle: React.CSSProperties = {
    display: "flex",
    gap: spacing[2],
    justifyContent: "center",
  };

  const loadingStyle: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: spacing[12],
    fontSize: typography.fontSize.lg,
    color: colors.text.secondary,
  };

  return (
    <div style={containerStyle}>
      {/* Header */}
      <div style={headerStyle}>
        <div>
          <h1 style={titleStyle}>Dashboard</h1>
          <p style={subtitleStyle}>View and manage your API benchmarks</p>
        </div>
        <Link to="/new-benchmark" style={{ textDecoration: "none" }}>
          <Button variant="primary" size="lg" icon={
            <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
            </svg>
          }>
            New Benchmark
          </Button>
        </Link>
      </div>

      {/* Filter Controls */}
      {!loading && benchmarks.length > 0 && (
        <Card padding={6} style={{ marginBottom: spacing[6] }}>
          <div style={filterGridStyle}>
            <Input
              placeholder="Search by name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              fullWidth
              icon={
                <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                </svg>
              }
            />

            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              fullWidth
              options={[
                { value: "all", label: "All Status" },
                { value: "completed", label: "Completed" },
                { value: "running", label: "Running" },
                { value: "failed", label: "Failed" },
                { value: "pending", label: "Pending" },
              ]}
            />

            <Select
              value={gradeFilter}
              onChange={(e) => setGradeFilter(e.target.value)}
              fullWidth
              options={[
                { value: "all", label: "All Grades" },
                { value: "A", label: "Grade A" },
                { value: "B", label: "Grade B" },
                { value: "C", label: "Grade C" },
                { value: "D", label: "Grade D" },
                { value: "F", label: "Grade F" },
              ]}
            />

            <Select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "date" | "name" | "grade")}
              fullWidth
              options={[
                { value: "date", label: "Date (Newest)" },
                { value: "name", label: "Name (A-Z)" },
                { value: "grade", label: "Grade (Best)" },
              ]}
            />
          </div>

          <div style={resultsCountStyle}>
            Showing <strong>{filteredBenchmarks.length}</strong> of <strong>{benchmarks.length}</strong> benchmark{benchmarks.length !== 1 ? "s" : ""}
          </div>
        </Card>
      )}

      {/* Loading State */}
      {loading && (
        <Card>
          <div style={loadingStyle}>
            <svg style={{ animation: "spin 1s linear infinite", width: "24px", height: "24px", marginRight: spacing[3] }} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle style={{ opacity: 0.25 }} cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path style={{ opacity: 0.75 }} fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            Loading benchmarks...
          </div>
        </Card>
      )}

      {/* Empty State - No Benchmarks */}
      {!loading && benchmarks.length === 0 && (
        <Card>
          <div style={emptyStateStyle}>
            <div style={{ fontSize: "64px", marginBottom: spacing[4] }}>📊</div>
            <p style={emptyTextStyle}>No benchmarks yet</p>
            <Link to="/new-benchmark" style={{ textDecoration: "none" }}>
              <Button variant="primary" size="lg">
                Create Your First Benchmark
              </Button>
            </Link>
          </div>
        </Card>
      )}

      {/* Empty State - No Results After Filter */}
      {!loading && benchmarks.length > 0 && filteredBenchmarks.length === 0 && (
        <Card>
          <div style={emptyStateStyle}>
            <div style={{ fontSize: "48px", marginBottom: spacing[4] }}>🔍</div>
            <p style={emptyTextStyle}>No benchmarks match your filters</p>
            <Button
              variant="secondary"
              onClick={() => {
                setSearchQuery("");
                setStatusFilter("all");
                setGradeFilter("all");
              }}
            >
              Clear Filters
            </Button>
          </div>
        </Card>
      )}

      {/* Benchmarks Table */}
      {!loading && filteredBenchmarks.length > 0 && (
        <div style={tableContainerStyle}>
          <table style={tableStyle}>
            <thead style={theadStyle}>
              <tr>
                <th style={thStyle}>Name</th>
                <th style={thStyle}>Status</th>
                <th style={{ ...thStyle, textAlign: "center" }}>Grade</th>
                <th style={{ ...thStyle, textAlign: "right" }}>P95 Latency</th>
                <th style={{ ...thStyle, textAlign: "right" }}>RPS</th>
                <th style={thStyle}>Date</th>
                <th style={{ ...thStyle, textAlign: "center" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredBenchmarks.map((benchmark) => (
                <tr key={benchmark._id} style={{ transition: "background-color 0.15s ease" }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.gray[50]}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
                >
                  <td style={tdStyle}>
                    <div style={{ fontWeight: typography.fontWeight.medium }}>
                      {benchmark.name}
                    </div>
                  </td>
                  <td style={tdStyle}>
                    <Badge variant={getStatusVariant(benchmark.status)}>
                      {benchmark.status}
                    </Badge>
                  </td>
                  <td style={{ ...tdStyle, textAlign: "center" }}>
                    {benchmark.performanceGrade && (
                      <span style={gradeCircleStyle(benchmark.performanceGrade)}>
                        {benchmark.performanceGrade}
                      </span>
                    )}
                  </td>
                  <td style={{ ...tdStyle, textAlign: "right", fontFamily: typography.fontFamily.mono }}>
                    {benchmark.results?.summary?.p95Latency?.toFixed(2) ?? "-"} ms
                  </td>
                  <td style={{ ...tdStyle, textAlign: "right", fontFamily: typography.fontFamily.mono }}>
                    {benchmark.results?.summary?.rps?.toFixed(0) ?? "-"}
                  </td>
                  <td style={tdStyle}>
                    {new Date(benchmark.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </td>
                  <td style={tdStyle}>
                    <div style={actionButtonsStyle}>
                      <Link to={`/benchmark/${benchmark._id}`} style={{ textDecoration: "none" }}>
                        <Button variant="primary" size="sm">
                          View
                        </Button>
                      </Link>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => openDeleteModal(benchmark._id, benchmark.name)}
                        disabled={deleting === benchmark._id}
                        loading={deleting === benchmark._id}
                      >
                        Delete
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModal.isOpen}
        onClose={closeDeleteModal}
        onConfirm={handleDeleteConfirm}
        title="Delete Benchmark"
        message={`Are you sure you want to delete "${deleteModal.benchmarkName}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        confirmVariant="danger"
        isLoading={deleting === deleteModal.benchmarkId}
      />
    </div>
  );
};

export default Dashboard;
