/**
 * Route-level ambient light. Page continuity is owned by named shared
 * elements (resource surface/logo/title) and by the link transition types, so
 * no boundary wraps every page: a parent transition would compete with the
 * nested resource groups instead of letting them morph.
 *
 * Browsers without the View Transition API keep instant navigation. Content
 * never waits for an animation.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="route-light" aria-hidden="true" />
      {children}
    </>
  );
}
