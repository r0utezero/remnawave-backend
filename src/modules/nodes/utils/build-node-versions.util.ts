import { StartCoreCommand } from '@remnawave/node-contract';

import { INodeVersions } from '../interfaces';

/** Versions cached for a node after a core start, `null` when the node did not report them. */
export function buildNodeVersions(
    response: Pick<
        StartCoreCommand.Response['response'],
        'coreType' | 'version' | 'nodeInformation'
    >,
): INodeVersions | null {
    if (!response.nodeInformation.version || !response.version) {
        return null;
    }

    return {
        xray: response.version,
        node: response.nodeInformation.version,
        core: {
            type: response.coreType,
            version: response.version,
        },
    };
}
