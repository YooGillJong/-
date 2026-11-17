import { handleNotes } from "./notes.js";
import { handleRepository } from "./repository.js";
import { repositorySnapshot } from "../data/repository-notes.js";
import { assets } from "./assets.js";

const csp = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' https: http:; object-src 'none'; base-uri 'none'; form-action 'self'";
export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    if (path === "/api/notes") return handleNotes(request,env.DB);
    if (path === "/api/repository") return handleRepository(request,repositorySnapshot);
    if (request.method !== "GET" && request.method !== "HEAD") return new Response(null,{status:405});
    const asset = assets[path];
    if (!asset) return new Response("Not found",{status:404});
    return new Response(request.method === "HEAD" ? null : asset[1],{headers:{
      "Content-Type":asset[0],"Cache-Control":"no-store","X-Content-Type-Options":"nosniff",
      "Content-Security-Policy":csp,"Referrer-Policy":"no-referrer",
    }});
  },
};
