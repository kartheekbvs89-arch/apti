"use client";

import { useState, useMemo, useEffect } from "react";
import { CHAPTERS, SECTIONS, type Chapter } from "@/data/chapters";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import {
  BookOpen,
  Calculator,
  Lightbulb,
  ListChecks,
  ChevronRight,
  ChevronDown,
  Menu,
  Search,
  ArrowLeft,
  Moon,
  Sun,
  Sigma,
  TrendingUp,
  CheckCircle2,
  XCircle,
  Hash,
} from "lucide-react";

type TabKey = "theory" | "formulas" | "examples" | "exercise";

export default function Home() {
  const [selectedChapter, setSelectedChapter] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<TabKey>("theory");
  const [search, setSearch] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  // Lazy-initialize dark mode from system preference (no useEffect, no setState-in-effect)
  const [isDark, setIsDark] = useState(() => {
    if (typeof window === "undefined") return false;
    const prefersDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
    if (prefersDark) document.documentElement.classList.add("dark");
    return prefersDark;
  });

  const toggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev;
      if (next) {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
      return next;
    });
  };

  // Filter chapters by search
  const filteredChapters = useMemo(() => {
    if (!search.trim()) return CHAPTERS;
    const q = search.toLowerCase();
    return CHAPTERS.filter((c) => c.title.toLowerCase().includes(q) || String(c.num).includes(q));
  }, [search]);

  // Group filtered chapters by section
  const chaptersBySection = useMemo(() => {
    const map: Record<string, Chapter[]> = {};
    for (const sec of SECTIONS) {
      map[sec] = filteredChapters.filter((c) => c.section === sec);
    }
    return map;
  }, [filteredChapters]);

  const currentChapter = selectedChapter ? CHAPTERS.find((c) => c.num === selectedChapter) : null;

  // Reset to top when switching chapters
  useEffect(() => {
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  }, [selectedChapter, activeTab]);

  const openChapter = (num: number) => {
    setSelectedChapter(num);
    setActiveTab("theory");
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className="flex h-14 items-center gap-3 px-3 sm:px-4">
          <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open chapter list">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0 w-72">
              <SheetTitle className="sr-only">Chapter navigation</SheetTitle>
              <SheetDescription className="sr-only">
                Browse all chapters by section and select one to view its content.
              </SheetDescription>
              <SidebarContent
                chaptersBySection={chaptersBySection}
                selectedChapter={selectedChapter}
                onSelect={openChapter}
                search={search}
                setSearch={setSearch}
              />
            </SheetContent>
          </Sheet>
          <div className="flex items-center gap-2 min-w-0">
            <div className="hidden sm:flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <Sigma className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <div className="text-sm sm:text-base font-semibold truncate">
                Quantitative Aptitude
              </div>
              <p className="text-[10px] sm:text-xs text-muted-foreground truncate">
                Chapter-wise reference · Formulas · Solved examples · Practice
              </p>
            </div>
          </div>
          <div className="ml-auto flex items-center gap-1">
            {currentChapter && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSelectedChapter(null);
                  setActiveTab("theory");
                }}
                className="hidden sm:inline-flex"
              >
                <ArrowLeft className="h-4 w-4 mr-1" />
                All Chapters
              </Button>
            )}
            <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label="Toggle theme">
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </header>

      <div className="flex-1 flex">
        {/* Sidebar - desktop */}
        <aside className="hidden md:flex w-72 lg:w-80 border-r bg-sidebar/40 sticky top-14 h-[calc(100vh-3.5rem)] flex-col">
          <SidebarContent
            chaptersBySection={chaptersBySection}
            selectedChapter={selectedChapter}
            onSelect={openChapter}
            search={search}
            setSearch={setSearch}
          />
        </aside>

        {/* Main content */}
        <main className="flex-1 min-w-0">
          {currentChapter ? (
            <ChapterView chapter={currentChapter} activeTab={activeTab} setActiveTab={setActiveTab} onBack={() => setSelectedChapter(null)} />
          ) : (
            <HomeView chaptersBySection={chaptersBySection} onSelect={openChapter} />
          )}
        </main>
      </div>

      {/* Footer */}
      <footer className="mt-auto border-t bg-background/95 py-4 px-4 text-center text-xs text-muted-foreground">
        <p>
          Comprehensive chapter-wise reference covering arithmetic ability and data interpretation.
          Use the sidebar to navigate between chapters.
        </p>
      </footer>
    </div>
  );
}

/* ============================================================
   SIDEBAR
   ============================================================ */
function SidebarContent({
  chaptersBySection,
  selectedChapter,
  onSelect,
  search,
  setSearch,
}: {
  chaptersBySection: Record<string, Chapter[]>;
  selectedChapter: number | null;
  onSelect: (num: number) => void;
  search: string;
  setSearch: (v: string) => void;
}) {
  return (
    <div className="flex flex-col h-full">
      <div className="p-3 border-b">
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search chapters..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8 h-9"
          />
        </div>
      </div>
      <ScrollArea className="flex-1 scroll-area-thin">
        <nav className="p-2 space-y-4">
          {SECTIONS.map((section) => {
            const chapters = chaptersBySection[section] || [];
            if (chapters.length === 0) return null;
            return (
              <div key={section}>
                <div className="flex items-center gap-2 px-2 py-1.5">
                  {section === "Arithmetical Ability" ? (
                    <Calculator className="h-3.5 w-3.5 text-primary" />
                  ) : (
                    <TrendingUp className="h-3.5 w-3.5 text-primary" />
                  )}
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    {section}
                  </h3>
                </div>
                <ul className="space-y-0.5">
                  {chapters.map((ch) => {
                    const stats = {
                      formulas: ch.formulas.length,
                      examples: ch.solvedExamples.length,
                      questions: ch.exerciseQuestions.length,
                    };
                    const isActive = selectedChapter === ch.num;
                    return (
                      <li key={ch.num}>
                        <button
                          onClick={() => onSelect(ch.num)}
                          className={`w-full text-left px-2 py-2 rounded-md text-sm transition-colors group ${
                            isActive
                              ? "bg-primary text-primary-foreground"
                              : "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded text-[10px] font-semibold ${
                                isActive ? "bg-primary-foreground/20" : "bg-secondary"
                              }`}
                            >
                              {ch.num}
                            </span>
                            <span className="flex-1 truncate">{ch.title}</span>
                            {isActive && <ChevronRight className="h-3 w-3" />}
                          </div>
                          {!isActive && (
                            <div className="mt-1 ml-7 flex items-center gap-2 text-[10px] text-muted-foreground">
                              <span>F:{stats.formulas}</span>
                              <span>E:{stats.examples}</span>
                              <span>Q:{stats.questions}</span>
                            </div>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </nav>
      </ScrollArea>
    </div>
  );
}

/* ============================================================
   HOME VIEW - Chapter grid
   ============================================================ */
function HomeView({
  chaptersBySection,
  onSelect,
}: {
  chaptersBySection: Record<string, Chapter[]>;
  onSelect: (num: number) => void;
}) {
  const totals = useMemo(() => {
    let f = 0,
      e = 0,
      q = 0;
    CHAPTERS.forEach((c) => {
      f += c.formulas.length;
      e += c.solvedExamples.length;
      q += c.exerciseQuestions.length;
    });
    return { formulas: f, examples: e, questions: q, chapters: CHAPTERS.length };
  }, []);

  return (
    <div className="container mx-auto px-4 sm:px-6 py-8 sm:py-12 max-w-7xl">
      {/* Hero */}
      <section className="mb-10 sm:mb-14 text-center">
        <Badge variant="secondary" className="mb-4">
          <Hash className="h-3 w-3 mr-1" /> {totals.chapters} Chapters · {SECTIONS.length} Sections
        </Badge>
        <h1 className="text-3xl sm:text-5xl font-bold tracking-tight mb-3 sm:mb-4">
          Quantitative Aptitude
        </h1>
        <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto mb-6">
          A complete chapter-wise reference covering arithmetic ability and data interpretation.
          Each chapter includes fundamental theory, key formulae, fully solved examples, and a
          large bank of objective practice questions with revealed answers.
        </p>
        <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
          <StatCard icon={<Lightbulb className="h-4 w-4" />} label="Formulas" value={totals.formulas} />
          <StatCard icon={<BookOpen className="h-4 w-4" />} label="Solved Examples" value={totals.examples} />
          <StatCard icon={<ListChecks className="h-4 w-4" />} label="Practice Qs" value={totals.questions} />
        </div>
      </section>

      {/* Sections */}
      {SECTIONS.map((section) => {
        const chapters = chaptersBySection[section] || [];
        if (chapters.length === 0) return null;
        return (
          <section key={section} className="mb-10 sm:mb-14">
            <div className="flex items-center gap-2 mb-5">
              {section === "Arithmetical Ability" ? (
                <Calculator className="h-5 w-5 text-primary" />
              ) : (
                <TrendingUp className="h-5 w-5 text-primary" />
              )}
              <h2 className="text-xl sm:text-2xl font-semibold">{section}</h2>
              <Badge variant="outline">{chapters.length} chapters</Badge>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {chapters.map((ch) => (
                <ChapterCard key={ch.num} chapter={ch} onClick={() => onSelect(ch.num)} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return (
    <Card className="text-center py-3">
      <CardContent className="p-0">
        <div className="flex items-center justify-center gap-1.5 text-primary mb-0.5">{icon}</div>
        <div className="text-xl font-bold tabular-nums">{value.toLocaleString()}</div>
        <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
      </CardContent>
    </Card>
  );
}

function ChapterCard({ chapter, onClick }: { chapter: Chapter; onClick: () => void }) {
  const stats = {
    formulas: chapter.formulas.length,
    examples: chapter.solvedExamples.length,
    questions: chapter.exerciseQuestions.length,
    answered: chapter.exerciseQuestions.filter((q) => q.answer).length,
  };
  return (
    <Card
      className="group cursor-pointer hover:shadow-md hover:border-primary/40 transition-all hover:-translate-y-0.5"
      onClick={onClick}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary font-bold tabular-nums">
            {chapter.num}
          </div>
          <div className="min-w-0 flex-1">
            <CardTitle className="text-base leading-tight group-hover:text-primary transition-colors">
              {chapter.title}
            </CardTitle>
            <CardDescription className="text-xs mt-1">
              {stats.formulas} formulas · {stats.examples} examples · {stats.questions} questions
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardFooter className="pt-0 flex items-center justify-between">
        <div className="flex gap-1.5">
          {stats.formulas > 0 && (
            <Badge variant="secondary" className="text-[10px]">
              <Lightbulb className="h-2.5 w-2.5 mr-0.5" />
              {stats.formulas}
            </Badge>
          )}
          {stats.examples > 0 && (
            <Badge variant="secondary" className="text-[10px]">
              <BookOpen className="h-2.5 w-2.5 mr-0.5" />
              {stats.examples}
            </Badge>
          )}
          {stats.questions > 0 && (
            <Badge variant="secondary" className="text-[10px]">
              <ListChecks className="h-2.5 w-2.5 mr-0.5" />
              {stats.answered}/{stats.questions}
            </Badge>
          )}
        </div>
        <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
      </CardFooter>
    </Card>
  );
}

/* ============================================================
   CHAPTER VIEW
   ============================================================ */
function ChapterView({
  chapter,
  activeTab,
  setActiveTab,
  onBack,
}: {
  chapter: Chapter;
  activeTab: TabKey;
  setActiveTab: (t: TabKey) => void;
  onBack: () => void;
}) {
  const stats = {
    formulas: chapter.formulas.length,
    examples: chapter.solvedExamples.length,
    questions: chapter.exerciseQuestions.length,
    answered: chapter.exerciseQuestions.filter((q) => q.answer).length,
  };

  return (
    <div className="container mx-auto px-4 sm:px-6 py-6 sm:py-8 max-w-5xl animate-fade-in-up">
      {/* Back button + breadcrumb */}
      <div className="mb-4">
        <Button variant="ghost" size="sm" onClick={onBack} className="md:hidden mb-2">
          <ArrowLeft className="h-4 w-4 mr-1" /> All Chapters
        </Button>
        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
          <span>{chapter.section}</span>
          <ChevronRight className="h-3 w-3" />
          <span>Chapter {chapter.num}</span>
        </div>
        <div className="flex items-start gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground text-lg font-bold tabular-nums">
            {chapter.num}
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{chapter.title}</h1>
            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <Badge variant="secondary">
                <Lightbulb className="h-3 w-3 mr-1" /> {stats.formulas} Formulas
              </Badge>
              <Badge variant="secondary">
                <BookOpen className="h-3 w-3 mr-1" /> {stats.examples} Solved Examples
              </Badge>
              <Badge variant="secondary">
                <ListChecks className="h-3 w-3 mr-1" /> {stats.questions} Practice Questions
              </Badge>
              {stats.answered > 0 && (
                <Badge variant="outline">{stats.answered} with answers</Badge>
              )}
            </div>
          </div>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as TabKey)} className="mt-4">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 mb-6">
          <TabsTrigger value="theory" className="text-xs sm:text-sm">
            <BookOpen className="h-3.5 w-3.5 sm:mr-1.5" />
            <span className="hidden sm:inline">Theory</span>
          </TabsTrigger>
          <TabsTrigger value="formulas" className="text-xs sm:text-sm">
            <Lightbulb className="h-3.5 w-3.5 sm:mr-1.5" />
            <span className="hidden sm:inline">Formulas</span>
            <span className="sm:ml-1 text-[10px] opacity-70">({stats.formulas})</span>
          </TabsTrigger>
          <TabsTrigger value="examples" className="text-xs sm:text-sm">
            <Sigma className="h-3.5 w-3.5 sm:mr-1.5" />
            <span className="hidden sm:inline">Solved</span>
            <span className="sm:ml-1 text-[10px] opacity-70">({stats.examples})</span>
          </TabsTrigger>
          <TabsTrigger value="exercise" className="text-xs sm:text-sm">
            <ListChecks className="h-3.5 w-3.5 sm:mr-1.5" />
            <span className="hidden sm:inline">Exercise</span>
            <span className="sm:ml-1 text-[10px] opacity-70">({stats.questions})</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="theory" className="mt-0">
          <TheoryView chapter={chapter} />
        </TabsContent>
        <TabsContent value="formulas" className="mt-0">
          <FormulasView chapter={chapter} />
        </TabsContent>
        <TabsContent value="examples" className="mt-0">
          <SolvedExamplesView chapter={chapter} />
        </TabsContent>
        <TabsContent value="exercise" className="mt-0">
          <ExerciseView chapter={chapter} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

/* ============================================================
   THEORY TAB
   ============================================================ */
function TheoryView({ chapter }: { chapter: Chapter }) {
  // Always call hooks first - split theory into sections by detecting ALL-CAPS headings
  const sections = useMemo(() => splitTheoryIntoSections(chapter.theory), [chapter.theory]);
  if (!chapter.theory || chapter.theory.trim().length === 0) {
    return <EmptyState icon={<BookOpen className="h-8 w-8" />} message="No theory section available for this chapter." />;
  }
  return (
    <div className="space-y-5">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <BookOpen className="h-4 w-4 text-primary" />
            Fundamental Concepts
          </CardTitle>
          <CardDescription>
            Core theory, definitions, and properties for {chapter.title.toLowerCase()}.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="theory-text text-sm sm:text-base text-foreground/90">
            {sections.length > 1 ? (
              <div className="space-y-5">
                {sections.map((sec, i) => (
                  <div key={i}>
                    {sec.heading && (
                      <h3 className="text-base font-semibold text-primary mb-2 mt-1">{sec.heading}</h3>
                    )}
                    <div className="theory-text text-sm sm:text-base whitespace-pre-wrap">{sec.body}</div>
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
  );
}

function splitTheoryIntoSections(text: string): { heading: string; body: string }[] {
  // Detect headings: lines that are ALL CAPS (allowing Roman numerals, spaces, hyphens)
  const lines = text.split("\n");
  const sections: { heading: string; body: string }[] = [];
  let currentHeading = "";
  let currentBody: string[] = [];

  const isHeading = (ln: string) => {
    const t = ln.trim();
    if (t.length < 3 || t.length > 60) return false;
    if (!/[A-Z]/.test(t)) return false;
    // Must be all uppercase letters/numbers/roman numerals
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

/* ============================================================
   FORMULAS TAB
   ============================================================ */
function FormulasView({ chapter }: { chapter: Chapter }) {
  if (chapter.formulas.length === 0) {
    return (
      <EmptyState
        icon={<Lightbulb className="h-8 w-8" />}
        message="No dedicated formula list extracted for this chapter. Please refer to the Theory tab for formulas embedded in the explanatory text."
      />
    );
  }
  return (
    <div className="space-y-3">
      <Card className="bg-accent/30 border-accent/40">
        <CardContent className="py-3">
          <div className="flex items-start gap-2 text-sm">
            <Lightbulb className="h-4 w-4 text-accent-foreground mt-0.5 shrink-0" />
            <p className="text-accent-foreground/90">
              Key formulae and important facts for <strong>{chapter.title}</strong>. Click any card to expand and see the full statement.
            </p>
          </div>
        </CardContent>
      </Card>
      <div className="grid gap-2 sm:grid-cols-1">
        {chapter.formulas.map((f, i) => (
          <FormulaCard key={i} formula={f} index={i + 1} />
        ))}
      </div>
    </div>
  );
}

function FormulaCard({ formula, index }: { formula: string; index: number }) {
  const [expanded, setExpanded] = useState(false);
  const isLong = formula.length > 120;
  return (
    <Card className="overflow-hidden transition-shadow hover:shadow-sm">
      <CardContent className="p-3 sm:p-4">
        <div className="flex items-start gap-3">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-semibold tabular-nums">
            {index}
          </div>
          <div className="flex-1 min-w-0">
            <div className={`math-content font-mono text-sm leading-relaxed ${!expanded && isLong ? "line-clamp-2" : ""}`}>
              {formula}
            </div>
            {isLong && (
              <Button
                variant="ghost"
                size="sm"
                className="h-7 mt-1 px-2 text-xs"
                onClick={() => setExpanded((v) => !v)}
              >
                {expanded ? "Show less" : "Show full"}
                <ChevronDown className={`h-3 w-3 ml-1 transition-transform ${expanded ? "rotate-180" : ""}`} />
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

/* ============================================================
   SOLVED EXAMPLES TAB
   ============================================================ */
function SolvedExamplesView({ chapter }: { chapter: Chapter }) {
  if (chapter.solvedExamples.length === 0) {
    return (
      <EmptyState
        icon={<Sigma className="h-8 w-8" />}
        message="No solved examples were extracted for this chapter in a structured form. Please refer to the Theory tab for inline worked examples."
      />
    );
  }
  return (
    <div className="space-y-3">
      <Card className="bg-primary/5 border-primary/20">
        <CardContent className="py-3">
          <div className="flex items-start gap-2 text-sm">
            <Sigma className="h-4 w-4 text-primary mt-0.5 shrink-0" />
            <p className="text-foreground/80">
              Worked examples with step-by-step solutions. Click <strong>Show Solution</strong> to reveal the working.
            </p>
          </div>
        </CardContent>
      </Card>
      <div className="space-y-2">
        {chapter.solvedExamples.map((ex) => (
          <SolvedExampleCard key={ex.num} example={ex} />
        ))}
      </div>
    </div>
  );
}

function SolvedExampleCard({ example }: { example: { num: number; question: string; solution: string } }) {
  const [open, setOpen] = useState(false);
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground text-xs font-semibold">
            {example.num}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm sm:text-base font-medium mb-1">
              <span className="text-muted-foreground mr-1">Ex.</span>
              {example.question}
            </div>
            {example.solution && (
              <Collapsible open={open} onOpenChange={setOpen}>
                <CollapsibleTrigger asChild>
                  <Button variant="outline" size="sm" className="h-7 text-xs">
                    {open ? (
                      <ChevronDown className="h-3 w-3 mr-1" />
                    ) : (
                      <ChevronRight className="h-3 w-3 mr-1" />
                    )}
                    {open ? "Hide Solution" : "Show Solution"}
                  </Button>
                </CollapsibleTrigger>
                <CollapsibleContent className="mt-3">
                  <div className="rounded-md bg-muted/50 border p-3 theory-text text-sm whitespace-pre-wrap">
                    <div className="text-xs uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-1.5">
                      <CheckCircle2 className="h-3 w-3 text-primary" />
                      Solution
                    </div>
                    {example.solution}
                  </div>
                </CollapsibleContent>
              </Collapsible>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

/* ============================================================
   EXERCISE TAB - with dropdown answers
   ============================================================ */
function ExerciseView({ chapter }: { chapter: Chapter }) {
  const [revealedAll, setRevealedAll] = useState(false);
  if (chapter.exerciseQuestions.length === 0) {
    return (
      <EmptyState
        icon={<ListChecks className="h-8 w-8" />}
        message="No structured objective questions were extracted for this chapter. Some chapters (especially Data Interpretation) rely on figures that don't extract cleanly from text — please refer to the Theory tab."
      />
    );
  }
  return (
    <div className="space-y-3">
      <Card className="bg-primary/5 border-primary/20">
        <CardContent className="py-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-start gap-2 text-sm flex-1 min-w-0">
              <ListChecks className="h-4 w-4 text-primary mt-0.5 shrink-0" />
              <p className="text-foreground/80">
                Objective practice questions. Click an option to select, then <strong>Reveal Answer</strong> to see the correct choice.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setRevealedAll((v) => !v)}
              className="shrink-0"
            >
              {revealedAll ? "Hide all answers" : "Reveal all answers"}
            </Button>
          </div>
        </CardContent>
      </Card>
      <div className="space-y-2">
        {chapter.exerciseQuestions.map((q) => (
          <ExerciseQuestionCard key={q.num} question={q} forceReveal={revealedAll} />
        ))}
      </div>
    </div>
  );
}

function ExerciseQuestionCard({
  question,
  forceReveal,
}: {
  question: Chapter["exerciseQuestions"][number];
  forceReveal: boolean;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const showAnswer = revealed || forceReveal;
  const correct = question.answer;

  return (
    <Card className={showAnswer && correct && selected === correct ? "border-emerald-500/40" : showAnswer && selected && selected !== correct ? "border-destructive/40" : ""}>
      <CardContent className="p-4">
        <div className="flex items-start gap-3 mb-3">
          <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground text-[11px] font-semibold tabular-nums">
            {question.num}
          </div>
          <div className="text-sm sm:text-base font-medium flex-1 min-w-0">{question.question}</div>
        </div>
        <div className="ml-9 grid grid-cols-1 sm:grid-cols-2 gap-2">
          {question.options.map((opt) => {
            const isSelected = selected === opt.letter;
            const isCorrect = showAnswer && correct === opt.letter;
            const isWrong = showAnswer && isSelected && opt.letter !== correct;
            return (
              <button
                key={opt.letter}
                onClick={() => !showAnswer && setSelected(opt.letter)}
                disabled={showAnswer}
                className={`flex items-start gap-2 text-left text-sm rounded-md border px-3 py-2 transition-colors ${
                  isCorrect
                    ? "border-emerald-500 bg-emerald-500/10 text-foreground"
                    : isWrong
                      ? "border-destructive bg-destructive/10 text-foreground"
                      : isSelected
                        ? "border-primary bg-primary/10"
                        : "hover:bg-muted/60"
                } ${showAnswer ? "cursor-default" : "cursor-pointer"}`}
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-background border text-[10px] font-semibold uppercase">
                  {opt.letter}
                </span>
                <span className="flex-1 break-words">{opt.text}</span>
                {isCorrect && <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />}
                {isWrong && <XCircle className="h-4 w-4 text-destructive shrink-0" />}
              </button>
            );
          })}
        </div>
        <div className="ml-9 mt-3 flex items-center gap-2">
          {!forceReveal && (
            <Button
              variant={revealed ? "secondary" : "outline"}
              size="sm"
              className="h-7 text-xs"
              onClick={() => setRevealed((v) => !v)}
            >
              {revealed ? (
                <>
                  <ChevronDown className="h-3 w-3 mr-1" /> Hide Answer
                </>
              ) : (
                <>
                  <ChevronRight className="h-3 w-3 mr-1" /> Reveal Answer
                </>
              )}
            </Button>
          )}
          {showAnswer && correct && (
            <div className="text-xs text-muted-foreground">
              Correct answer:{" "}
              <span className="font-semibold text-emerald-600 uppercase">({correct})</span>
              {selected && selected !== correct && (
                <span className="text-destructive ml-2">
                  Your choice: (<span className="uppercase">{selected}</span>)
                </span>
              )}
              {selected && selected === correct && (
                <span className="text-emerald-600 ml-2 font-medium">✓ Correct!</span>
              )}
            </div>
          )}
          {showAnswer && !correct && (
            <div className="text-xs text-muted-foreground italic">Answer not available for this question.</div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

/* ============================================================
   EMPTY STATE
   ============================================================ */
function EmptyState({ icon, message }: { icon: React.ReactNode; message: string }) {
  return (
    <Card className="border-dashed">
      <CardContent className="py-12 flex flex-col items-center text-center">
        <div className="text-muted-foreground mb-3">{icon}</div>
        <p className="text-sm text-muted-foreground max-w-md">{message}</p>
      </CardContent>
    </Card>
  );
}
