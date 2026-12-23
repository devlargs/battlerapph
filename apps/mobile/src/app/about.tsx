import { ScrollView, Text } from 'react-native';

const PARAGRAPHS = [
  'Battle Rap PH is an independent, community-maintained archive of Philippine battle rap: transcripts, multi-syllabic rhyme scheme breakdowns, annotations, and career records.',
  'Transcriptions and annotations are contributed by listeners. Nothing here is official.',
];

export default function AboutScreen() {
  return (
    <ScrollView className="flex-1 bg-bg" contentContainerClassName="p-5">
      <Text className="text-2xl font-black uppercase text-fg">About the archive</Text>
      {PARAGRAPHS.map((paragraph) => (
        <Text key={paragraph} className="mt-4 text-base leading-6 text-fg-muted">
          {paragraph}
        </Text>
      ))}
    </ScrollView>
  );
}
