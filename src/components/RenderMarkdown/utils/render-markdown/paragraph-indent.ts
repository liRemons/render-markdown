/**
 * 段落级「首行缩进」识别
 *
 * 两种写法（都不需要改 CommonMark 语义）：
 *
 * 1. 行首 1–3 个空格 —— 主流写法，编辑器里看得见缩进，渲染时把空格折成 `text-indent: 2em`：
 *
 *    ```
 *      这段要首行缩进。
 *    这段不缩进。
 *    ```
 *
 *    1–3 个空格在 CommonMark 里本来就是「段落 + 忽略前导空格」，所以不涉及代码块冲突；
 *    4 个及以上仍然是标准的缩进式代码块，行为不变。
 *
 * 2. 段末显式标记（旧写法，保留兼容）`这段要缩进。{.md-indent}` / `{.md-no-indent}`
 *
 * 识别出的段落挂 `md-indent` / `md-no-indent` class，样式侧一条 `text-indent` 覆盖即可。
 */

const MARK_RE = /\s*\{\s*\.(md-no-indent|md-indent)\s*\}\s*$/;

/** 行首 1–3 个空格且后面有内容（4 个及以上是代码块，不参与） */
const LEADING_SPACE_RE = /^ {1,3}(?=\S)/;

/** markdown-it 中本插件用到的最小结构（避免把整包类型拖进来） */
interface TokenLike {
  type: string;
  content: string;
  level?: number;
  map?: [number, number] | null;
  attrJoin: (name: string, value: string) => void;
}

interface StateLike {
  src: string;
  tokens: TokenLike[];
}

interface MdCoreLike {
  core: {
    ruler: {
      before: (beforeName: string, ruleName: string, fn: (state: StateLike) => void) => void;
    };
  };
}

/** 注册段落缩进识别规则 */
export function paragraphIndentMarks(md: MdCoreLike) {
  md.core.ruler.before('inline', 'paragraph_indent_marks', (state: StateLike) => {
    const { tokens } = state;
    // 只在需要时切分源码行，文档没有空格缩进时几乎零成本
    let srcLines: string[] | null = null;

    for (let i = 0; i < tokens.length; i++) {
      const open = tokens[i];
      if (open.type !== 'paragraph_open') continue;

      // ① 行首空格：只认顶层段落（列表 / 引用里的缩进是结构缩进，不是首行缩进）
      if (!open.level && open.map) {
        if (!srcLines) srcLines = state.src.split('\n');
        const lineText = srcLines[open.map[0]];
        if (lineText && LEADING_SPACE_RE.test(lineText)) {
          open.attrJoin('class', 'md-indent');
        }
      }

      // ② 段末标记：剥掉标记文本，换成 class
      const inline = tokens[i + 1];
      if (!inline || inline.type !== 'inline') continue;
      const hit = inline.content.match(MARK_RE);
      if (!hit) continue;
      inline.content = inline.content.slice(0, hit.index).trimEnd();
      open.attrJoin('class', hit[1]);
    }
  });
}
