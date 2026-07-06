import { PartialRule } from "../index";

export const initial = { metadata: {} };

// Recursively strip the internal `__type__` markers and trim strings, turning
// the interpreter's collected shape into the final metadata value. An `array`
// marker whose pairs carry keys is regrouped into records; otherwise its pairs
// collapse to their values.
export function prepareMetadata(value: any): any {
  if (value == null) {
    return value;
  } else if (typeof value === "string") {
    return value.trim();
  } else if (value.__type__ === "array") {
    let list: any[] = [];
    if (value[0] && value[0][1]) {
      let current: Record<string, any> = {};
      for (const [value1, key] of value) {
        if (key == null) {
          continue;
        }
        if (key in current) {
          list.push(current);
          current = { [key]: value1 };
        } else {
          current = { ...current, [key]: value1 };
        }
      }
      list.push(current);
    } else {
      list = value.map((pair: any) => pair[0]);
    }
    return prepareMetadata(list);
  } else if (value.__type__) {
    const { __type__, ...rest } = value;
    return prepareMetadata(rest);
  } else if (Array.isArray(value)) {
    return value.map(prepareMetadata);
  } else if (typeof value === "object") {
    const result: Record<string, any> = {};
    for (const key of Object.keys(value)) {
      result[key] = prepareMetadata(value[key]);
    }
    return result;
  }
  return value;
}

// The metadata output is built generically from each rule's shape rather than
// per-tag reducers, so a translated standard library (a name table) produces the
// same metadata. A rule's `dataType` ("object" | "array") plus its `childRules`
// describe how its collected lines fold into a value; a rule without either is a
// scalar whose value is its trimmed text.
//
// Accumulation works in two moves, mirroring every other output:
//   - `line` folds a child into its container as a `[value, name]` pair, where
//     `value` is the child's already-built metadata (for a nested container) or
//     its trimmed text (for a scalar leaf).
//   - `block` reshapes a container's collected pairs by `dataType`: an `object`
//     folds them into `{name: value}`, an `array` keeps them as pairs (grouped
//     into records later by `prepareMetadata` when the pairs carry keys), and a
//     scalar collapses to its text. The root reshapes to an object and runs
//     `prepareMetadata` to strip the internal `__type__` markers.
//
// Content after `\begin document` never reaches the root: `document`'s
// `endOutput` ends the root output before its block folds in (see base.ts), and
// the `document` key is dropped defensively when the root is assembled.

function isEmptyMetadata(value: any): boolean {
  return (
    value == null ||
    (typeof value === "object" &&
      !Array.isArray(value) &&
      !value.__type__ &&
      Object.keys(value).length === 0)
  );
}

function pairs(value: any): [any, string | undefined][] {
  return Array.isArray(value) ? value : [];
}

export const defaultRule: PartialRule = {
  outputs: {
    metadata: {
      line(scope, parent) {
        const value = isEmptyMetadata(scope.contents.metadata)
          ? scope.contents.text.trim()
          : scope.contents.metadata;
        return pairs(parent.contents.metadata).concat([[value, scope.name]]);
      },
      block(scope) {
        const collected = pairs(scope.contents.metadata);
        // The interpreter also calls `block` with the RootScope at end of input.
        if (scope.type === "root") {
          const data: { [name: string]: any } = {};
          for (const [value, key] of collected) {
            if (key == null || key === "document") {
              continue;
            }
            data[key] = value;
          }
          return prepareMetadata(data);
        }
        const dataType = (this as any).dataType;
        if (dataType === "array") {
          return Object.assign(collected.slice(), { __type__: "array" });
        } else if (dataType === "object") {
          const data: { [name: string]: any } = { __type__: "object" };
          for (const [value, key] of collected) {
            if (key == null) {
              continue;
            }
            data[key] = value;
          }
          return data;
        }
        return scope.contents.text.trim();
      },
    },
  },
};

export const rules: PartialRule[] = [];
