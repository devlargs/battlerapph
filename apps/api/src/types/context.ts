import { Request, Response } from 'express';

export interface GraphQLContext {
  req: Request & { user?: string };
  res: Response;
}
