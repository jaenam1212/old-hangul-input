import { OldHangulInputOptions } from '../types';

type TextControl = HTMLInputElement | HTMLTextAreaElement;

export interface IInputHandler {
  insertText(text: string, replace?: boolean): void;
  canContinueComposition(): boolean;
  copyToClipboard(text: string): Promise<boolean>;
}

export class InputHandler implements IInputHandler {
  private target: HTMLElement | null = null;
  private lastControl?: { value: string; end: number; length: number };
  private lastEditable?: { node: Text; text: string; caret: Range };
  private reset = () => this.resetComposition();

  constructor(private options: OldHangulInputOptions) {
    const { target } = options;
    if (target == null) return;
    this.target = typeof target === 'string' ? document.querySelector(target) : target;
    if (!this.target) throw new Error('Target element not found');
    for (const event of ['input', 'pointerdown', 'keydown', 'compositionstart']) {
      this.target.addEventListener(event, this.reset);
    }
  }

  private get control(): TextControl | null {
    const target = this.target as TextControl | null;
    return target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') ? target : null;
  }

  private getRange(target: HTMLElement): Range | null {
    const selection = target.ownerDocument.getSelection();
    if (!selection?.rangeCount) return null;
    const range = selection.getRangeAt(0);
    return target.contains(range.commonAncestorContainer) ? range : null;
  }

  canContinueComposition(): boolean {
    const target = this.target;
    if (!target) return false;
    const control = this.control;
    if (control) {
      const last = this.lastControl;
      return !!last && control.value === last.value && control.selectionStart === last.end &&
        control.selectionEnd === last.end;
    }
    const last = this.lastEditable;
    const range = this.getRange(target);
    return !!last && !!range?.collapsed && target.contains(last.node) && last.node.data === last.text &&
      range.startContainer === last.caret.startContainer && range.startOffset === last.caret.startOffset;
  }

  private resetComposition(): void {
    this.lastControl = undefined;
    this.lastEditable = undefined;
  }

  insertText(text: string, replace = false): void {
    const target = this.target;
    if (!target) return;
    const doc = target.ownerDocument;
    const control = this.control;
    const shouldReplace = replace && this.canContinueComposition();
    const previousControl = this.lastControl;
    const previousEditable = this.lastEditable;
    this.resetComposition();

    if (control) {
      if (control.readOnly || control.matches(':disabled')) return;
      const end = control.selectionEnd ?? control.value.length;
      const start = shouldReplace && previousControl
        ? end - previousControl.length
        : control.selectionStart ?? end;
      const next = control.value.slice(0, start) + text + control.value.slice(end);
      if (control.maxLength >= 0 && next.length > control.maxLength) return;
      const nativePrototype = control.tagName === 'INPUT'
        ? doc.defaultView?.HTMLInputElement.prototype : doc.defaultView?.HTMLTextAreaElement.prototype;
      const setter = nativePrototype && Object.getOwnPropertyDescriptor(nativePrototype, 'value')?.set;
      if (setter) setter.call(control, next);
      else control.value = next;
      if (control.value !== next) return; // Some input types reject or sanitize text.
      const caret = start + text.length;
      if (control.selectionStart !== null) control.setSelectionRange(caret, caret);
      control.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
      if (control.value === next) this.lastControl = { value: next, end: caret, length: text.length };
    } else if (target.isContentEditable) {
      const current = this.getRange(target);
      const range = current?.cloneRange() ?? doc.createRange();
      if (!current) {
        range.selectNodeContents(target);
        range.collapse(false);
      }
      if (shouldReplace && previousEditable) range.selectNode(previousEditable.node);
      range.deleteContents();
      const node = doc.createTextNode(text);
      range.insertNode(node);
      range.setStartAfter(node);
      range.collapse(true);
      const selection = doc.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
      target.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
      this.lastEditable = { node, text, caret: range.cloneRange() };
    } else {
      return;
    }
    this.options.onInsert?.(text);
  }

  async copyToClipboard(text: string): Promise<boolean> {
    const doc = this.target?.ownerDocument ?? document;
    try {
      const clipboard = doc.defaultView?.navigator.clipboard;
      if (clipboard) {
        await clipboard.writeText(text);
        return true;
      }
    } catch {
      // Fall back when clipboard access is blocked.
    }

    const active = doc.activeElement as HTMLElement | null;
    const selection = doc.getSelection();
    const saved = selection?.rangeCount ? selection.getRangeAt(0).cloneRange() : null;
    const control = this.control;
    const start = control?.selectionStart;
    const end = control?.selectionEnd;
    const textarea = doc.createElement('textarea');
    textarea.value = text;
    textarea.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
    doc.body.append(textarea);
    try {
      textarea.select();
      return doc.execCommand('copy');
    } catch {
      return false;
    } finally {
      textarea.remove();
      active?.focus({ preventScroll: true });
      if (control && start != null && end != null) control.setSelectionRange(start, end);
      if (saved) {
        selection?.removeAllRanges();
        selection?.addRange(saved);
      }
    }
  }

  destroy(): void {
    for (const event of ['input', 'pointerdown', 'keydown', 'compositionstart']) {
      this.target?.removeEventListener(event, this.reset);
    }
    this.resetComposition();
    this.target = null;
  }
}
