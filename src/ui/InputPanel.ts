import { oldHangulData } from "../data/oldHangulData";
import { IInputHandler } from "../core/InputHandler";
import { OldHangulInputOptions } from "../types";
import { CompositionManager, KeyRole } from "../core/CompositionState";

export class InputPanel {
  private container: HTMLElement;
  private inputHandler: IInputHandler;
  private onCopy?: (text: string) => void;
  private compositionManager: CompositionManager;

  constructor(
    container: HTMLElement,
    inputHandler: IInputHandler,
    options: OldHangulInputOptions
  ) {
    this.container = container;
    this.inputHandler = inputHandler;
    this.onCopy = options.onCopy;
    this.compositionManager = new CompositionManager();
    this.render();
  }

  private get doc(): Document { return this.container.ownerDocument; }

  private render(): void {
    this.container.innerHTML = "";
    this.container.classList.add("old-hangul-input-panel");

    // 초성 섹션
    const initialsSection = this.createSection(
      "초성",
      oldHangulData.initials,
      "initial"
    );
    this.container.appendChild(initialsSection);

    // 중성 섹션
    const medialsSection = this.createSection(
      "중성",
      oldHangulData.medials,
      "medial"
    );
    this.container.appendChild(medialsSection);

    // 종성 섹션
    const finalsSection = this.createSection(
      "종성",
      oldHangulData.finals,
      "final"
    );
    this.container.appendChild(finalsSection);

    // 단어 섹션
    const wordsSection = this.createSection("단어", oldHangulData.words);
    this.container.appendChild(wordsSection);

    // 스타일 적용
    this.applyStyles();
  }

  private createSection(
    title: string,
    items: string[],
    type?: KeyRole
  ): HTMLElement {
    const section = this.doc.createElement("div");
    section.className = "old-hangul-section";

    const titleEl = this.doc.createElement("h3");
    titleEl.className = "old-hangul-section-title";
    titleEl.textContent = title;
    section.appendChild(titleEl);

    const grid = this.doc.createElement("div");
    grid.className = "old-hangul-grid";

    items.forEach((item) => {
      const button = this.doc.createElement("button");
      button.className = "old-hangul-item";
      button.textContent = item;
      button.setAttribute("data-text", item);

      button.type = "button";
      // Keep the text selection for a mouse click; click also supports touch and Enter/Space.
      button.addEventListener("mousedown", (event) => {
        if (event.button === 0) event.preventDefault();
      });
      button.addEventListener("click", () => {
        if (!this.inputHandler.canContinueComposition()) this.compositionManager.reset();
        const { text, replace } = this.compositionManager.press(item, type);
        this.inputHandler.insertText(text, replace);
      });

      // 우클릭 시 복사
      button.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        void this.inputHandler.copyToClipboard(item).then((copied) => {
          if (copied) this.onCopy?.(item);
        });
      });

      grid.appendChild(button);
    });

    section.appendChild(grid);
    return section;
  }

  private applyStyles(): void {
    if (this.doc.getElementById("old-hangul-input-styles")) {
      return;
    }

    const style = this.doc.createElement("style");
    style.id = "old-hangul-input-styles";
    style.textContent = `
      .old-hangul-input-panel {
        padding: 20px;
        background: #fff;
        border-radius: 8px;
        box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        max-width: 100%;
        max-height: 80vh;
        overflow-y: auto;
        color: #1a1a1a;
        font-family: 'Pretendard', 'YetHangul', '맑은고딕', '나눔고딕', '돋움', dotum, '새굴림', sans-serif;
      }

      .old-hangul-section {
        margin-bottom: 24px;
      }

      .old-hangul-section-title {
        margin: 0 0 12px 0;
        font-size: 16px;
        font-weight: 600;
        color: #1a1a1a;
      }

      .old-hangul-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(50px, 1fr));
        gap: 8px;
      }

      .old-hangul-item,
      button.old-hangul-item {
        padding: 12px;
        font-size: 18px;
        border: 1px solid #ddd;
        border-radius: 4px;
        background: #fff;
        color: #1a1a1a;
        cursor: pointer;
        transition: all 0.2s;
        user-select: none;
        font-family: 'Pretendard', 'YetHangul', '맑은고딕', '나눔고딕', '돋움', dotum, '새굴림', sans-serif;
      }

      .old-hangul-item:hover,
      button.old-hangul-item:hover {
        background: #f0f0f0;
        border-color: #999;
        transform: translateY(-1px);
        color: #1a1a1a;
      }

      .old-hangul-item:active,
      button.old-hangul-item:active {
        background: #e0e0e0;
        transform: translateY(0);
        color: #1a1a1a;
      }
      
      .old-hangul-input-panel button.old-hangul-item {
        color: #1a1a1a;
      }
    `;

    this.doc.head.appendChild(style);
  }

  destroy(): void {
    this.container.innerHTML = "";
  }
}
