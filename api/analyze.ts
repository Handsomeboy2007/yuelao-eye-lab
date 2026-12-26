import type { IncomingMessage, ServerResponse } from 'node:http';
import { handleAnalyzeNode } from '../server/node-handler';

export const config = {
  maxDuration: 60,
};

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  await handleAnalyzeNode(req, res);
}
