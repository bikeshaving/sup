import { cloneDeepWith } from "lodash";
import { PartialRule } from "../index";

export const initial = { metadata: {} };

export function prepareMetadata(metadata) {
  return cloneDeepWith(metadata, (value) => {
    if (value == null) {
      return value;
    } else if (typeof value === "string") {
      return value.trim();
    } else if (value.__start__ === "array") {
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
        list = value.map((pair) => pair[0]);
      }
      return prepareMetadata(list);
    } else if (value.__start__) {
      /* eslint-disable-next-line no-unused-vars */
      const { __start__, ...value1 } = value;
      return prepareMetadata(value1);
    }
  });
}

export const defaultRule: PartialRule = {
  outputs: {
    metadata: {
      line(node) {
        return node.data.metadata;
      },
      block(node, state) {
        if (this.type === "main") {
          return prepareMetadata(state.data.text);
        }
        return node.data.metadata;
      },
      join(a, b) {
        return { ...a, ...b };
      },
    },
  },
};
