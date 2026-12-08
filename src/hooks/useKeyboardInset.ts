import { useEffect, useState } from 'react';
import { Dimensions, Keyboard, Platform, type KeyboardEvent } from 'react-native';

function coveredHeight(event: KeyboardEvent, baseline: number) {
  const keyboard = Math.max(event.endCoordinates.height, baseline - event.endCoordinates.screenY);
  const shrunk = Math.max(0, baseline - Dimensions.get('window').height);
  return Math.max(0, Math.round(keyboard - shrunk));
}

export function useKeyboardInset() {
  const [inset, setInset] = useState(0);

  useEffect(() => {
    if (Platform.OS === 'web') {
      if (typeof window === 'undefined' || !window.visualViewport) return undefined;
      const viewport = window.visualViewport;
      const update = () => {
        const covered = window.innerHeight - viewport.height - viewport.offsetTop;
        setInset(covered > 80 ? Math.round(covered) : 0);
      };
      viewport.addEventListener('resize', update);
      viewport.addEventListener('scroll', update);
      update();
      return () => {
        viewport.removeEventListener('resize', update);
        viewport.removeEventListener('scroll', update);
      };
    }

    const baseline = Dimensions.get('window').height;
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const show = Keyboard.addListener(showEvent, (event) => {
      const covered = coveredHeight(event, baseline);
      setInset(covered > 40 ? covered : 0);
    });
    const hide = Keyboard.addListener(hideEvent, () => setInset(0));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  return inset;
}
