import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
dotenv.config();

import type { CodegenConfig } from "@graphql-codegen/cli";

const config: CodegenConfig = {
  schema: `${process.env.NEXT_PUBLIC_STRAPI_URL}/graphql`,
  documents: ["src/graphql/**/*.{gql,graphql}"],
  generates: {
    // ✅ base types + Document exports (THIS is what "@/gql/graphql" uses)
    "src/gql/graphql.ts": {
      plugins: ["typescript", "typescript-operations", "typed-document-node"],
    },

    // (optional) per-operation generated files near .gql
    "src/graphql/": {
      preset: "near-operation-file",
      presetConfig: {
        extension: ".generated.ts",
        baseTypesPath: "../gql/graphql.ts",
      },
      plugins: ["typescript-operations", "typescript-react-query"],
      config: {
        fetcher: {
          func: "@/lib/fetchData#fetchData",
        },
        exposeQueryKeys: true,
        exposeFetcher: true,
      },
    },
  },
};

export default config;
