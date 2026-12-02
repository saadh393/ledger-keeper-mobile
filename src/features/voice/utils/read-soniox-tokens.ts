export type SonioxToken = {
  text: string;
  is_final: boolean;
};

export type LiveText = {
  final: string;
  interim: string;
};

const controlToken = /^<[a-z]+>$/;

export function readSonioxTokens(final: string, tokens: SonioxToken[]): LiveText {
  const spoken = tokens.filter(token => !controlToken.test(token.text));
  return {
    final: final + spoken.filter(token => token.is_final).map(token => token.text).join(''),
    interim: spoken.filter(token => !token.is_final).map(token => token.text).join(''),
  };
}
