import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const referencia = readFileSync(resolve(raiz, "ferramentas/original-referencia.txt"), "utf8").trim();
const [base = referencia, destino = "upstream/main"] = process.argv.slice(2);

function git(...args) {
  return execFileSync("git", args, { cwd: raiz, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
}

try {
  const baseCommit = git("rev-parse", "--verify", `${base}^{commit}`).trim();
  const destinoCommit = git("rev-parse", "--verify", `${destino}^{commit}`).trim();
  // NUL delimiters preserve spaces, tabs, newlines and non-ASCII characters in paths.
  const dados = git("diff", "--name-status", "-z", "--no-renames", baseCommit, destinoCommit);
  const campos = dados ? dados.slice(0, -1).split("\0") : [];
  const nomes = { A: "Adicionado", M: "Alterado", D: "Removido", T: "Tipo alterado" };
  console.log(`Comparação: ${baseCommit} → ${destinoCommit}`);
  if (!campos.length) console.log("Nenhum arquivo alterado.");
  for (let i = 0; i < campos.length; i += 2) {
    console.log(`${nomes[campos[i]] ?? campos[i]}: ${JSON.stringify(campos[i + 1])}`);
  }
  console.log("\nRevise as alterações antes de atualizar a referência; a comparação não traduz os arquivos.");
} catch (erro) {
  console.error("Não foi possível comparar as revisões. Confirme a referência e execute 'git fetch upstream'.");
  if (erro.stderr) console.error(String(erro.stderr).trim());
  process.exitCode = 1;
}
