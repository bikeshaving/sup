import { cloneDeep } from "lodash";

export default class Scope<T extends object> {
  constructor(
    /* eslint-disable-next-line no-unused-vars */
    protected data: T,
    /* eslint-disable-next-line no-unused-vars */
    public readonly parent?: Scope<T> | undefined,
  ) {}

  public get<K extends keyof T>(key: K): T[K] {
    let current: Scope<T> | undefined = this;
    while (current.parent) {
      if (key in current.data) {
        return current.data[key];
      }
      current = current.parent;
    }
    return current.data[key];
  }

  public delete<K extends keyof T>(key: K): void {
    delete this.data[key];
  }

  public toObject(): T {
    let current: Scope<T> = this;
    let result: T = current.data;
    while (current.parent) {
      current = current.parent;
      result = Object.assign({}, current.data, result);
    }
    return result;
  }

  public toArray(): Partial<T>[] {
    const result: Partial<T>[] = [];
    let current: Scope<T> | undefined = this;
    do {
      result.push(cloneDeep(current.data));
      current = current.parent;
    } while (current != null);
    return result.reverse();
  }

  // TODO: fix eslint-plugin-typescript false positive for overloads
  set(data: Partial<T>): void;
  /* eslint-disable-next-line no-dupe-class-members */
  set<K extends keyof T>(key: K, value: T[K]): void;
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
  update<K extends keyof T>(key: K, fn: (value: T[K]) => T[K]): void;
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

  public childScope(dataOrFn: Partial<T> | ((T) => Partial<T>)): ChildScope<T> {
    const data =
      typeof dataOrFn === "function" ? dataOrFn(this.toObject()) : dataOrFn;
    return new Scope(data, this) as ChildScope<T>;
  }
}

export interface ChildScope<T extends object> extends Scope<T> {
  parent: Scope<T>;
}
