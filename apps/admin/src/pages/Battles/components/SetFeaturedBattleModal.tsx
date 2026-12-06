import { useEffect, useState } from 'react';
import { currentMonthYear } from '@battlerapph/utils';
import { Button, Modal, Text, TextInput } from '@mantine/core';
import { useSetFeaturedBattle } from '@/api/featuredBattles';
import { handleApiError } from '@/utils/handleApiError';
import { showSuccessToast } from '@/utils/showSuccessToast';

type SetFeaturedBattleModalProps = {
  opened: boolean;
  onClose: () => void;
  battleId?: string;
  battleName?: string;
};

export function SetFeaturedBattleModal({
  opened,
  onClose,
  battleId: initialBattleId,
  battleName,
}: SetFeaturedBattleModalProps) {
  const [monthYear, setMonthYear] = useState(currentMonthYear());
  const [battleId, setBattleId] = useState(initialBattleId ?? '');
  const { mutateAsync, isPending } = useSetFeaturedBattle();

  useEffect(() => {
    if (opened) {
      setMonthYear(currentMonthYear());
      setBattleId(initialBattleId ?? '');
    }
  }, [opened, initialBattleId]);

  const handleSubmit = async () => {
    if (!battleId.trim() || !monthYear.trim()) return;

    try {
      await mutateAsync({ monthYear: monthYear.trim(), battleId: battleId.trim() });
      showSuccessToast('Featured battle saved');
      onClose();
    } catch (error) {
      handleApiError(error);
    }
  };

  return (
    <Modal opened={opened} onClose={onClose} title="Set Featured Battle of the Month" centered>
      <div className="space-y-4">
        {battleName ? (
          <Text size="sm" c="dimmed">
            Battle: <strong>{battleName}</strong>
          </Text>
        ) : null}

        <TextInput
          label="Month"
          description="YYYY-MM format"
          type="month"
          value={monthYear}
          onChange={(e) => setMonthYear(e.currentTarget.value)}
        />

        {!initialBattleId ? (
          <TextInput
            label="Battle ID"
            description="Must start with btl_"
            placeholder="btl_..."
            value={battleId}
            onChange={(e) => setBattleId(e.currentTarget.value)}
          />
        ) : null}

        <Button fullWidth onClick={handleSubmit} loading={isPending}>
          Save Featured Battle
        </Button>
      </div>
    </Modal>
  );
}
