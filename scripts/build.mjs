import { readFileSync,writeFileSync,mkdirSync,copyFileSync } from "node:fs";
const types = {
  "index.html":"text/html","main.js":"text/javascript","notes.js":"text/javascript",
  "marked.mjs":"text/javascript","repository.js":"text/javascript","style.css":"text/css","favicon.svg":"image/svg+xml","icons.svg":"image/svg+xml",
  "marked.LICENSE":"text/plain","lucide.LICENSE":"text/plain",
};
const assets = Object.entries(types).map(([file,type]) =>
  [file === "index.html" ? "/" : "/"+file,[type+"; charset=utf-8",readFileSync("ui/"+file,"utf8")]]);
mkdirSync("dist/server",{recursive:true});
mkdirSync("dist/.openai",{recursive:true});
const sources = ["data/repository-notes.js","ui/notes.js","worker/notes.js","worker/repository.js","worker/index.js"]
  .map(file => readFileSync(file,"utf8").replace(/^import .*;\r?\n/gm,"").replace(/^export (?!default)/gm,""));
const worker = "const assets = Object.assign(Object.create(null),"+JSON.stringify(Object.fromEntries(assets))+");\n";
writeFileSync("dist/server/index.js",worker+sources.join("\n"));
copyFileSync(".openai/hosting.json","dist/.openai/hosting.json");
