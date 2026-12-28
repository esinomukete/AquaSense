import React, { createContext, useCallback, useContext, useMemo, useReducer, useRef, useState } from "react";
import {
  findNodeHandle,
  Keyboard,
  Platform,
  ScrollViewProps,
  StyleProp,
  StyleSheet,
  TextInput,
  ViewStyle,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";

type TextInputInstance = React.ElementRef<typeof TextInput>;

type KeyboardFields = {
  register: (input: TextInputInstance) => { id: number; unregister: () => void };
  focusNext: (input: TextInputInstance) => void;
  isLast: (id: number | null) => boolean;
  revision: number;
};

const KeyboardFieldsContext = createContext<KeyboardFields | null>(null);

export function useKeyboardFields() {
  return useContext(KeyboardFieldsContext);
}

type KeyboardSafeScreenProps = {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  contentContainerStyle?: StyleProp<ViewStyle>;
  showsVerticalScrollIndicator?: boolean;
} & Pick<ScrollViewProps, "keyboardDismissMode" | "keyboardShouldPersistTaps" | "onScroll">;

export function KeyboardSafeScreen({
  children,
  style,
  contentContainerStyle,
  showsVerticalScrollIndicator = false,
  keyboardDismissMode = Platform.OS === "ios" ? "interactive" : "on-drag",
  keyboardShouldPersistTaps = "handled",
  onScroll,
}: KeyboardSafeScreenProps) {
  const inputs = useRef<{ id: number; input: TextInputInstance }[]>([]);
  const nextId = useRef(0);
  const [revision, refresh] = useReducer((version: number) => version + 1, 0);

  const register = useCallback((input: TextInputInstance) => {
    const id = nextId.current++;
    inputs.current.push({ id, input });
    refresh();
    return {
      id,
      unregister: () => {
        inputs.current = inputs.current.filter((item) => item.id !== id);
        refresh();
      },
    };
  }, []);

  const focusNext = useCallback((input: TextInputInstance) => {
    const index = inputs.current.findIndex((item) => item.input === input);
    const next = index >= 0 ? inputs.current[index + 1] : undefined;
    if (next) next.input.focus();
    else {
      input.blur();
      Keyboard.dismiss();
    }
  }, []);

  const isLast = useCallback((id: number | null) => {
    if (id === null) return false;
    return inputs.current[inputs.current.length - 1]?.id === id;
  }, []);

  const context = useMemo(() => ({ register, focusNext, isLast, revision }), [register, focusNext, isLast, revision]);

  return (
    <KeyboardFieldsContext.Provider value={context}>
      <KeyboardAwareScrollView
        style={[styles.scroll, style]}
        contentContainerStyle={contentContainerStyle}
        keyboardShouldPersistTaps={keyboardShouldPersistTaps}
        keyboardDismissMode={keyboardDismissMode}
        showsVerticalScrollIndicator={showsVerticalScrollIndicator}
        onScroll={onScroll}
        scrollEventThrottle={onScroll ? 16 : undefined}
        onTouchStart={(event) => {
          const target = event.nativeEvent.target;
          const isInput = inputs.current.some((item) => findNodeHandle(item.input) === target);
          if (!isInput) Keyboard.dismiss();
        }}
      >
        {children}
      </KeyboardAwareScrollView>
    </KeyboardFieldsContext.Provider>
  );
}

export function useKeyboardInput(explicitReturnKeyType?: "next" | "done") {
  const fields = useKeyboardFields();
  const unregister = useRef<(() => void) | null>(null);
  const [registrationId, setRegistrationId] = useState<number | null>(null);
  const register = fields?.register;
  const focusNext = fields?.focusNext;
  const isLast = fields?.isLast;
  const inputRef = useRef<TextInputInstance | null>(null);

  const ref = useCallback((input: TextInputInstance | null) => {
    unregister.current?.();
    inputRef.current = input;
    if (input && register) {
      const registration = register(input);
      unregister.current = registration.unregister;
      setRegistrationId(registration.id);
    } else {
      unregister.current = null;
    }
  }, [register]);
  React.useEffect(() => () => unregister.current?.(), []);

  const returnKeyType = explicitReturnKeyType || (isLast?.(registrationId) ? "done" : "next");
  const onSubmitEditing = () => {
    const input = inputRef.current;
    if (input && focusNext) focusNext(input);
    else Keyboard.dismiss();
  };

  return { ref, returnKeyType, blurOnSubmit: false, onSubmitEditing };
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
});
