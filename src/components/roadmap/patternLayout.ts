import type { WhimsicalTreeNode as Pattern } from '../../data/whimsicalDsaTreeData';

export interface PatternBox {
  node: Pattern;
  level: number;
  x: number;
  y: number;
  width: number;
  height: number;
  parent?: PatternBox;
}

export function patternLayout(categories: Pattern[], open: Set<string>, viewportWidth: number, widths: Map<string, number>) {
  const compact = viewportWidth < 680;
  const pad = compact ? 10 : 18;
  const rows: PatternBox[] = [];
  const root: PatternBox = {
    node: { id:'root', title:'DSA Patterns', color:'#6366f1' },
    level:0, x:pad, y:0, width:compact ? 91 : 166, height:compact ? 78 : 64,
  };
  let cursor = pad;
  let width = 0;

  // Allocate rows to terminal nodes. Every parent sits between its first and
  // last child, so adding a level cannot overlap the next sibling's subtree.
  function place(node: Pattern, parent: PatternBox): PatternBox {
    const level = parent.level+1;
    const leaf = !node.children?.length;
    const gap = compact ? 37 : level===1 ? 82 : 65;
    const row: PatternBox = {
      node, parent, level, x:parent.x + parent.width + gap, y:0,
      width:leaf ? (compact ? 273 : 358) : (widths.get(node.id) ?? 210),
      height:leaf ? (compact ? 65 : 49) : compact && level===1 ? 36 : 44,
    };
    rows.push(row);
    width = Math.max(width,row.x+row.width);
    if (node.children?.length && open.has(node.id)) {
      const children = node.children.map(child=>place(child,row));
      row.y = (children[0].y+children[children.length-1].y)/2;
    } else {
      row.y = cursor + row.height/2;
      cursor += row.height + (level===1 && !compact ? 8 : 3);
    }
    if (open.has(node.id)) cursor+=level===1 ? 16 : 6;
    return row;
  }

  const top = categories.map(category=>place(category,root));
  if (top.length) root.y=(top[0].y+top[top.length-1].y)/2;
  const shift = Math.max(0, pad+root.height/2-root.y);
  root.y+=shift;
  for (const box of rows) box.y+=shift;
  return {root, rows, width:width+pad, height:Math.max(cursor+shift,root.y+root.height/2)+pad, compact};
}
