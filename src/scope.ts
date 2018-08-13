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

  // TODO: fix eslint-plugin-typescript false positive for overloads
  set(data: Partial<T>): void;
  /* eslint-disable-next-line no-dupe-class-members */
  set(key: string, value: any): void;
  /* eslint-disable-next-line no-dupe-class-members */
  public set(...args) {
    switch (args.length) {
      case 1: {
        const [data] = args;
        this.data = Object.assign({}, this.data, data);
        break;
      }
      case 2: {
        const [key, value] = args;
        this.data[key] = value;
        break;
      }
      default: {
        throw new Error("Unexpected number of arguments");
      }
    }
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

  public createChildScope(data: T): ChildScope<T> {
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
