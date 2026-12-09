'use strict';

const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');
const { randomUUID } = require('node:crypto');

/**
 * Small JSON document store with serialized, atomic writes.
 *
 * Node runs one process for this project, so an in-process promise queue is
 * enough to avoid lost updates. Reads and writes are queued together to make
 * read-modify-write cycles safe.
 */
class JsonStore {
  constructor(filePath, defaultFactory = () => ({})) {
    this.filePath = filePath;
    this.defaultFactory = defaultFactory;
    this.queue = Promise.resolve();

    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    if (!fs.existsSync(filePath)) {
      this.writeFileSync(this.defaultFactory());
    }
  }

  writeFileSync(data) {
    const tempPath = `${this.filePath}.${randomUUID()}.tmp`;
    fs.writeFileSync(tempPath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
    fs.renameSync(tempPath, this.filePath);
  }

  async readFile() {
    try {
      const raw = await fsp.readFile(this.filePath, 'utf8');
      return JSON.parse(raw);
    } catch (error) {
      if (error.code === 'ENOENT') {
        const initial = this.defaultFactory();
        await this.writeFile(initial);
        return initial;
      }
      if (error instanceof SyntaxError) {
        const wrapped = new Error(
          `Data file is corrupted and could not be parsed: ${this.filePath}`,
        );
        wrapped.cause = error;
        wrapped.status = 500;
        throw wrapped;
      }
      throw error;
    }
  }

  async writeFile(data) {
    const tempPath = `${this.filePath}.${randomUUID()}.tmp`;
    await fsp.writeFile(tempPath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
    await fsp.rename(tempPath, this.filePath);
  }

  /** Read a consistent snapshot, waiting for any in-flight write. */
  async read() {
    const operation = this.queue.then(() => this.readFile());
    this.queue = operation.then(
      () => undefined,
      () => undefined,
    );
    return operation;
  }

  /** Atomically apply a mutation function to the stored document. */
  async update(mutator) {
    const operation = this.queue.then(async () => {
      const current = await this.readFile();
      const workingCopy = structuredClone(current);
      const result = await mutator(workingCopy);
      await this.writeFile(workingCopy);
      return result;
    });

    this.queue = operation.then(
      () => undefined,
      () => undefined,
    );

    return operation;
  }
}

module.exports = JsonStore;
