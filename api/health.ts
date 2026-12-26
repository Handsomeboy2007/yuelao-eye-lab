import type { IncomingMessage, ServerResponse } from 'node:http';
import { handleHealthNode } from '../server/node-handler';

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  await handleHealthNode(req, res);
}
