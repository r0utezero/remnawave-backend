import { TCoreType } from '@libs/contracts/constants';

import { INodeSystem } from './node-host-info.interface';

export interface INodeVersions {
    /** @deprecated version of the running core, kept for older clients; use `core`. */
    xray: string;
    node: string;
    /** Running core. Absent in entries cached before multi-core support. */
    core?: {
        type: TCoreType;
        version: string;
    };
}

export interface INodeHotCache {
    system: INodeSystem | null;
    versions: INodeVersions | null;
    xrayUptime: number;
    onlineUsers: number;
}
