import { Linking, ScrollView, Text } from "react-native";
import { Button } from "#/components/ui";

const EMAIL = "dev@battlerapph.com";

export default function SubmissionsScreen() {
  return (
    <ScrollView className="flex-1 bg-bg" contentContainerClassName="p-5">
      <Text className="text-2xl font-black uppercase text-fg">
        Submissions & contact
      </Text>
      <Text className="mt-4 text-base leading-6 text-fg-muted">
        Spot a wrong bar in a transcript? Email us the battle and the line, and
        we will fix it.
      </Text>
      <Text className="mt-4 text-base leading-6 text-fg-muted">
        For anything else, email us.
      </Text>
      <Text
        selectable
        className="mt-5 border border-line bg-bg-inset px-3 py-2 text-base text-accent"
      >
        {EMAIL}
      </Text>
      <Text className="mt-5" />
      <Button
        label="Email us"
        variant="solid"
        onPress={() => void Linking.openURL(`mailto:${EMAIL}`)}
      />
    </ScrollView>
  );
}
