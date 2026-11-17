import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
export function localDb(filename) {
  const db = new DatabaseSync(filename);
  if (!db.prepare("SELECT name FROM sqlite_master WHERE name='notes'").get())
    db.exec(readFileSync(new URL("../drizzle/0000_notes.sql",import.meta.url),"utf8"));
  const prepare = sql => ({
    bind(...values) {
      const statement = db.prepare(sql);
      return {
        first: () => statement.get(...values),
        all: () => ({results:statement.all(...values)}),
        run: () => ({meta:{changes:statement.run(...values).changes}}),
      };
    }
  });
  return { prepare, close:() => db.close(), batch(statements) {
    db.exec("BEGIN IMMEDIATE");
    try { const result = statements.map(statement => statement.run()); db.exec("COMMIT"); return result; }
    catch (error) { db.exec("ROLLBACK"); throw error; }
  }};
}
