import { NativeModules } from 'react-native';

type ProfilePhotoModule = {
  pick: () => Promise<string | null>;
};

export function pickProfilePhoto(): Promise<string | null> {
  const picker = NativeModules.ProfilePhoto as ProfilePhotoModule | undefined;
  if (!picker) {
    return Promise.reject(new Error('The photo library is not available in this app build.'));
  }
  return picker.pick();
}
