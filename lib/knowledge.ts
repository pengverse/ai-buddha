import { readdir, readFile } from "fs/promises";
import path from "path";

export type KnowledgeItem = {
  filename: string;
  title: string;
  content: string;
};

const KNOWLEDGE_DIR = path.join(process.cwd(), "knowledge");

function isMarkdownFile(filename: string): boolean {
  return /\.md$/i.test(filename) || /[。．]md$/i.test(filename);
}

function getStemFromFilename(filename: string): string {
  return filename.replace(/(?:\.|[。．])md$/i, "");
}

function normalizeMatchKeyword(stem: string): string {
  return stem.replace(/[。．.\s]+$/g, "");
}

function getMatchKeywords(stem: string): string[] {
  const keywords = new Set<string>();
  const trimmed = stem.trim();

  if (trimmed) {
    keywords.add(trimmed);
  }

  const normalized = normalizeMatchKeyword(trimmed);
  if (normalized) {
    keywords.add(normalized);
  }

  return [...keywords];
}

function questionMatchesFilename(question: string, relativePath: string): boolean {
  const stem = getStemFromFilename(path.basename(relativePath));
  const keywords = getMatchKeywords(stem);

  return keywords.some((keyword) => question.includes(keyword));
}

function getTitleFromContent(content: string, fallback: string): string {
  const match = content.match(/^#\s+(.+)$/m);
  return match?.[1]?.trim() || fallback;
}

async function listMarkdownFilenames(): Promise<string[]> {
  const entries: string[] = [];

  async function scanDir(currentDir: string) {
    try {
      const files = await readdir(currentDir, { withFileTypes: true });

      for (const file of files) {
        const fullPath = path.join(currentDir, file.name);

        if (file.isDirectory()) {
          await scanDir(fullPath);
        } else if (file.isFile() && isMarkdownFile(file.name)) {
          const relativePath = path.relative(KNOWLEDGE_DIR, fullPath);
          entries.push(relativePath);
        }
      }
    } catch (err) {
      console.error("读取目录失败:", err);
    }
  }

  await scanDir(KNOWLEDGE_DIR);
  return entries.sort();
}

async function readKnowledgeFile(relativePath: string): Promise<KnowledgeItem> {
  const filePath = path.join(KNOWLEDGE_DIR, relativePath);
  const content = await readFile(filePath, "utf-8");

  const filename = path.basename(relativePath);
  const stem = getStemFromFilename(filename);
  const fallbackTitle = normalizeMatchKeyword(stem) || stem;

  return {
    filename: relativePath,
    title: getTitleFromContent(content, fallbackTitle),
    content,
  };
}

export function getSourceLabels(items: KnowledgeItem[]): string[] {
  return items.map((item) => item.title);
}

export async function listKnowledgeItems(): Promise<KnowledgeItem[]> {
  const filenames = await listMarkdownFilenames();
  const items = await Promise.all(
    filenames.map((filename) => readKnowledgeFile(filename)),
  );

  return items;
}

export async function findRelevantKnowledge(
  question: string,
): Promise<KnowledgeItem[]> {
  const trimmedQuestion = question.trim();
  if (!trimmedQuestion) {
    return [];
  }

  const filenames = await listMarkdownFilenames();
  const matches: KnowledgeItem[] = [];

  for (const filename of filenames) {
    if (!questionMatchesFilename(trimmedQuestion, filename)) {
      continue;
    }

    matches.push(await readKnowledgeFile(filename));
  }

  return matches;
}
