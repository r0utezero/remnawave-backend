import { InboundConfig } from 'xray-typed';

import { Injectable } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';

import { XRayConfig } from '@common/helpers/xray-config';
import { ok, TResult } from '@common/types';
import { CORE_TYPE } from '@libs/contracts/constants';

import { ConfigProfileInboundEntity } from '@modules/config-profiles/entities';
import { GetPreparedConfigWithUsersQuery } from '@modules/users/queries/get-prepared-config-with-users';

import {
    ICoreDriver,
    IParsedProfileConfig,
    IPreparedNodeStart,
} from '../interfaces/core-driver.interface';

/** Inbounds without users that every node of the profile keeps. */
const UNMANAGED_INBOUND_PROTOCOLS = new Set([
    'dokodemo-door',
    'http',
    'mixed',
    'tun',
    'tunnel',
    'wireguard',
]);

@Injectable()
export class XrayCoreDriver implements ICoreDriver {
    public readonly type = CORE_TYPE.XRAY;
    public readonly displayName = 'Xray';
    public readonly supportsSnippets = true;

    constructor(private readonly queryBus: QueryBus) {}

    public parseProfileConfig(config: object, normalize: boolean): IParsedProfileConfig {
        const xrayConfig = new XRayConfig(config);

        if (normalize) {
            xrayConfig.cleanInboundClients(false);
            xrayConfig.fixIncorrectServerNames();
            xrayConfig.validateOutbounds();
        }

        return {
            sortedConfig: xrayConfig.getSortedConfig() as object,
            inbounds: xrayConfig.getAllInbounds(),
        };
    }

    public getSortedConfig(config: unknown): object {
        return new XRayConfig(config as object).getSortedConfig() as object;
    }

    public getComputedConfig(config: unknown, snippets: Map<string, unknown>): object {
        const xrayConfig = new XRayConfig(config as object);
        xrayConfig.replaceSnippets(snippets);

        return xrayConfig.getSortedConfig() as object;
    }

    public async prepareNodeStart(
        profileUuid: string,
        activeInbounds: ConfigProfileInboundEntity[],
    ): Promise<TResult<IPreparedNodeStart>> {
        const result = await this.queryBus.execute(
            new GetPreparedConfigWithUsersQuery(profileUuid, activeInbounds),
        );

        if (!result.isOk) return result;

        return ok({
            config: result.response.config as unknown as Record<string, unknown>,
            hashesPayload: result.response.hashesPayload,
        });
    }

    public sliceForNode(
        prepared: IPreparedNodeStart,
        nodeInboundTags: Set<string>,
    ): IPreparedNodeStart {
        const inbounds = (prepared.config.inbounds ?? []) as InboundConfig[];

        return {
            config: {
                ...prepared.config,
                inbounds: inbounds.filter(
                    (inbound) =>
                        nodeInboundTags.has(inbound.tag!) ||
                        UNMANAGED_INBOUND_PROTOCOLS.has(inbound.protocol),
                ),
            },
            hashesPayload: {
                emptyConfig: prepared.hashesPayload.emptyConfig,
                inbounds: prepared.hashesPayload.inbounds.filter((inbound) =>
                    nodeInboundTags.has(inbound.tag),
                ),
            },
        };
    }
}
