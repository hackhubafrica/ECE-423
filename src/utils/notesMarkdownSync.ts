import { CourseId } from '../types/ece433';
import { StudyNote } from '../types/notes';

const VALID_COURSES = new Set<CourseId>([
  'tec101',
  'tec103',
  'ece341',
  'ece382',
  'coe362',
  'coe363',
  'ece423',
  'ece433',
  'ece471',
  'ece481',
]);

function normalizeCourse(raw: string | undefined, fallback: CourseId): CourseId {
  if (!raw) return fallback;
  const clean = raw.trim().toLowerCase() as CourseId;
  return VALID_COURSES.has(clean) ? clean : fallback;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

export function noteFilename(note: StudyNote): string {
  const base = slugify(note.title) || slugify(note.id) || 'study-note';
  return `${note.course}-${base}.md`;
}

export function serializeNoteToMarkdown(note: StudyNote): string {
  const lines = [
    '---',
    `id: ${note.id}`,
    `course: ${note.course}`,
    `topicId: ${note.topicId}`,
    `title: ${note.title.replace(/\r?\n/g, ' ')}`,
    `isHighlighted: ${note.isHighlighted ? 'true' : 'false'}`,
    `createdAt: ${note.createdAt}`,
    `updatedAt: ${note.updatedAt}`,
    '---',
    note.content,
  ];
  return `${lines.join('\n')}\n`;
}

export function parseMarkdownWithFrontmatter(
  rawText: string,
  filename = 'imported-note.md',
  fallbackCourse: CourseId = 'coe362'
): StudyNote {
  const normalized = rawText.replace(/\r\n/g, '\n');
  const fmMatch = normalized.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);

  const meta: Record<string, string> = {};
  let body = normalized;

  if (fmMatch) {
    const fmLines = fmMatch[1].split('\n');
    for (const line of fmLines) {
      const colonIdx = line.indexOf(':');
      if (colonIdx > 0) {
        const key = line.slice(0, colonIdx).trim();
        const val = line.slice(colonIdx + 1).trim().replace(/^['"]|['"]$/g, '');
        meta[key] = val;
      }
    }
    body = fmMatch[2];
  }

  const courseFromFilename = filename.match(
    /^(tec101|tec103|ece341|ece382|coe362|coe363|ece423|ece433|ece471|ece481)-/i
  )?.[1];

  const course = normalizeCourse(meta.course ?? courseFromFilename, fallbackCourse);
  const h1Match = body.match(/^#\s+(.+)$/m);
  const fallbackTitle = filename.replace(/\.(md|markdown|txt)$/i, '').replace(/[-_]+/g, ' ');
  const title = (meta.title || h1Match?.[1] || fallbackTitle).trim();
  const id =
    meta.id ||
    `repo-${course}-${slugify(filename.replace(/\.(md|markdown)$/i, '')) || Date.now()}`;
  const topicId = meta.topicId || 'general';
  const isHighlighted =
    meta.isHighlighted === 'true' || body.includes('==');
  const now = Date.now();
  const createdAt = Number(meta.createdAt) || now;
  const updatedAt = Number(meta.updatedAt) || now;

  return {
    id,
    course,
    topicId,
    title,
    content: body.trim(),
    isHighlighted,
    sourcePath: filename,
    createdAt,
    updatedAt,
  };
}

export interface RepoManifestEntry {
  filename: string;
}

export async function fetchBundledRepoNotes(): Promise<StudyNote[]> {
  const res = await fetch('/notes/manifest.json', { cache: 'no-store' });
  if (!res.ok) {
    throw new Error(`Could not load /notes/manifest.json (${res.status})`);
  }
  const entries = (await res.json()) as RepoManifestEntry[];
  const loaded: StudyNote[] = [];

  for (const entry of entries) {
    if (!entry?.filename) continue;
    const fileRes = await fetch(`/notes/${encodeURIComponent(entry.filename)}`, {
      cache: 'no-store',
    });
    if (!fileRes.ok) continue;
    const text = await fileRes.text();
    loaded.push(parseMarkdownWithFrontmatter(text, `notes/${entry.filename}`, 'coe362'));
  }
  return loaded;
}

function parseGitHubTarget(rawInput: string): {
  owner: string;
  repo: string;
  path: string;
  ref?: string;
} {
  const trimmed = rawInput.trim().replace(/\/+$/, '');
  const urlMatch = trimmed.match(
    /^https?:\/\/github\.com\/([^/]+)\/([^/]+)(?:\/tree\/([^/]+)(?:\/(.*))?)?$/i
  );
  if (urlMatch) {
    return {
      owner: urlMatch[1],
      repo: urlMatch[2].replace(/\.git$/i, ''),
      ref: urlMatch[3],
      path: urlMatch[4] || '',
    };
  }
  const parts = trimmed.split('/').filter(Boolean);
  if (parts.length < 2) {
    throw new Error('Enter owner/repo or owner/repo/folder (e.g. myuser/ee-notes/notes).');
  }
  return {
    owner: parts[0],
    repo: parts[1],
    path: parts.slice(2).join('/'),
  };
}

interface GitHubContentItem {
  name: string;
  path: string;
  type: 'file' | 'dir';
  download_url: string | null;
}

export async function fetchGitHubRepoNotes(
  repoSpec: string,
  defaultCourse: CourseId
): Promise<StudyNote[]> {
  const { owner, repo, path, ref } = parseGitHubTarget(repoSpec);
  const query = ref ? `?ref=${encodeURIComponent(ref)}` : '';
  const apiUrl = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(
    repo
  )}/contents/${path}${query}`;

  const res = await fetch(apiUrl, {
    headers: { Accept: 'application/vnd.github+json' },
  });
  if (!res.ok) {
    throw new Error(`GitHub repository folder returned status ${res.status}. Verify it is public.`);
  }
  const data = (await res.json()) as GitHubContentItem | GitHubContentItem[];
  const items = Array.isArray(data) ? data : [data];
  const mdFiles = items.filter(
    (item) =>
      item.type === 'file' &&
      /\.(md|markdown)$/i.test(item.name) &&
      Boolean(item.download_url)
  );

  if (mdFiles.length === 0) {
    throw new Error('No .md files were found in that GitHub repository folder.');
  }

  const notes: StudyNote[] = [];
  for (const item of mdFiles) {
    if (!item.download_url) continue;
    const rawRes = await fetch(item.download_url);
    if (!rawRes.ok) continue;
    const rawText = await rawRes.text();
    notes.push(
      parseMarkdownWithFrontmatter(
        rawText,
        `${owner}/${repo}/${item.path}`,
        defaultCourse
      )
    );
  }
  return notes;
}

export async function parseUploadedMarkdownFiles(
  fileList: FileList,
  defaultCourse: CourseId
): Promise<StudyNote[]> {
  const notes: StudyNote[] = [];
  const files = Array.from(fileList).filter((f) =>
    /\.(md|markdown|txt)$/i.test(f.name)
  );
  for (const file of files) {
    const text = await file.text();
    const relPath =
      (file as File & { webkitRelativePath?: string }).webkitRelativePath || file.name;
    notes.push(parseMarkdownWithFrontmatter(text, relPath, defaultCourse));
  }
  return notes;
}

interface DirHandle {
  name: string;
  values(): AsyncIterable<{ kind: 'file' | 'directory'; name: string; getFile(): Promise<File> }>;
  getFileHandle(
    name: string,
    opts?: { create?: boolean }
  ): Promise<{
    createWritable(): Promise<{
      write(data: string): Promise<void>;
      close(): Promise<void>;
    }>;
  }>;
}

export function supportsDirectoryPicker(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof (window as Window & { showDirectoryPicker?: unknown }).showDirectoryPicker ===
      'function'
  );
}

export async function syncNotesToLocalDirectory(
  notesToSync: StudyNote[]
): Promise<{ folderName: string; count: number }> {
  const picker = (
    window as Window & {
      showDirectoryPicker?: (opts?: { mode?: 'read' | 'readwrite' }) => Promise<DirHandle>;
    }
  ).showDirectoryPicker;
  if (!picker) {
    throw new Error('UNSUPPORTED_PICKER');
  }
  const dirHandle = await picker({ mode: 'readwrite' });
  const manifest: RepoManifestEntry[] = [];
  const usedNames = new Set<string>();

  for (const note of notesToSync) {
    let fname = noteFilename(note);
    if (usedNames.has(fname)) {
      fname = `${fname.replace(/\.md$/, '')}-${note.id.slice(-4)}.md`;
    }
    usedNames.add(fname);
    manifest.push({ filename: fname });

    const fileHandle = await dirHandle.getFileHandle(fname, { create: true });
    const writable = await fileHandle.createWritable();
    await writable.write(serializeNoteToMarkdown(note));
    await writable.close();
  }

  const manifestHandle = await dirHandle.getFileHandle('manifest.json', { create: true });
  const manifestWritable = await manifestHandle.createWritable();
  await manifestWritable.write(`${JSON.stringify(manifest, null, 2)}\n`);
  await manifestWritable.close();

  return { folderName: dirHandle.name, count: notesToSync.length };
}

export async function readNotesFromLocalDirectory(
  defaultCourse: CourseId
): Promise<{ folderName: string; notes: StudyNote[] }> {
  const picker = (
    window as Window & {
      showDirectoryPicker?: (opts?: { mode?: 'read' | 'readwrite' }) => Promise<DirHandle>;
    }
  ).showDirectoryPicker;
  if (!picker) {
    throw new Error('UNSUPPORTED_PICKER');
  }
  const dirHandle = await picker({ mode: 'read' });
  const parsed: StudyNote[] = [];

  for await (const entry of dirHandle.values()) {
    if (entry.kind === 'file' && /\.(md|markdown)$/i.test(entry.name)) {
      const file = await entry.getFile();
      const text = await file.text();
      parsed.push(
        parseMarkdownWithFrontmatter(text, `${dirHandle.name}/${entry.name}`, defaultCourse)
      );
    }
  }
  return { folderName: dirHandle.name, notes: parsed };
}
