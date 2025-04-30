import { Request, Response } from 'express';
import { JwtPayload } from 'src/modules/auth/auth.service';

export interface GraphQLContext {
  req: Request & { user?: JwtPayload };
  res: Response;
}
