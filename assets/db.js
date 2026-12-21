import {phrase} from './i18n.js';
import { validateProject } from './model.js';
// A successful save means IDBTransaction.oncomplete, never request.onsuccess.
export class ConflictError extends Error {
  constructor() {
    super(phrase('Túto DPIA medzitým zmenila alebo odstránila iná karta. Váš návrh zostal v pamäti. Exportujte ho a načítajte uloženú kópiu.'));
    this.name = 'ConflictError';
  }
}
export const DATABASE_NAME = 'dpia-pracovna-v1:' + new URL('../', import.meta.url).pathname;
export function openStore(name = DATABASE_NAME, schema = null) {
  return new Promise((resolve, reject) => {
    if (!globalThis.indexedDB) {
      reject(Error(phrase('Tento prehliadač neposkytuje lokálne úložisko IndexedDB.')));
      return;
    }
    const request = indexedDB.open(name, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains('projects')) db.createObjectStore('projects', {
        keyPath: 'id'
      });
    };
    request.onerror = () => reject(request.error || Error(phrase('Lokálne úložisko sa nepodarilo otvoriť.')));
    request.onblocked = () => reject(Error(phrase('Iná karta blokuje otvorenie úložiska. Zavrite ostatné karty tejto aplikácie a obnovte stránku.')));
    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => db.close();
      const transaction = (mode, action) => new Promise((res, rej) => {
        let tx, result, problem;
        try {
          tx = db.transaction('projects', mode);
          const store = tx.objectStore('projects');
          tx.oncomplete = () => res(result);
          tx.onabort = () => rej(problem || tx.error || Error(phrase('Zápis sa prerušil. Návrh zostáva v pamäti.')));
          tx.onerror = () => {
            problem = problem || tx.error;
          };
          action(store, value => {
            result = value;
          }, error => {
            problem = error;
            tx.abort();
          });
        } catch (error) {
          try {
            tx?.abort();
          } catch {}
          rej(error);
        }
      });
      resolve({
        get: id => transaction('readonly', (s, set) => {
          const q = s.get(id);
          q.onsuccess = () => set(q.result);
        }),
        list: () => transaction('readonly', (s, set) => {
          const q = s.getAll();
          q.onsuccess = () => set(q.result.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)));
        }),
        save: (project, expectedRevision) => transaction('readwrite', (s, set, fail) => {
          const q = s.get(project.id);
          q.onsuccess = () => {
            const current = q.result;
            if ((current?.revision ?? 0) !== expectedRevision || !current && expectedRevision !== 0) {
              fail(new ConflictError());
              return;
            }
            const saved = structuredClone(project);
            saved.revision = expectedRevision + 1;
            saved.updatedAt = new Date().toISOString();
            try {
              if (schema) validateProject(saved, schema);
              s.put(saved);
              set(saved);
            } catch (error) {
              fail(error);
            }
          };
        }),
        insertMany: projects => transaction('readwrite', (s, set) => {
          for (const p of projects) {
            const copy = structuredClone(p);
            copy.revision = 1;
            if (schema) validateProject(copy, schema);
            s.add(copy);
          }
          set(projects.length);
        }),
        delete: (id, expectedRevision) => transaction('readwrite', (s, set, fail) => {
          const q = s.get(id);
          q.onsuccess = () => {
            if (!q.result || q.result.revision !== expectedRevision) {
              fail(new ConflictError());
              return;
            }
            s.delete(id);
            set(true);
          };
        }),
        close: () => db.close()
      });
    };
  });
}
