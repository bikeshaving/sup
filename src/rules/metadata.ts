import { cloneDeepWith } from "lodash";
import { PartialRule } from "../index";

export const initial = { metadata: {} };

export function prepareMetadata(metadata) {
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
        list = value.map((pair) => pair[0]);
      }
      return prepareMetadata(list);
    } else if (value.__type__) {
      /* eslint-disable-next-line no-unused-vars */
      const { __type__, ...value1 } = value;
      return prepareMetadata(value1);
    }
  });
}

export const defaultRule: PartialRule = {
  outputs: {
    metadata: {
      line(node) {
        return node.contents.metadata;
      },
      block() {
        // TODO: reimplement this
        return {};
        // if (this.type === "main") {
        //   const data = context.blockData;
        //   if (data) {
        //     return prepareMetadata(data.text);
        //   }
        //   return {};
        // }
        // return node.data.metadata;
      },
      // TODO: move this
      join(a, b) {
        return { ...a, ...b };
      },
    },
  },
};
