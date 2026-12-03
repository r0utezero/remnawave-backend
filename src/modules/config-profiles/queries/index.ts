import { GetConfigProfileByUuidHandler } from './get-config-profile-by-uuid/get-config-profile-by-uuid.handler';
import { GetConfigProfileCoreTypeHandler } from './get-config-profile-core-type/get-config-profile-core-type.handler';
import { GetSnippetsHandler } from './get-snippets/get-snippets.handler';

export const QUERIES = [
    GetConfigProfileByUuidHandler,
    GetConfigProfileCoreTypeHandler,
    GetSnippetsHandler,
];
