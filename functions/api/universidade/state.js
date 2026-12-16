import handler from '../../../server-lib/universidade-state.js';
import { serve } from '../../../server-lib/adapt.js';
export const onRequest = (ctx) => serve(handler, ctx);
