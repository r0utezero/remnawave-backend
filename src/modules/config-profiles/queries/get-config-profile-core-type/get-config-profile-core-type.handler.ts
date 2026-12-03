import { Logger } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';

import { fail, ok } from '@common/types';
import { ERRORS } from '@libs/contracts/constants';

import { ConfigProfileRepository } from '@modules/config-profiles/repositories/config-profile.repository';

import { GetConfigProfileCoreTypeQuery } from './get-config-profile-core-type.query';

@QueryHandler(GetConfigProfileCoreTypeQuery)
export class GetConfigProfileCoreTypeHandler implements IQueryHandler<GetConfigProfileCoreTypeQuery> {
    private readonly logger = new Logger(GetConfigProfileCoreTypeHandler.name);

    constructor(private readonly configProfilesRepository: ConfigProfileRepository) {}

    async execute(query: GetConfigProfileCoreTypeQuery) {
        try {
            const coreType = await this.configProfilesRepository.getCoreTypeByUuid(query.uuid);

            if (!coreType) return fail(ERRORS.CONFIG_PROFILE_NOT_FOUND);

            return ok(coreType);
        } catch (error) {
            this.logger.error(error);
            return fail(ERRORS.GET_CONFIG_PROFILE_BY_UUID_ERROR);
        }
    }
}
