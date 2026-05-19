const deleteEmptyChildren = (treeList) => {
  let children = JSON.parse(JSON.stringify(treeList)); // 深拷贝 JSON
  children.forEach((child) => {
    if (child.children && !child.children.length) {
      delete child.children;
    } else if (child.children) {
      child.children = deleteEmptyChildren(child.children);
    }
  });
  return treeList;
};

const getMaxDepth = (treeList) => {
  let maxDepth = 0;
  treeList.forEach((child) => {
    if (child.children) {
      maxDepth = Math.max(maxDepth, getMaxDepth(child.children));
    }
  });
  return maxDepth + 1;
};

// 新增函数：删除深度小于 maxDepth 的分支
const removeShallowBranches = (treeList, currentDepth, maxDepth) => {
  return treeList.filter((child) => {
    if (currentDepth === maxDepth - 1) {
      return true; // 保留最大深度的节点
    }
    if (child.children) {
      child.children = removeShallowBranches(
        child.children,
        currentDepth + 1,
        maxDepth
      );
      return child.children.length > 0; // 保留有子节点的分支
    }
    return false; // 删除没有子节点且不是最大深度的节点
  });
};

export const resolveTree = (treeList) => {
  let standardTreeList = deleteEmptyChildren(treeList);
  let maxDepth = getMaxDepth(standardTreeList);
  return removeShallowBranches(standardTreeList, 1, maxDepth);
};
