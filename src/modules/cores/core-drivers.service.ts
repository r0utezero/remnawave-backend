import { Inject, Injectable } from '@nestjs/common';

import { GetNodeHealthCheckCommand } from '@remnawave/node-contract';

import { CORE_TYPE, TCoreType } from '@libs/contracts/constants';

import { CORE_DRIVERS } from './cores.constants';
import { ICoreDriver } from './interfaces/core-driver.interface';

type TNodeHealth = GetNodeHealthCheckCommand.Response['response'];

/** Registry of core drivers, keyed by the config profile's `coreType`. */
@Injectable()
export class CoreDriversService {
    private readonly drivers: Map<TCoreType, ICoreDriver>;

    constructor(@Inject(CORE_DRIVERS) drivers: ICoreDriver[]) {
        this.drivers = new Map(drivers.map((driver) => [driver.type, driver]));
    }

    public get(type: TCoreType): ICoreDriver {
        const driver = this.drivers.get(type);

        if (!driver) {
            throw new Error(`No driver registered for core ${type}`);
        }

        return driver;
    }

    /**
     * Cores the node reported in its health check. Nodes without multi-core
     * support do not report `supportedCores` and only run Xray.
     */
    public getNodeSupportedCores(health: TNodeHealth): TCoreType[] {
        return health.supportedCores ?? [CORE_TYPE.XRAY];
    }

    /** Whether the node speaks the generic `/node/core/*` API. */
    public isMultiCoreNode(health: TNodeHealth): boolean {
        return health.supportedCores !== undefined;
    }

    /** Status message for a node that cannot run `coreType`, or `null` when it can. */
    public getUnsupportedCoreMessage(health: TNodeHealth, coreType: TCoreType): null | string {
        if (this.getNodeSupportedCores(health).includes(coreType)) {
            return null;
        }

        return `Remnawave Node ${health.nodeVersion} does not support ${this.get(coreType).displayName}. Please upgrade the node.`;
    }
}
