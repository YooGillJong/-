import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync,rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { localDb } from "./local-db.mjs";
import { handleNotes } from "../worker/notes.js";

test("authenticated CRUD persists across database reopen; imports are atomic",async () => {
  const location = mkdtempSync(join(tmpdir(),"rendering-notes-"));
  const path = join(location,"test.sqlite");
  let db = localDb(path);
  const request = (method, body, owner = "owner-a") => handleNotes(new Request("https://local.test/api/notes",{
    method,
    headers:{"content-type":"application/json",...(owner ? {"oai-authenticated-user-id":owner} : {})},
    ...(body ? {body:JSON.stringify(body)} : {}),
  }),db);
  try {
    assert.equal((await request("GET",null,"")).status,401);
    const starters = await (await request("GET")).json();
    assert.equal(starters.length,4);
    const draft = {title:"정점 버퍼 검증",category:"DirectX 11",status:"학습 중",tags:["테스트"],body:"# 실습\n\n본문 검색 단어"};
    const result = await request("POST",draft);
    assert.equal(result.status,201);
    const [note] = await result.json();
    db.close(); db = localDb(path);
    const afterReload = await (await request("GET")).json();
    assert.deepEqual(afterReload.find(item => item.id === note.id),note);
    const patched = await request("PATCH",{...note,status:"완료"});
    assert.equal(patched.status,200);
    const updated = await patched.json();
    assert.equal(updated.status,"완료");
    assert.notEqual(updated.updatedAt,note.updatedAt);
    assert.equal((await request("PATCH",note)).status,409);
    assert.equal((await request("DELETE",{id:note.id},"owner-b")).status,404);
    assert.equal((await (await request("GET",null,"owner-b")).json()).length,4);
    assert.equal((await request("POST",{notes:[draft,{title:"오류"}]})).status,400);
    assert.equal((await (await request("GET")).json()).length,5);
    assert.equal((await request("POST",{notes:[draft,{...draft,updatedAt:note.updatedAt}]})).status,201);
    assert.equal((await request("DELETE",{id:note.id})).status,200);
    db.close(); db = localDb(path);
    const final = await (await request("GET")).json();
    assert.equal(final.length,6);
    assert.ok(!final.some(item => item.id === note.id));
  } finally { db.close(); rmSync(location,{recursive:true,force:true}); }
});
