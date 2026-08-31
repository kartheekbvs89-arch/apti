"use client";

import { useState, useMemo, useEffect } from "react";
import { CHAPTERS, SECTIONS, type Chapter } from "@/data/chapters";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import {
  ChevronRight,
  ChevronDown,
  Menu,
  Search,
  ArrowLeft,
  ArrowUp,
  Folder,
  FileText,
  Calculator,
  Sigma,
  Lightbulb,
  ListChecks,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Grid3x3,
  List as ListIcon,
} from "lucide-react";

type ViewMode = "tree" | "grid" | "details";

/* A "path" in the explorer:
   - { type: "root" }                                                -> home (sections list)
   - { type: "section", section }                                    -> section folder
   - { type: "chapter", chapterNum }                                 -> chapter root
   - { type: "chapter", chapterNum, sub: "theory"|"formulas"|"examples"|"exercise" } -> subfolder
   - { type: "chapter", chapterNum, sub: "exercise", qNum }          -> a question file
*/
type Path =
  | { type: "root" }
  | { type: "section"; section: string }
  | { type: "chapter"; chapterNum: number; sub?: "theory" | "formulas" | "examples" | "exercise"; qNum?: number };

const SUBFOLDERS = [
  { key: "theory", label: "Theory", icon: "file-text" as const },
  { key: "formulas", label: "Formulas", icon: "formula" as const },
  { key: "examples", label: "Solved Examples", icon: "example" as const },
  { key: "exercise", label: "Exercise", icon: "question" as const },
] as const;

export default function Home() {
  const [path, setPath] = useState<Path>({ type: "root" });
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set(["root"]));
  const [selectedTreeNode, setSelectedTreeNode] = useState<string>("root");
  const [search, setSearch] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("tree");

  const toggleNode = (id: string) => {
    setExpandedNodes((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // Filter chapters by search
  const filteredChapters = useMemo(() => {
    if (!search.trim()) return CHAPTERS;
    const q = search.toLowerCase();
    return CHAPTERS.filter((c) => c.title.toLowerCase().includes(q) || String(c.num).includes(q));
  }, [search]);

  const navigateTo = (p: Path, treeNode?: string) => {
    setPath(p);
    if (treeNode) {
      setSelectedTreeNode(treeNode);
      // Auto-expand parent nodes
      setExpandedNodes((prev) => {
        const next = new Set(prev);
        if (treeNode.startsWith("section-")) next.add("root");
        else if (treeNode.startsWith("chapter-")) {
          next.add("root");
          const sec = CHAPTERS.find((c) => `chapter-${c.num}` === treeNode)?.section;
          if (sec) next.add(`section-${sec}`);
        }
        return next;
      });
    }
    setSidebarOpen(false);
    if (typeof window !== "undefined") window.scrollTo({ top: 0 });
  };

  // Build breadcrumb segments from path
  const breadcrumbs = useMemo(() => buildBreadcrumbs(path), [path]);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Title bar (Windows Explorer like) */}
      <header className="explorer-toolbar sticky top-0 z-30">
        <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="md:hidden h-8 w-8" aria-label="Open navigation">
              <Menu className="h-4 w-4" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-80">
            <SheetTitle className="sr-only">Navigation tree</SheetTitle>
            <SheetDescription className="sr-only">
              Browse chapters and content sections.
            </SheetDescription>
            <SidebarTree
              chapters={filteredChapters}
              expandedNodes={expandedNodes}
              toggleNode={toggleNode}
              selected={selectedTreeNode}
              onSelect={(treeNode, p) => navigateTo(p, treeNode)}
              search={search}
              setSearch={setSearch}
            />
          </SheetContent>
        </Sheet>

        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => navigateTo(parentPath(path))}
            disabled={path.type === "root"}
            aria-label="Up one level"
            title="Up one level"
          >
            <ArrowUp className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => navigateTo({ type: "root" })}
            disabled={path.type === "root"}
            aria-label="Back to root"
            title="Back to home"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </div>

        {/* Address bar with clickable breadcrumbs */}
        <div className="address-bar flex-1 max-w-3xl">
          <Folder className="h-3.5 w-3.5 text-yellow-500 shrink-0" />
          <span className="address-text">
            {breadcrumbs.map((b, i) => (
              <span key={i}>
                {i > 0 && <span className="breadcrumb-sep"> › </span>}
                {b.path ? (
                  <button
                    type="button"
                    onClick={() => navigateTo(b.path!, b.treeNode)}
                    className="hover:text-primary hover:underline cursor-pointer text-left"
                    title={`Go to ${b.label}`}
                  >
                    {b.label}
                  </button>
                ) : (
                  <span className="text-foreground font-medium">{b.label}</span>
                )}
              </span>
            ))}
          </span>
        </div>

        {/* View mode toggle */}
        <div className="hidden sm:flex items-center gap-0.5 border rounded overflow-hidden">
          <Button
            variant={viewMode === "tree" ? "secondary" : "ghost"}
            size="icon"
            className="h-7 w-7 rounded-none"
            onClick={() => setViewMode("tree")}
            title="Tree view"
          >
            <ListIcon className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant={viewMode === "grid" ? "secondary" : "ghost"}
            size="icon"
            className="h-7 w-7 rounded-none"
            onClick={() => setViewMode("grid")}
            title="Icon view"
          >
            <Grid3x3 className="h-3.5 w-3.5" />
          </Button>
        </div>

        {/* Search */}
        <div className="relative w-32 sm:w-48">
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            placeholder="Search chapters..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-8 pl-7 text-xs"
          />
        </div>
      </header>

      <div className="flex-1 flex min-h-0">
        {/* Sidebar - desktop */}
        <aside className="hidden md:flex w-72 lg:w-80 border-r bg-sidebar/60 flex-col">
          <SidebarTree
            chapters={filteredChapters}
            expandedNodes={expandedNodes}
            toggleNode={toggleNode}
            selected={selectedTreeNode}
            onSelect={(treeNode, p) => navigateTo(p, treeNode)}
            search={search}
            setSearch={setSearch}
          />
        </aside>

        {/* Main content - file viewer */}
        <main className="flex-1 min-w-0 flex flex-col">
          <FileViewer path={path} viewMode={viewMode} navigateTo={navigateTo} />
        </main>
      </div>

      {/* Status bar */}
      <StatusBar path={path} />
    </div>
  );
}

/* ============================================================
   SIDEBAR TREE (Windows Explorer left panel)
   ============================================================ */
function SidebarTree({
  chapters,
  expandedNodes,
  toggleNode,
  selected,
  onSelect,
  search,
  setSearch,
}: {
  chapters: Chapter[];
  expandedNodes: Set<string>;
  toggleNode: (id: string) => void;
  selected: string;
  onSelect: (treeNode: string, p: Path) => void;
  search: string;
  setSearch: (v: string) => void;
}) {
  const rootExpanded = expandedNodes.has("root");

  return (
    <div className="flex flex-col h-full">
      <div className="px-3 py-2 border-b bg-gradient-to-b from-blue-50/50 to-transparent">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
          Navigation
        </div>
      </div>
      <ScrollArea className="flex-1 scroll-area-thin">
        <div className="p-1 text-[13px]">
          {/* Root: All Chapters */}
          <TreeRow
            label="Quantitative Aptitude"
            icon="folder"
            expanded={rootExpanded}
            onToggle={() => toggleNode("root")}
            onClick={() => onSelect("root", { type: "root" })}
            selected={selected === "root"}
            depth={0}
          />
          {rootExpanded && (
            <div>
              {SECTIONS.map((section) => {
                const sectionId = `section-${section}`;
                const sectionExpanded = expandedNodes.has(sectionId);
                const sectionChapters = chapters.filter((c) => c.section === section);
                if (sectionChapters.length === 0) return null;
                return (
                  <div key={section}>
                    <TreeRow
                      label={section}
                      icon="folder"
                      expanded={sectionExpanded}
                      onToggle={() => toggleNode(sectionId)}
                      onClick={() => onSelect(sectionId, { type: "section", section })}
                      selected={selected === sectionId}
                      depth={1}
                      count={sectionChapters.length}
                    />
                    {sectionExpanded && (
                      <div>
                        {sectionChapters.map((ch) => {
                          const chId = `chapter-${ch.num}`;
                          const chExpanded = expandedNodes.has(chId);
                          const stats = {
                            formulas: ch.formulas.length,
                            examples: ch.solvedExamples.length,
                            questions: ch.exerciseQuestions.length,
                          };
                          return (
                            <div key={ch.num}>
                              <TreeRow
                                label={`${ch.num}. ${ch.title}`}
                                icon="folder"
                                expanded={chExpanded}
                                onToggle={() => toggleNode(chId)}
                                onClick={() => onSelect(chId, { type: "chapter", chapterNum: ch.num })}
                                selected={selected.startsWith(chId) && selected === chId}
                                depth={2}
                              />
                              {chExpanded && (
                                <div>
                                  <TreeRow
                                    label="Theory"
                                    icon="file-text"
                                    onClick={() =>
                                      onSelect(
                                        `${chId}-theory`,
                                        { type: "chapter", chapterNum: ch.num, sub: "theory" }
                                      )
                                    }
                                    selected={selected === `${chId}-theory`}
                                    depth={3}
                                  />
                                  <TreeRow
                                    label="Formulas"
                                    icon="formula"
                                    onClick={() =>
                                      onSelect(
                                        `${chId}-formulas`,
                                        { type: "chapter", chapterNum: ch.num, sub: "formulas" }
                                      )
                                    }
                                    selected={selected === `${chId}-formulas`}
                                    depth={3}
                                    count={stats.formulas}
                                  />
                                  <TreeRow
                                    label="Solved Examples"
                                    icon="example"
                                    onClick={() =>
                                      onSelect(
                                        `${chId}-examples`,
                                        { type: "chapter", chapterNum: ch.num, sub: "examples" }
                                      )
                                    }
                                    selected={selected === `${chId}-examples`}
                                    depth={3}
                                    count={stats.examples}
                                  />
                                  <TreeRow
                                    label="Exercise"
                                    icon="question"
                                    onClick={() =>
                                      onSelect(
                                        `${chId}-exercise`,
                                        { type: "chapter", chapterNum: ch.num, sub: "exercise" }
                                      )
                                    }
                                    selected={selected.startsWith(`${chId}-exercise`)}
                                    depth={3}
                                    count={stats.questions}
                                  />
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}

function TreeRow({
  label,
  icon,
  expanded,
  onToggle,
  onClick,
  selected,
  depth,
  count,
}: {
  label: string;
  icon: "folder" | "file-text" | "formula" | "example" | "question" | "section";
  expanded?: boolean;
  onToggle?: () => void;
  onClick: () => void;
  selected: boolean;
  depth: number;
  count?: number;
}) {
  return (
    <div
      className={`tree-row ${selected ? "selected" : ""}`}
      style={{ paddingLeft: `${depth * 16 + 6}px` }}
      onClick={onClick}
    >
      {onToggle ? (
        <button
          className="tree-chevron"
          onClick={(e) => {
            e.stopPropagation();
            onToggle();
          }}
          aria-label={expanded ? "Collapse" : "Expand"}
        >
          {expanded ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
        </button>
      ) : (
        <span className="tree-chevron" />
      )}
      <span className="tree-icon">
        {icon === "folder" && <FolderIcon open={expanded} />}
        {icon === "file-text" && <FileIcon variant="text" />}
        {icon === "formula" && <FileIcon variant="formula" />}
        {icon === "example" && <FileIcon variant="example" />}
        {icon === "question" && <FileIcon variant="question" />}
      </span>
      <span className="tree-label">{label}</span>
      {count !== undefined && count > 0 && <span className="tree-count">{count}</span>}
    </div>
  );
}

function FolderIcon({ open }: { open?: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M1 3.5C1 2.67 1.67 2 2.5 2H6L7.5 3.5H13.5C14.33 3.5 15 4.17 15 5V12.5C15 13.33 14.33 14 13.5 14H2.5C1.67 14 1 13.33 1 12.5V3.5Z"
        fill={open ? "#fbd987" : "#f5c14a"}
        stroke="#a07020"
        strokeWidth="0.7"
      />
      {open && (
        <path d="M1 5.5H15" stroke="#a07020" strokeWidth="0.5" opacity="0.3" />
      )}
    </svg>
  );
}

function FileIcon({ variant }: { variant: "text" | "formula" | "example" | "question" }) {
  const colors: Record<string, { bg: string; border: string; text: string; label: string }> = {
    text: { bg: "#ffffff", border: "#9ca3af", text: "#6b7280", label: "" },
    formula: { bg: "#fef3c7", border: "#d97706", text: "#92400e", label: "fx" },
    example: { bg: "#dbeafe", border: "#2563eb", text: "#1e40af", label: "Ex" },
    question: { bg: "#dcfce7", border: "#16a34a", text: "#15803d", label: "?" },
  };
  const c = colors[variant];
  return (
    <svg width="14" height="16" viewBox="0 0 14 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M1 1H9L13 5V15H1V1Z"
        fill={c.bg}
        stroke={c.border}
        strokeWidth="0.8"
      />
      <path d="M9 1V5H13" fill={c.bg} stroke={c.border} strokeWidth="0.8" />
      {c.label && (
        <text
          x="7"
          y="11"
          textAnchor="middle"
          fontSize={c.label.length > 1 ? "5" : "8"}
          fontWeight="700"
          fill={c.text}
          fontFamily="monospace"
          fontStyle={variant === "formula" ? "italic" : "normal"}
        >
          {c.label}
        </text>
      )}
      {!c.label && (
        <>
          <line x1="3" y1="7" x2="11" y2="7" stroke="#9ca3af" strokeWidth="0.6" />
          <line x1="3" y1="9.5" x2="11" y2="9.5" stroke="#9ca3af" strokeWidth="0.6" />
          <line x1="3" y1="12" x2="9" y2="12" stroke="#9ca3af" strokeWidth="0.6" />
        </>
      )}
    </svg>
  );
}

/* ============================================================
   FILE VIEWER - shows content based on current path
   ============================================================ */
function FileViewer({
  path,
  viewMode,
  navigateTo,
}: {
  path: Path;
  viewMode: ViewMode;
  navigateTo: (p: Path, treeNode?: string) => void;
}) {
  // Reset scroll on path change
  useEffect(() => {
    if (typeof window !== "undefined") {
      const el = document.getElementById("file-viewer-scroll");
      if (el) el.scrollTop = 0;
    }
  }, [path]);

  if (path.type === "root") {
    return <RootFolderView navigateTo={navigateTo} viewMode={viewMode} />;
  }
  if (path.type === "section") {
    return <SectionFolderView section={path.section} navigateTo={navigateTo} viewMode={viewMode} />;
  }
  if (path.type === "chapter" && !path.sub) {
    const ch = CHAPTERS.find((c) => c.num === path.chapterNum);
    if (!ch) return <NotFoundView />;
    return <ChapterFolderView chapter={ch} navigateTo={navigateTo} viewMode={viewMode} />;
  }
  if (path.type === "chapter" && path.sub) {
    const ch = CHAPTERS.find((c) => c.num === path.chapterNum);
    if (!ch) return <NotFoundView />;
    if (path.sub === "theory") return <TheoryFileView chapter={ch} />;
    if (path.sub === "formulas") return <FormulasFolderView chapter={ch} />;
    if (path.sub === "examples") return <ExamplesFolderView chapter={ch} />;
    if (path.sub === "exercise") return <ExerciseFolderView chapter={ch} navigateTo={navigateTo} qNum={path.qNum} />;
  }
  return <NotFoundView />;
}

/* ============================================================
   ROOT FOLDER VIEW - shows sections
   ============================================================ */
function RootFolderView({ navigateTo, viewMode }: { navigateTo: (p: Path, t?: string) => void; viewMode: ViewMode }) {
  const items = SECTIONS.map((section) => {
    const count = CHAPTERS.filter((c) => c.section === section).length;
    return { section, count };
  });

  return (
    <div className="flex-1 flex flex-col">
      <FolderHeader
        title="Quantitative Aptitude"
        subtitle="Browse all chapters organised by section."
      />
      <ScrollArea id="file-viewer-scroll" className="flex-1 scroll-area-thin">
        {viewMode === "grid" ? (
          <div className="folder-grid">
            {items.map(({ section, count }) => (
              <FolderGridItem
                key={section}
                label={section}
                sublabel={`${count} chapters`}
                onClick={() => navigateTo({ type: "section", section }, `section-${section}`)}
              />
            ))}
          </div>
        ) : (
          <table className="details-view">
            <thead>
              <tr>
                <th>Name</th>
                <th className="w-32">Type</th>
                <th className="w-32 text-right">Items</th>
              </tr>
            </thead>
            <tbody>
              {items.map(({ section, count }) => (
                <tr
                  key={section}
                  onDoubleClick={() => navigateTo({ type: "section", section }, `section-${section}`)}
                  onClick={() => navigateTo({ type: "section", section }, `section-${section}`)}
                >
                  <td>
                    <div className="flex items-center gap-2">
                      <FolderIcon />
                      <span>{section}</span>
                    </div>
                  </td>
                  <td className="text-muted-foreground">Section folder</td>
                  <td className="text-right tabular-nums">{count} chapters</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </ScrollArea>
    </div>
  );
}

/* ============================================================
   SECTION FOLDER VIEW - shows chapters in a section
   ============================================================ */
function SectionFolderView({
  section,
  navigateTo,
  viewMode,
}: {
  section: string;
  navigateTo: (p: Path, t?: string) => void;
  viewMode: ViewMode;
}) {
  const chapters = CHAPTERS.filter((c) => c.section === section);
  return (
    <div className="flex-1 flex flex-col">
      <FolderHeader title={section} subtitle={`${chapters.length} chapters in this section.`} />
      <ScrollArea id="file-viewer-scroll" className="flex-1 scroll-area-thin">
        {viewMode === "grid" ? (
          <div className="folder-grid">
            {chapters.map((ch) => (
              <FolderGridItem
                key={ch.num}
                label={`${ch.num}. ${ch.title}`}
                sublabel={`${ch.formulas.length + ch.solvedExamples.length + ch.exerciseQuestions.length} items`}
                onClick={() => navigateTo({ type: "chapter", chapterNum: ch.num }, `chapter-${ch.num}`)}
              />
            ))}
          </div>
        ) : (
          <table className="details-view">
            <thead>
              <tr>
                <th>Name</th>
                <th className="w-24">Type</th>
                <th className="w-24 text-right">Formulas</th>
                <th className="w-24 text-right">Examples</th>
                <th className="w-24 text-right">Questions</th>
              </tr>
            </thead>
            <tbody>
              {chapters.map((ch) => (
                <tr
                  key={ch.num}
                  onDoubleClick={() => navigateTo({ type: "chapter", chapterNum: ch.num }, `chapter-${ch.num}`)}
                  onClick={() => navigateTo({ type: "chapter", chapterNum: ch.num }, `chapter-${ch.num}`)}
                >
                  <td>
                    <div className="flex items-center gap-2">
                      <FolderIcon />
                      <span>
                        <span className="text-muted-foreground tabular-nums">{ch.num}.</span> {ch.title}
                      </span>
                    </div>
                  </td>
                  <td className="text-muted-foreground">Chapter</td>
                  <td className="text-right tabular-nums">{ch.formulas.length}</td>
                  <td className="text-right tabular-nums">{ch.solvedExamples.length}</td>
                  <td className="text-right tabular-nums">{ch.exerciseQuestions.length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </ScrollArea>
    </div>
  );
}

/* ============================================================
   CHAPTER FOLDER VIEW - shows 4 subfolders
   ============================================================ */
function ChapterFolderView({
  chapter,
  navigateTo,
  viewMode,
}: {
  chapter: Chapter;
  navigateTo: (p: Path, t?: string) => void;
  viewMode: ViewMode;
}) {
  const stats = {
    formulas: chapter.formulas.length,
    examples: chapter.solvedExamples.length,
    questions: chapter.exerciseQuestions.length,
    theory: chapter.theory ? 1 : 0,
  };
  const subfolders = SUBFOLDERS.map((sf) => ({
    ...sf,
    count: sf.key === "theory" ? stats.theory : (stats as any)[sf.key],
  }));

  return (
    <div className="flex-1 flex flex-col">
      <FolderHeader
        title={`Chapter ${chapter.num}: ${chapter.title}`}
        subtitle="Open a subfolder to view its content."
      />
      <ScrollArea id="file-viewer-scroll" className="flex-1 scroll-area-thin">
        {viewMode === "grid" ? (
          <div className="folder-grid">
            {subfolders.map((sf) => (
              <FolderGridItem
                key={sf.key}
                label={sf.label}
                sublabel={sf.count > 0 ? `${sf.count} items` : "Empty"}
                onClick={() =>
                  navigateTo(
                    { type: "chapter", chapterNum: chapter.num, sub: sf.key as any },
                    `chapter-${chapter.num}-${sf.key}`
                  )
                }
                icon={sf.icon}
              />
            ))}
          </div>
        ) : (
          <table className="details-view">
            <thead>
              <tr>
                <th>Name</th>
                <th className="w-40">Type</th>
                <th className="w-32 text-right">Items</th>
              </tr>
            </thead>
            <tbody>
              {subfolders.map((sf) => (
                <tr
                  key={sf.key}
                  onDoubleClick={() =>
                    navigateTo(
                      { type: "chapter", chapterNum: chapter.num, sub: sf.key as any },
                      `chapter-${chapter.num}-${sf.key}`
                    )
                  }
                  onClick={() =>
                    navigateTo(
                      { type: "chapter", chapterNum: chapter.num, sub: sf.key as any },
                      `chapter-${chapter.num}-${sf.key}`
                    )
                  }
                >
                  <td>
                    <div className="flex items-center gap-2">
                      <FolderIcon />
                      <span>{sf.label}</span>
                    </div>
                  </td>
                  <td className="text-muted-foreground">Folder</td>
                  <td className="text-right tabular-nums">{sf.count} {sf.count === 1 ? "item" : "items"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </ScrollArea>
    </div>
  );
}

/* ============================================================
   THEORY VIEW - shows theory as a document
   ============================================================ */
function TheoryFileView({ chapter }: { chapter: Chapter }) {
  if (!chapter.theory || chapter.theory.trim().length === 0) {
    return (
      <div className="flex-1 flex flex-col">
        <FolderHeader title="Theory" subtitle={`Chapter ${chapter.num}: ${chapter.title}`} />
        <EmptyFileView />
      </div>
    );
  }
  const sections = splitTheoryIntoSections(chapter.theory);
  return (
    <div className="flex-1 flex flex-col">
      <FolderHeader title="Theory" subtitle={`Chapter ${chapter.num}: ${chapter.title}`} />
      <ScrollArea id="file-viewer-scroll" className="flex-1 scroll-area-thin">
        <div className="p-6 max-w-4xl mx-auto">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                <FileText className="h-3.5 w-3.5" />
                theory.txt
              </div>
              <h2 className="text-xl font-semibold">{chapter.title} — Fundamental Concepts</h2>
            </CardHeader>
            <CardContent>
              <div className="theory-text text-foreground/90">
                {sections.length > 1 ? (
                  <div className="space-y-6">
                    {sections.map((sec, i) => (
                      <div key={i}>
                        {sec.heading && (
                          <h3 className="text-base font-semibold text-blue-700 mb-2 mt-1 border-l-4 border-blue-300 pl-3">
                            {sec.heading}
                          </h3>
                        )}
                        <div className="whitespace-pre-wrap pl-3">{sec.body}</div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="whitespace-pre-wrap">{chapter.theory}</div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </ScrollArea>
    </div>
  );
}

/* ============================================================
   FORMULAS FOLDER VIEW - shows formulas as expandable tree (like subfolders)
   ============================================================ */
function FormulasFolderView({ chapter }: { chapter: Chapter }) {
  const [expanded, setExpanded] = useState<Set<number>>(new Set());

  if (chapter.formulas.length === 0) {
    return (
      <div className="flex-1 flex flex-col">
        <FolderHeader title="Formulas" subtitle={`Chapter ${chapter.num}: ${chapter.title}`} />
        <EmptyFileView message="No formulas extracted for this chapter. Please check the Theory document." />
      </div>
    );
  }

  const toggle = (i: number) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  };
  const expandAll = () => setExpanded(new Set(chapter.formulas.map((_, i) => i)));
  const collapseAll = () => setExpanded(new Set());

  return (
    <div className="flex-1 flex flex-col">
      <FolderHeader
        title="Formulas"
        subtitle={`${chapter.formulas.length} formulae · Chapter ${chapter.num}: ${chapter.title}`}
        actions={
          <>
            <Button variant="outline" size="sm" className="h-7 text-xs" onClick={expandAll}>
              <ChevronDown className="h-3 w-3 mr-1" /> Expand all
            </Button>
            <Button variant="outline" size="sm" className="h-7 text-xs" onClick={collapseAll}>
              <ChevronRight className="h-3 w-3 mr-1" /> Collapse all
            </Button>
          </>
        }
      />
      <ScrollArea id="file-viewer-scroll" className="flex-1 scroll-area-thin">
        <div className="p-3 max-w-4xl mx-auto">
          {/* Tree-style list of formulas */}
          <div className="bg-card border rounded-sm">
            <div className="explorer-toolbar !min-h-[28px] !py-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Formula list
              </span>
            </div>
            <div className="p-1">
              {chapter.formulas.map((f, i) => {
                const isOpen = expanded.has(i);
                const isLong = f.length > 100;
                return (
                  <div key={i}>
                    <div
                      className="tree-row"
                      onClick={() => toggle(i)}
                      role="button"
                    >
                      <span className="tree-chevron">
                        {isOpen ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
                      </span>
                      <FileIcon variant="formula" />
                      <span className="tree-label">
                        <span className="text-muted-foreground tabular-nums">[{String(i + 1).padStart(2, "0")}]</span>{" "}
                        <span className="font-mono text-xs">{isLong ? f.slice(0, 80) + "…" : f}</span>
                      </span>
                    </div>
                    {isOpen && (
                      <div
                        className="ml-12 mr-2 my-1 p-3 bg-amber-50/60 border-l-2 border-amber-400 rounded-sm animate-fade-in"
                      >
                        <div className="text-[10px] uppercase tracking-wider text-amber-700 font-semibold mb-1">
                          Full formula
                        </div>
                        <div className="math-content">{f}</div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Also show as cards for quick scanning */}
          <div className="mt-4">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-2 px-1">
              Card view
            </div>
            <div className="grid gap-2 sm:grid-cols-1">
              {chapter.formulas.map((f, i) => (
                <div key={`card-${i}`} className="bg-card border rounded-sm p-3 flex items-start gap-3 hover:shadow-sm transition-shadow">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-sm bg-amber-100 text-amber-700 text-xs font-bold tabular-nums border border-amber-300">
                    {i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="math-content break-words">{f}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}

/* ============================================================
   SOLVED EXAMPLES FOLDER VIEW - expandable like folders
   ============================================================ */
function ExamplesFolderView({ chapter }: { chapter: Chapter }) {
  const [expanded, setExpanded] = useState<Set<number>>(new Set());
  if (chapter.solvedExamples.length === 0) {
    return (
      <div className="flex-1 flex flex-col">
        <FolderHeader title="Solved Examples" subtitle={`Chapter ${chapter.num}: ${chapter.title}`} />
        <EmptyFileView message="No solved examples extracted. Please check the Theory document for inline worked examples." />
      </div>
    );
  }
  const toggle = (n: number) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(n)) next.delete(n);
      else next.add(n);
      return next;
    });

  return (
    <div className="flex-1 flex flex-col">
      <FolderHeader
        title="Solved Examples"
        subtitle={`${chapter.solvedExamples.length} worked examples · Chapter ${chapter.num}: ${chapter.title}`}
      />
      <ScrollArea id="file-viewer-scroll" className="flex-1 scroll-area-thin">
        <div className="p-3 max-w-4xl mx-auto">
          <div className="bg-card border rounded-sm">
            <div className="explorer-toolbar !min-h-[28px] !py-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Examples list — click to expand solution
              </span>
            </div>
            <div className="p-1">
              {chapter.solvedExamples.map((ex) => {
                const isOpen = expanded.has(ex.num);
                return (
                  <div key={ex.num}>
                    <div className="tree-row" onClick={() => toggle(ex.num)} role="button">
                      <span className="tree-chevron">
                        {isOpen ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
                      </span>
                      <FileIcon variant="example" />
                      <span className="tree-label">
                        <span className="text-muted-foreground">Ex.</span>{" "}
                        <span className="font-medium tabular-nums">{ex.num}.</span>{" "}
                        <span className="text-xs">{ex.question.slice(0, 90)}{ex.question.length > 90 ? "…" : ""}</span>
                      </span>
                    </div>
                    {isOpen && (
                      <div className="ml-12 mr-2 my-1 animate-fade-in">
                        <div className="bg-card border rounded-sm">
                          <div className="p-3 border-b bg-blue-50/40">
                            <div className="text-[10px] uppercase tracking-wider text-blue-700 font-semibold mb-1">
                              Question
                            </div>
                            <div className="text-sm whitespace-pre-wrap">{ex.question}</div>
                          </div>
                          {ex.solution && (
                            <div className="p-3">
                              <div className="text-[10px] uppercase tracking-wider text-emerald-700 font-semibold mb-1 flex items-center gap-1">
                                <CheckCircle2 className="h-3 w-3" />
                                Solution
                              </div>
                              <div className="theory-text text-sm whitespace-pre-wrap bg-emerald-50/30 border-l-2 border-emerald-400 pl-3 py-2">
                                {ex.solution}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}

/* ============================================================
   EXERCISE FOLDER VIEW - questions as files, answer reveal
   ============================================================ */
function ExerciseFolderView({
  chapter,
  navigateTo,
  qNum,
}: {
  chapter: Chapter;
  navigateTo: (p: Path, t?: string) => void;
  qNum?: number;
}) {
  const [revealed, setRevealed] = useState<Set<number>>(new Set());
  const [selected, setSelected] = useState<Record<number, string>>({});
  const [revealAll, setRevealAll] = useState(false);

  if (chapter.exerciseQuestions.length === 0) {
    return (
      <div className="flex-1 flex flex-col">
        <FolderHeader title="Exercise" subtitle={`Chapter ${chapter.num}: ${chapter.title}`} />
        <EmptyFileView message="No structured questions extracted for this chapter. Some chapters (especially Data Interpretation) rely on figures that don't extract cleanly from text." />
      </div>
    );
  }

  const toggleReveal = (n: number) =>
    setRevealed((prev) => {
      const next = new Set(prev);
      if (next.has(n)) next.delete(n);
      else next.add(n);
      return next;
    });

  const selectOption = (qNum: number, letter: string) => {
    if (revealAll || revealed.has(qNum)) return;
    setSelected((prev) => ({ ...prev, [qNum]: letter }));
  };

  const toggleRevealAll = () => {
    setRevealAll((v) => !v);
    if (!revealAll) {
      setRevealed(new Set(chapter.exerciseQuestions.map((q) => q.num)));
    }
  };

  const answeredCount = chapter.exerciseQuestions.filter((q) => q.answer).length;

  return (
    <div className="flex-1 flex flex-col">
      <FolderHeader
        title="Exercise"
        subtitle={`${chapter.exerciseQuestions.length} questions (${answeredCount} with answers) · Chapter ${chapter.num}: ${chapter.title}`}
        actions={
          <Button
            variant={revealAll ? "secondary" : "outline"}
            size="sm"
            className="h-7 text-xs"
            onClick={toggleRevealAll}
          >
            {revealAll ? (
              <>
                <RotateCcw className="h-3 w-3 mr-1" /> Hide all answers
              </>
            ) : (
              <>
                <CheckCircle2 className="h-3 w-3 mr-1" /> Reveal all answers
              </>
            )}
          </Button>
        }
      />
      <ScrollArea id="file-viewer-scroll" className="flex-1 scroll-area-thin">
        <div className="p-3 max-w-4xl mx-auto">
          <div className="bg-card border rounded-sm">
            <div className="explorer-toolbar !min-h-[28px] !py-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Questions — click chevron to reveal answer
              </span>
            </div>
            <div className="p-1">
              {chapter.exerciseQuestions.map((q) => {
                const isOpen = revealAll || revealed.has(q.num);
                const sel = selected[q.num] ?? null;
                return (
                  <div key={q.num}>
                    <div
                      className="tree-row"
                      onClick={() => !revealAll && toggleReveal(q.num)}
                      role="button"
                    >
                      <span className="tree-chevron">
                        {isOpen ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
                      </span>
                      <FileIcon variant="question" />
                      <span className="tree-label">
                        <span className="font-medium tabular-nums text-muted-foreground">Q{q.num}.</span>{" "}
                        <span className="text-xs">{q.question.slice(0, 90)}{q.question.length > 90 ? "…" : ""}</span>
                      </span>
                      {q.answer && (
                        <span
                          className={`tree-count ${isOpen ? "!bg-emerald-100 !text-emerald-700" : ""}`}
                          title={isOpen ? `Answer: ${q.answer}` : "Answer available"}
                        >
                          {isOpen ? `(${q.answer})` : "Ans"}
                        </span>
                      )}
                    </div>
                    {isOpen && (
                      <div className="ml-12 mr-2 my-1 animate-fade-in">
                        <div className="bg-card border rounded-sm">
                          <div className="p-3 border-b bg-emerald-50/30">
                            <div className="text-[10px] uppercase tracking-wider text-emerald-700 font-semibold mb-1">
                              Question
                            </div>
                            <div className="text-sm whitespace-pre-wrap">{q.question}</div>
                          </div>
                          <div className="p-3">
                            <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-2">
                              Options (click to select)
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                              {q.options.map((opt) => {
                                const isSelected = sel === opt.letter;
                                const isCorrect = q.answer === opt.letter;
                                const isWrong = isSelected && !isCorrect;
                                return (
                                  <button
                                    key={opt.letter}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      selectOption(q.num, opt.letter);
                                    }}
                                    disabled={isOpen && q.answer !== undefined}
                                    className={`flex items-start gap-2 text-left text-sm rounded-sm border px-2.5 py-1.5 transition-colors ${
                                      isOpen && isCorrect
                                        ? "border-emerald-500 bg-emerald-50"
                                        : isOpen && isWrong
                                          ? "border-red-400 bg-red-50"
                                          : isSelected
                                            ? "border-blue-500 bg-blue-50"
                                            : "hover:bg-muted/60"
                                    }`}
                                  >
                                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white border text-[10px] font-semibold uppercase">
                                      {opt.letter}
                                    </span>
                                    <span className="flex-1 break-words text-xs">{opt.text}</span>
                                    {isOpen && isCorrect && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />}
                                    {isOpen && isWrong && <XCircle className="h-3.5 w-3.5 text-red-500 shrink-0" />}
                                  </button>
                                );
                              })}
                            </div>
                            {q.answer && (
                              <div className="mt-3 text-xs flex items-center gap-2 flex-wrap">
                                <span className="px-2 py-0.5 rounded-sm bg-emerald-100 text-emerald-700 font-semibold uppercase">
                                  Correct: ({q.answer})
                                </span>
                                {sel && sel === q.answer && (
                                  <span className="text-emerald-600 font-medium">✓ You got it right!</span>
                                )}
                                {sel && sel !== q.answer && (
                                  <span className="text-red-500">
                                    Your choice: ({sel}) — incorrect
                                  </span>
                                )}
                              </div>
                            )}
                            {!q.answer && (
                              <div className="mt-3 text-xs text-muted-foreground italic">
                                Answer key not available for this question.
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}

/* ============================================================
   SHARED COMPONENTS
   ============================================================ */
function FolderHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="explorer-toolbar !justify-between flex-wrap gap-2">
      <div className="flex items-center gap-2 min-w-0">
        <FolderIcon open />
        <div className="min-w-0">
          <div className="text-sm font-semibold truncate">{title}</div>
          {subtitle && <div className="text-[11px] text-muted-foreground truncate">{subtitle}</div>}
        </div>
      </div>
      {actions && <div className="flex items-center gap-1.5">{actions}</div>}
    </div>
  );
}

function FolderGridItem({
  label,
  sublabel,
  onClick,
  icon = "folder",
}: {
  label: string;
  sublabel?: string;
  onClick: () => void;
  icon?: "folder" | "file-text" | "formula" | "example" | "question";
}) {
  return (
    <div className="folder-grid-item" onClick={onClick} onDoubleClick={onClick}>
      <div className="folder-grid-icon">
        {icon === "folder" ? (
          <svg width="48" height="48" viewBox="0 0 16 16" fill="none">
            <path
              d="M1 3.5C1 2.67 1.67 2 2.5 2H6L7.5 3.5H13.5C14.33 3.5 15 4.17 15 5V12.5C15 13.33 14.33 14 13.5 14H2.5C1.67 14 1 13.33 1 12.5V3.5Z"
              fill="#fbd987"
              stroke="#a07020"
              strokeWidth="0.7"
            />
          </svg>
        ) : (
          <div className="scale-[2.5] origin-center">
            <FileIcon variant={icon === "file-text" ? "text" : (icon as any)} />
          </div>
        )}
      </div>
      <div className="folder-grid-label">
        <div className="font-medium">{label}</div>
        {sublabel && <div className="text-[10px] text-muted-foreground mt-0.5">{sublabel}</div>}
      </div>
    </div>
  );
}

function EmptyFileView({ message }: { message?: string }) {
  return (
    <div className="flex-1 flex items-center justify-center p-8">
      <div className="text-center max-w-md">
        <FileText className="h-12 w-12 text-muted-foreground/40 mx-auto mb-3" />
        <p className="text-sm text-muted-foreground">
          {message || "This folder is empty or the file could not be parsed."}
        </p>
      </div>
    </div>
  );
}

function NotFoundView() {
  return (
    <div className="flex-1 flex items-center justify-center p-8">
      <div className="text-center">
        <div className="text-4xl mb-2">⚠</div>
        <p className="text-sm text-muted-foreground">The selected item could not be found.</p>
        <Button variant="outline" size="sm" className="mt-3" onClick={() => window.history.back()}>
          <ArrowLeft className="h-3 w-3 mr-1" /> Go back
        </Button>
      </div>
    </div>
  );
}

function StatusBar({ path }: { path: Path }) {
  const info = useMemo(() => {
    if (path.type === "root") {
      return `${SECTIONS.length} sections · ${CHAPTERS.length} chapters total`;
    }
    if (path.type === "section") {
      const n = CHAPTERS.filter((c) => c.section === path.section).length;
      return `${n} chapters in "${path.section}"`;
    }
    if (path.type === "chapter" && !path.sub) {
      const ch = CHAPTERS.find((c) => c.num === path.chapterNum);
      return ch
        ? `Chapter ${ch.num}: ${ch.title} · ${ch.formulas.length + ch.solvedExamples.length + ch.exerciseQuestions.length} items`
        : "";
    }
    if (path.type === "chapter" && path.sub) {
      const ch = CHAPTERS.find((c) => c.num === path.chapterNum);
      if (!ch) return "";
      const counts = {
        theory: ch.theory ? "1 document" : "0 documents",
        formulas: `${ch.formulas.length} formulae`,
        examples: `${ch.solvedExamples.length} examples`,
        exercise: `${ch.exerciseQuestions.length} questions`,
      };
      return `Chapter ${ch.num} · ${counts[path.sub]}`;
    }
    return "";
  }, [path]);

  return (
    <footer className="status-bar">
      <div>{info}</div>
      <div className="hidden sm:block">Quantitative Aptitude Reference</div>
    </footer>
  );
}

/* ============================================================
   HELPERS
   ============================================================ */
function parentPath(p: Path): Path {
  if (p.type === "root") return { type: "root" };
  if (p.type === "section") return { type: "root" };
  if (p.type === "chapter") {
    if (p.qNum) return { type: "chapter", chapterNum: p.chapterNum, sub: p.sub };
    if (p.sub) return { type: "chapter", chapterNum: p.chapterNum };
    const ch = CHAPTERS.find((c) => c.num === p.chapterNum);
    if (ch) return { type: "section", section: ch.section };
    return { type: "root" };
  }
  return { type: "root" };
}

function buildBreadcrumbs(p: Path): { label: string; path?: Path; treeNode?: string }[] {
  const crumbs: { label: string; path?: Path; treeNode?: string }[] = [
    { label: "Quantitative Aptitude", path: { type: "root" }, treeNode: "root" },
  ];
  if (p.type === "root") return crumbs;
  if (p.type === "section") {
    crumbs.push({ label: p.section, path: { type: "section", section: p.section }, treeNode: `section-${p.section}` });
    return crumbs;
  }
  if (p.type === "chapter") {
    const ch = CHAPTERS.find((c) => c.num === p.chapterNum);
    if (!ch) return crumbs;
    crumbs.push({
      label: ch.section,
      path: { type: "section", section: ch.section },
      treeNode: `section-${ch.section}`,
    });
    crumbs.push({
      label: `Ch${ch.num} - ${ch.title}`,
      path: { type: "chapter", chapterNum: ch.num },
      treeNode: `chapter-${ch.num}`,
    });
    if (p.sub) {
      const labels = {
        theory: "Theory",
        formulas: "Formulas",
        examples: "Solved Examples",
        exercise: "Exercise",
      } as const;
      crumbs.push({
        label: labels[p.sub],
        path: { type: "chapter", chapterNum: ch.num, sub: p.sub },
        treeNode: `chapter-${ch.num}-${p.sub}`,
      });
    }
    return crumbs;
  }
  return crumbs;
}

function splitTheoryIntoSections(text: string): { heading: string; body: string }[] {
  const lines = text.split("\n");
  const sections: { heading: string; body: string }[] = [];
  let currentHeading = "";
  let currentBody: string[] = [];

  const isHeading = (ln: string) => {
    const t = ln.trim();
    if (t.length < 3 || t.length > 60) return false;
    if (!/[A-Z]/.test(t)) return false;
    const cleaned = t.replace(/[\s\-,/().&'IVX0-9]/g, "");
    if (cleaned.length === 0) return false;
    return cleaned === cleaned.toUpperCase();
  };

  for (const ln of lines) {
    if (isHeading(ln)) {
      if (currentBody.length || currentHeading) {
        sections.push({ heading: currentHeading, body: currentBody.join("\n").trim() });
      }
      currentHeading = ln.trim();
      currentBody = [];
    } else {
      currentBody.push(ln);
    }
  }
  if (currentBody.length || currentHeading) {
    sections.push({ heading: currentHeading, body: currentBody.join("\n").trim() });
  }
  return sections.filter((s) => s.heading || s.body);
}

// Lightweight Card components to keep imports simple
function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`bg-card border rounded-sm ${className}`}>{children}</div>;
}
function CardHeader({ children }: { children: React.ReactNode }) {
  return <div className="p-4 border-b bg-muted/30">{children}</div>;
}
function CardContent({ children }: { children: React.ReactNode }) {
  return <div className="p-4">{children}</div>;
}
