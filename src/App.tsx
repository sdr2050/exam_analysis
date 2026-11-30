/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from "react";
import { parseCbseGazette, recomputeGazetteFromCandidates } from "./utils/gazetteParser";
import {
  applySectionMappingToGazette,
  clearSectionMappingFromGazette,
  parseSectionMappingText,
  ParsedSectionFile,
} from "./utils/sectionMapper";
import { ParsedGazette, CandidateRecord } from "./types/exam";
import {
  SAMPLE_GAZETTE_TEXT,
  SAMPLE_GAZETTE_FILENAME,
  SAMPLE_SECTION_CSV,
  SAMPLE_SECTION_FILENAME,
} from "./data/sampleGazette";
import {
  exportCompleteResultCSV,
  exportSubjectAnalysisCSV,
  exportSubjectToppersCSV,
} from "./utils/csvExporter";
import { Navbar } from "./components/Navbar";
import { HeaderMetadataBanner } from "./components/HeaderMetadataBanner";
import { ExecutiveOverview } from "./components/ExecutiveOverview";
import { SubjectBreakdown } from "./components/SubjectBreakdown";
import { CustomAnalysisWorkbench } from "./components/CustomAnalysisWorkbench";
import { StudentDirectory } from "./components/StudentDirectory";
import { StudentScorecardDrawer } from "./components/StudentScorecardDrawer";
import { UploadModal } from "./components/UploadModal";
import { SectionUploadModal } from "./components/SectionUploadModal";
import { PrintableReport } from "./components/PrintableReport";

function buildDefaultSampleGazette(): ParsedGazette {
  const base = parseCbseGazette(SAMPLE_GAZETTE_TEXT, SAMPLE_GAZETTE_FILENAME);
  const defaultSections = parseSectionMappingText(
    SAMPLE_SECTION_CSV,
    SAMPLE_SECTION_FILENAME
  );
  return applySectionMappingToGazette(base, defaultSections);
}

export default function App() {
  // Initialize with bundled demo gazette + default section mapping for instant zero-latency load
  const [fullGazette, setFullGazette] = useState<ParsedGazette>(() =>
    buildDefaultSampleGazette()
  );

  const [selectedSections, setSelectedSections] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<"overview" | "subjects" | "custom" | "students">("overview");
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isSectionUploadOpen, setIsSectionUploadOpen] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState<CandidateRecord | null>(null);

  // Cross-view drill down state
  const [drillDownBand, setDrillDownBand] = useState<string | undefined>(undefined);
  const [drillDownSubject, setDrillDownSubject] = useState<string | undefined>(undefined);
  const [drillDownGrade, setDrillDownGrade] = useState<string | undefined>(undefined);
  const [drillDownStatuses, setDrillDownStatuses] = useState<string[] | undefined>(undefined);
  const [directorySubject, setDirectorySubject] = useState<string | undefined>(undefined);
  const [directoryStatuses, setDirectoryStatuses] = useState<string[] | undefined>(undefined);

  // Toast feedback state
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // Recompute gazette analytics (Quality Index, Distinctions, Top 5, Subject Stats, Insights) for active sections
  const activeGazette = useMemo(() => {
    if (selectedSections.length === 0 || fullGazette.sections.length === 0) {
      return fullGazette;
    }
    const filtered = fullGazette.candidates.filter((c) =>
      selectedSections.includes(c.section || "Unassigned")
    );
    return recomputeGazetteFromCandidates(fullGazette, filtered);
  }, [fullGazette, selectedSections]);

  const handleToggleSection = (sec: string) => {
    setSelectedSections((prev) => {
      const next = prev.includes(sec) ? prev.filter((s) => s !== sec) : [...prev, sec];
      return next.length === fullGazette.sections.length ? [] : next;
    });
  };

  const handleSectionMappingLoaded = (mapping: ParsedSectionFile) => {
    const merged = applySectionMappingToGazette(fullGazette, mapping);
    setFullGazette(merged);
    setSelectedSections([]);
    const namedSections = merged.sections.filter((s) => s !== "Unassigned").length;
    showToast(
      `Mapped ${merged.sectionMatchedCount ?? 0} of ${merged.candidates.length} students across ${namedSections} section(s)`
    );
  };

  const handleClearSectionMapping = () => {
    const cleared = clearSectionMappingFromGazette(fullGazette);
    setFullGazette(cleared);
    setSelectedSections([]);
    showToast("Removed section mapping file");
  };

  const handleResetToSample = () => {
    const sample = buildDefaultSampleGazette();
    setFullGazette(sample);
    setSelectedSections([]);
    setDrillDownBand(undefined);
    setDrillDownSubject(undefined);
    setDrillDownGrade(undefined);
    setDrillDownStatuses(undefined);
    setDirectorySubject(undefined);
    setDirectoryStatuses(undefined);
    showToast("Restored demo gazette & default sections");
  };

  const handleGazetteLoaded = (newGazette: ParsedGazette) => {
    setFullGazette(newGazette);
    setSelectedSections([]);
    setActiveTab("overview");
    setDrillDownBand(undefined);
    setDrillDownSubject(undefined);
    setDrillDownGrade(undefined);
    setDrillDownStatuses(undefined);
    setDirectorySubject(undefined);
    setDirectoryStatuses(undefined);
    showToast(`Loaded ${newGazette.fileName} (${newGazette.summary.totalCandidates} candidates)`);
  };

  const handleExportComplete = () => {
    exportCompleteResultCSV(activeGazette);
    showToast(`Exported ${activeGazette.fileName.replace(/\.[^/.]+$/, "")}_complete_result.csv`);
  };

  const handleExportSubject = () => {
    exportSubjectAnalysisCSV(activeGazette);
    showToast(`Exported ${activeGazette.fileName.replace(/\.[^/.]+$/, "")}_subject_analysis.csv`);
  };

  const handleExportSubjectToppers = () => {
    exportSubjectToppersCSV(activeGazette);
    showToast(`Exported ${activeGazette.fileName.replace(/\.[^/.]+$/, "")}_subject_top5_students.csv`);
  };

  const handlePrint = () => {
    window.print();
  };

  // Drill-down triggers
  const handleFilterByBand = (bandLabel: string) => {
    setDrillDownBand(bandLabel);
    setDrillDownSubject(undefined);
    setDrillDownGrade(undefined);
    setDrillDownStatuses(undefined);
    setActiveTab("custom");
  };

  const handleFilterByGrade = (grade: string) => {
    setDrillDownGrade(grade);
    setDrillDownBand(undefined);
    setDrillDownSubject(undefined);
    setDrillDownStatuses(undefined);
    setActiveTab("custom");
  };

  const handleFilterBySubject = (subjectCode: string, statuses?: string[]) => {
    setDrillDownSubject(subjectCode);
    setDrillDownBand(undefined);
    setDrillDownGrade(undefined);
    setDrillDownStatuses(statuses);
    setActiveTab("custom");
  };

  const handleViewSubjectStudents = (subjectCode: string, statuses: string[]) => {
    setDirectorySubject(subjectCode);
    setDirectoryStatuses(statuses);
    setActiveTab("students");
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-blue-100 selection:text-blue-900">
      {/* Top Navigation Bar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenUpload={() => setIsUploadOpen(true)}
        onExportCompleteCSV={handleExportComplete}
        onExportSubjectCSV={handleExportSubject}
        onPrint={handlePrint}
        schoolCode={fullGazette.schoolCode}
      />

      {/* Header Metadata Banner + Global Section Filter */}
      <div className="no-print">
        <HeaderMetadataBanner
          fullGazette={fullGazette}
          activeGazette={activeGazette}
          selectedSections={selectedSections}
          onToggleSection={handleToggleSection}
          onClearSectionFilter={() => setSelectedSections([])}
          onResetToSample={handleResetToSample}
          onOpenUpload={() => setIsUploadOpen(true)}
          onOpenSectionUpload={() => setIsSectionUploadOpen(true)}
          onClearSectionMapping={handleClearSectionMapping}
        />
      </div>

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 no-print">
        {activeTab === "overview" && (
          <ExecutiveOverview
            gazette={activeGazette}
            onSelectCandidate={setSelectedCandidate}
            onFilterByBand={handleFilterByBand}
            onFilterByGrade={handleFilterByGrade}
            onNavigateToSubjects={() => setActiveTab("subjects")}
            onViewSubjectStudents={handleViewSubjectStudents}
            onExportSubjectToppers={handleExportSubjectToppers}
          />
        )}

        {activeTab === "subjects" && (
          <SubjectBreakdown
            gazette={activeGazette}
            onFilterBySubject={handleFilterBySubject}
            onViewSubjectStudents={handleViewSubjectStudents}
          />
        )}

        {activeTab === "custom" && (
          <CustomAnalysisWorkbench
            gazette={activeGazette}
            onSelectCandidate={setSelectedCandidate}
            initialBand={drillDownBand}
            initialSubject={drillDownSubject}
            initialGrade={drillDownGrade}
            initialStatuses={drillDownStatuses}
          />
        )}

        {activeTab === "students" && (
          <StudentDirectory
            gazette={activeGazette}
            onSelectCandidate={setSelectedCandidate}
            initialSubjectCode={directorySubject}
            initialStatuses={directoryStatuses}
          />
        )}
      </main>

      {/* Individual Student Scorecard Drawer */}
      <StudentScorecardDrawer
        candidate={selectedCandidate}
        subjectStats={activeGazette.subjectStats}
        onClose={() => setSelectedCandidate(null)}
      />

      {/* Upload Gazette Modal */}
      <UploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onGazetteLoaded={handleGazetteLoaded}
      />

      {/* Upload Section Mapping Modal */}
      <SectionUploadModal
        isOpen={isSectionUploadOpen}
        onClose={() => setIsSectionUploadOpen(false)}
        gazette={fullGazette}
        onSectionMappingLoaded={handleSectionMappingLoaded}
        onClearSectionMapping={handleClearSectionMapping}
      />

      {/* Printable Report Stylesheet & Layout (@media print) */}
      <PrintableReport gazette={activeGazette} selectedSections={selectedSections} />

      {/* Action Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white text-xs font-mono px-4 py-2.5 rounded-lg shadow-xl border border-slate-700 animate-in fade-in slide-in-from-bottom-2 duration-150 no-print flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
