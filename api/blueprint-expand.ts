import { handleBlueprintExpand } from '../server/blueprintExpandHandler.js';
import { createGeminiEndpoint } from '../server/geminiEndpoint.js';

export default createGeminiEndpoint(handleBlueprintExpand);
