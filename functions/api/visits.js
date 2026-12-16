import handler from '../../server-lib/visits.js';
import { serve } from '../../server-lib/adapt.js';
export const onRequest = (ctx) => serve(handler, ctx);
