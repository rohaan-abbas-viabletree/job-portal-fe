/* eslint-disable */
import * as types from './graphql';
import { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';

/**
 * Map of all GraphQL operations in the project.
 *
 * This map has several performance disadvantages:
 * 1. It is not tree-shakeable, so it will include all operations in the project.
 * 2. It is not minifiable, so the string of a GraphQL query will be multiple times inside the bundle.
 * 3. It does not support dead code elimination, so it will add unused operations.
 *
 * Therefore it is highly recommended to use the babel or swc plugin for production.
 * Learn more about it here: https://the-guild.dev/graphql/codegen/plugins/presets/preset-client#reducing-bundle-size
 */
type Documents = {
    "query Me {\n  me {\n    id\n    username\n    email\n    role {\n      name\n    }\n  }\n}": typeof types.MeDocument,
    "mutation Login($input: UsersPermissionsLoginInput!) {\n  login(input: $input) {\n    user {\n      id\n      username\n      email\n    }\n    jwt\n  }\n}\n\nmutation Register($input: UsersPermissionsRegisterInput!) {\n  register(input: $input) {\n    user {\n      id\n      username\n      email\n    }\n    jwt\n  }\n}": typeof types.LoginDocument,
    "query CandidatesList($page: Int!, $pageSize: Int!, $search: String, $gender: String, $experience: String, $availability: String, $jobType: String) {\n  candidates_connection(\n    pagination: {page: $page, pageSize: $pageSize}\n    sort: [\"createdAt:desc\"]\n    filters: {and: [{gender: {eq: $gender}}, {experience: {eq: $experience}}, {availability: {eq: $availability}}, {jobType: {eq: $jobType}}, {or: [{name: {containsi: $search}}, {email: {containsi: $search}}, {phoneNumber: {containsi: $search}}, {applyFor: {containsi: $search}}, {city: {containsi: $search}}, {country: {containsi: $search}}]}]}\n  ) {\n    nodes {\n      documentId\n      name\n      email\n      phoneNumber\n      gender\n      experience\n      availability\n      jobType\n      country\n      city\n      applyFor\n      slug\n      createdAt\n      resume {\n        documentId\n        url\n        name\n        mime\n        size\n      }\n    }\n    pageInfo {\n      page\n      pageSize\n      pageCount\n      total\n    }\n  }\n}\n\nquery CandidateById($documentId: ID!) {\n  candidate(documentId: $documentId) {\n    documentId\n    name\n    email\n    phoneNumber\n    gender\n    experience\n    availability\n    jobType\n    country\n    city\n    applyFor\n    slug\n    createdAt\n    resume {\n      documentId\n      url\n      name\n      mime\n      size\n    }\n  }\n}": typeof types.CandidatesListDocument,
    "mutation CreateCandidate($data: CandidateInput!) {\n  createCandidate(data: $data) {\n    documentId\n  }\n}\n\nmutation UpdateCandidate($documentId: ID!, $data: CandidateInput!) {\n  updateCandidate(documentId: $documentId, data: $data) {\n    documentId\n  }\n}\n\nmutation DeleteCandidate($documentId: ID!) {\n  deleteCandidate(documentId: $documentId) {\n    documentId\n  }\n}": typeof types.CreateCandidateDocument,
};
const documents: Documents = {
    "query Me {\n  me {\n    id\n    username\n    email\n    role {\n      name\n    }\n  }\n}": types.MeDocument,
    "mutation Login($input: UsersPermissionsLoginInput!) {\n  login(input: $input) {\n    user {\n      id\n      username\n      email\n    }\n    jwt\n  }\n}\n\nmutation Register($input: UsersPermissionsRegisterInput!) {\n  register(input: $input) {\n    user {\n      id\n      username\n      email\n    }\n    jwt\n  }\n}": types.LoginDocument,
    "query CandidatesList($page: Int!, $pageSize: Int!, $search: String, $gender: String, $experience: String, $availability: String, $jobType: String) {\n  candidates_connection(\n    pagination: {page: $page, pageSize: $pageSize}\n    sort: [\"createdAt:desc\"]\n    filters: {and: [{gender: {eq: $gender}}, {experience: {eq: $experience}}, {availability: {eq: $availability}}, {jobType: {eq: $jobType}}, {or: [{name: {containsi: $search}}, {email: {containsi: $search}}, {phoneNumber: {containsi: $search}}, {applyFor: {containsi: $search}}, {city: {containsi: $search}}, {country: {containsi: $search}}]}]}\n  ) {\n    nodes {\n      documentId\n      name\n      email\n      phoneNumber\n      gender\n      experience\n      availability\n      jobType\n      country\n      city\n      applyFor\n      slug\n      createdAt\n      resume {\n        documentId\n        url\n        name\n        mime\n        size\n      }\n    }\n    pageInfo {\n      page\n      pageSize\n      pageCount\n      total\n    }\n  }\n}\n\nquery CandidateById($documentId: ID!) {\n  candidate(documentId: $documentId) {\n    documentId\n    name\n    email\n    phoneNumber\n    gender\n    experience\n    availability\n    jobType\n    country\n    city\n    applyFor\n    slug\n    createdAt\n    resume {\n      documentId\n      url\n      name\n      mime\n      size\n    }\n  }\n}": types.CandidatesListDocument,
    "mutation CreateCandidate($data: CandidateInput!) {\n  createCandidate(data: $data) {\n    documentId\n  }\n}\n\nmutation UpdateCandidate($documentId: ID!, $data: CandidateInput!) {\n  updateCandidate(documentId: $documentId, data: $data) {\n    documentId\n  }\n}\n\nmutation DeleteCandidate($documentId: ID!) {\n  deleteCandidate(documentId: $documentId) {\n    documentId\n  }\n}": types.CreateCandidateDocument,
};

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 *
 *
 * @example
 * ```ts
 * const query = graphql(`query GetUser($id: ID!) { user(id: $id) { name } }`);
 * ```
 *
 * The query argument is unknown!
 * Please regenerate the types.
 */
export function graphql(source: string): unknown;

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "query Me {\n  me {\n    id\n    username\n    email\n    role {\n      name\n    }\n  }\n}"): (typeof documents)["query Me {\n  me {\n    id\n    username\n    email\n    role {\n      name\n    }\n  }\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "mutation Login($input: UsersPermissionsLoginInput!) {\n  login(input: $input) {\n    user {\n      id\n      username\n      email\n    }\n    jwt\n  }\n}\n\nmutation Register($input: UsersPermissionsRegisterInput!) {\n  register(input: $input) {\n    user {\n      id\n      username\n      email\n    }\n    jwt\n  }\n}"): (typeof documents)["mutation Login($input: UsersPermissionsLoginInput!) {\n  login(input: $input) {\n    user {\n      id\n      username\n      email\n    }\n    jwt\n  }\n}\n\nmutation Register($input: UsersPermissionsRegisterInput!) {\n  register(input: $input) {\n    user {\n      id\n      username\n      email\n    }\n    jwt\n  }\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "query CandidatesList($page: Int!, $pageSize: Int!, $search: String, $gender: String, $experience: String, $availability: String, $jobType: String) {\n  candidates_connection(\n    pagination: {page: $page, pageSize: $pageSize}\n    sort: [\"createdAt:desc\"]\n    filters: {and: [{gender: {eq: $gender}}, {experience: {eq: $experience}}, {availability: {eq: $availability}}, {jobType: {eq: $jobType}}, {or: [{name: {containsi: $search}}, {email: {containsi: $search}}, {phoneNumber: {containsi: $search}}, {applyFor: {containsi: $search}}, {city: {containsi: $search}}, {country: {containsi: $search}}]}]}\n  ) {\n    nodes {\n      documentId\n      name\n      email\n      phoneNumber\n      gender\n      experience\n      availability\n      jobType\n      country\n      city\n      applyFor\n      slug\n      createdAt\n      resume {\n        documentId\n        url\n        name\n        mime\n        size\n      }\n    }\n    pageInfo {\n      page\n      pageSize\n      pageCount\n      total\n    }\n  }\n}\n\nquery CandidateById($documentId: ID!) {\n  candidate(documentId: $documentId) {\n    documentId\n    name\n    email\n    phoneNumber\n    gender\n    experience\n    availability\n    jobType\n    country\n    city\n    applyFor\n    slug\n    createdAt\n    resume {\n      documentId\n      url\n      name\n      mime\n      size\n    }\n  }\n}"): (typeof documents)["query CandidatesList($page: Int!, $pageSize: Int!, $search: String, $gender: String, $experience: String, $availability: String, $jobType: String) {\n  candidates_connection(\n    pagination: {page: $page, pageSize: $pageSize}\n    sort: [\"createdAt:desc\"]\n    filters: {and: [{gender: {eq: $gender}}, {experience: {eq: $experience}}, {availability: {eq: $availability}}, {jobType: {eq: $jobType}}, {or: [{name: {containsi: $search}}, {email: {containsi: $search}}, {phoneNumber: {containsi: $search}}, {applyFor: {containsi: $search}}, {city: {containsi: $search}}, {country: {containsi: $search}}]}]}\n  ) {\n    nodes {\n      documentId\n      name\n      email\n      phoneNumber\n      gender\n      experience\n      availability\n      jobType\n      country\n      city\n      applyFor\n      slug\n      createdAt\n      resume {\n        documentId\n        url\n        name\n        mime\n        size\n      }\n    }\n    pageInfo {\n      page\n      pageSize\n      pageCount\n      total\n    }\n  }\n}\n\nquery CandidateById($documentId: ID!) {\n  candidate(documentId: $documentId) {\n    documentId\n    name\n    email\n    phoneNumber\n    gender\n    experience\n    availability\n    jobType\n    country\n    city\n    applyFor\n    slug\n    createdAt\n    resume {\n      documentId\n      url\n      name\n      mime\n      size\n    }\n  }\n}"];
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "mutation CreateCandidate($data: CandidateInput!) {\n  createCandidate(data: $data) {\n    documentId\n  }\n}\n\nmutation UpdateCandidate($documentId: ID!, $data: CandidateInput!) {\n  updateCandidate(documentId: $documentId, data: $data) {\n    documentId\n  }\n}\n\nmutation DeleteCandidate($documentId: ID!) {\n  deleteCandidate(documentId: $documentId) {\n    documentId\n  }\n}"): (typeof documents)["mutation CreateCandidate($data: CandidateInput!) {\n  createCandidate(data: $data) {\n    documentId\n  }\n}\n\nmutation UpdateCandidate($documentId: ID!, $data: CandidateInput!) {\n  updateCandidate(documentId: $documentId, data: $data) {\n    documentId\n  }\n}\n\nmutation DeleteCandidate($documentId: ID!) {\n  deleteCandidate(documentId: $documentId) {\n    documentId\n  }\n}"];

export function graphql(source: string) {
  return (documents as any)[source] ?? {};
}

export type DocumentType<TDocumentNode extends DocumentNode<any, any>> = TDocumentNode extends DocumentNode<  infer TType,  any>  ? TType  : never;