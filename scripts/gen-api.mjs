// Reads the exported components with the TypeScript compiler and writes their props to
// site/generated/api.json (tables on the site) and ai/components.md (reference for AI agents).
// `--check` fails when the committed files are out of date.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const entries = {
  "@geniusrabbit/cui": path.join(root, "src/index.ts"),
  "@geniusrabbit/cui/charts": path.join(root, "src/charts/index.ts"),
};

const config = ts.getParsedCommandLineOfConfigFile(
  path.join(root, "tsconfig.json"),
  {},
  { ...ts.sys, onUnRecoverableConfigFileDiagnostic: (d) => { throw new Error(String(d.messageText)); } },
);
const program = ts.createProgram(Object.values(entries), config.options);
const checker = program.getTypeChecker();

function docOf(symbol) {
  return ts.displayPartsToString(symbol.getDocumentationComment(checker)).replace(/\s+/g, " ").trim();
}

function isOwn(symbol) {
  return symbol.declarations?.some((d) => !d.getSourceFile().fileName.includes("node_modules")) ?? false;
}

function typeText(symbol, node) {
  const declared = symbol.declarations?.find((d) => ts.isPropertySignature(d) && d.type);
  // The written type reads better than the resolved one, except for local aliases of short unions.
  let text = declared
    ? declared.type.getText()
    : checker.typeToString(checker.getTypeOfSymbolAtLocation(symbol, node), node, ts.TypeFormatFlags.NoTruncation);
  if (declared && ts.isTypeReferenceNode(declared.type)) {
    const type = checker.getNonNullableType(checker.getTypeFromTypeNode(declared.type));
    if (type.isUnion() && type.types.length <= 8 && type.types.every((t) => t.isStringLiteral())) {
      text = type.types.map((t) => JSON.stringify(t.value)).join(" | ");
    }
  }
  return text.replace(/\/\*\*?[\s\S]*?\*\//g, "").replace(/\s+/g, " ").trim();
}

function defaultsOf(fn) {
  const result = new Map();
  const visit = (pattern) => {
    for (const element of pattern.elements) {
      if (!element.initializer || element.dotDotDotToken) continue;
      const name = (element.propertyName ?? element.name).getText().replace(/["']/g, "");
      result.set(name, element.initializer.getText().replace(/'/g, '"'));
    }
  };
  const [param] = fn.parameters;
  if (!param) return result;
  if (ts.isObjectBindingPattern(param.name)) visit(param.name);
  for (const statement of fn.body?.statements ?? []) {
    if (!ts.isVariableStatement(statement)) continue;
    for (const declaration of statement.declarationList.declarations) {
      if (ts.isObjectBindingPattern(declaration.name) && declaration.initializer?.getText() === param.name.getText()) {
        visit(declaration.name);
      }
    }
  }
  return result;
}

const isIcon = (file) => file.includes("/ui/icons/");
const components = [];
const icons = [];
const types = [];

for (const [module, file] of Object.entries(entries)) {
  const source = checker.getSymbolAtLocation(program.getSourceFile(file));
  for (const exported of checker.getExportsOfModule(source)) {
    const symbol = exported.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exported) : exported;
    const fn = symbol.valueDeclaration;
    const name = exported.getName();
    const alias = symbol.declarations?.find(ts.isTypeAliasDeclaration);
    if (alias && ts.isTypeLiteralNode(alias.type) && !name.endsWith("Props") && !name.endsWith("Messages")) {
      const props = checker.getPropertiesOfType(checker.getTypeAtLocation(alias.name)).map((prop) => ({
        name: prop.getName(),
        type: typeText(prop, alias),
        required: !(prop.flags & ts.SymbolFlags.Optional),
        doc: docOf(prop) || undefined,
      }));
      types.push({ name, doc: docOf(symbol) || undefined, props });
      continue;
    }
    if (!fn || !ts.isFunctionDeclaration(fn) || !/^[A-Z]/.test(name)) continue;
    const sourceFile = fn.getSourceFile().fileName;
    if (isIcon(sourceFile)) {
      icons.push(name);
      continue;
    }
    const props = [];
    let native = false;
    const [param] = fn.parameters;
    if (param) {
      const defaults = defaultsOf(fn);
      const type = checker.getTypeAtLocation(param);
      const seen = new Map();
      const optional = new Set();
      for (const part of type.isUnion() ? type.types : [type]) {
        for (const prop of checker.getPropertiesOfType(part)) {
          const absent = typeText(prop, param) === "undefined";
          if (absent || prop.flags & ts.SymbolFlags.Optional) optional.add(prop.getName());
          if (!isOwn(prop)) native = true;
          // `href?: undefined` only closes a union branch; the other branch has the real type.
          else if (!seen.has(prop.getName()) || typeText(seen.get(prop.getName()), param) === "undefined") {
            seen.set(prop.getName(), prop);
          }
        }
      }
      for (const [propName, prop] of seen) {
        props.push({
          name: propName,
          type: optional.has(propName)
            ? typeText(prop, param).replace(/ \| undefined$/, "")
            : typeText(prop, param),
          required: !optional.has(propName),
          default: defaults.get(propName),
          doc: docOf(prop) || undefined,
        });
      }
      props.sort((a, b) => Number(b.required) - Number(a.required));
    }
    components.push({ name, module, doc: docOf(symbol) || undefined, native, props });
  }
}
components.sort((a, b) => a.name.localeCompare(b.name, "en"));
icons.sort();
types.sort((a, b) => a.name.localeCompare(b.name, "en"));

const cell = (text) => text.replaceAll("|", "\\|");
const lines = [
  "# Components",
  "",
  "Generated from the source by `make api`. Do not edit by hand.",
  "",
  "Required props are marked `*`. \"+ native\" means the component also takes the attributes of its HTML element.",
  "",
];
for (const component of components) {
  lines.push(`## ${component.name}`, "");
  if (component.module !== "@geniusrabbit/cui") lines.push(`Import from \`${component.module}\`.`, "");
  if (component.doc) lines.push(component.doc, "");
  if (component.props.length) {
    lines.push("| Prop | Type | Default | Notes |", "| --- | --- | --- | --- |");
    for (const prop of component.props) {
      lines.push(
        `| \`${prop.name}\`${prop.required ? "*" : ""} | \`${cell(prop.type)}\` | ${prop.default ? `\`${cell(prop.default)}\`` : ""} | ${cell(prop.doc ?? "")} |`,
      );
    }
    lines.push("");
  }
  if (component.native) lines.push("+ native", "");
}
lines.push("# Types", "");
for (const type of types) {
  lines.push(`## ${type.name}`, "");
  if (type.doc) lines.push(type.doc, "");
  for (const prop of type.props) {
    lines.push(`- \`${prop.name}${prop.required ? "" : "?"}: ${prop.type}\`${prop.doc ? ` ${prop.doc}` : ""}`);
  }
  lines.push("");
}
lines.push("# Icons", "", icons.map((name) => `\`${name}\``).join(", "), "");

const outputs = {
  "site/generated/api.json": `${JSON.stringify({ components, types }, null, 2)}\n`,
  "ai/components.md": lines.join("\n"),
};

let stale = false;
for (const [file, content] of Object.entries(outputs)) {
  const target = path.join(root, file);
  if (process.argv.includes("--check")) {
    if (!fs.existsSync(target) || fs.readFileSync(target, "utf8") !== content) {
      console.error(`${file} is out of date. Run \`make api\` and commit the result.`);
      stale = true;
    }
  } else {
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, content);
  }
}
if (stale) process.exit(1);
if (!process.argv.includes("--check")) console.log(`${components.length} components, ${icons.length} icons`);
