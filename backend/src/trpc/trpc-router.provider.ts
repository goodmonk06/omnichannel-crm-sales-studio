import { Injectable } from '@nestjs/common';
import { appRouter } from './trpc.router';

@Injectable()
export class TrpcRouter {
  appRouter = appRouter;
}
