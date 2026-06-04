export type LineAnnotationAuthor = {
  _id: string;
  username: string;
  firstName: string;
  lastName: string;
};

export type LineAnnotationItem = {
  _id: string;
  battleId: string;
  lineUid: string;
  lineId: number;
  start: number;
  end: number;
  body: string;
  createdAt: Date;
  author: LineAnnotationAuthor;
};

export type LineAnnotationsByYoutubeResponse = {
  annotations: LineAnnotationItem[];
};
