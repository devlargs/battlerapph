import { Button } from '@mantine/core';

interface SocialMediaLinksProps {
  facebook?: string | null;
  twitter?: string | null;
  instagram?: string | null;
  website?: string | null;
}

export function SocialMediaLinks({ facebook, twitter, instagram, website }: SocialMediaLinksProps) {
  return (
    <>
      {facebook && (
        <Button size="compact-xs" component="a" href={facebook} target="_blank">
          Visit Facebook
        </Button>
      )}
      {twitter && (
        <Button size="compact-xs" color="black" component="a" href={twitter} target="_blank">
          Visit X
        </Button>
      )}
      {instagram && (
        <Button
          variant="gradient"
          gradient={{ from: 'pink', to: 'red', deg: 90 }}
          size="compact-xs"
          component="a"
          href={instagram}
          target="_blank"
        >
          Visit Instagram
        </Button>
      )}
      {website && (
        <Button size="compact-xs" color="green" component="a" href={website} target="_blank">
          Visit Website
        </Button>
      )}
    </>
  );
}
