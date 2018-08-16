import { cloneDeepWith } from "lodash";

export default class Scope<T extends Record<string, any>> {
  public readonly parent: Scope<T> | undefined;
  protected data: T;

  constructor({ data, parent }: { data: T; parent?: Scope<T> }) {
    this.data = data;
    this.parent = parent;
  }

  public get(key: string) {
    let current: Scope<T> | undefined = this;
    do {
      if (key in current.data) {
        return current.data[key];
      }
      current = current.parent;
    } while (current);
  }

  public toObject(): T {
    let current: Scope<T> | undefined = this;
    let result: T = current.data;
    while (current.parent) {
      current = current.parent;
      result = Object.assign({}, current.data, result);
    }
    return result;
  }

  // TODO: fix eslint-plugin-typescript false positive for overloads
  set(data: Partial<T>): void;
  /* eslint-disable-next-line no-dupe-class-members */
  set<K extends string>(key: K, value: T[K]): void;
  /* eslint-disable-next-line no-dupe-class-members */
  public set(...args): void {
    if (args.length === 1) {
      const [data] = args;
      this.data = Object.assign({}, this.data, data);
    } else if (args.length > 1) {
      const [key, value] = args;
      this.data[key] = value;
    }
  }

  update(fn: (data: T) => Partial<T>): void;
  /* eslint-disable-next-line no-dupe-class-members */
  update<K extends string>(key: K, fn: (value: T[K]) => T[K]): void;
  /* eslint-disable-next-line no-dupe-class-members */
  public update(...args): void {
    if (args.length === 1) {
      const [fn] = args;
      this.set(fn(this.toObject()));
    } else if (args.length > 1) {
      const [key, fn] = args;
      this.set(key, fn(this.get(key)));
    }
  }

  public createChildScope(dataOrFn: T | ((T) => Partial<T>)): ChildScope<T> {
    const data =
      typeof dataOrFn === "function" ? dataOrFn(this.toObject()) : dataOrFn;
    return new Scope({ data, parent: this }) as ChildScope<T>;
  }

  public clone(): Scope<T> {
    return cloneDeepWith(this, (value) => {
      if (value instanceof Scope) {
        return value;
      }
    });
  }
}

export interface ChildScope<T> extends Scope<T> {
  parent: Scope<T>;
}
