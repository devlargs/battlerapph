import { useState } from 'react';
import { Linking, Modal, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import { EmptyState, Loading } from './ui';

export interface BrowserPage {
  url: string;
  title: string;
}

function isWebPage(url: string) {
  return /^(https?:|about:)/i.test(url);
}

function hostOf(url: string) {
  return url.replace(/^https?:\/\/(www\.)?/i, '').split(/[/?#]/)[0];
}

export function InAppBrowser({ page, onClose }: { page: BrowserPage | null; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  function close() {
    setFailedUrl(null);
    onClose();
  }

  if (!page) return null;

  return (
    <Modal visible animationType="slide" onRequestClose={close}>
      <View className="flex-1 bg-surface" style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <View className="flex-row items-center border-b border-line px-4">
          <View className="flex-1 py-3 pr-3">
            <Text accessibilityRole="header" className="text-lg font-black uppercase text-fg" numberOfLines={1}>
              {page.title}
            </Text>
            <Text className="text-xs text-fg-muted" numberOfLines={1}>
              {hostOf(page.url)}
            </Text>
          </View>
          <Pressable
            accessibilityRole="link"
            accessibilityLabel="Open in the phone's browser"
            onPress={() => void Linking.openURL(page.url)}
            className="min-h-11 justify-center px-3"
          >
            <Text className="text-sm font-bold uppercase text-fg-muted">Browser</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={close} className="min-h-11 justify-center pl-3">
            <Text className="text-sm font-bold uppercase text-accent">Done</Text>
          </Pressable>
        </View>
        {failedUrl === page.url ? (
          <View className="p-4">
            <EmptyState
              title="This page could not be loaded"
              hint="Check your connection, or open it in your phone's browser."
            />
          </View>
        ) : (
          <WebView
            source={{ uri: page.url }}
            originWhitelist={['*']}
            onShouldStartLoadWithRequest={(request) => isWebPage(request.url)}
            setSupportMultipleWindows={false}
            allowsBackForwardNavigationGestures
            allowsInlineMediaPlayback
            startInLoadingState
            renderLoading={() => (
              <View className="absolute inset-0 bg-surface">
                <Loading />
              </View>
            )}
            onError={() => setFailedUrl(page.url)}
          />
        )}
      </View>
    </Modal>
  );
}
