import * as React from 'react';
import { StyleSheet, View } from 'react-native';

export type ArtifactRowsProps = {
  children: React.ReactNode;
  inset?: number;
};

export function ArtifactRows({ children, inset = 0 }: ArtifactRowsProps) {
  return React.Children.toArray(children).map((child, index) => (
    <React.Fragment key={React.isValidElement(child) ? child.key : index}>
      {index ? <View aria-hidden className="bg-border-strong" style={{ height: StyleSheet.hairlineWidth, marginLeft: inset }} /> : null}
      {child}
    </React.Fragment>
  ));
}
