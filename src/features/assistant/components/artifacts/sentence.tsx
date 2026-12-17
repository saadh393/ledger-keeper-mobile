import * as React from 'react';
import { View } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';
import { Text } from '@/components/ui';
import { enterFrom, pageExit } from '@/features/assistant/components/artifacts/artifact-motion';
import { SwapText } from '@/features/assistant/components/artifacts/swap-text';

export type SentenceProps = {
  /** Translated template with slot markers, e.g. "I [dir] [amount] [prep] [person]". */
  template: string;
  parts: Record<string, React.ReactNode>;
  /** Type style of the words. Cards in chat use hero; the dock card follows the screen width. */
  textClassName?: string;
  testID?: string;
};

const marker = /(\[\w+\])/;

/**
 * The body of a sentence card: words and slots in one wrapping line. Each
 * space-separated word is one wrap item, so a slot and the text glued to it
 * ("[title],") never split and a line never starts with punctuation. Built
 * from one template per language, because the word order differs.
 * A new template (the loan direction changed) crossfades the sentence.
 */
export function Sentence({ template, parts, textClassName = 'text-hero/7', testID }: SentenceProps) {
  const reducedMotion = useReducedMotion();
  const [firstTemplate] = React.useState(template);
  const changed = template !== firstTemplate && !reducedMotion;
  const words = template.split(' ').filter(Boolean);

  return (
    <Animated.View
      key={template}
      testID={testID}
      entering={changed ? enterFrom({ dy: 6, scale: 1 }) : undefined}
      exiting={changed ? pageExit : undefined}
      className="mt-1 mb-3.5 flex-row flex-wrap items-center gap-x-1 gap-y-1.5"
    >
      {words.map((word, index) => {
        const nodes = word.split(marker).filter(Boolean).map((token, part) => {
          const slot = /^\[(\w+)\]$/.exec(token);
          return slot
            ? <React.Fragment key={part}>{parts[slot[1]]}</React.Fragment>
            : <Text key={part} className={`${textClassName} font-medium text-ink-700`}>{token}</Text>;
        });
        return nodes.length === 1
          ? <React.Fragment key={index}>{nodes[0]}</React.Fragment>
          : <View key={index} className="max-w-full flex-row items-center">{nodes}</View>;
      })}
    </Animated.View>
  );
}

/** The small word between slots ("to", "on / from"). Muted at 16 sp while the direction is unknown. */
export function SentencePrep({ text, muted }: { text: string; muted: boolean }) {
  return <SwapText text={text} className={muted ? 'text-body-l font-medium text-ink-500' : 'text-hero/7 font-medium text-ink-700'} />;
}
