import { Query } from '@nestjs/cqrs';

import { TResult } from '@common/types';
import { TCoreType } from '@libs/contracts/constants';

export class GetConfigProfileCoreTypeQuery extends Query<TResult<TCoreType>> {
    constructor(public readonly uuid: string) {
        super();
    }
}
