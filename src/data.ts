// The tables and tensor forms of the app, written by tools/build-data.ts.

import json from './data/data.json' with { type: 'json' };
import type { Data } from './types.ts';

export const D = json as unknown as Data;
