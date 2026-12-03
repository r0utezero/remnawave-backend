import { StartCoreCommand } from '@remnawave/node-contract';

import { TResult } from '@common/types';
import { TCoreType } from '@libs/contracts/constants';

import { ConfigProfileInboundEntity } from '@modules/config-profiles/entities';

export interface IParsedProfileInbound {
    tag: string;
    type: string;
    network: string | null;
    security: string | null;
    port: number | null;
    rawInbound: object | null;
}

export interface IParsedProfileConfig {
    sortedConfig: object;
    inbounds: IParsedProfileInbound[];
}

export interface IProfileInboundUpdate {
    previous: ConfigProfileInboundEntity;
    next: ConfigProfileInboundEntity;
}

export type TCoreStartHashes = StartCoreCommand.Request['internals']['hashes'];

/** Core specific part of a node start: the `config` of `StartCoreCommand` and user hashes. */
export interface IPreparedNodeStart {
    config: Record<string, unknown>;
    hashesPayload: TCoreStartHashes;
}

/**
 * Panel side of a proxy core. The config profile's `coreType` picks the driver;
 * nothing outside the driver should branch on the core type.
 *
 * To add a core: implement this interface, register the driver in
 * `CoresModule` and add the core type to `CORE_TYPE`.
 */
export interface ICoreDriver {
    readonly type: TCoreType;
    readonly displayName: string;
    /** Whether profile configs of this core may reference config snippets. */
    readonly supportsSnippets: boolean;

    /**
     * Validates a profile config and extracts its managed inbounds. `normalize`
     * applies the extra cleanups used when an existing profile is updated.
     * Throws on invalid config.
     */
    parseProfileConfig(config: object, normalize: boolean): IParsedProfileConfig;

    /** Normalized config for API responses. */
    getSortedConfig(config: unknown): object;

    /** Config as the node will see it, with snippets resolved when supported. */
    getComputedConfig(config: unknown, snippets: Map<string, unknown>): object;

    /** Builds the start payload for a node running `activeInbounds` of the profile. */
    prepareNodeStart(
        profileUuid: string,
        activeInbounds: ConfigProfileInboundEntity[],
    ): Promise<TResult<IPreparedNodeStart>>;

    /**
     * Called after existing inbounds of a profile were updated (same uuid,
     * new raw inbound), inside the profile update transaction.
     */
    onInboundsUpdated?(updates: IProfileInboundUpdate[]): Promise<void>;

    /**
     * Present when one config built for the whole profile can be cut down per
     * node, so "restart all nodes of a profile" prepares it once. Cores whose
     * config is per node (e.g. per-node peer lists) leave it undefined and
     * nodes are started one by one.
     */
    sliceForNode?(prepared: IPreparedNodeStart, nodeInboundTags: Set<string>): IPreparedNodeStart;
}
