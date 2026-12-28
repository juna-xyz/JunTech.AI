import { createGeminiEndpoint } from '../server/geminiEndpoint.js';
import { handleNetworkReview } from '../server/networkReviewHandler.js';

export default createGeminiEndpoint(handleNetworkReview);
