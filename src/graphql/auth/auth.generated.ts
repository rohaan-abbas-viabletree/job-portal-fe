import * as Types from '../../gql/graphql';

import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import { fetchData } from '@/lib/fetchData';
export type MeQueryVariables = Types.Exact<{ [key: string]: never; }>;


export type MeQuery = { __typename?: 'Query', me?: { __typename?: 'UsersPermissionsMe', id: string, username: string, email?: string | null, role?: { __typename?: 'UsersPermissionsMeRole', name: string } | null } | null };



export const MeDocument = `
    query Me {
  me {
    id
    username
    email
    role {
      name
    }
  }
}
    `;

export const useMeQuery = <
      TData = MeQuery,
      TError = unknown
    >(
      variables?: MeQueryVariables,
      options?: UseQueryOptions<MeQuery, TError, TData>
    ) => {
    
    return useQuery<MeQuery, TError, TData>(
      variables === undefined ? ['Me'] : ['Me', variables],
      fetchData<MeQuery, MeQueryVariables>(MeDocument, variables),
      options
    )};

useMeQuery.getKey = (variables?: MeQueryVariables) => variables === undefined ? ['Me'] : ['Me', variables];


useMeQuery.fetcher = (variables?: MeQueryVariables, options?: RequestInit['headers']) => fetchData<MeQuery, MeQueryVariables>(MeDocument, variables, options);
