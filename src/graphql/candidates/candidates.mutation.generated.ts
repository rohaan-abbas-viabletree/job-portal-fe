import * as Types from '../../gql/graphql';

import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import { fetchData } from '@/lib/fetchData';
export type CreateCandidateMutationVariables = Types.Exact<{
  data: Types.CandidateInput;
}>;


export type CreateCandidateMutation = { __typename?: 'Mutation', createCandidate?: { __typename?: 'Candidate', documentId: string } | null };

export type UpdateCandidateMutationVariables = Types.Exact<{
  documentId: Types.Scalars['ID']['input'];
  data: Types.CandidateInput;
}>;


export type UpdateCandidateMutation = { __typename?: 'Mutation', updateCandidate?: { __typename?: 'Candidate', documentId: string } | null };

export type DeleteCandidateMutationVariables = Types.Exact<{
  documentId: Types.Scalars['ID']['input'];
}>;


export type DeleteCandidateMutation = { __typename?: 'Mutation', deleteCandidate?: { __typename?: 'DeleteMutationResponse', documentId: string } | null };



export const CreateCandidateDocument = `
    mutation CreateCandidate($data: CandidateInput!) {
  createCandidate(data: $data) {
    documentId
  }
}
    `;

export const useCreateCandidateMutation = <
      TError = unknown,
      TContext = unknown
    >(options?: UseMutationOptions<CreateCandidateMutation, TError, CreateCandidateMutationVariables, TContext>) => {
    
    return useMutation<CreateCandidateMutation, TError, CreateCandidateMutationVariables, TContext>(
      ['CreateCandidate'],
      (variables?: CreateCandidateMutationVariables) => fetchData<CreateCandidateMutation, CreateCandidateMutationVariables>(CreateCandidateDocument, variables)(),
      options
    )};


useCreateCandidateMutation.fetcher = (variables: CreateCandidateMutationVariables, options?: RequestInit['headers']) => fetchData<CreateCandidateMutation, CreateCandidateMutationVariables>(CreateCandidateDocument, variables, options);

export const UpdateCandidateDocument = `
    mutation UpdateCandidate($documentId: ID!, $data: CandidateInput!) {
  updateCandidate(documentId: $documentId, data: $data) {
    documentId
  }
}
    `;

export const useUpdateCandidateMutation = <
      TError = unknown,
      TContext = unknown
    >(options?: UseMutationOptions<UpdateCandidateMutation, TError, UpdateCandidateMutationVariables, TContext>) => {
    
    return useMutation<UpdateCandidateMutation, TError, UpdateCandidateMutationVariables, TContext>(
      ['UpdateCandidate'],
      (variables?: UpdateCandidateMutationVariables) => fetchData<UpdateCandidateMutation, UpdateCandidateMutationVariables>(UpdateCandidateDocument, variables)(),
      options
    )};


useUpdateCandidateMutation.fetcher = (variables: UpdateCandidateMutationVariables, options?: RequestInit['headers']) => fetchData<UpdateCandidateMutation, UpdateCandidateMutationVariables>(UpdateCandidateDocument, variables, options);

export const DeleteCandidateDocument = `
    mutation DeleteCandidate($documentId: ID!) {
  deleteCandidate(documentId: $documentId) {
    documentId
  }
}
    `;

export const useDeleteCandidateMutation = <
      TError = unknown,
      TContext = unknown
    >(options?: UseMutationOptions<DeleteCandidateMutation, TError, DeleteCandidateMutationVariables, TContext>) => {
    
    return useMutation<DeleteCandidateMutation, TError, DeleteCandidateMutationVariables, TContext>(
      ['DeleteCandidate'],
      (variables?: DeleteCandidateMutationVariables) => fetchData<DeleteCandidateMutation, DeleteCandidateMutationVariables>(DeleteCandidateDocument, variables)(),
      options
    )};


useDeleteCandidateMutation.fetcher = (variables: DeleteCandidateMutationVariables, options?: RequestInit['headers']) => fetchData<DeleteCandidateMutation, DeleteCandidateMutationVariables>(DeleteCandidateDocument, variables, options);
