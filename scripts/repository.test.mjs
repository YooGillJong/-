import test from "node:test";
import assert from "node:assert/strict";
import {repositorySnapshot} from "../data/repository-notes.js";
import {handleRepository} from "../worker/repository.js";
import {isRepositoryNote,copyForPersonal,sourceUrl,compareNotes} from "../ui/repository.js";
import {categories,states} from "../ui/notes.js";

test("session notes have unique stable identities, valid metadata, content and pinned source links", () => {
  const repo = repositorySnapshot;
  assert.equal(repo.notes.length,39);
  assert.equal(new Set(repo.notes.map(n=>n.id)).size,repo.notes.length);
  assert.match(repo.commit,/^[0-9a-f]{40}$/);
  for (const note of repo.notes) {
    assert.ok(isRepositoryNote(note));
    assert.ok(categories.includes(note.category));
    assert.ok(states.includes(note.status));
    assert.ok(note.body.startsWith("# ") && note.body.length>500);
    assert.ok(Number.isFinite(Date.parse(note.updatedAt)));
    assert.ok(sourceUrl(repo,note.documentPath).includes(repo.commit));
    assert.ok(note.codePaths.every(path=>sourceUrl(repo,path).includes(repo.commit)));
  }
  assert.ok(repo.notes.some(n=>n.body.includes("CPU") && n.body.includes("GPU")));
  assert.ok(repo.notes.find(n=>n.id==="git-step-6").body.includes("offsetof"));
  const movement = repo.notes.find(n=>n.id==="git-moving-triangle");
  assert.ok(movement.body.includes("UpdateSubresource"));
  assert.ok(movement.body.includes("VSSetConstantBuffers"));
  assert.ok(movement.codePaths.includes("Samples/02_MovingTriangle/Main.cpp"));
  assert.ok(repo.notes.find(n=>n.id==="git-step-7-9-and-shutdown").body.includes("Present"));
  const transform = repo.notes.find(n=>n.id==="git-transform-triangle");
  assert.ok(transform.body.includes("S × R × T"));
  assert.ok(transform.body.includes("row_major"));
  assert.ok(transform.body.includes("동차 좌표"));
  assert.ok(transform.codePaths.includes("Samples/03_TransformTriangle/Transform.h"));
  const rasterization = repo.notes.find(n=>n.id==="git-rasterization");
  assert.ok(rasterization.body.includes("Pixel Shader"));
  assert.ok(rasterization.body.includes("래스터화"));
  assert.ok(rasterization.codePaths.includes("Samples/01_HelloTriangle/Triangle.hlsl"));
  const reference = repo.notes.find(n=>n.id==="git-dx11-api-reference");
  assert.ok(reference.body.includes("D3DCompileFromFile"));
  assert.ok(reference.body.includes("IMMUTABLE"));
  assert.ok(reference.body.includes("36바이트"));
  assert.ok(reference.codePaths.includes("Samples/01_HelloTriangle/Main.cpp"));
  const cube = repo.notes.find(n=>n.id==="git-cube-camera");
  assert.ok(cube.body.includes("World × View × Projection"));
  assert.ok(cube.body.includes("DrawIndexed"));
  assert.ok(cube.body.includes("DepthStencilState"));
  assert.ok(cube.codePaths.includes("Samples/04_CubeCamera/Main.cpp"));
  const texture = repo.notes.find(n=>n.id==="git-textured-cube");
  assert.ok(texture.body.includes("PSSetShaderResources"));
  assert.ok(texture.body.includes("SysMemPitch"));
  assert.ok(texture.body.includes("Wrap"));
  assert.ok(texture.codePaths.includes("Samples/05_TexturedCube/Cube.hlsl"));
  const transfer = repo.notes.find(n=>n.id==="git-read-notes-in-other-chat");
  assert.ok(transfer.body.includes("Markdown 내보내기"));
  assert.ok(transfer.body.includes("자동으로 바뀌지"));
  for(let number=6;number<=15;number++) {
    const prefix="git-lesson-"+String(number).padStart(2,"0")+"-";
    const lesson=repo.notes.find(note=>note.id.startsWith(prefix));
    assert.ok(lesson && lesson.body.includes("실행") && lesson.body.includes("범위와 한계"));
    assert.ok(lesson.codePaths.some(path=>path.endsWith("Main.cpp")));
  }
  assert.ok(repo.notes.find(note=>note.id==="git-dx11-course-complete").body.includes("30개의 렌더링 보고서"));
});

test("repository endpoint is read-only and does not require or mutate personal storage", async () => {
  const get = handleRepository(new Request("https://local.test/api/repository"),repositorySnapshot);
  assert.equal(get.status,200);
  assert.match(get.headers.get("cache-control"),/private/);
  assert.equal((await get.json()).notes.length,repositorySnapshot.notes.length);
  const head = handleRepository(new Request("https://local.test/api/repository",{method:"HEAD"}),repositorySnapshot);
  assert.equal(await head.text(),"");
  for (const method of ["POST","PATCH","DELETE"]) {
    assert.equal(handleRepository(new Request("https://local.test/api/repository",{method}),repositorySnapshot).status,405);
  }
});

test("copying a Git note produces an independent new personal draft, preserving the source", () => {
  const original = structuredClone(repositorySnapshot.notes[0]);
  const draft = copyForPersonal(original);
  assert.equal(draft.id,"");
  assert.equal(draft.updatedAt,"");
  assert.equal(isRepositoryNote(draft),false);
  assert.equal(draft.source,undefined);
  draft.tags.push("내 태그");
  assert.ok(!original.tags.includes("내 태그"));
  assert.equal(draft.body,original.body);
  assert.match(draft.title,/내 메모/);
});

test("source links stay on the expected GitHub repository and reject traversal", () => {
  assert.equal(sourceUrl(repositorySnapshot,"../.env"),"");
  assert.equal(sourceUrl(repositorySnapshot,"/secret"),"");
  assert.equal(sourceUrl({...repositorySnapshot,repositoryUrl:"javascript:alert(1)"},"file.md"),"");
  assert.equal(sourceUrl({...repositorySnapshot,commit:"main"},"file.md"),"");
});

test("Git reading order remains stable alongside personal notes", () => {
  const personal={id:"personal",updatedAt:"2099-01-01T00:00:00.000Z"};
  const notes=[personal,...repositorySnapshot.notes.toReversed()].sort(compareNotes);
  assert.equal(notes[0].id,"git-session-overview");
  assert.equal(notes.at(-1),personal);
});
