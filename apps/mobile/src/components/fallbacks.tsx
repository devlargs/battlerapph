import { ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Button, Label } from './ui';

function Fallback({
  eyebrow,
  title,
  body,
  onRetry,
}: {
  eyebrow: string;
  title: string;
  body: string;
  onRetry?: () => void;
}) {
  return (
    <ScrollView className="flex-1 bg-bg" contentContainerClassName="px-5 py-16">
      <Label className="text-accent">{eyebrow}</Label>
      <Text className="mt-3 border-b-2 border-accent pb-4 text-3xl font-black uppercase text-fg">
        {title}
      </Text>
      <Text className="mt-6 text-base leading-6 text-fg-muted">{body}</Text>
      <View className="mt-8 flex-row gap-3">
        {onRetry ? <Button label="Try again" variant="solid" onPress={onRetry} /> : null}
        <Button label="Back to home" onPress={() => router.navigate('/')} />
      </View>
    </ScrollView>
  );
}

export function NotFoundScreen() {
  return (
    <Fallback
      eyebrow="404"
      title="Page not found"
      body="We couldn’t find that page. The battle, emcee, event or venue may have moved or never existed."
    />
  );
}

export function ErrorScreen({ onRetry }: { onRetry: () => void }) {
  return (
    <Fallback
      eyebrow="Error"
      title="Something went wrong"
      body="This screen didn’t load. Check your connection and try again."
      onRetry={onRetry}
    />
  );
}
