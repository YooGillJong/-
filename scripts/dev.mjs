import "./build.mjs";
import {createServer} from "node:http";
import {mkdirSync} from "node:fs";
import {localDb} from "./local-db.mjs";
const {default:worker} = await import("../dist/server/index.js");
mkdirSync(".wrangler",{recursive:true});
const db = localDb(".wrangler/preview.sqlite");
const argument = process.argv.indexOf("--port");
const port = Number(process.env.PORT || (argument > 0 && process.argv[argument+1]) || 4173);
createServer(async (message,output) => {
  try {
    const headers = new Headers(message.headers);
    headers.set("oai-authenticated-user-id","local-browser-preview");
    const init = {method:message.method,headers};
    if (!["GET","HEAD"].includes(message.method)) {init.body = message; init.duplex = "half";}
    const response = await worker.fetch(new Request("http://"+message.headers.host+message.url,init),{DB:db});
    output.writeHead(response.status,Object.fromEntries(response.headers));
    output.end(Buffer.from(await response.arrayBuffer()));
  } catch (error) {console.error(error);output.writeHead(500).end();}
}).listen(port,"0.0.0.0",() => console.log("Local: http://localhost:"+port));
