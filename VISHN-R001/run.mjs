import { writeFile } from "node:fs/promises";
import { runExperiment } from "./engine.mjs";

function option(name, fallback) {
  const item = process.argv.find(value => value.startsWith(`--${name}=`));
  if (!item) return fallback;
  const value = Number(item.slice(name.length + 3));
  if (!Number.isInteger(value)) throw new Error(`--${name} must be an integer`);
  return value;
}

const report = runExperiment({
  seeds: option("seeds", 30),
  episodes: option("episodes", 300),
  firstSeed: option("first-seed", 1)
});
const output = JSON.stringify(report, null, 2);
const outIndex = process.argv.indexOf("--out");
if (outIndex >= 0 && process.argv[outIndex + 1]) {
  await writeFile(process.argv[outIndex + 1], output + "\n", { flag: "wx" });
}
process.stdout.write(output + "\n");
