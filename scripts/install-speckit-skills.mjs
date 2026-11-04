#!/usr/bin/env node

import {
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  readlinkSync,
  rmSync,
} from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

const specifyVersion = "1.2.6";
const agentPaths = {
  codex: {
    generated: ".agents/skills",
    user: join(homedir(), ".agents/skills"),
  },
  claude: {
    generated: ".claude/skills",
    user: join(homedir(), ".claude/skills"),
  },
};

function parseArgs(args) {
  const selectedAgents = new Set();
  let force = false;
  let dryRun = false;

  for (let index = 0; index < args.length; index += 1) {
    const argument = args[index];

    if (argument === "--agent") {
      const agent = args[index + 1];
      if (!agent || (agent !== "all" && !agentPaths[agent])) {
        throw new Error("--agent must be codex, claude, or all.");
      }
      index += 1;
      if (agent === "all") {
        selectedAgents.add("codex");
        selectedAgents.add("claude");
      } else {
        selectedAgents.add(agent);
      }
    } else if (argument === "--force") {
      force = true;
    } else if (argument === "--dry-run") {
      dryRun = true;
    } else if (argument === "--help" || argument === "-h") {
      return { help: true };
    } else {
      throw new Error(`Unknown option: ${argument}`);
    }
  }

  if (selectedAgents.size === 0) {
    selectedAgents.add("codex");
    selectedAgents.add("claude");
  }

  return { agents: [...selectedAgents], force, dryRun };
}

function printHelp() {
  console.log(`Install the Spec Kit ${specifyVersion} skills into user-level agent directories.

Usage:
  node scripts/install-speckit-skills.mjs [--agent codex|claude|all] [--force] [--dry-run]

By default, installs Codex and Claude Code skills. Existing matching skills are
left in place. If an installed skill differs, review it and rerun with --force
to replace only the speckit-* skill directories for the selected agent(s).
`);
}

function sameEntry(source, destination) {
  const sourceStat = lstatSync(source);
  const destinationStat = lstatSync(destination);

  if (sourceStat.isDirectory() !== destinationStat.isDirectory()) return false;
  if (sourceStat.isSymbolicLink() !== destinationStat.isSymbolicLink())
    return false;

  if (sourceStat.isSymbolicLink()) {
    return readlinkSync(source) === readlinkSync(destination);
  }

  if (sourceStat.isDirectory()) {
    const sourceEntries = readdirSync(source).sort();
    const destinationEntries = readdirSync(destination).sort();
    return (
      sourceEntries.length === destinationEntries.length &&
      sourceEntries.every(
        (entry, index) =>
          entry === destinationEntries[index] &&
          sameEntry(join(source, entry), join(destination, entry)),
      )
    );
  }

  return readFileSync(source).equals(readFileSync(destination));
}

function installSkills(agent, generatedRoot, { force, dryRun }) {
  const skillsRoot = join(generatedRoot, agentPaths[agent].generated);
  const destinationRoot = agentPaths[agent].user;
  const skillNames = readdirSync(skillsRoot).filter((name) =>
    name.startsWith("speckit-"),
  );

  if (skillNames.length === 0) {
    throw new Error(
      `Spec Kit did not generate skills for ${agent} in ${skillsRoot}.`,
    );
  }

  if (!dryRun) mkdirSync(destinationRoot, { recursive: true });

  for (const skillName of skillNames) {
    const source = join(skillsRoot, skillName);
    const destination = join(destinationRoot, skillName);

    if (existsSync(destination) && sameEntry(source, destination)) {
      console.log(`${agent}: ${skillName} is already current`);
      continue;
    }

    if (existsSync(destination) && !force) {
      throw new Error(
        `${destination} already exists and differs from Spec Kit ${specifyVersion}. Review it, then rerun with --force to replace it.`,
      );
    }

    if (dryRun) {
      console.log(`${agent}: would install ${destination}`);
      continue;
    }

    if (existsSync(destination))
      rmSync(destination, { recursive: true, force: true });
    cpSync(source, destination, { recursive: true, force: true });
    console.log(`${agent}: installed ${destination}`);
  }
}

function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    printHelp();
    return;
  }

  const temporaryRoot = mkdtempSync(join(tmpdir(), "pawlink-speckit-"));

  try {
    for (const agent of options.agents) {
      const projectRoot = join(temporaryRoot, agent);
      mkdirSync(projectRoot, { recursive: true });
      console.log(
        `Generating ${agent} skills with specify-cli==${specifyVersion}...`,
      );

      const result = spawnSync(
        "uvx",
        [
          "--from",
          `specify-cli==${specifyVersion}`,
          "specify",
          "init",
          "--here",
          "--force",
          "--non-interactive",
          "--ignore-agent-tools",
          "--integration",
          agent,
          "--script",
          "sh",
        ],
        { cwd: projectRoot, stdio: "inherit" },
      );

      if (result.error) {
        throw new Error(`Could not run uvx: ${result.error.message}`);
      }
      if (result.status !== 0) {
        throw new Error(
          `Spec Kit initialization for ${agent} exited with code ${result.status}.`,
        );
      }

      installSkills(agent, projectRoot, options);
    }
  } finally {
    rmSync(temporaryRoot, { recursive: true, force: true });
  }
}

try {
  main();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
