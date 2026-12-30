import { readdir, readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';

const migrationsFolder = 'migrations';

export async function makeTestDatabase() {
  const database = new PGlite();
  const fileNames = await readdir(migrationsFolder);

  for (const fileName of fileNames.toSorted()) {
    const migration = await readFile(`${migrationsFolder}/${fileName}`, 'utf8');
    await database.exec(migration);
  }

  return database;
}
