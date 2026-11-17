// The Site is owner-private. This read-only, source-authored dataset is shared within
// that existing audience; it neither reads nor modifies user-owned D1 notes.
export function handleRepository(request, snapshot) {
  if (!["GET", "HEAD"].includes(request.method))
    return new Response(null, {status:405,headers:{Allow:"GET, HEAD"}});
  return new Response(request.method === "HEAD" ? null : JSON.stringify(snapshot), {headers:{
    "Content-Type":"application/json; charset=utf-8", "Cache-Control":"no-store, private",
    "X-Content-Type-Options":"nosniff",
  }});
}
