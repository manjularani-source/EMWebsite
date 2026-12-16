// Saves the website's content and photos as one file, checks it, and removes the oldest.
// Usage: node backup.mjs <website.db> <media folder> <backup folder> [how many to keep]
// Safe while the website is running.
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, renameSync, rmSync } from "node:fs";
import { join } from "node:path";
import { backup, DatabaseSync } from "node:sqlite";

const [db, media, folder, keep = "30"] = process.argv.slice(2);
if (!folder || !(Number(keep) >= 1)) throw new Error("Usage: node backup.mjs <website.db> <media folder> <backup folder> [keep]");
if (!existsSync(db)) throw new Error(`No database at ${db}`);

mkdirSync(folder, { recursive: true });
const work = mkdtempSync(join(folder, ".making-"));
try {
  const source = new DatabaseSync(db, { readOnly: true });
  await backup(source, join(work, "website.db"));
  source.close();

  const copy = new DatabaseSync(join(work, "website.db"));
  const { integrity_check: result } = copy.prepare("PRAGMA integrity_check").get();
  copy.close();
  if (result !== "ok") throw new Error(`The copy is damaged: ${result}`);

  mkdirSync(join(work, "media"));
  if (existsSync(media)) cpSync(media, join(work, "media"), { recursive: true });

  // UTC, to the millisecond, so names sort by age and never clash.
  const name = `website-${new Date().toISOString().replace(/\D/g, "")}.tgz`;
  execFileSync("tar", ["-czf", name, "website.db", "media"], { cwd: work });
  renameSync(join(work, name), join(folder, name));
  console.log(name);

  const all = readdirSync(folder).filter((f) => /^website-\d{17}\.tgz$/.test(f)).sort();
  for (const old of all.slice(0, -Number(keep))) rmSync(join(folder, old));
} finally {
  rmSync(work, { recursive: true, force: true });
}
