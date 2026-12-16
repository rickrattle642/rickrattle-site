import handler from '../../server-lib/twitch-live.js';
import { serve } from '../../server-lib/adapt.js';
export const onRequest = (ctx) => serve(handler, ctx);
