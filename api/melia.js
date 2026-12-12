import { handleMelia } from '../server/melia.js';

export default async function handler(req, res) {

  return handleMelia(
    req,
    res,
    process.env.GEMINI_API_KEY
  );

}