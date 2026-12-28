import { router } from 'expo-router';

/** Back, or Home when a link opened this screen first and there is nothing to go back to. */
export function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}
