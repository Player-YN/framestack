import { existsSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";

const srcUrl = new URL("../src/", import.meta.url);

export async function resolve(specifier, context, nextResolve) {
  if (!specifier.startsWith("@/")) return nextResolve(specifier, context);
  const target = new URL(specifier.slice(2), srcUrl);
  const pathname = fileURLToPath(target);
  const candidates = [pathname, `${pathname}.ts`, `${pathname}.tsx`, `${pathname}.json`, `${pathname}/index.ts`];
  const found = candidates.find((candidate) => existsSync(candidate));
  if (!found) return nextResolve(specifier, context);
  return nextResolve(pathToFileURL(found).href, context);
}
