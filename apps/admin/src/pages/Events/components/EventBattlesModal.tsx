import { battleTypeLabel } from '@battlerapph/utils';
import {
  Alert,
  Badge,
  Box,
  Button,
  Divider,
  Group,
  Loader,
  Modal,
  Stack,
  Text,
} from '@mantine/core';
import { useEventBattlesQuery, useSetMainEvent, type EventBattle } from '@/api/battles';
import { getBattleTypeColor } from '@/utils/getBattleTypeUtils';
import { getErrorMessage, handleApiError } from '@/utils/handleApiError';

interface EventBattlesModalProps {
  opened: boolean;
  onClose: () => void;
  eventId: string;
  eventName: string;
}

/** An event's battles, where one can be set as its main event. */
export function EventBattlesModal({ opened, onClose, eventId, eventName }: EventBattlesModalProps) {
  const { data: battles, error, refetch } = useEventBattlesQuery(eventId, { enabled: opened });
  const { mutate, isPending, variables } = useSetMainEvent();

  const setMainEvent = (battle: EventBattle, isMainEvent: boolean) =>
    mutate({ id: battle.id, isMainEvent }, { onError: (failure) => handleApiError(failure) });

  const renderMainEventControl = (battle: EventBattle) => {
    if (battle.partNumber !== null) {
      return null;
    }
    const label = battle.isMainEvent ? 'Remove' : 'Set as main event';
    return (
      <Button
        size="compact-xs"
        variant={battle.isMainEvent ? 'default' : 'light'}
        style={{ flexShrink: 0 }}
        aria-label={`${label}: ${battle.name}`}
        loading={isPending && variables.id === battle.id}
        disabled={isPending}
        onClick={() => setMainEvent(battle, !battle.isMainEvent)}
      >
        {label}
      </Button>
    );
  };

  const renderBattles = () => {
    if (!battles) {
      return error ? (
        <Alert color="red" title="Could not load the battles">
          <Text size="sm" mb="xs">
            {getErrorMessage(error)}
          </Text>
          <Button size="compact-xs" variant="default" onClick={() => refetch()}>
            Try again
          </Button>
        </Alert>
      ) : (
        <Loader size="sm" />
      );
    }
    if (battles.length === 0) {
      return (
        <Text size="sm" c="dimmed">
          This event has no battles yet. Add them on the Battles page.
        </Text>
      );
    }
    return (
      <Stack component="ul" gap="sm" m={0} p={0} style={{ listStyle: 'none' }}>
        {battles.map((battle, index) => (
          <li key={battle.id}>
            {index > 0 && <Divider mb="sm" />}
            <Group justify="space-between" wrap="nowrap">
              <Box miw={0}>
                <Text
                  size="sm"
                  fw={battle.isMainEvent ? 700 : 400}
                  style={{ overflowWrap: 'anywhere' }}
                >
                  {battle.name}
                </Text>
                <Group gap={6} mt={4}>
                  {battle.isMainEvent && (
                    <Badge size="xs" color="green">
                      Main event
                    </Badge>
                  )}
                  <Badge size="xs" bg={getBattleTypeColor(battle.type)}>
                    {battleTypeLabel(battle.type)}
                  </Badge>
                  {battle.partNumber !== null && (
                    <Badge size="xs" variant="light" color="blue">
                      Part {battle.partNumber}
                    </Badge>
                  )}
                  {battle.promo && (
                    <Badge size="xs" variant="light" color="gray">
                      Promo
                    </Badge>
                  )}
                </Group>
              </Box>
              {renderMainEventControl(battle)}
            </Group>
          </li>
        ))}
      </Stack>
    );
  };

  return (
    <Modal opened={opened} onClose={onClose} title={`Battles at ${eventName}`} size="lg" centered>
      {renderBattles()}
    </Modal>
  );
}
