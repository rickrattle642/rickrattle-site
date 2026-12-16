import handler from '../../../server-lib/barraca-state.js';
import { serve } from '../../../server-lib/adapt.js';
export const onRequest = (ctx) => serve(handler, ctx);
