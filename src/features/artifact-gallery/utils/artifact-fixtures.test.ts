import { artifactFixtures } from '@/features/artifact-gallery/utils/artifact-fixtures';
import { artifactRegistry } from '@/features/assistant/components/artifacts/artifact-registry';

describe('artifact fixtures', () => {
  it('cover every registered artifact type', () => {
    const covered = new Set(artifactFixtures.map(fixture => fixture.type));
    expect([...covered].sort()).toEqual(Object.keys(artifactRegistry).sort());
  });

  it.each(artifactFixtures)('$id passes its schema', ({ type, data, id }) => {
    expect(artifactRegistry[type]?.(data, 'BDT', id)).not.toBeNull();
  });
});
