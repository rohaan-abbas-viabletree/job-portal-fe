import * as Types from '../../gql/graphql';

import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import { fetchData } from '@/lib/fetchData';
export type LoginMutationVariables = Types.Exact<{
  input: Types.UsersPermissionsLoginInput;
}>;


export type LoginMutation = { __typename?: 'Mutation', login: { __typename?: 'UsersPermissionsLoginPayload', jwt?: string | null, user: { __typename?: 'UsersPermissionsMe', id: string, username: string, email?: string | null } } };

export type RegisterMutationVariables = Types.Exact<{
  input: Types.UsersPermissionsRegisterInput;
}>;


export type RegisterMutation = { __typename?: 'Mutation', register: { __typename?: 'UsersPermissionsLoginPayload', jwt?: string | null, user: { __typename?: 'UsersPermissionsMe', id: string, username: string, email?: string | null } } };



export const LoginDocument = `
    mutation Login($input: UsersPermissionsLoginInput!) {
  login(input: $input) {
    user {
      id
      username
      email
    }
    jwt
  }
}
    `;

export const useLoginMutation = <
      TError = unknown,
      TContext = unknown
    >(options?: UseMutationOptions<LoginMutation, TError, LoginMutationVariables, TContext>) => {
    
    return useMutation<LoginMutation, TError, LoginMutationVariables, TContext>(
      ['Login'],
      (variables?: LoginMutationVariables) => fetchData<LoginMutation, LoginMutationVariables>(LoginDocument, variables)(),
      options
    )};


useLoginMutation.fetcher = (variables: LoginMutationVariables, options?: RequestInit['headers']) => fetchData<LoginMutation, LoginMutationVariables>(LoginDocument, variables, options);

export const RegisterDocument = `
    mutation Register($input: UsersPermissionsRegisterInput!) {
  register(input: $input) {
    user {
      id
      username
      email
    }
    jwt
  }
}
    `;

export const useRegisterMutation = <
      TError = unknown,
      TContext = unknown
    >(options?: UseMutationOptions<RegisterMutation, TError, RegisterMutationVariables, TContext>) => {
    
    return useMutation<RegisterMutation, TError, RegisterMutationVariables, TContext>(
      ['Register'],
      (variables?: RegisterMutationVariables) => fetchData<RegisterMutation, RegisterMutationVariables>(RegisterDocument, variables)(),
      options
    )};


useRegisterMutation.fetcher = (variables: RegisterMutationVariables, options?: RequestInit['headers']) => fetchData<RegisterMutation, RegisterMutationVariables>(RegisterDocument, variables, options);
