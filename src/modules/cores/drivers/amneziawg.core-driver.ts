import { Injectable, Logger } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';

import { AmneziaWgConfig } from '@common/helpers/awg-config/awg-config.validator';
import { ok, TResult } from '@common/types';
import { CORE_TYPE } from '@libs/contracts/constants';

import { GetPreparedAwgConfigWithUsersQuery } from '@modules/awg-peers/queries/get-prepared-awg-config-with-users';
import { AwgPeersRepository } from '@modules/awg-peers/repositories/awg-peers.repository';
import { ConfigProfileInboundEntity } from '@modules/config-profiles/entities';

import {
    ICoreDriver,
    IParsedProfileConfig,
    IPreparedNodeStart,
    IProfileInboundUpdate,
} from '../interfaces/core-driver.interface';

function getInterfaceAddress(rawInbound: unknown): string | undefined {
    if (rawInbound && typeof rawInbound === 'object' && 'address' in rawInbound) {
        return String(rawInbound.address);
    }

    return undefined;
}

/**
 * AmneziaWG config is built per node: user IPs are allocated per inbound and
 * the peer list depends on the node's active inbounds, so no `sliceForNode`.
 */
@Injectable()
export class AmneziaWgCoreDriver implements ICoreDriver {
    public readonly type = CORE_TYPE.AMNEZIAWG;
    public readonly displayName = 'AmneziaWG';
    public readonly supportsSnippets = false;

    private readonly logger = new Logger(AmneziaWgCoreDriver.name);

    constructor(
        private readonly queryBus: QueryBus,
        private readonly awgPeersRepository: AwgPeersRepository,
    ) {}

    public parseProfileConfig(config: object): IParsedProfileConfig {
        const awgConfig = new AmneziaWgConfig(config);

        return {
            sortedConfig: awgConfig.getSortedConfig(),
            inbounds: awgConfig.getAllInbounds(),
        };
    }

    public getSortedConfig(config: unknown): object {
        return new AmneziaWgConfig(config as object).getSortedConfig();
    }

    public getComputedConfig(config: unknown): object {
        return this.getSortedConfig(config);
    }

    public async prepareNodeStart(
        profileUuid: string,
        activeInbounds: ConfigProfileInboundEntity[],
    ): Promise<TResult<IPreparedNodeStart>> {
        const result = await this.queryBus.execute(
            new GetPreparedAwgConfigWithUsersQuery(profileUuid, activeInbounds),
        );

        if (!result.isOk) return result;

        return ok({
            config: result.response.awgConfig,
            hashesPayload: result.response.hashesPayload,
        });
    }

    /** Allocated peer IPs belong to the interface subnet: a new subnet drops them. */
    public async onInboundsUpdated(updates: IProfileInboundUpdate[]): Promise<void> {
        for (const { previous, next } of updates) {
            if (getInterfaceAddress(previous.rawInbound) === getInterfaceAddress(next.rawInbound)) {
                continue;
            }

            this.logger.log(`AmneziaWG subnet changed for ${next.tag}, resetting peers`);

            await this.awgPeersRepository.deleteByInboundUuid(next.uuid);
        }
    }
}
