import { FC } from 'react';

interface TruncatedTextProps {
  text: string | null | undefined;
  maxLength?: number;
}

export const TruncatedText: FC<TruncatedTextProps> = ({ text, maxLength = 30 }) => {
  if (!text) return <>-</>;

  return <>{text.length > maxLength ? `${text.slice(0, maxLength)}...` : text}</>;
};
