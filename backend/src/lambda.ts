
import { configure } from '@codegenie/serverless-express';
import type { Handler } from 'aws-lambda';
import { createApp } from './create-app.js';

let cachedHandler: Handler | undefined;

async function bootstrap(): Promise<Handler> {
  const app = await createApp();

  const expressInstance = app.getHttpAdapter().getInstance();

return configure({
  app: expressInstance,
}) as Handler;
}

export const handler: Handler = async (event, context, callback) => {
  cachedHandler ??= await bootstrap();

  return cachedHandler(event, context, callback);
};
