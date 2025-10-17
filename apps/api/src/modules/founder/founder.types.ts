import { ConnectionType, EdgeType } from 'src/types';
import { Founder } from './founder.model';

export class FounderEdge extends EdgeType(Founder) {}

export class FounderConnection extends ConnectionType(FounderEdge) {}
