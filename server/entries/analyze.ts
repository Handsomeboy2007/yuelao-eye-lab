import type { IncomingMessage, ServerResponse } from 'node:http';
import { handleAnalyzeNode } from '../node-handler';

export const config = {
  maxDuration: 300,
};

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  await handleAnalyzeNode(req, res);
}
