# expo-video VideoView cancels a press on a parent Pressable (Android)

On Android, a `Pressable` around a `VideoView` with `nativeControls={false}` loses the press when a MOVE event arrives between DOWN and UP. `onPressIn` runs, then `onTouchCancel`, and `onPress` never runs. A finger almost always sends MOVE events, so most taps are lost. The same `Pressable` around a plain `View` works

Reproduced with expo 58.1.1, expo-video 58.0.14 and react-native 0.88.1 (New Architecture) on an Android 16 emulator and a Samsung SM-M556E. iOS is not affected (iPhone 14, iOS 26.6.2)

## Reproduce

```
npm install
npx expo run:android
```

The app shows two boxes with counters for `onPressIn`, `onPress` and `onTouchCancel`. The first is `Pressable > VideoView`, the second is `Pressable > View`. Tap each box with a finger

Expected: `onPress` goes up on both boxes

Actual: on the `VideoView` box `onPressIn` and `onTouchCancel` go up, and `onPress` does not

On an emulator, run the `adb` command that the app prints under each box. `input swipe` with the same start and end point sends DOWN, MOVE and UP like a finger. `input tap` sends no MOVE, and that press works. Example from a Pixel 9 Pro emulator:

```
adb shell input swipe 640 1025 640 1025 100   # VideoView box: onPressIn +1, onTouchCancel +1
adb shell input tap 640 1025                  # VideoView box: onPressIn +1, onPress +1
```

## Cause

`VideoView.onTouchEvent` in `expo-video/android/src/main/java/expo/modules/video/VideoView.kt` consumes the touch and sends each `MotionEvent` to JS with `dispatchMotionEvent` (added in expo/expo#35479 for expo/expo#34630)

When the `Pressable` becomes the JS responder, React Native makes its native view intercept the touch (`JSResponderHandler.onInterceptTouchEvent`), and Android sends `ACTION_CANCEL` to the `VideoView`. React Native does not report this internal handover to JS. `VideoView` forwards it as `touchCancel`, and the `Pressable` drops the press

## Workaround

Wrap the `VideoView` in a view that takes no touches, so the touch lands on the `Pressable`. This fixed the same structure in a production app. I did not run it in this repro:

```tsx
<Pressable onPress={onPress}>
  <View style={{ flex: 1 }} pointerEvents="none">
    <VideoView style={{ flex: 1 }} player={player} nativeControls={false} />
  </View>
</Pressable>
```
