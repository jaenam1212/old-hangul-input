import { InputHandler } from '../core/InputHandler';
import { OldHangulInputOptions } from '../types';
import { InputPanel } from './InputPanel';

export class Popup {
  private popupWindow: Window | null = null;
  private panel?: InputPanel;

  constructor(private inputHandler: InputHandler, private options: OldHangulInputOptions) {}

  open(): void {
    if (this.popupWindow && !this.popupWindow.closed) {
      this.popupWindow.focus();
      return;
    }

    const width = 700;
    const height = 600;
    const left = (screen.width - width) / 2;
    const top = (screen.height - height) / 2;
    this.popupWindow = window.open(
      '', '_blank',
      `width=${width},height=${height},left=${left},top=${top},resizable=yes,scrollbars=yes`
    );
    if (!this.popupWindow) {
      alert('팝업이 차단되었습니다. 팝업 차단을 해제해주세요.');
      return;
    }

    const doc = this.popupWindow.document;
    doc.title = '옛한글 입력기';
    doc.documentElement.lang = 'ko';
    const style = doc.createElement('style');
    style.id = 'old-hangul-input-styles';
    style.textContent = `
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          body {
            margin: 0;
            padding: 20px;
            font-family: 'Pretendard', 'YetHangul', '맑은고딕', '나눔고딕', '돋움', dotum, '새굴림', sans-serif;
            background: #f5f5f5;
          }
          .old-hangul-input-panel {
            padding: 20px;
            background: #fff;
            border-radius: 8px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            max-width: 100%;
            max-height: calc(100vh - 40px);
            overflow-y: auto;
            font-family: 'Pretendard', 'YetHangul', '맑은고딕', '나눔고딕', '돋움', dotum, '새굴림', sans-serif;
          }
          .old-hangul-section {
            margin-bottom: 24px;
          }
          .old-hangul-section-title {
            margin: 0 0 12px 0;
            font-size: 16px;
            font-weight: 600;
            color: #333;
          }
          .old-hangul-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(50px, 1fr));
            gap: 8px;
          }
          .old-hangul-item {
            padding: 12px;
            font-size: 18px;
            border: 1px solid #ddd;
            border-radius: 4px;
            background: #fff;
            cursor: pointer;
            transition: all 0.2s;
            user-select: none;
            font-family: 'Pretendard', 'YetHangul', '맑은고딕', '나눔고딕', '돋움', dotum, '새굴림', sans-serif;
          }
          .old-hangul-item:hover {
            background: #f0f0f0;
            border-color: #999;
            transform: translateY(-1px);
          }
          .old-hangul-item:active {
            background: #e0e0e0;
            transform: translateY(0);
          }
`;
    doc.head.appendChild(style);
    const container = doc.createElement('div');
    doc.body.appendChild(container);
    this.panel = new InputPanel(container, this.inputHandler, this.options);
  }

  close(): void {
    this.panel?.destroy();
    this.panel = undefined;
    if (this.popupWindow && !this.popupWindow.closed) this.popupWindow.close();
    this.popupWindow = null;
  }

  destroy(): void {
    this.close();
  }
}
