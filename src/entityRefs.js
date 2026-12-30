const { parseEntityRef } = require('@backstage/catalog-model');

// Fields whose values are entity references that must include an explicit kind
// (Backstage does not default a kind for these relation targets).
const EXPLICIT_KIND_REF_FIELDS = ['dependsOn', 'dependencyOf'];

/**
 * Validate entity-reference fields that Backstage rejects when the kind is
 * missing or the ref uses the wrong shape (e.g. "resource/default:name").
 * Throws the same Error message as @backstage/catalog-model parseEntityRef.
 */
function validateExplicitKindEntityRefs(entity) {
  const spec = entity && entity.spec;
  if (!spec) return;

  for (const field of EXPLICIT_KIND_REF_FIELDS) {
    const value = spec[field];
    if (value === undefined || value === null) continue;
    const refs = Array.isArray(value) ? value : [value];
    for (const ref of refs) {
      parseEntityRef(ref);
    }
  }
}

function validateEntitiesExplicitKindRefs(entities) {
  for (const entity of entities || []) {
    validateExplicitKindEntityRefs(entity);
  }
}

module.exports = {
  EXPLICIT_KIND_REF_FIELDS,
  validateExplicitKindEntityRefs,
  validateEntitiesExplicitKindRefs,
};
