import * as Types from '../../gql/graphql';

import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import { fetchData } from '@/lib/fetchData';
export type CandidatesListQueryVariables = Types.Exact<{
  page: Types.Scalars['Int']['input'];
  pageSize: Types.Scalars['Int']['input'];
  filters?: Types.InputMaybe<Types.CandidateFiltersInput>;
}>;


export type CandidatesListQuery = { __typename?: 'Query', candidates_connection?: { __typename?: 'CandidateEntityResponseCollection', nodes: Array<{ __typename?: 'Candidate', documentId: string, name: string, email: string, phoneNumber?: string | null, gender: Types.Enum_Candidate_Gender, experience: Types.Enum_Candidate_Experience, availability: Types.Enum_Candidate_Availability, jobType: Types.Enum_Candidate_Jobtype, country: string, city: string, applyFor: string, createdAt?: any | null, salaryExpectation?: number | null, resume: Array<{ __typename?: 'UploadFile', documentId: string, url: string, name: string, mime: string, size: number } | null> }>, pageInfo: { __typename?: 'Pagination', page: number, pageSize: number, pageCount: number, total: number } } | null };

export type CandidateByIdQueryVariables = Types.Exact<{
  documentId: Types.Scalars['ID']['input'];
}>;


export type CandidateByIdQuery = { __typename?: 'Query', candidate?: { __typename?: 'Candidate', documentId: string, name: string, email: string, phoneNumber?: string | null, gender: Types.Enum_Candidate_Gender, experience: Types.Enum_Candidate_Experience, availability: Types.Enum_Candidate_Availability, jobType: Types.Enum_Candidate_Jobtype, country: string, city: string, applyFor: string, createdAt?: any | null, resume: Array<{ __typename?: 'UploadFile', documentId: string, url: string, name: string, mime: string, size: number } | null> } | null };



export const CandidatesListDocument = `
    query CandidatesList($page: Int!, $pageSize: Int!, $filters: CandidateFiltersInput) {
  candidates_connection(
    pagination: {page: $page, pageSize: $pageSize}
    sort: ["createdAt:desc"]
    filters: $filters
  ) {
    nodes {
      documentId
      name
      email
      phoneNumber
      gender
      experience
      availability
      jobType
      country
      city
      applyFor
      createdAt
      salaryExpectation
      resume {
        documentId
        url
        name
        mime
        size
      }
    }
    pageInfo {
      page
      pageSize
      pageCount
      total
    }
  }
}
    `;

export const useCandidatesListQuery = <
      TData = CandidatesListQuery,
      TError = unknown
    >(
      variables: CandidatesListQueryVariables,
      options?: UseQueryOptions<CandidatesListQuery, TError, TData>
    ) => {
    
    return useQuery<CandidatesListQuery, TError, TData>(
      ['CandidatesList', variables],
      fetchData<CandidatesListQuery, CandidatesListQueryVariables>(CandidatesListDocument, variables),
      options
    )};

useCandidatesListQuery.getKey = (variables: CandidatesListQueryVariables) => ['CandidatesList', variables];


useCandidatesListQuery.fetcher = (variables: CandidatesListQueryVariables, options?: RequestInit['headers']) => fetchData<CandidatesListQuery, CandidatesListQueryVariables>(CandidatesListDocument, variables, options);

export const CandidateByIdDocument = `
    query CandidateById($documentId: ID!) {
  candidate(documentId: $documentId) {
    documentId
    name
    email
    phoneNumber
    gender
    experience
    availability
    jobType
    country
    city
    applyFor
    createdAt
    resume {
      documentId
      url
      name
      mime
      size
    }
  }
}
    `;

export const useCandidateByIdQuery = <
      TData = CandidateByIdQuery,
      TError = unknown
    >(
      variables: CandidateByIdQueryVariables,
      options?: UseQueryOptions<CandidateByIdQuery, TError, TData>
    ) => {
    
    return useQuery<CandidateByIdQuery, TError, TData>(
      ['CandidateById', variables],
      fetchData<CandidateByIdQuery, CandidateByIdQueryVariables>(CandidateByIdDocument, variables),
      options
    )};

useCandidateByIdQuery.getKey = (variables: CandidateByIdQueryVariables) => ['CandidateById', variables];


useCandidateByIdQuery.fetcher = (variables: CandidateByIdQueryVariables, options?: RequestInit['headers']) => fetchData<CandidateByIdQuery, CandidateByIdQueryVariables>(CandidateByIdDocument, variables, options);
