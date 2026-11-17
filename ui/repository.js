export const isRepositoryNote = note => note?.source === "repository";

export function copyForPersonal(note) {
  return {id:"",title:note.title + " · 내 메모",category:note.category,status:note.status,
    tags:[...note.tags],body:note.body,updatedAt:""};
}

export function sourceUrl(repository, path) {
  if (!repository || !/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+$/.test(repository.repositoryUrl)
      || !/^[0-9a-f]{40}$/.test(repository.commit)) return "";
  if (!path) return repository.repositoryUrl + "/commit/" + repository.commit;
  if (typeof path !== "string" || path.startsWith("/") || path.split("/").some(p => !p || p === "." || p === "..")) return "";
  return repository.repositoryUrl + "/blob/" + repository.commit + "/" + path.split("/").map(encodeURIComponent).join("/");
}

export function compareNotes(a,b) {
  if (isRepositoryNote(a) && isRepositoryNote(b)) return a.order - b.order;
  if (isRepositoryNote(a) !== isRepositoryNote(b)) return isRepositoryNote(a) ? -1 : 1;
  return b.updatedAt.localeCompare(a.updatedAt);
}
