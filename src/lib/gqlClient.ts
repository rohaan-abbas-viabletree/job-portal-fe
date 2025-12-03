import { GraphQLClient } from "graphql-request";

export function gqlClient(token?: string | null) {
  const base = process.env.NEXT_PUBLIC_STRAPI_URL!;
  const path = process.env.NEXT_PUBLIC_STRAPI_GRAPHQL || "/graphql";

  return new GraphQLClient(`${base}${path}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
}
