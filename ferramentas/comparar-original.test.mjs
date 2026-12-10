import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, copyFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";

test("identifica arquivos adicionados, alterados e removidos e rejeita revisões inválidas", () => {
  const repo = mkdtempSync(join(tmpdir(), "dicionario-sync-"));
  const git = (...args) => execFileSync("git", args, { cwd: repo, encoding: "utf8", stdio: "pipe" }).trim();
  try {
    git("init");
    git("config", "user.name", "Teste");
    git("config", "user.email", "teste@example.invalid");
    writeFileSync(join(repo, "alterado.md"), "antes");
    writeFileSync(join(repo, "removido.md"), "antes");
    git("add", ".");
    git("commit", "-m", "base");
    const base = git("rev-parse", "HEAD");
    writeFileSync(join(repo, "alterado.md"), "depois");
    rmSync(join(repo, "removido.md"));
    writeFileSync(join(repo, "nova seção.md"), "novo");
    git("add", "-A");
    git("commit", "-m", "atualizacao");
    mkdirSync(join(repo, "ferramentas"));
    copyFileSync(join(dirname(fileURLToPath(import.meta.url)), "comparar-original.mjs"), join(repo, "ferramentas", "comparar-original.mjs"));
    writeFileSync(join(repo, "ferramentas", "original-referencia.txt"), base);
    const script = join(repo, "ferramentas", "comparar-original.mjs");
    const result = spawnSync(process.execPath, [script, base, "HEAD"], { encoding: "utf8" });
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /Alterado: "alterado\.md"/);
    assert.match(result.stdout, /Adicionado: "nova seção\.md"/);
    assert.match(result.stdout, /Removido: "removido\.md"/);
    const invalid = spawnSync(process.execPath, [script, base, "revisao-inexistente"], { encoding: "utf8" });
    assert.notEqual(invalid.status, 0);
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
});
