import {marked} from "./marked.mjs";
import {categories, states} from "./notes.js";
import {isRepositoryNote, copyForPersonal, sourceUrl, compareNotes} from "./repository.js";
const empty = (category        ) => ({
  id: "", title: "", body: "", tags: [], status: "예정", updatedAt: "",
  category: categories.find(value => value === category) ?? categories[0],
});
const koreanDate = new Intl.DateTimeFormat("ko-KR", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Seoul" });
const isObject = (value         )                                   => !!value && typeof value === "object";
const esc = (value        ) => value.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c] ));

async function api(method = "GET", payload          ) {
  const res = await fetch("/api/notes", { method, cache:"no-store", ...(payload === undefined ? {} : {
    headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
  }) });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "요청을 처리할 수 없습니다.");
  return data;
}

function download(filename        , content        , type        ) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function markdownFile(note) {
  const meta = { title: note.title, category: note.category, status: note.status, tags: note.tags, updatedAt: note.updatedAt };
  return `---\n${Object.entries(meta).map(([key,value]) => `${key}: ${JSON.stringify(value)}`).join("\n")}\n---\n\n${note.body}`;
}

function parseMarkdown(source        , filename        , category        ) {
  const normalized = source.replace(/^\uFEFF/, "").replaceAll("\r\n", "\n");
  const front = /^---\n([\s\S]*?)\n---(?:\n\n?|$)/.exec(normalized);
  const body = front ? normalized.slice(front[0].length) : normalized;
  const meta                          = {};
  for (const field of front?.[1].split("\n") ?? []) {
    const match = /^(title|category|status|tags|updatedAt):\s*(.*)$/.exec(field);
    if (!match) continue;
    try { meta[match[1]] = JSON.parse(match[2]); }
    catch { meta[match[1]] = match[2]; }
  }
  const tags = typeof meta.tags === "string" ? meta.tags.split(",").map(tag => tag.trim()).filter(Boolean) : meta.tags;
  return { ...empty(category), updatedAt: undefined, ...meta, tags: tags ?? [],
    title: meta.title || /^#\s+(.+)$/m.exec(body)?.[1] || filename.replace(/\.(md|markdown)$/i, ""), body };
}

function highlighted(code        ) {
  const tokens = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:alignas|auto|bool|break|case|class|const|constexpr|continue|double|else|enum|false|float|float[234](?:x[234])?|for|if|in|int|let|namespace|nullptr|out|private|public|return|static|struct|template|true|typedef|typename|uint|using|void|while)\b|#[a-z]+|\b[A-Z][A-Za-z0-9_]*(?=\s*[=(])|\b\d+(?:\.\d+)?(?:[fu])?\b)/g;
  let result = "", offset = 0;
  for (const match of code.matchAll(tokens)) {
    const word = match[0];
    const kind = word.startsWith("/") ? "comment" : /^["']/.test(word) ? "string" : /^\d/.test(word) ? "number" : /^[A-Z]/.test(word) ? "type" : "keyword";
    result += esc(code.slice(offset, match.index)) + `<span class="syntax-${kind}">${esc(word)}</span>`;
    offset = match.index + word.length;
  }
  return result + esc(code.slice(offset));
}


const $ = selector => document.querySelector(selector);
const attr = value => esc(String(value)).replaceAll('"',"&quot;");
const stateClass = status => status === "완료" ? "done" : status === "학습 중" ? "progress" : "planned";
const categoryIcons = ["Shapes","Triangle","Layers","Layers","Box","Code","Braces"];
const state = { notes:[], repository:null, repositoryError:"", personalUnavailable:false, selected:"", category:"", tag:"", query:"", draft:null, tagText:"", preview:false, busy:false, loading:true, error:"" };
const sidebar = $(".sidebar");
const content = $("#content");
const notice = $("#notice");
const search = $("#search");
const files = $("#files");

function icon(name, size = 16) {
  return `<span class="glyph" aria-hidden="true" style="width:${size}px;height:${size}px"><svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><use href="/icons.svg#${name}"/></svg></span>`;
}
for (const target of document.querySelectorAll("[data-icon]")) {
  target.innerHTML = icon(target.dataset.icon, target.matches(".brand-icon") ? 23 : 16);
}

function renderMarkdown(target,value) {
  const template = document.createElement("template");
  template.innerHTML = marked.parse(value);
  const allowed = new Set("P H1 H2 H3 H4 H5 H6 A B BR STRONG EM I S CODE PRE UL OL LI TABLE TBODY THEAD TR TD TH BLOCKQUOTE HR INPUT IMG".split(" "));
  for (const element of template.content.querySelectorAll("*")) {
    if (!allowed.has(element.tagName)) { element.remove(); continue; }
    const {class:kind,href,src,alt,start} = Object.fromEntries([...element.attributes].map(({name,value}) => [name,value]));
    const checked = element.hasAttribute("checked");
    for (const attribute of [...element.attributes]) element.removeAttribute(attribute.name);
    if (element.tagName === "A" && href && /^(https?:\/\/|mailto:|#)/i.test(href)) {
      element.href = href;
      if (!href.startsWith("#")) { element.target = "_blank"; element.rel = "noopener noreferrer"; }
    }
    if (element.tagName === "IMG") {
      if (!src || !/^https?:\/\//i.test(src)) { element.replaceWith(alt ?? ""); continue; }
      element.src = src; element.alt = alt ?? ""; element.referrerPolicy = "no-referrer";
    }
    if (element.tagName === "OL" && start && /^\d+$/.test(start)) element.start = Number(start);
    if (element.tagName === "INPUT") { element.type = "checkbox"; element.disabled = true; element.checked = checked; }
    if (element.tagName === "CODE" && element.parentElement?.tagName === "PRE") {
      const language = /^language-([\w+#-]+)$/.exec(kind ?? "")?.[1];
      if (language) {
        element.parentElement.dataset.language = language.toUpperCase();
        element.innerHTML = highlighted(element.textContent);
      }
    }
  }
  target.replaceChildren(template.content);
}

function visibleNotes() {
  const tokens = state.query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return state.notes.filter(note => (!state.category || note.category === state.category) && (!state.tag || note.tags.includes(state.tag)) &&
    tokens.every(token => [note.title,note.category,note.status,note.body,...note.tags].some(value => value.toLowerCase().includes(token))));
}
function setNotice(message) {
  notice.hidden = !message;
  notice.className = message ? "notice" : "";
  notice.innerHTML = message ? `<span>${esc(message)}</span><button type="button" aria-label="알림 닫기" data-action="dismiss">×</button>` : "";
}
function options(values, selected) { return values.map(value => `<option value="${attr(value)}"${value === selected ? " selected" : ""}>${esc(value)}</option>`).join(""); }
function render() {
  const visible = visibleNotes();
  const active = visible.find(note => note.id === state.selected) ?? visible[0];
  const {draft, notes, loading, busy, error} = state;
  const repository = state.repository;
  $("#repository-panel").innerHTML = repository
    ? `<div class="repo-heading">${icon("Code",14)}<span>GitHub 원본 연결</span><button class="repo-refresh" data-action="reload" title="사이트에 반영된 노트 다시 읽기" aria-label="사이트에 반영된 노트 다시 읽기" ${busy ? "disabled" : ""}>↻</button></div>
      <a class="repo-name" href="${attr(repository.repositoryUrl)}" target="_blank" rel="noopener noreferrer">${esc(repository.repositoryUrl.replace("https://github.com/",""))} ↗</a>
      <div class="repo-caption">Git 관리 ${repository.notes.length}개 · <a href="${attr(sourceUrl(repository))}" target="_blank" rel="noopener noreferrer">${esc(repository.branch)} @ ${repository.commit.slice(0,7)}</a></div>`
    : `<span class="repo-label">${state.repositoryError ? "Git 노트를 불러오지 못했습니다." : "Git 원본을 확인하는 중"}</span>`;
  const categoryItems = ["",...categories];
  $("#categories").innerHTML = categoryItems.map((name,index) => {
    const selected = state.category === name && (name || !state.tag);
    return `<button class="nav${selected ? " active" : ""}" data-action="category" data-value="${attr(name)}">${icon(index ? categoryIcons[index-1] : "BookOpen")} ${name || "모든 노트"} <span>${name ? notes.filter(note => note.category === name).length : notes.length}</span></button>`;
  }).join("");
  const tags = [...new Set(notes.flatMap(note => note.tags))].sort((a,b) => a.localeCompare(b,"ko"));
  $("#tag-filter").innerHTML = tags.length ? `<label class="tag-filter">${icon("Tags",15)}<select id="tag" aria-label="태그 필터"><option value="">모든 태그</option>${options(tags,state.tag)}</select></label>` : "";
  $("#note-count").textContent = visible.length;
  $("#notes").innerHTML = visible.map(note => `<button class="note-link${!draft && active?.id === note.id ? " current" : ""}" data-action="select" data-value="${note.id}">${icon("FileText",15)}<span>${esc(note.title)}</span><i class="${stateClass(note.status)}" title="${note.status}"></i></button>`).join("")
    || (!loading ? '<div class="list-empty">표시할 노트가 없습니다.</div>' : "");
  $("#breadcrumb").textContent = draft?.category ?? active?.category ?? "모든 노트";
  $('[data-action="new"]').disabled = loading || !!error || state.personalUnavailable || busy;
  $('[data-action="import"]').disabled = loading || !!error || state.personalUnavailable || busy;
  $('[data-action="json"]').disabled = busy || !notes.length;
  if (loading || error || (!draft && !active)) {
    const heading = loading ? "노트를 불러오는 중" : error ? "노트를 불러올 수 없습니다" : notes.length ? "검색 결과가 없습니다" : "아직 노트가 없습니다";
    const action = loading ? "" : error
      ? (error.includes("로그인") ? '<a class="primary" target="_top" href="/signin-with-chatgpt?return_to=%2F">ChatGPT 로그인</a>' : '<button class="button" data-action="reload">다시 시도</button>')
      : notes.length ? '<button class="button" data-action="reset">필터 초기화</button>' : `<button class="primary" data-action="new">${icon("Plus")} 새 노트</button>`;
    content.innerHTML = `<div class="empty">${icon(error ? "Archive" : "BookOpen",32)}<h1>${heading}</h1>${error ? `<p>${esc(error)}</p>` : ""}${action}</div>`;
  } else if (draft) {
    content.innerHTML = `<form class="editor" id="editor">
      <div class="article-top"><h1>${draft.id ? "노트 편집" : "새 노트"}</h1><div class="actions"><button type="button" class="button" data-action="cancel" ${busy ? "disabled" : ""}>취소</button><button class="primary" ${busy ? "disabled" : ""}>${icon("Check")} ${busy ? "저장 중" : "저장"}</button></div></div>
      <label>제목<input name="title" required maxlength="160" value="${attr(draft.title)}" placeholder="노트 제목"></label>
      <div class="fields"><label>카테고리<select name="category">${options(categories,draft.category)}</select></label><label>학습 상태<select name="status">${options(states,draft.status)}</select></label></div>
      <label>태그<input name="tags" value="${attr(state.tagText)}" placeholder="쉼표로 구분"></label>
      <div class="editor-box"><div class="editor-tabs"><button type="button" class="${state.preview ? "" : "selected-tab"}" data-action="write">Markdown</button><button type="button" class="${state.preview ? "selected-tab" : ""}" data-action="preview">미리보기</button></div>
      ${state.preview ? '<div class="editor-preview markdown"></div>' : '<textarea name="body" aria-label="Markdown 본문" maxlength="250000" placeholder="Markdown으로 학습 내용을 기록하세요." spellcheck="false"></textarea>'}</div>
      </form>`;
    if (state.preview) renderMarkdown($(".editor-preview"),draft.body);
    else $('[name="body"]').value = draft.body;
  } else {
    content.innerHTML = `<article>
      <div class="article-top"><span class="document-icon">${icon("FileText",26)}</span><div class="actions">
        <button class="button" data-action="edit" ${busy || state.personalUnavailable ? "disabled" : ""}>${icon("Pencil",15)} ${isRepositoryNote(active) ? "내 메모로 복사" : "편집"}</button>
        <button class="button icon" data-action="markdown" aria-label="Markdown 내보내기" title="Markdown 내보내기">${icon("ArrowDownToLine")}</button>
        ${isRepositoryNote(active) ? "" : `<button class="button icon danger" data-action="delete" aria-label="노트 삭제" title="노트 삭제" ${busy ? "disabled" : ""}>${icon("Trash2")}</button>`}
      </div></div>
      <h1>${esc(active.title)}</h1>
      <div class="metadata"><span class="status ${stateClass(active.status)}"><i></i>${active.status}</span><span class="updated">${icon("Clock",15)} ${isRepositoryNote(active) ? "Git 반영" : "수정"} ${koreanDate.format(new Date(active.updatedAt))}</span>${isRepositoryNote(active) ? '<span class="source-badge">Git 관리</span>' : ""}</div>
      ${isRepositoryNote(active) && repository ? `<aside class="source-card" aria-label="학습 노트 Git 원본">
        <div class="source-card-top"><strong>${icon("Code",15)} ${esc(repository.branch)} @ ${repository.commit.slice(0,7)}</strong><a href="${attr(sourceUrl(repository,active.documentPath))}" target="_blank" rel="noopener noreferrer">Markdown 원본 ↗</a></div>
        <p>Git에서 관리하는 학습 기록입니다. 개인적인 보충 내용은 내 메모로 복사해 저장하세요.</p>
        <div class="code-links">${active.codePaths.map(path => `<a href="${attr(sourceUrl(repository,path))}" target="_blank" rel="noopener noreferrer" title="${attr(path)}">${esc(path.split("/").at(-1))} ↗</a>`).join("")}</div>
      </aside>` : ""}
      ${active.tags.length ? `<div class="tags">${icon("Tags",15)}${active.tags.map(tag => `<button data-action="tag" data-value="${attr(tag)}"># ${esc(tag)}</button>`).join("")}</div>` : ""}
      <div class="article-divider"></div>
      ${active.body ? '<div class="markdown"></div>' : '<p class="list-empty">본문이 비어 있습니다.</p>'}
    </article>`;
    if (active.body) renderMarkdown($(".markdown"),active.body);
  }
}
function select(id) {
  state.selected = id;
  const url = new URL(location.href);
  if (id) url.searchParams.set("note",id);
  else url.searchParams.delete("note");
  history.replaceState(null,"",url);
}
function discard() {
  if (state.busy) return false;
  if (state.draft && !confirm("편집을 종료하시겠어요? 저장하지 않은 내용은 사라집니다.")) return false;
  state.draft = null;
  return true;
}
function edit(note = empty(state.category)) {
  if (!discard()) return;
  if (isRepositoryNote(note)) note = copyForPersonal(note);
  state.draft = {...note}; state.tagText = note.tags.join(", "); state.preview = false;
  sidebar.classList.remove("open");
  setNotice(""); render(); $('[name="title"]').focus();
}
function merge(items) {
  const ids = new Set(items.map(note => note.id));
  state.notes = [...items,...state.notes.filter(note => !ids.has(note.id))].sort(compareNotes);
}
function reset() { state.category = ""; state.tag = ""; state.query = ""; search.value = ""; }
async function reload() {
  state.loading = true; state.error = ""; render();
  try {
    const [personal, source] = await Promise.allSettled([api(), fetch("/api/repository",{cache:"no-store"}).then(async res => {
      if (!res.ok) throw new Error("Git 학습 노트를 불러오지 못했습니다.");
      const repository = await res.json();
      if (repository.version !== 1 || !Array.isArray(repository.notes) || !sourceUrl(repository)) throw new Error("Git 노트 형식을 확인할 수 없습니다.");
      return repository;
    })]);
    state.personalUnavailable = personal.status === "rejected";
    if (source.status === "fulfilled") { state.repository = source.value; state.repositoryError = ""; }
    else state.repositoryError = source.reason.message;
    if (personal.status === "rejected" && !state.repository) throw personal.reason;
    state.notes = [...(state.repository?.notes ?? []), ...(personal.status === "fulfilled" ? personal.value : [])].sort(compareNotes);
    if (state.personalUnavailable) setNotice("개인 노트를 불러오지 못했습니다. Git 학습 기록은 읽을 수 있으며 개인 노트 저장은 다시 연결 후 가능합니다.");
    else if (state.repositoryError) setNotice(state.repository ? "Git 노트를 갱신하지 못해 이전에 읽은 내용을 표시합니다." : state.repositoryError);
    state.selected = new URLSearchParams(location.search).get("note") || state.notes[0]?.id || "";
  } catch (error) { state.error = error.message; }
  finally { state.loading = false; render(); }
}
async function run(task) {
  if (state.busy) return;
  state.busy = true; setNotice(""); render();
  try { setNotice(await task()); }
  catch (error) { setNotice(error.message); }
  finally { state.busy = false; render(); }
}
document.addEventListener("click", event => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const value = button.dataset.value;
  const visible = visibleNotes();
  const active = visible.find(note => note.id === state.selected) ?? visible[0];
  switch (button.dataset.action) {
    case "menu": sidebar.classList.add("open"); break;
    case "close-menu": sidebar.classList.remove("open"); break;
    case "new": edit(); break;
    case "edit": edit(active); break;
    case "cancel": if (discard()) render(); break;
    case "dismiss": setNotice(""); break;
    case "category": if (discard()) {state.category = value; state.tag = ""; render();} break;
    case "reset": if (discard()) {reset(); render();} break;
    case "tag": state.category = ""; state.tag = state.tag === value ? "" : value; render(); break;
    case "select": if (discard()) {select(value); sidebar.classList.remove("open"); setNotice(""); render();} break;
    case "reload": void reload(); break;
    case "write": state.preview = false; render(); $('[name="body"]').focus(); break;
    case "preview": state.preview = true; render(); break;
    case "import": files.click(); break;
    case "json": download("렌더링-노트.json",JSON.stringify({version:1,notes:state.notes},null,2),"application/json"); break;
    case "markdown": download(active.title.replace(/[\\/:*?"<>|]/g,"-")+".md",markdownFile(active),"text/markdown;charset=utf-8"); break;
    case "delete":
      if (isRepositoryNote(active)) { setNotice("Git 관리 노트는 원본 저장소에서 수정합니다. 개인 메모로 복사할 수 있습니다."); break; }
      if (confirm(`‘${active.title}’ 노트를 삭제할까요?`)) void run(async () => {
        await api("DELETE",{id:active.id});
        state.notes = state.notes.filter(note => note.id !== active.id);
        select(visible.find(note => note.id !== active.id)?.id ?? "");
        return "노트를 삭제했습니다.";
      });
      break;
  }
});
search.addEventListener("input", () => {state.query = search.value; if (!state.draft) render();});
document.addEventListener("input", event => {
  const field = event.target;
  if (field.form?.id !== "editor" || !state.draft || state.busy) return;
  if (field.name === "tags") state.tagText = field.value;
  else state.draft[field.name] = field.value;
  if (field.name === "category") $("#breadcrumb").textContent = field.value;
});
document.addEventListener("change", event => {
  if (event.target.id === "tag") {
    if (discard()) state.tag = event.target.value;
    render();
  }
});
document.addEventListener("submit", event => {
  if (event.target.id !== "editor") return;
  event.preventDefault();
  if (!state.draft) return;
  const {draft,tagText} = state;
  void run(async () => {
    const saved = await api(draft.id ? "PATCH" : "POST",{
      ...draft,updatedAt:draft.updatedAt || undefined,tags:[...new Set(tagText.split(",").map(value => value.trim()).filter(Boolean))],
    });
    const note = Array.isArray(saved) ? saved[0] : saved;
    merge([note]); state.draft = null; reset(); select(note.id);
    return "데이터베이스에 저장했습니다.";
  });
});
files.addEventListener("change", () => {
  const file = files.files[0]; files.value = "";
  if (!file || !discard()) return;
  void run(async () => {
    if (file.size > 5000000) throw new Error("5MB 이하의 파일을 선택해 주세요.");
    const raw = await file.text();
    let items;
    if (/\.json$/i.test(file.name)) {
      const parsed = JSON.parse(raw.replace(/^\uFEFF/,""));
      items = Array.isArray(parsed) ? parsed : isObject(parsed) && Array.isArray(parsed.notes) ? parsed.notes : [parsed];
    } else if (/\.(md|markdown)$/i.test(file.name)) items = [parseMarkdown(raw,file.name,state.category)];
    else throw new Error("Markdown 또는 JSON 파일을 선택해 주세요.");
    const result = await api("POST",{notes:items});
    merge(result); reset(); select(result[0].id); sidebar.classList.remove("open");
    return `${result.length}개 노트를 가져왔습니다.`;
  });
});
window.addEventListener("keydown", event => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventDefault(); sidebar.classList.add("open"); search.focus();
  }
  if (event.key === "Escape") sidebar.classList.remove("open");
});
window.addEventListener("beforeunload", event => { if (state.draft) event.preventDefault(); });
void reload();
