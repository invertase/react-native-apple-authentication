import { Platform } from 'react-native';

const AppleButton = Platform.select({
  ios: require('./AppleButton.ios').default,
  android: require('./AppleButton.android').default,
  macos: require('./AppleButton.macos').default,
  default: require('./AppleButton.android').default,
});

export default AppleButton;
