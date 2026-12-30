const {
  validateExplicitKindEntityRefs,
  validateEntitiesExplicitKindRefs,
} = require('./entityRefs');

describe('validateExplicitKindEntityRefs', () => {
  it('rejects dependsOn refs with missing kind (resource/default:name)', () => {
    expect(() =>
      validateExplicitKindEntityRefs({
        apiVersion: 'backstage.io/v1alpha1',
        kind: 'Component',
        metadata: { name: 'demo' },
        spec: {
          type: 'service',
          lifecycle: 'production',
          owner: 'team-name',
          dependsOn: ['resource/default:kinesis-stream'],
        },
      })
    ).toThrow(/missing or empty kind/);
  });

  it('accepts well-formed dependsOn refs', () => {
    expect(() =>
      validateExplicitKindEntityRefs({
        apiVersion: 'backstage.io/v1alpha1',
        kind: 'Component',
        metadata: { name: 'demo' },
        spec: {
          type: 'service',
          lifecycle: 'production',
          owner: 'group:default/team-name',
          dependsOn: ['resource:default/kinesis-stream'],
        },
      })
    ).not.toThrow();
  });

  it('rejects dependencyOf refs with the same malformed shape', () => {
    expect(() =>
      validateExplicitKindEntityRefs({
        kind: 'Resource',
        metadata: { name: 'stream' },
        spec: {
          dependencyOf: ['component/default:demo'],
        },
      })
    ).toThrow(/missing or empty kind/);
  });

  it('ignores providesApis shorthand (kind is defaulted elsewhere)', () => {
    expect(() =>
      validateExplicitKindEntityRefs({
        kind: 'Component',
        metadata: { name: 'demo' },
        spec: { providesApis: ['sample-service'] },
      })
    ).not.toThrow();
  });
});

describe('validateEntitiesExplicitKindRefs', () => {
  it('validates every entity in the document list', () => {
    expect(() =>
      validateEntitiesExplicitKindRefs([
        {
          kind: 'Component',
          metadata: { name: 'ok' },
          spec: { dependsOn: ['resource:default/ok'] },
        },
        {
          kind: 'Component',
          metadata: { name: 'bad' },
          spec: { dependsOn: ['resource/default:bad'] },
        },
      ])
    ).toThrow(/resource\/default:bad/);
  });
});
