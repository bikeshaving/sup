import cloneDeepWith from "lodash/cloneDeepWith";
import { PartialRule } from "../index";

export const initial = { metadata: {} };

export function prepareMetadata(metadata: any): any {
  return cloneDeepWith(metadata, (value) => {
    if (value == null) {
      return value;
    } else if (typeof value === "string") {
      return value.trim();
    } else if (value.__type__ === "array") {
      let list: any[] = [];
      if (value[0] && value[0][1]) {
        let current = {};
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
      const { __type__, ...value1 } = value;
      return prepareMetadata(value1);
    }
  });
}

export const defaultRule: PartialRule = {
  outputs: {
    metadata: {
      line() {
        return {};
      },
      block() {
        return {};
      },
    },
  },
};

const documentRule: PartialRule = {
  name: "document",
  outputs: {
    metadata: {
      block() {
        // TODO: reimplement
        return {};
      },
    },
  },
};

export const rules = [documentRule];
