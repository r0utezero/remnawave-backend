import { Query } from '@nestjs/cqrs';

import { StartCoreCommand, TAwgCoreConfig } from '@remnawave/node-contract';

import { TResult } from '@common/types';

import { ConfigProfileInboundEntity } from '@modules/config-profiles/entities';

export interface IGetPreparedAwgConfigWithUsersResponse {
    awgConfig: TAwgCoreConfig;
    hashesPayload: StartCoreCommand.Request['internals']['hashes'];
}

export class GetPreparedAwgConfigWithUsersQuery extends Query<
    TResult<IGetPreparedAwgConfigWithUsersResponse>
> {
    constructor(
        public readonly configProfileUuid: string,
        public readonly activeInbounds: ConfigProfileInboundEntity[],
    ) {
        super();
    }
}
