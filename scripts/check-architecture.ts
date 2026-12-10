import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export type RuleId = "R1" | "R2" | "R3" | "R4" | "R5" | "R6" | "R7";

export interface Violation {
  rule: RuleId;
  file: string;
  line: number;
  message: string;
}

function toPosix(p: string): string {
  return p.replace(/\\/g, "/");
}

function getOwnerModule(relPath: string): string | null {
  const match = toPosix(relPath).match(/^src\/modules\/([^/]+)\//);
  return match ? match[1] : null;
}

function isBlueOrPurpleHex(hex: string): boolean {
  const clean = hex.slice(1);
  if (clean.length !== 6) return false;
  const r = Number.parseInt(clean.slice(0, 2), 16);
  const g = Number.parseInt(clean.slice(2, 4), 16);
  const b = Number.parseInt(clean.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return false;

  // Blue / indigo / sky / cyan: blue channel significantly higher than red and green,
  // or cyan (high blue + green, low red)
  const isBlue = b >= 120 && b - r >= 40 && b - g >= 15;
  const isCyan = b >= 140 && g >= 140 && b - r >= 60 && g - r >= 50;
  // Violet / purple: both red and blue noticeably above green
  const isPurple = b >= 110 && r >= 80 && b - g >= 35 && r - g >= 20;

  return isBlue || isCyan || isPurple;
}

/**
 * R1: Prisma usage outside src/modules/<mod>/repository.ts, src/shared/db/**, and prisma/**.
 * Importing the `Prisma` namespace only for error/type references in service files is allowed.
 */
export function checkRuleR1(relPath: string, content: string): Violation[] {
  const norm = toPosix(relPath);
  if (
    /^src\/modules\/[^/]+\/repository\.ts$/.test(norm) ||
    norm.startsWith("src/shared/db/") ||
    norm.startsWith("prisma/")
  ) {
    return [];
  }

  const violations: Violation[] = [];
  const lines = content.split(/\r?\n/);

  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    if (trimmed.startsWith("//") || trimmed.startsWith("*")) return;

    if (
      /\bprisma\./.test(line) ||
      /\$queryRaw\b/.test(line) ||
      /\$transaction\b/.test(line)
    ) {
      violations.push({
        rule: "R1",
        file: norm,
        line: idx + 1,
        message: "Direct Prisma usage is only allowed in module repositories and src/shared/db.",
      });
      return;
    }

    if (
      /from\s+["']@prisma\/client["']/.test(line) &&
      /\bPrismaClient\b/.test(line) &&
      !/^\s*import\s+type\b/.test(line)
    ) {
      violations.push({
        rule: "R1",
        file: norm,
        line: idx + 1,
        message: "Importing PrismaClient from @prisma/client is only allowed in src/shared/db or prisma/.",
      });
    }
  });

  return violations;
}

const IMPORT_SPECIFIER_RE =
  /(?:(?:import|export)\s+(?:type\s+)?[\s\S]*?\s+from\s+|import\s*\(\s*|import\s+)(["'])([^"']+)\1/g;

function lineNumberAt(content: string, index: number): number {
  return content.slice(0, index).split(/\r?\n/).length;
}

function stripCommentsPreserveLines(content: string): string {
  // Replace block comments with same number of newlines, and line comments with empty string
  return content
    .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "))
    .replace(/\/\/[^\n]*/g, "");
}

/**
 * R2: Deep imports of another module's inner files (alias or relative),
 * except "@/modules/auth/edge" imported from src/middleware.ts or src/proxy.ts.
 */
export function checkRuleR2(relPath: string, content: string): Violation[] {
  const norm = toPosix(relPath);
  const owner = getOwnerModule(norm);
  const violations: Violation[] = [];
  const clean = stripCommentsPreserveLines(content);

  for (const match of clean.matchAll(IMPORT_SPECIFIER_RE)) {
    const specifier = match[2];
    const line = lineNumberAt(clean, match.index ?? 0);

    // Alias import: @/modules/<target>/<inner>
    const aliasMatch = specifier.match(/^@\/modules\/([^/]+)\/(.+)$/);
    if (aliasMatch) {
      const [, target, inner] = aliasMatch;
      if (target === owner) continue;
      if (
        target === "auth" &&
        inner === "edge" &&
        (norm === "src/middleware.ts" || norm === "src/proxy.ts")
      ) {
        continue;
      }
      violations.push({
        rule: "R2",
        file: norm,
        line,
        message: `Deep import "${specifier}" bypasses @/modules/${target} public index.`,
      });
      continue;
    }

    // Relative import reaching into another module's folder
    if (specifier.startsWith("./") || specifier.startsWith("../")) {
      const resolved = path.posix.normalize(
        path.posix.join(path.posix.dirname(norm), specifier)
      );
      const relModMatch = resolved.match(/^src\/modules\/([^/]+)(?:\/(.*))?$/);
      if (relModMatch) {
        const [, target, inner] = relModMatch;
        if (target !== owner) {
          const isPublicDoor = !inner || inner === "index" || inner === "index.ts";
          if (!isPublicDoor) {
            violations.push({
              rule: "R2",
              file: norm,
              line,
              message: `Relative import "${specifier}" reaches into another module's inner file (${resolved}).`,
            });
          }
        }
      }
    }
  }

  return violations;
}

/**
 * R3: Tailwind classes or hex values that are blue, indigo, violet, purple, sky, or cyan.
 */
export function checkRuleR3(relPath: string, content: string): Violation[] {
  const norm = toPosix(relPath);
  const violations: Violation[] = [];
  const lines = content.split(/\r?\n/);
  const paletteClassRe =
    /(?:^|[^a-zA-Z0-9_])(?:blue|indigo|violet|purple|sky|cyan)-\d{2,3}\b/;
  const hexRe = /#[0-9a-fA-F]{6}\b/g;

  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    if (trimmed.startsWith("//") || trimmed.startsWith("/*") || trimmed.startsWith("*")) {
      return;
    }

    // Allow explicit Tailwind v4 palette reset (`--color-blue-500: initial;`) in globals.css
    if (
      norm.endsWith("globals.css") &&
      /--color-(?:blue|indigo|violet|purple|sky|cyan)-\d{2,3}\s*:\s*initial\s*;/.test(line)
    ) {
      return;
    }

    if (paletteClassRe.test(line)) {
      violations.push({
        rule: "R3",
        file: norm,
        line: idx + 1,
        message: "Disallowed blue/indigo/violet/purple/sky/cyan Tailwind class.",
      });
      return;
    }

    const hexMatches = line.match(hexRe);
    if (hexMatches) {
      for (const hex of hexMatches) {
        if (isBlueOrPurpleHex(hex)) {
          violations.push({
            rule: "R3",
            file: norm,
            line: idx + 1,
            message: `Disallowed blue/purple hex color "${hex}".`,
          });
          break;
        }
      }
    }
  });

  return violations;
}

/**
 * R4: Any NEXT_PUBLIC_ in src or .env.example.
 */
export function checkRuleR4(relPath: string, content: string): Violation[] {
  const norm = toPosix(relPath);
  const violations: Violation[] = [];
  const lines = content.split(/\r?\n/);

  lines.forEach((line, idx) => {
    if (/\bNEXT_PUBLIC_/.test(line)) {
      violations.push({
        rule: "R4",
        file: norm,
        line: idx + 1,
        message: "NEXT_PUBLIC_ environment variables are forbidden.",
      });
    }
  });

  return violations;
}

/**
 * R5: Every exported function in src/modules/<mod>/repository.ts (except auth)
 * must take userId as its first parameter, and every function body that calls prisma
 * must reference userId.
 */
export function checkRuleR5(relPath: string, content: string): Violation[] {
  const norm = toPosix(relPath);
  const modMatch = norm.match(/^src\/modules\/([^/]+)\/repository\.ts$/);
  if (!modMatch) return [];
  if (modMatch[1] === "auth") return [];

  const violations: Violation[] = [];
  const fnRe = /export\s+(?:async\s+)?function\s+([a-zA-Z0-9_]+)\s*\(([\s\S]*?)\)/g;
  const matches = Array.from(content.matchAll(fnRe));

  for (let i = 0; i < matches.length; i++) {
    const match = matches[i];
    const fnName = match[1];
    const params = match[2].trim();
    const startIdx = match.index ?? 0;
    const endIdx = i + 1 < matches.length ? (matches[i + 1].index ?? content.length) : content.length;
    const body = content.slice(startIdx, endIdx);
    const lineNum = content.slice(0, startIdx).split(/\r?\n/).length;

    const firstParam = params.split(",")[0]?.trim() ?? "";
    const firstParamName = firstParam.split(/[:=?]/)[0]?.trim() ?? "";

    if (firstParamName !== "userId") {
      violations.push({
        rule: "R5",
        file: norm,
        line: lineNum,
        message: `Repository function "${fnName}" must accept userId as its first parameter (got "${firstParamName || "none"}").`,
      });
      continue;
    }

    const bodyAfterSig = body.slice(match[0].length);
    if (/\bprisma\./.test(bodyAfterSig) && !/\buserId\b/.test(bodyAfterSig)) {
      violations.push({
        rule: "R5",
        file: norm,
        line: lineNum,
        message: `Repository function "${fnName}" calls prisma without referencing userId in its body.`,
      });
    }
  }

  return violations;
}

/**
 * R6: "use client" files must not import "@/modules/<name>" index files or "server-only".
 */
export function checkRuleR6(relPath: string, content: string): Violation[] {
  const norm = toPosix(relPath);
  const trimmedStart = content.replace(/^(\s*\/\/[^\n]*\n|\s*\/\*[\s\S]*?\*\/\s*)*/, "");
  const isClientFile =
    trimmedStart.startsWith('"use client"') || trimmedStart.startsWith("'use client'");
  if (!isClientFile) return [];

  const violations: Violation[] = [];
  const clean = stripCommentsPreserveLines(content);

  for (const match of clean.matchAll(IMPORT_SPECIFIER_RE)) {
    const fullStmt = match[0];
    const specifier = match[2];
    const line = lineNumberAt(clean, match.index ?? 0);

    if (specifier === "server-only") {
      violations.push({
        rule: "R6",
        file: norm,
        line,
        message: `"use client" file must not import "server-only".`,
      });
      continue;
    }

    if (/^import\s+type\b/.test(fullStmt.trim())) continue;
    if (/^@\/modules\/[^/]+$/.test(specifier)) {
      violations.push({
        rule: "R6",
        file: norm,
        line,
        message: `"use client" file must not import server-only module index "${specifier}".`,
      });
    }
  }

  return violations;
}

/**
 * R7: Files under src/app must not import from any repository.ts.
 */
export function checkRuleR7(relPath: string, content: string): Violation[] {
  const norm = toPosix(relPath);
  if (!norm.startsWith("src/app/")) return [];

  const violations: Violation[] = [];
  const clean = stripCommentsPreserveLines(content);

  for (const match of clean.matchAll(IMPORT_SPECIFIER_RE)) {
    const specifier = match[2];
    const line = lineNumberAt(clean, match.index ?? 0);
    if (/(?:^|\/)repository(?:\.ts)?$/.test(specifier)) {
      violations.push({
        rule: "R7",
        file: norm,
        line,
        message: `App layer file must not import repository "${specifier}".`,
      });
    }
  }

  return violations;
}

export function checkFile(relPath: string, content: string): Violation[] {
  return [
    ...checkRuleR1(relPath, content),
    ...checkRuleR2(relPath, content),
    ...checkRuleR3(relPath, content),
    ...checkRuleR4(relPath, content),
    ...checkRuleR5(relPath, content),
    ...checkRuleR6(relPath, content),
    ...checkRuleR7(relPath, content),
  ];
}

function walkFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const results: string[] = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "node_modules" || entry.name === ".next") continue;
      results.push(...walkFiles(full));
    } else if (entry.isFile()) {
      if (/\.(ts|tsx|js|jsx|css)$/.test(entry.name)) {
        results.push(full);
      }
    }
  }
  return results;
}

export function runArchitectureCheck(rootDir: string): Violation[] {
  const violations: Violation[] = [];
  const srcDir = path.join(rootDir, "src");

  for (const fullPath of walkFiles(srcDir)) {
    const relPath = toPosix(path.relative(rootDir, fullPath));
    const content = fs.readFileSync(fullPath, "utf8");
    violations.push(...checkFile(relPath, content));
  }

  const envExamplePath = path.join(rootDir, ".env.example");
  if (fs.existsSync(envExamplePath)) {
    const envContent = fs.readFileSync(envExamplePath, "utf8");
    violations.push(...checkRuleR4(".env.example", envContent));
  }

  return violations;
}

function main() {
  const rootDir = process.cwd();
  const violations = runArchitectureCheck(rootDir);

  for (const v of violations) {
    console.log(`[${v.rule}] ${v.file}:${v.line} — ${v.message}`);
  }
  console.log(`check:arch: ${violations.length} violations`);

  if (violations.length > 0) {
    process.exit(1);
  }
}

const isDirectRun =
  typeof process.argv[1] === "string" &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isDirectRun) {
  main();
}
