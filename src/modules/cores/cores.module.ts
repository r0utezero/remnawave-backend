import { Global, Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';

import { AwgPeersModule } from '@modules/awg-peers/awg-peers.module';

import { CoreDriversService } from './core-drivers.service';
import { CORE_DRIVERS } from './cores.constants';
import { AmneziaWgCoreDriver } from './drivers/amneziawg.core-driver';
import { XrayCoreDriver } from './drivers/xray.core-driver';
import { ICoreDriver } from './interfaces/core-driver.interface';

const DRIVERS = [XrayCoreDriver, AmneziaWgCoreDriver];

/** Registry of proxy cores. A new core only has to add its driver to `DRIVERS`. */
@Global()
@Module({
    imports: [CqrsModule, AwgPeersModule],
    providers: [
        ...DRIVERS,
        {
            provide: CORE_DRIVERS,
            useFactory: (...drivers: ICoreDriver[]): ICoreDriver[] => drivers,
            inject: DRIVERS,
        },
        CoreDriversService,
    ],
    exports: [CoreDriversService],
})
export class CoresModule {}
