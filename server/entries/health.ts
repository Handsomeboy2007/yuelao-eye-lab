import type { IncomingMessage, ServerResponse } from 'node:http';
import { handleHealthNode } from '../node-handler';

export const config = {
  maxDuration: 10,
};

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  await handleHealthNode(req, res);
}
