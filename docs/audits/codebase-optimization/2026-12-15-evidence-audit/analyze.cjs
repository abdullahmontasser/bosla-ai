/* eslint-disable @typescript-eslint/no-require-imports -- Audit-only Node.js script. */
const fs = require('fs'),
  path = require('path'),
  ts = require('typescript')
const dir = __dirname,
  inv = JSON.parse(fs.readFileSync(path.join(dir, 'inventory.json'))),
  files = inv.files.filter((f) => /\.tsx?$/.test(f.path)).map((f) => f.path),
  set = new Set(files),
  edges = {},
  importedPackages = new Set(),
  functions = [],
  symbols = {}
for (const file of files) {
  const text = fs.readFileSync(file, 'utf8'),
    sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true)
  edges[file] = []
  symbols[file] = []
  function walk(n) {
    if (ts.isImportDeclaration(n) || ts.isExportDeclaration(n)) {
      const s = n.moduleSpecifier
      if (s && ts.isStringLiteral(s)) {
        const spec = s.text
        if (spec.startsWith('.') || spec.startsWith('@/')) {
          const base = spec.startsWith('@/')
            ? 'src/' + spec.slice(2)
            : path.normalize(path.join(path.dirname(file), spec))
          const dest = [
            base,
            base + '.ts',
            base + '.tsx',
            base + '/index.ts',
            base + '/index.tsx',
          ].find((x) => set.has(x))
          if (dest) edges[file].push(dest)
        } else
          importedPackages.add(
            spec.startsWith('@') ? spec.split('/').slice(0, 2).join('/') : spec.split('/')[0],
          )
      }
    }
    if (ts.isFunctionLike(n) && n.body) {
      let branches = 0
      function count(x) {
        if (
          ts.isIfStatement(x) ||
          ts.isConditionalExpression(x) ||
          ts.isCaseClause(x) ||
          ts.isForStatement(x) ||
          ts.isForOfStatement(x) ||
          ts.isWhileStatement(x) ||
          ts.isCatchClause(x) ||
          (ts.isBinaryExpression(x) &&
            [
              ts.SyntaxKind.AmpersandAmpersandToken,
              ts.SyntaxKind.BarBarToken,
              ts.SyntaxKind.QuestionQuestionToken,
            ].includes(x.operatorToken.kind))
        )
          branches++
        ts.forEachChild(x, count)
      }
      count(n.body)
      let name =
        n.name?.getText(sf) ||
        (ts.isVariableDeclaration(n.parent) && n.parent.name.getText(sf)) ||
        '<anonymous>'
      const start = sf.getLineAndCharacterOfPosition(n.getStart()).line + 1,
        end = sf.getLineAndCharacterOfPosition(n.end).line + 1
      functions.push({ file, name, start, end, lines: end - start + 1, branchSyntax: branches })
    }
    if (
      (ts.isFunctionDeclaration(n) ||
        ts.isVariableStatement(n) ||
        ts.isInterfaceDeclaration(n) ||
        ts.isTypeAliasDeclaration(n)) &&
      n.modifiers?.some((x) => x.kind === ts.SyntaxKind.ExportKeyword)
    )
      symbols[file].push({
        name:
          n.name?.getText(sf) ||
          n.declarationList?.declarations.map((d) => d.name.getText(sf)).join(','),
        line: sf.getLineAndCharacterOfPosition(n.getStart()).line + 1,
      })
    ts.forEachChild(n, walk)
  }
  walk(sf)
}
const fanin = {}
for (const [f, deps] of Object.entries(edges)) for (const d of deps) (fanin[d] ??= []).push(f)
const cycles = []
let index = 0,
  stack = [],
  on = new Set(),
  ix = {},
  low = {}
function strong(v) {
  ix[v] = low[v] = index++
  stack.push(v)
  on.add(v)
  for (const w of edges[v]) {
    if (ix[w] === undefined) {
      strong(w)
      low[v] = Math.min(low[v], low[w])
    } else if (on.has(w)) low[v] = Math.min(low[v], ix[w])
  }
  if (low[v] === ix[v]) {
    let s = [],
      w
    do {
      w = stack.pop()
      on.delete(w)
      s.push(w)
    } while (w !== v)
    if (s.length > 1) cycles.push(s)
  }
}
for (const f of files) if (ix[f] === undefined) strong(f)
const result = {
  method:
    'TypeScript AST static import/export graph. Dynamic imports, require, generated framework edges and symbol usage omitted. branchSyntax counts nested function branches too; heuristic, not cyclomatic complexity.',
  files: files.length,
  edges,
  fanin,
  cycles,
  functions: functions
    .filter((f) => !f.file.includes('.test.'))
    .sort((a, b) => b.branchSyntax - a.branchSyntax)
    .slice(0, 70),
  symbols,
  importedPackages: [...importedPackages].sort(),
  zeroInbound: files.filter((f) => !fanin[f]?.length && !f.includes('.test.')),
}
fs.writeFileSync(path.join(dir, 'static-analysis.json'), JSON.stringify(result, null, 2))
console.log(
  JSON.stringify(
    {
      cycles,
      functions: result.functions.slice(0, 14),
      fanIn: Object.entries(fanin)
        .sort((a, b) => b[1].length - a[1].length)
        .slice(0, 12)
        .map(([p, v]) => [p, v.length]),
      fanOut: Object.entries(edges)
        .filter(([p]) => !p.includes('.test.'))
        .sort((a, b) => b[1].length - a[1].length)
        .slice(0, 12)
        .map(([p, v]) => [p, v.length]),
    },
    null,
    2,
  ),
)
