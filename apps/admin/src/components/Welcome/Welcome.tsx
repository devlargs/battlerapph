import { Anchor, Text, Title } from '@mantine/core';
import classes from './Welcome.module.css';

export function Welcome() {
  return (
    <>
      <Title className={classes.title} ta="center" mt={100}>
        <Text inherit variant="gradient" component="span" gradient={{ from: 'yellow', to: 'red' }}>
          Battle Rap PH Admin
        </Text>
      </Title>
    </>
  );
}
