export type GqlError = {
  field?: string;
  message?: string;
  error: Error;
  raw?: any;
};

export const fetchData = <
  TData,
  TVariables extends Record<string, any> = Record<string, never>
>(
  query: string,
  variables?: TVariables,
  options?: RequestInit["headers"]
): (() => Promise<TData>) => {
  const url = `${process.env.NEXT_PUBLIC_STRAPI_URL}/graphql`;

  return async () => {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(options ?? {}),
      },
      body: JSON.stringify({
        query,
        ...(variables ? { variables } : {}),
      }),
    });

    const json = await res.json().catch(() => null);

    // GraphQL errors
    if (json?.errors?.length) {
      // Try multiple shapes (Strapi sometimes nests)
      const first = json.errors[0];

      const detailsErr =
        first?.extensions?.error?.details?.errors?.[0] ||
        first?.extensions?.error ||
        first;

      const field = detailsErr?.path?.[0] || first?.path?.[0];
      const message =
        detailsErr?.message || first?.message || "GraphQL request failed";

      const err: GqlError = {
        field,
        message,
        error: new Error(message),
        raw: json.errors,
      };
      throw err;
    }

    // HTTP errors (non-GraphQL)
    if (!res.ok) {
      const msg = json?.error?.message || `Request failed (${res.status})`;
      throw { error: new Error(msg), raw: json } as GqlError;
    }

    return json.data as TData;
  };
};
