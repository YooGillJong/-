import { categories, states, examples } from "../ui/notes.js";

const response = (data, status = 200) =>
  Response.json(data, { status, headers: { "Cache-Control": "no-store, private" } });
const uuid = value => typeof value === "string" && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value);
const date = value => typeof value === "string" && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(value) && Number.isFinite(Date.parse(value));
const string = (value, max) => typeof value === "string" && value.trim().length > 0 && value.trim().length <= max;
const valid = value => value && string(value.title,160) && categories.includes(value.category) && states.includes(value.status)
  && typeof value.body === "string" && value.body.length <= 250000 && Array.isArray(value.tags)
  && value.tags.length <= 25 && value.tags.every(tag => string(tag,40));
const fields = value => ({title:value.title.trim(),category:value.category,status:value.status,body:value.body,tags:[...new Set(value.tags.map(tag => tag.trim()))]});

export async function handleNotes(request, db) {
  const owner = request.headers.get("oai-authenticated-user-id");
  if (!owner) return response({ error: "ChatGPT 로그인이 필요합니다." }, 401);
  if (!db) return response({ error: "데이터베이스를 연결할 수 없습니다." }, 503);
  const method = request.method;
  const now = new Date().toISOString();
  try {
    if (method === "GET") {
      if (!await db.prepare("SELECT owner FROM initialized WHERE owner=?").bind(owner).first()) {
        await db.batch([
          ...examples.map((note,index) => db.prepare(
            "INSERT INTO notes (id,owner,title,category,status,tags,body,updated_at) SELECT ?,?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM initialized WHERE owner=?)"
          ).bind(crypto.randomUUID(),owner,note.title,note.category,note.status,JSON.stringify(note.tags),note.body,new Date(Date.now()-index*1000).toISOString(),owner)),
          db.prepare("INSERT OR IGNORE INTO initialized (owner) VALUES (?)").bind(owner),
        ]);
      }
      const { results } = await db.prepare("SELECT id,title,category,status,tags,body,updated_at AS updatedAt FROM notes WHERE owner=? ORDER BY updated_at DESC,id").bind(owner).all();
      return response(results.map(row => ({ ...row, tags: JSON.parse(row.tags) })));
    }
    if (!["POST","PATCH","DELETE"].includes(method)) return response({error:"지원하지 않는 요청입니다."},405);
    if (request.headers.get("content-type")?.split(";")[0] !== "application/json")
      return response({error:"JSON 요청이 필요합니다."},415);
    const origin = request.headers.get("origin");
    if (origin && origin !== new URL(request.url).origin && origin !== ("https://" + request.headers.get("host")))
      return response({error:"허용되지 않은 요청입니다."},403);
    const raw = await request.text();
    if (raw.length > 5_000_000) return response({error:"요청이 너무 큽니다."},413);
    const data = JSON.parse(raw);
    const invalid = () => response({error:"노트 형식이나 길이를 확인해 주세요."},400);
    if (method === "DELETE") {
      if (!uuid(data?.id)) return invalid();
      const result = await db.prepare("DELETE FROM notes WHERE owner=? AND id=?").bind(owner,data.id).run();
      return result.meta.changes ? response({id:data.id}) : response({error:"노트를 찾을 수 없습니다."},404);
    }
    if (method === "PATCH") {
      if (!uuid(data?.id) || !date(data.updatedAt) || !valid(data)) return invalid();
      const note = fields(data);
      const updatedAt = now > data.updatedAt ? now : new Date(Date.parse(data.updatedAt)+1).toISOString();
      const result = await db.prepare("UPDATE notes SET title=?,category=?,status=?,tags=?,body=?,updated_at=? WHERE owner=? AND id=? AND updated_at=?")
        .bind(note.title,note.category,note.status,JSON.stringify(note.tags),note.body,updatedAt,owner,data.id,data.updatedAt).run();
      return result.meta.changes ? response({...note,id:data.id,updatedAt}) : response({error:"노트가 변경되었거나 삭제되었습니다. 초안을 복사한 뒤 새로고침해 주세요."},409);
    }
    const items = Array.isArray(data?.notes) ? data.notes : [data];
    if (!items.length || items.length > 5000 || !items.every(item => valid(item) && (item.updatedAt === undefined || date(item.updatedAt)))) return invalid();
    const created = items.map(note => ({...fields(note),id:crypto.randomUUID(),updatedAt:note.updatedAt ?? now}));
    const chunks = [[]];
    let bytes = 0;
    for (const note of created) {
      const row = JSON.stringify(note);
      const size = new TextEncoder().encode(row).length;
      if (bytes + size > 900000 && chunks.at(-1).length) { chunks.push([]); bytes = 0; }
      chunks.at(-1).push(row); bytes += size;
    }
    await db.batch(chunks.map(chunk => db.prepare(`INSERT INTO notes (id,owner,title,category,status,tags,body,updated_at)
      SELECT json_extract(value,'$.id'),?,json_extract(value,'$.title'),json_extract(value,'$.category'),
      json_extract(value,'$.status'),json_extract(value,'$.tags'),json_extract(value,'$.body'),json_extract(value,'$.updatedAt') FROM json_each(?)`)
      .bind(owner,"["+chunk.join(",")+"]")));
    return response(created,201);
  } catch (error) {
    if (error instanceof SyntaxError) return response({error:"JSON 파일 형식을 확인해 주세요."},400);
    console.error(error);
    return response({error:"저장소 요청을 처리하지 못했습니다. 다시 시도해 주세요."},500);
  }
}
