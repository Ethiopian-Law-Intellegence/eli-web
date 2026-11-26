/**
 * Pure branching conversation tree utilities (Claude / ChatGPT style).
 * Zero React or DOM dependencies for deterministic O(N) traversal and easy testing.
 */

export const ROOT_PARENT_KEY = "__root__";

export interface BranchableNode {
  /** Stable client-side ID (equals `queryId` for persisted turns, temp ID while streaming). */
  localId: string;
  /** Persisted backend query UUID once saved (null while streaming). */
  queryId?: string | null;
  /** Persisted parent query UUID, or null for root Turn 1 nodes. */
  parentQueryId?: string | null;
}

export interface ActiveBranchItem<T extends BranchableNode> {
  node: T;
  parentKey: string;
  /** 1-based position among siblings (e.g., 1 in "1 / 2"). */
  siblingIndex: number;
  /** Total sibling versions sharing the same parent. */
  siblingCount: number;
  prevSiblingId: string | null;
  nextSiblingId: string | null;
}

export function getParentKey(parentQueryId?: string | null): string {
  return parentQueryId || ROOT_PARENT_KEY;
}

/**
 * Walk the conversation tree from root to leaf following `activeChildByParent`
 * selections (defaulting to the latest sibling at each level when unspecified).
 */
export function buildActiveBranch<T extends BranchableNode>(
  allNodes: readonly T[],
  activeChildByParent: Readonly<Record<string, string>>
): ActiveBranchItem<T>[] {
  if (allNodes.length === 0) return [];

  // Map every node's backend queryId and localId so lookups resolve cleanly during & after streaming
  const childrenByParent = new Map<string, T[]>();
  const knownNodeIds = new Set<string>();
  for (const n of allNodes) {
    knownNodeIds.add(n.localId);
    if (n.queryId) knownNodeIds.add(n.queryId);
  }

  for (const n of allNodes) {
    const rawParent = n.parentQueryId;
    const key =
      rawParent && knownNodeIds.has(rawParent) ? rawParent : ROOT_PARENT_KEY;
    const list = childrenByParent.get(key);
    if (list) list.push(n);
    else childrenByParent.set(key, [n]);
  }

  const branch: ActiveBranchItem<T>[] = [];
  const visited = new Set<string>();
  let currentParentKey = ROOT_PARENT_KEY;

  while (true) {
    const siblings = childrenByParent.get(currentParentKey);
    if (!siblings || siblings.length === 0) break;

    const preferredId = activeChildByParent[currentParentKey];
    let selectedIdx = preferredId
      ? siblings.findIndex(
          (s) => s.localId === preferredId || s.queryId === preferredId
        )
      : -1;
    if (selectedIdx < 0) {
      // Default to the most recent sibling (latest edit/retry)
      selectedIdx = siblings.length - 1;
    }

    const chosen = siblings[selectedIdx];
    const visitKey = chosen.queryId || chosen.localId;
    if (visited.has(visitKey)) break;
    visited.add(visitKey);

    branch.push({
      node: chosen,
      parentKey: currentParentKey,
      siblingIndex: selectedIdx + 1,
      siblingCount: siblings.length,
      prevSiblingId:
        selectedIdx > 0
          ? siblings[selectedIdx - 1].queryId || siblings[selectedIdx - 1].localId
          : null,
      nextSiblingId:
        selectedIdx < siblings.length - 1
          ? siblings[selectedIdx + 1].queryId || siblings[selectedIdx + 1].localId
          : null,
    });

    const nextKey = chosen.queryId || chosen.localId;
    if (!childrenByParent.has(nextKey)) break;
    currentParentKey = nextKey;
  }

  return branch;
}
