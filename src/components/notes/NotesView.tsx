import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  Code,
  Download,
  ExternalLink,
  Eye,
  FileText,
  FolderOpen,
  FolderSync,
  GitBranch,
  Heading2,
  Highlighter,
  List,
  ListChecks,
  Plus,
  Quote,
  RefreshCw,
  Save,
  Search,
  SplitSquareHorizontal,
  Table,
  Trash2,
  Upload,
} from 'lucide-react';
import { COURSE_CATALOG_MAP } from '../../data/courseCatalog';
import {
  COURSE_RELATIONS,
  KNOWLEDGE_NODES,
  KNOWLEDGE_NODE_MAP,
} from '../../data/knowledgeGraphData';
import { CourseId } from '../../types/ece433';
import { StudyNote } from '../../types/notes';
import {
  fetchBundledRepoNotes,
  fetchGitHubRepoNotes,
  noteFilename,
  parseUploadedMarkdownFiles,
  readNotesFromLocalDirectory,
  serializeNoteToMarkdown,
  supportsDirectoryPicker,
  syncNotesToLocalDirectory,
} from '../../utils/notesMarkdownSync';
import { MarkdownRenderer } from './MarkdownRenderer';

interface NotesViewProps {
  activeCourse: CourseId;
  notes: StudyNote[];
  onSaveNote: (note: StudyNote) => void;
  onImportNotes: (incoming: StudyNote[], sourceLabel: string) => void;
  onDeleteNote: (noteId: string) => void;
  onInspectTopic: (topicId: string) => void;
  onJumpToTopic: (course: CourseId, topicId: string) => void;
}

type EditorMode = 'write' | 'split' | 'preview';

function formatNoteDate(ts: number): string {
  try {
    return new Date(ts).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return 'Recently';
  }
}

export const NotesView: React.FC<NotesViewProps> = ({
  activeCourse,
  notes,
  onSaveNote,
  onImportNotes,
  onDeleteNote,
  onInspectTopic,
  onJumpToTopic,
}) => {
  const courseCatalog = COURSE_CATALOG_MAP[activeCourse];
  const courseRelations = COURSE_RELATIONS[activeCourse];

  const courseTopics = useMemo(
    () => KNOWLEDGE_NODES.filter((node) => node.course === activeCourse),
    [activeCourse]
  );

  const groupedTopics = useMemo(() => {
    const groups: Record<string, typeof courseTopics> = {};
    for (const topic of courseTopics) {
      if (!groups[topic.moduleLabel]) {
        groups[topic.moduleLabel] = [];
      }
      groups[topic.moduleLabel].push(topic);
    }
    return Object.entries(groups);
  }, [courseTopics]);

  const courseNotes = useMemo(
    () =>
      notes
        .filter((n) => n.course === activeCourse)
        .sort((a, b) => {
          if (Boolean(a.isHighlighted) !== Boolean(b.isHighlighted)) {
            return a.isHighlighted ? -1 : 1;
          }
          return b.updatedAt - a.updatedAt;
        }),
    [notes, activeCourse]
  );

  const [selectedTopicFilter, setSelectedTopicFilter] = useState<string>('all');
  const [onlyHighlighted, setOnlyHighlighted] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
  const [editorMode, setEditorMode] = useState<EditorMode>('split');

  const [draftId, setDraftId] = useState<string | null>(null);
  const [draftTopicId, setDraftTopicId] = useState<string>(
    courseTopics[0]?.id ?? 'general'
  );
  const [draftTitle, setDraftTitle] = useState('');
  const [draftContent, setDraftContent] = useState('');
  const [draftHighlighted, setDraftHighlighted] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [justSavedAt, setJustSavedAt] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [showSyncPanel, setShowSyncPanel] = useState(false);
  const [githubRepoInput, setGithubRepoInput] = useState('');
  const [syncBusy, setSyncBusy] = useState(false);
  const [syncStatus, setSyncStatus] = useState<{
    kind: 'success' | 'error';
    text: string;
  } | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileUploadRef = useRef<HTMLInputElement | null>(null);
  const folderUploadRef = useRef<HTMLInputElement | null>(null);

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return courseNotes.filter((n) => {
      if (onlyHighlighted && !n.isHighlighted && !n.content.includes('==')) {
        return false;
      }
      if (selectedTopicFilter !== 'all' && n.topicId !== selectedTopicFilter) {
        return false;
      }
      if (!q) return true;
      const topicTitle =
        n.topicId === 'general'
          ? 'general course note'
          : (KNOWLEDGE_NODE_MAP[n.topicId]?.title ?? '').toLowerCase();
      return (
        n.title.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q) ||
        topicTitle.includes(q)
      );
    });
  }, [courseNotes, selectedTopicFilter, onlyHighlighted, searchQuery]);

  const annotatedTopicCount = useMemo(() => {
    const ids = new Set(
      courseNotes
        .map((n) => n.topicId)
        .filter((id) => id !== 'general' && Boolean(KNOWLEDGE_NODE_MAP[id]))
    );
    return ids.size;
  }, [courseNotes]);

  const highlightedCount = useMemo(
    () =>
      courseNotes.filter((n) => n.isHighlighted || n.content.includes('==')).length,
    [courseNotes]
  );

  const loadNoteIntoDraft = (note: StudyNote) => {
    setSelectedNoteId(note.id);
    setDraftId(note.id);
    setDraftTopicId(note.topicId);
    setDraftTitle(note.title);
    setDraftContent(note.content);
    setDraftHighlighted(Boolean(note.isHighlighted));
    setHasUnsavedChanges(false);
    setConfirmDeleteId(null);
  };

  useEffect(() => {
    setSelectedTopicFilter('all');
    setOnlyHighlighted(false);
    setSearchQuery('');
    setConfirmDeleteId(null);
    setJustSavedAt(null);

    const firstCourseNote = notes
      .filter((n) => n.course === activeCourse)
      .sort((a, b) => {
        if (Boolean(a.isHighlighted) !== Boolean(b.isHighlighted)) {
          return a.isHighlighted ? -1 : 1;
        }
        return b.updatedAt - a.updatedAt;
      })[0];

    if (firstCourseNote) {
      loadNoteIntoDraft(firstCourseNote);
    } else {
      const defaultTopic = KNOWLEDGE_NODES.find((node) => node.course === activeCourse);
      setSelectedNoteId(null);
      setDraftId(null);
      setDraftTopicId(defaultTopic?.id ?? 'general');
      setDraftTitle('');
      setDraftContent('');
      setDraftHighlighted(false);
      setHasUnsavedChanges(false);
    }
    // Reset draft when active course changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCourse]);

  const startNewNoteForTopic = (topicId?: string) => {
    const chosenId =
      topicId ??
      (selectedTopicFilter !== 'all'
        ? selectedTopicFilter
        : courseTopics[0]?.id ?? 'general');
    const topic = chosenId !== 'general' ? KNOWLEDGE_NODE_MAP[chosenId] : undefined;

    setSelectedNoteId(null);
    setDraftId(`note-${activeCourse}-${Date.now()}`);
    setDraftTopicId(chosenId);
    setDraftTitle(topic ? `${topic.title} — Study Notes` : `${courseCatalog.code} General Summary`);
    setDraftContent(
      topic
        ? `## ${topic.title}\n\n${topic.keyFormula ? `**Key Formula:** ==\`${topic.keyFormula}\`==\n\n` : ''}${topic.summary}\n\n### Key Takeaways & Exam Checks\n- [ ] Verify derivation steps\n- [ ] Practice numerical example\n`
        : `## ${courseCatalog.code} Overview Notes\n\n- `
    );
    setDraftHighlighted(false);
    setHasUnsavedChanges(true);
    setConfirmDeleteId(null);
    window.setTimeout(() => textareaRef.current?.focus(), 40);
  };

  const handleSaveCurrent = () => {
    const cleanTitle =
      draftTitle.trim() ||
      (draftTopicId !== 'general' && KNOWLEDGE_NODE_MAP[draftTopicId]
        ? KNOWLEDGE_NODE_MAP[draftTopicId].title
        : `${courseCatalog.code} Study Note`);

    const now = Date.now();
    const existing = selectedNoteId
      ? courseNotes.find((n) => n.id === selectedNoteId)
      : undefined;

    const idToSave = existing?.id ?? draftId ?? `note-${activeCourse}-${now}`;
    const noteToSave: StudyNote = {
      id: idToSave,
      course: activeCourse,
      topicId: draftTopicId,
      title: cleanTitle,
      content: draftContent,
      isHighlighted: draftHighlighted,
      sourcePath: existing?.sourcePath,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };

    onSaveNote(noteToSave);
    setSelectedNoteId(noteToSave.id);
    setDraftId(noteToSave.id);
    setDraftTitle(cleanTitle);
    setHasUnsavedChanges(false);
    setJustSavedAt(now);
  };

  const handleConfirmDelete = (noteId: string) => {
    onDeleteNote(noteId);
    setConfirmDeleteId(null);
    if (selectedNoteId === noteId) {
      const remaining = courseNotes.filter((n) => n.id !== noteId);
      if (remaining.length > 0) {
        loadNoteIntoDraft(remaining[0]);
      } else {
        setSelectedNoteId(null);
        setDraftId(null);
        setDraftTopicId(courseTopics[0]?.id ?? 'general');
        setDraftTitle('');
        setDraftContent('');
        setDraftHighlighted(false);
        setHasUnsavedChanges(false);
      }
    }
  };

  const insertSnippet = (before: string, after = '', placeholder = '') => {
    const el = textareaRef.current;
    if (!el) {
      setDraftContent((prev) => `${prev}${before}${placeholder}${after}`);
      setHasUnsavedChanges(true);
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selectedText = draftContent.slice(start, end) || placeholder;
    const next =
      draftContent.slice(0, start) +
      before +
      selectedText +
      after +
      draftContent.slice(end);
    setDraftContent(next);
    setHasUnsavedChanges(true);
    window.requestAnimationFrame(() => {
      el.focus();
      const cursorPos = start + before.length + selectedText.length + after.length;
      el.setSelectionRange(cursorPos, cursorPos);
    });
  };

  const downloadMarkdownFile = (filename: string, body: string) => {
    const blob = new Blob([body], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExportCurrentNote = () => {
    const now = Date.now();
    const noteObj: StudyNote = {
      id: draftId ?? `note-${activeCourse}-${now}`,
      course: activeCourse,
      topicId: draftTopicId,
      title: draftTitle.trim() || `${courseCatalog.code} Study Note`,
      content: draftContent,
      isHighlighted: draftHighlighted,
      createdAt: now,
      updatedAt: now,
    };
    downloadMarkdownFile(noteFilename(noteObj), serializeNoteToMarkdown(noteObj));
  };

  const handleExportAllCourseNotes = () => {
    if (courseNotes.length === 0) return;
    const combined = courseNotes.map((n) => serializeNoteToMarkdown(n)).join('\n');
    downloadMarkdownFile(`${activeCourse}_study_notes_bundle.md`, combined);
  };

  const handlePullBundledRepo = async () => {
    setSyncBusy(true);
    setSyncStatus(null);
    try {
      const repoNotes = await fetchBundledRepoNotes();
      onImportNotes(repoNotes, 'Repository /notes/');
      setSyncStatus({
        kind: 'success',
        text: `Synced ${repoNotes.length} Markdown note(s) from repository /notes/ folder.`,
      });
    } catch (err) {
      setSyncStatus({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Failed to load repository /notes/ folder.',
      });
    } finally {
      setSyncBusy(false);
    }
  };

  const handleSyncToLocalFolder = async () => {
    const targetNotes = courseNotes.length > 0 ? courseNotes : notes;
    if (targetNotes.length === 0) {
      setSyncStatus({
        kind: 'error',
        text: 'Create or save at least one note before syncing to a folder.',
      });
      return;
    }
    setSyncBusy(true);
    setSyncStatus(null);
    try {
      const res = await syncNotesToLocalDirectory(targetNotes);
      setSyncStatus({
        kind: 'success',
        text: `Wrote ${res.count} .md file(s) + manifest.json to local folder "${res.folderName}".`,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : '';
      if (message === 'UNSUPPORTED_PICKER' || /SecurityError|Cross origin|sub frame/i.test(message)) {
        setSyncStatus({
          kind: 'error',
          text: 'Direct folder write is blocked inside this embedded preview or browser. Use Export (.md) to save into your repo folder and Import Folder (.md) to render anytime.',
        });
      } else if (!/AbortError/i.test(message)) {
        setSyncStatus({
          kind: 'error',
          text: message || 'Could not sync notes to the chosen local folder.',
        });
      }
    } finally {
      setSyncBusy(false);
    }
  };

  const handleReadFromLocalFolder = async () => {
    if (!supportsDirectoryPicker()) {
      folderUploadRef.current?.click();
      return;
    }
    setSyncBusy(true);
    setSyncStatus(null);
    try {
      const res = await readNotesFromLocalDirectory(activeCourse);
      if (res.notes.length === 0) {
        setSyncStatus({
          kind: 'error',
          text: `No .md files were found in folder "${res.folderName}".`,
        });
        return;
      }
      onImportNotes(res.notes, `Folder "${res.folderName}"`);
      setSyncStatus({
        kind: 'success',
        text: `Loaded and rendered ${res.notes.length} Markdown note(s) from "${res.folderName}".`,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : '';
      if (/SecurityError|Cross origin|sub frame/i.test(message)) {
        folderUploadRef.current?.click();
      } else if (!/AbortError/i.test(message)) {
        setSyncStatus({
          kind: 'error',
          text: message || 'Could not read .md files from that folder.',
        });
      }
    } finally {
      setSyncBusy(false);
    }
  };

  const handleFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setSyncBusy(true);
    setSyncStatus(null);
    try {
      const imported = await parseUploadedMarkdownFiles(files, activeCourse);
      if (imported.length === 0) {
        setSyncStatus({
          kind: 'error',
          text: 'No .md or .markdown files found in selection.',
        });
      } else {
        onImportNotes(imported, 'Selected .md files');
        const firstForActive = imported.find((n) => n.course === activeCourse);
        if (firstForActive) {
          loadNoteIntoDraft(firstForActive);
        }
        setSyncStatus({
          kind: 'success',
          text: `Imported and rendered ${imported.length} Markdown note(s) with frontmatter preserved.`,
        });
      }
    } catch (err) {
      setSyncStatus({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Failed to parse selected Markdown files.',
      });
    } finally {
      setSyncBusy(false);
      e.target.value = '';
    }
  };

  const handlePullFromGitHub = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!githubRepoInput.trim()) return;
    setSyncBusy(true);
    setSyncStatus(null);
    try {
      const imported = await fetchGitHubRepoNotes(githubRepoInput, activeCourse);
      onImportNotes(imported, `GitHub (${githubRepoInput.trim()})`);
      const firstForActive = imported.find((n) => n.course === activeCourse);
      if (firstForActive) {
        loadNoteIntoDraft(firstForActive);
      }
      setSyncStatus({
        kind: 'success',
        text: `Fetched and rendered ${imported.length} Markdown note(s) from GitHub.`,
      });
    } catch (err) {
      setSyncStatus({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Failed to fetch notes from GitHub.',
      });
    } finally {
      setSyncBusy(false);
    }
  };

  const linkedTopic =
    draftTopicId !== 'general' ? KNOWLEDGE_NODE_MAP[draftTopicId] : undefined;

  return (
    <div className="space-y-6">
      {/* Hidden file/folder inputs for universal .md rendering */}
      <input
        ref={fileUploadRef}
        type="file"
        multiple
        accept=".md,.markdown,.txt"
        onChange={handleFilesSelected}
        className="hidden"
      />
      <input
        ref={folderUploadRef}
        type="file"
        multiple
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore webkitdirectory is supported on Chromium/WebKit/Firefox desktop browsers
        webkitdirectory=""
        onChange={handleFilesSelected}
        className="hidden"
      />

      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-[var(--text-primary)] text-balance">
            {courseCatalog.code} Study Notes · {courseCatalog.title}
          </h1>
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[var(--text-muted)] tabular-nums">
            <span>{courseNotes.length} saved notes</span>
            <span aria-hidden="true">·</span>
            <span>{highlightedCount} highlighted</span>
            <span aria-hidden="true">·</span>
            <span>
              {annotatedTopicCount} of {courseTopics.length} syllabus topics annotated
            </span>
            <span aria-hidden="true">·</span>
            <span>Persisted locally &amp; syncable as .md files</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowSyncPanel((v) => !v)}
            aria-expanded={showSyncPanel}
            className={`cursor-pointer inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              showSyncPanel
                ? 'border-sky-600 dark:border-sky-500 bg-sky-50 dark:bg-sky-950/30 text-sky-800 dark:text-sky-200'
                : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            <FolderSync className="h-3.5 w-3.5" />
            <span>Folder &amp; Repo Sync</span>
          </button>

          {courseNotes.length > 0 && (
            <button
              type="button"
              onClick={handleExportAllCourseNotes}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)] whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export Course (.md)</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => startNewNoteForTopic()}
            className={`cursor-pointer inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${courseRelations.accentButtonClass}`}
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New Topic Note</span>
          </button>
        </div>
      </div>

      {/* Repository / Local Folder Sync Panel */}
      {showSyncPanel && (
        <section
          aria-label="Repository and Local Folder Markdown Sync"
          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
            <div>
              <h2 className="text-sm font-bold text-[var(--text-primary)]">
                Sync Markdown Notes with Repository or Local Folder
              </h2>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Notes serialize with YAML frontmatter (course, topicId, title, highlights) so they
                can be pushed to a folder or Git repository and rendered back anytime.
              </p>
            </div>
            <button
              type="button"
              disabled={syncBusy}
              onClick={handlePullBundledRepo}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-subtle)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] disabled:opacity-50 whitespace-nowrap shrink-0 self-start md:self-auto"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${syncBusy ? 'animate-spin' : ''}`} />
              <span>Pull Repo /notes/</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Local Folder Sync */}
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4 space-y-3">
              <div className="text-xs font-bold text-[var(--text-primary)]">
                Local Folder / Git Working Directory
              </div>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                Write `.md` files directly to a local folder, or select an existing folder of
                Markdown notes to parse and render in the workspace.
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={syncBusy}
                  onClick={handleSyncToLocalFolder}
                  className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-slate-900 dark:bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 dark:hover:bg-sky-500 disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  <FolderSync className="h-3.5 w-3.5" />
                  <span>Push Notes to Folder</span>
                </button>
                <button
                  type="button"
                  disabled={syncBusy}
                  onClick={handleReadFromLocalFolder}
                  className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  <FolderOpen className="h-3.5 w-3.5" />
                  <span>Load Folder (.md)</span>
                </button>
                <button
                  type="button"
                  disabled={syncBusy}
                  onClick={() => fileUploadRef.current?.click()}
                  className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>Import .md Files</span>
                </button>
              </div>
            </div>

            {/* Public GitHub Repo Folder Pull */}
            <form
              onSubmit={handlePullFromGitHub}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4 space-y-3"
            >
              <div className="text-xs font-bold text-[var(--text-primary)] flex items-center gap-1.5">
                <GitBranch className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
                <span>Pull &amp; Render from GitHub Repository Folder</span>
              </div>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                Enter a public repository path (`owner/repo/folder` or full GitHub tree URL) to
                fetch `.md` notes and render them into your workspace.
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={githubRepoInput}
                  onChange={(e) => setGithubRepoInput(e.target.value)}
                  placeholder="owner/repo/notes"
                  aria-label="GitHub repository folder path"
                  className="flex-1 min-w-[180px] rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 font-mono text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-sky-500/40"
                />
                <button
                  type="submit"
                  disabled={syncBusy || !githubRepoInput.trim()}
                  className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-slate-900 dark:bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 dark:hover:bg-sky-500 disabled:opacity-45 whitespace-nowrap shrink-0"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Fetch &amp; Render</span>
                </button>
              </div>
            </form>
          </div>

          {syncStatus && (
            <div
              role="status"
              className={`rounded-lg border px-3.5 py-2.5 text-xs font-medium ${
                syncStatus.kind === 'success'
                  ? 'border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200'
                  : 'border-amber-200 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200'
              }`}
            >
              {syncStatus.text}
            </div>
          )}
        </section>
      )}

      {/* Main 2-Column Notes Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Sidebar: Saved Notes & Topic Filter */}
        <aside className="lg:col-span-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-4">
          <div className="space-y-2.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[var(--text-muted)]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Search ${courseCatalog.code} notes...`}
                aria-label="Filter saved notes"
                className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-subtle)] pl-8 pr-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-sky-500/40"
              />
            </div>

            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="notes-topic-filter"
                className="text-[11px] font-semibold text-[var(--text-muted)]"
              >
                Filter by Topic
              </label>
              <button
                type="button"
                onClick={() => setOnlyHighlighted((v) => !v)}
                aria-pressed={onlyHighlighted}
                className={`cursor-pointer inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  onlyHighlighted
                    ? 'border-amber-400 dark:border-amber-600 bg-amber-100/80 dark:bg-amber-950/50 text-amber-900 dark:text-amber-200'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Highlighter className="h-3 w-3" />
                <span>Highlighted ({highlightedCount})</span>
              </button>
            </div>

            <select
              id="notes-topic-filter"
              value={selectedTopicFilter}
              onChange={(e) => setSelectedTopicFilter(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-subtle)] px-2.5 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-sky-500/40"
            >
              <option value="all">
                All {courseCatalog.code} Topics ({courseNotes.length})
              </option>
              <option value="general">
                General Course Notes (
                {courseNotes.filter((n) => n.topicId === 'general').length})
              </option>
              {groupedTopics.map(([modLabel, topics]) => (
                <optgroup key={modLabel} label={modLabel}>
                  {topics.map((t) => {
                    const count = courseNotes.filter((n) => n.topicId === t.id).length;
                    return (
                      <option key={t.id} value={t.id}>
                        {t.title} ({count})
                      </option>
                    );
                  })}
                </optgroup>
              ))}
            </select>
          </div>

          <div className="border-t border-[var(--border-subtle)] pt-3">
            {filteredNotes.length === 0 ? (
              <div className="py-6 text-center space-y-3">
                <FileText className="h-7 w-7 mx-auto text-[var(--text-muted)] opacity-60" />
                <div className="text-xs text-[var(--text-muted)] px-2">
                  {courseNotes.length === 0
                    ? `No saved notes for ${courseCatalog.code} yet. Pick a topic to create your first Markdown note.`
                    : 'No saved notes match your current search or topic filter.'}
                </div>
                {courseNotes.length === 0 && courseTopics.length > 0 && (
                  <div className="flex flex-col gap-1.5 pt-2 text-left">
                    <span className="text-[11px] font-semibold text-[var(--text-muted)] px-1">
                      Quick-start a topic note:
                    </span>
                    {courseTopics.slice(0, 4).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => startNewNoteForTopic(t.id)}
                        className="cursor-pointer rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-left text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)] transition-colors truncate"
                      >
                        + {t.title}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-2 max-h-[540px] overflow-y-auto pr-0.5">
                {filteredNotes.map((note) => {
                  const isActive = selectedNoteId === note.id;
                  const topicTitle =
                    note.topicId === 'general'
                      ? 'General Course Note'
                      : KNOWLEDGE_NODE_MAP[note.topicId]?.title ?? note.topicId;

                  return (
                    <div
                      key={note.id}
                      className={`rounded-lg border p-3 transition-colors ${
                        isActive
                          ? 'border-sky-600 dark:border-sky-500 bg-sky-50/60 dark:bg-sky-950/30'
                          : note.isHighlighted
                          ? 'border-amber-300 dark:border-amber-700/70 bg-amber-50/50 dark:bg-amber-950/20 hover:bg-amber-50/80 dark:hover:bg-amber-950/35'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-muted)]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => loadNoteIntoDraft(note)}
                          className="cursor-pointer flex-1 text-left min-w-0"
                        >
                          <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)]">
                            {note.isHighlighted && (
                              <Highlighter className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                            )}
                            <span className="truncate">{note.title}</span>
                          </div>
                          <div className="mt-1 flex items-center gap-1.5 text-[11px] text-[var(--text-muted)] truncate tabular-nums">
                            <span className="truncate">{topicTitle}</span>
                            <span aria-hidden="true">·</span>
                            <span className="shrink-0">{formatNoteDate(note.updatedAt)}</span>
                          </div>
                        </button>

                        {confirmDeleteId === note.id ? (
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleConfirmDelete(note.id)}
                              className="cursor-pointer rounded bg-rose-600 px-2 py-1 text-[10px] font-semibold text-white hover:bg-rose-700 whitespace-nowrap"
                            >
                              Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="cursor-pointer rounded border border-[var(--border-strong)] px-2 py-1 text-[10px] font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] whitespace-nowrap"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(note.id)}
                            aria-label={`Delete note ${note.title}`}
                            title="Delete note"
                            className="cursor-pointer rounded p-1 text-[var(--text-muted)] hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:text-rose-700 dark:hover:text-rose-300 shrink-0"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </aside>

        {/* Right Workspace: Topic Association + Markdown Editor & Preview */}
        <section className="lg:col-span-8 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-5">
          {/* Topic Association & Title */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
            <div className="md:col-span-6 space-y-1">
              <label
                htmlFor="note-title-input"
                className="block text-[11px] font-semibold text-[var(--text-muted)]"
              >
                Note Title
              </label>
              <input
                id="note-title-input"
                type="text"
                value={draftTitle}
                onChange={(e) => {
                  setDraftTitle(e.target.value);
                  setHasUnsavedChanges(true);
                }}
                placeholder={`e.g., ${courseTopics[0]?.title ?? 'Key Equations & Derivations'}`}
                className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-sm font-semibold text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-sky-500/40"
              />
            </div>

            <div className="md:col-span-4 space-y-1">
              <label
                htmlFor="note-topic-select"
                className="block text-[11px] font-semibold text-[var(--text-muted)]"
              >
                Associated {courseCatalog.code} Topic
              </label>
              <select
                id="note-topic-select"
                value={draftTopicId}
                onChange={(e) => {
                  setDraftTopicId(e.target.value);
                  setHasUnsavedChanges(true);
                }}
                className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-subtle)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-sky-500/40"
              >
                <option value="general">General {courseCatalog.code} Note</option>
                {groupedTopics.map(([modLabel, topics]) => (
                  <optgroup key={modLabel} label={modLabel}>
                    {topics.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.title}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <button
                type="button"
                onClick={() => {
                  setDraftHighlighted((v) => !v);
                  setHasUnsavedChanges(true);
                }}
                aria-pressed={draftHighlighted}
                className={`cursor-pointer w-full inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  draftHighlighted
                    ? 'border-amber-400 dark:border-amber-600 bg-amber-100/80 dark:bg-amber-950/50 text-amber-900 dark:text-amber-200'
                    : 'border-[var(--border-strong)] bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Highlighter className="h-3.5 w-3.5 shrink-0" />
                <span>{draftHighlighted ? 'Highlighted' : 'Highlight'}</span>
              </button>
            </div>
          </div>

          {/* Linked Topic Context Strip */}
          {linkedTopic && (
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-3.5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-semibold text-[var(--text-primary)]">
                  Linked Syllabus Topic: {linkedTopic.title}
                  <span className="font-normal text-[var(--text-muted)]">
                    {' '}
                    · {linkedTopic.moduleLabel}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  {linkedTopic.keyFormula && (
                    <button
                      type="button"
                      onClick={() =>
                        insertSnippet(
                          `\n**Formula (${linkedTopic.title}):** ==\`${linkedTopic.keyFormula}\`==\n`
                        )
                      }
                      className="cursor-pointer font-semibold text-sky-700 dark:text-sky-400 hover:underline whitespace-nowrap"
                    >
                      Insert Formula
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onInspectTopic(linkedTopic.id)}
                    className="cursor-pointer inline-flex items-center gap-1 font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:underline whitespace-nowrap"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>Inspect Topic</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onJumpToTopic(activeCourse, linkedTopic.id)}
                    className="cursor-pointer inline-flex items-center gap-1 font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:underline whitespace-nowrap"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>Study Sprint</span>
                  </button>
                </div>
              </div>
              {linkedTopic.keyFormula && (
                <div className="font-mono text-xs text-[var(--text-secondary)] tabular-nums">
                  {linkedTopic.keyFormula}
                </div>
              )}
            </div>
          )}

          {/* Markdown Toolbar & Mode Switch */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-y border-[var(--border-subtle)] py-2.5">
            <div className="flex flex-wrap items-center gap-1">
              <button
                type="button"
                onClick={() => insertSnippet('## ', '', 'Section Heading')}
                title="Insert Heading"
                className="cursor-pointer rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-2 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]"
              >
                <Heading2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => insertSnippet('**', '**', 'bold text')}
                title="Bold"
                className="cursor-pointer rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-2.5 py-1 text-xs font-bold text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]"
              >
                B
              </button>
              <button
                type="button"
                onClick={() => insertSnippet('*', '*', 'italic text')}
                title="Italic"
                className="cursor-pointer rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-2.5 py-1 text-xs italic text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]"
              >
                I
              </button>
              <button
                type="button"
                onClick={() => insertSnippet('==', '==', 'highlighted key insight')}
                title="Highlight selected text (==text==)"
                className="cursor-pointer inline-flex items-center gap-1 rounded border border-amber-300 dark:border-amber-700/70 bg-amber-100/70 dark:bg-amber-950/40 px-2 py-1.5 text-xs font-semibold text-amber-900 dark:text-amber-200 hover:bg-amber-200/80 dark:hover:bg-amber-950/70"
              >
                <Highlighter className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Highlight</span>
              </button>
              <button
                type="button"
                onClick={() => insertSnippet('`', '`', 'formula')}
                title="Inline Code / Formula"
                className="cursor-pointer rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-2 py-1.5 text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]"
              >
                <Code className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => insertSnippet('\n- ', '', 'Key point')}
                title="Bullet List"
                className="cursor-pointer rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-2 py-1.5 text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]"
              >
                <List className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => insertSnippet('\n- [ ] ', '', 'Practice problem')}
                title="Checklist Item"
                className="cursor-pointer rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-2 py-1.5 text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]"
              >
                <ListChecks className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => insertSnippet('\n> ', '', 'Important exam note')}
                title="Blockquote"
                className="cursor-pointer rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-2 py-1.5 text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]"
              >
                <Quote className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  insertSnippet(
                    '\n| Symbol | Meaning | Units |\n| --- | --- | --- |\n| x | Variable | - |\n'
                  )
                }
                title="Insert Markdown Table"
                className="cursor-pointer rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-2 py-1.5 text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]"
              >
                <Table className="h-3.5 w-3.5" />
              </button>
            </div>

            <div
              role="tablist"
              aria-label="Markdown editor view mode"
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-1"
            >
              {(
                [
                  { id: 'write', label: 'Write', Icon: FileText },
                  { id: 'split', label: 'Split', Icon: SplitSquareHorizontal },
                  { id: 'preview', label: 'Preview', Icon: Eye },
                ] as const
              ).map(({ id, label, Icon }) => {
                const active = editorMode === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setEditorMode(id)}
                    className={`cursor-pointer inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <Icon className="h-3 w-3" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Editor + Live Preview Grid */}
          <div
            className={`grid gap-4 ${
              editorMode === 'split' ? 'grid-cols-1 xl:grid-cols-2' : 'grid-cols-1'
            }`}
          >
            {(editorMode === 'write' || editorMode === 'split') && (
              <div className="space-y-1.5">
                <label htmlFor="markdown-note-textarea" className="sr-only">
                  Markdown study note content
                </label>
                <textarea
                  id="markdown-note-textarea"
                  ref={textareaRef}
                  rows={16}
                  value={draftContent}
                  onChange={(e) => {
                    setDraftContent(e.target.value);
                    setHasUnsavedChanges(true);
                  }}
                  placeholder={
                    'Write Markdown study notes here...\n\n# Key Equations\n- Use ==text== to highlight critical takeaways\n- Use **bold** for theorems and `inline code` for formulas'
                  }
                  className="w-full min-h-[380px] rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-subtle)] p-3.5 font-mono text-xs leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-sky-500/40 resize-y"
                />
              </div>
            )}

            {(editorMode === 'preview' || editorMode === 'split') && (
              <div className="min-h-[380px] max-h-[540px] overflow-y-auto rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-4">
                <div className="mb-3 pb-2 border-b border-[var(--border-subtle)] text-[11px] font-semibold text-[var(--text-muted)]">
                  Rendered Preview
                </div>
                <MarkdownRenderer markdown={draftContent} />
              </div>
            )}
          </div>

          {/* Footer Save Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-subtle)]">
            <div className="text-xs text-[var(--text-muted)] tabular-nums">
              {hasUnsavedChanges ? (
                <span className="font-semibold text-amber-700 dark:text-amber-300">
                  Unsaved changes · Click Save Note to persist locally
                </span>
              ) : selectedNoteId ? (
                <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-300 font-medium">
                  <Check className="h-3.5 w-3.5" />
                  <span>
                    Saved locally
                    {justSavedAt ? ` at ${formatNoteDate(justSavedAt)}` : ''}
                  </span>
                </span>
              ) : (
                <span>Ready to write a new {courseCatalog.code} note</span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={!draftContent.trim() && !draftTitle.trim()}
                onClick={handleExportCurrentNote}
                className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] disabled:opacity-45 whitespace-nowrap shrink-0"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download .md</span>
              </button>

              <button
                type="button"
                onClick={handleSaveCurrent}
                className={`cursor-pointer inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${courseRelations.accentButtonClass}`}
              >
                <Save className="h-3.5 w-3.5" />
                <span>{selectedNoteId ? 'Save Changes' : 'Save Note'}</span>
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
