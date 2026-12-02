export interface CompletenessCount {
  /** complete */
  c: number;
  /** incomplete */
  i: number;
}

export interface AllStatsResponse {
  /** emcees */
  em: CompletenessCount;
  /** leagues */
  lg: CompletenessCount;
  /** locations */
  lc: CompletenessCount;
  /** events */
  ev: CompletenessCount;
  /** battles */
  bt: CompletenessCount;
  /** verses */
  vr: CompletenessCount;
}
