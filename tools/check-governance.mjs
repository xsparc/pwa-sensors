import { readFile, stat } from "node:fs/promises";
import { parseArgs } from "node:util";

const root = new URL("../", import.meta.url);
const { values } = parseArgs({
  options: { "as-of": { type: "string" }, strict: { type: "boolean" } },
});
try {
  const record = JSON.parse(
    await readFile(
      new URL("docs/governance/project-evidence.json", root),
      "utf8",
    ),
  );
  if (
    record.schema_version !== 1 ||
    record.project !== "pwa-sensors" ||
    record.authority !== "README.md" ||
    !record.approval_ref.startsWith("conversation:")
  )
    throw new Error("registry identity");
  for (const date of [
    record.last_reviewed,
    record.review_due,
    values["as-of"] ?? new Date().toISOString().slice(0, 10),
  ]) {
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      new Date(date).toISOString().slice(0, 10) !== date
    )
      throw new Error("invalid date");
  }
  if (
    record.last_reviewed > record.review_due ||
    (values.strict &&
      record.review_due <
        (values["as-of"] ?? new Date().toISOString().slice(0, 10)))
  )
    throw new Error("overdue review");
  for (const field of [
    "implementation_refs",
    "verification_refs",
    "design_refs",
  ]) {
    if (!Array.isArray(record[field]) || !record[field].length)
      throw new Error("missing references");
    for (const ref of record[field]) {
      if (
        typeof ref !== "string" ||
        ref.startsWith("/") ||
        ref.includes("..") ||
        ref.includes(":") ||
        ref.includes("\\") ||
        !(await stat(new URL(ref, root))).isFile()
      )
        throw new Error("invalid reference");
    }
  }
  console.log("Governance: passed");
} catch {
  console.error("Governance: invalid or overdue evidence");
  process.exitCode = 1;
}
