# Old Hangul Input

옛 한글 입력기 npm 라이브러리 - React, Vue, Vanilla JS에서 사용 가능

## 기능

- 모달, 새창, 인라인에서 옛한글 입력 지원
- 초성+중성+종성 조합 기능
- 현대 한글 완성형과 옛한글 조합형 지원 (한글 자모 확장-A/B 포함)
- 자음, 모음, 단어 클릭 시 자동 입력
- 복사/붙여넣기 지원

## 설치

```bash
npm install old-hangul-input
```

## 사용법

### Vanilla JavaScript / TypeScript

```javascript
import { OldHangulInput } from 'old-hangul-input';

// 모달로 열기
const input = new OldHangulInput({
  mode: 'modal',
  target: '#my-input',
});

// 새창으로 열기
const input = new OldHangulInput({
  mode: 'popup',
  target: '#my-input',
});

// 인라인으로 표시
const input = new OldHangulInput({
  mode: 'inline',
  target: '#my-input',
  container: '#input-container',
});
```

### React

#### 인라인 모드 (항상 표시)

```jsx
import { useEffect, useRef, useState } from 'react';
import { OldHangulInput } from 'old-hangul-input';

function MyComponent() {
  const inputRef = useRef(null);
  const containerRef = useRef(null);
  const keyboardRef = useRef(null);

  useEffect(() => {
    if (inputRef.current && containerRef.current) {
      keyboardRef.current = new OldHangulInput({
        mode: 'inline',
        target: inputRef.current,
        container: containerRef.current,
        onInsert: (text) => {
          console.log('입력됨:', text);
        },
      });
    }

    return () => {
      keyboardRef.current?.destroy();
    };
  }, []);

  return (
    <div>
      <input ref={inputRef} type="text" placeholder="옛한글을 입력하세요" />
      <div ref={containerRef}></div>
    </div>
  );
}
```

#### 모달 모드 (버튼 클릭 시 열기)

**기본 사용법 (외부 input에 입력):**

```jsx
'use client';

import { useEffect, useRef, useState } from 'react';
import { OldHangulInput } from 'old-hangul-input';

export default function Home() {
  const inputRef = useRef<HTMLInputElement>(null);
  const keyboardRef = useRef<OldHangulInput | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (inputRef.current) {
      keyboardRef.current = new OldHangulInput({
        mode: 'modal',
        target: inputRef.current,
        onInsert: (text) => {
          console.log('입력됨:', text);
        },
      });
    }

    return () => {
      keyboardRef.current?.destroy();
    };
  }, []);

  const handleOpen = () => {
    keyboardRef.current?.open();
    setIsOpen(true);
  };

  const handleClose = () => {
    keyboardRef.current?.close();
    setIsOpen(false);
  };

  return (
    <div>
      <input ref={inputRef} type="text" placeholder="옛한글을 입력하세요" />
      <button onClick={handleOpen}>옛한글 입력기 열기</button>
      {isOpen && <button onClick={handleClose}>닫기</button>}
    </div>
  );
}
```

**모달 내부 입력창 사용 (target 없이):**

```jsx
'use client';

import { useEffect, useRef } from 'react';
import { OldHangulInput } from 'old-hangul-input';

export default function Home() {
  const keyboardRef = useRef<OldHangulInput | null>(null);

  useEffect(() => {
    // target을 지정하지 않으면 모달 내부 입력창에 직접 입력됨
    keyboardRef.current = new OldHangulInput({
      mode: 'modal',
      // target 없음 - 모달 내부 입력창 사용
    });

    return () => {
      keyboardRef.current?.destroy();
    };
  }, []);

  const handleOpen = () => {
    keyboardRef.current?.open();
  };

  return (
    <div>
      <button onClick={handleOpen}>옛한글 입력기 열기</button>
    </div>
  );
}
```

**모달 커스터마이징:**

```jsx
'use client';

import { useEffect, useRef } from 'react';
import { OldHangulInput } from 'old-hangul-input';

export default function Home() {
  const keyboardRef = useRef<OldHangulInput | null>(null);

  useEffect(() => {
    keyboardRef.current = new OldHangulInput({
      mode: 'modal',
      modal: {
        // 색상
        backgroundColor: '#f5f5f5',
        overlayColor: 'rgba(0, 0, 0, 0.7)',
        textColor: '#333',
        borderColor: '#ccc',
        buttonColor: '#4CAF50',
        buttonHoverColor: '#45a049',

        // 닫기 버튼
        closeButtonPosition: 'top-left', // 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'
        closeButtonSize: '40px',
        closeButtonColor: '#ff0000',

        // 크기
        width: '90vw',
        maxWidth: '1000px',
        height: '80vh',
        maxHeight: '600px',

        // 글자 크기
        fontSize: '18px',
        titleFontSize: '20px',
        buttonFontSize: '16px',
        inputFontSize: '18px',

        // 기타
        borderRadius: '12px',
        padding: '24px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
      },
    });

    return () => {
      keyboardRef.current?.destroy();
    };
  }, []);

  const handleOpen = () => {
    keyboardRef.current?.open();
  };

  return (
    <div>
      <button onClick={handleOpen}>옛한글 입력기 열기</button>
    </div>
  );
}
```

### Vue

```vue
<template>
  <div>
    <input ref="inputRef" />
    <div ref="containerRef"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import { OldHangulInput } from 'old-hangul-input';

const inputRef = ref(null);
const containerRef = ref(null);
let keyboard = null;

onMounted(() => {
  if (inputRef.value && containerRef.value) {
    keyboard = new OldHangulInput({
      mode: 'inline',
      target: inputRef.value,
      container: containerRef.value,
    });
  }
});

onUnmounted(() => {
  keyboard?.destroy();
});
</script>
```

## 폰트 설정

옛한글 입력기가 올바르게 표시되도록 다음 폰트를 사용하시기 바랍니다:

```css
font-family: 'Pretendard', 'YetHangul', '맑은고딕', '나눔고딕', '돋움', dotum, '새굴림', sans-serif;
```

라이브러리는 자동으로 위 폰트 스택을 적용하지만, 프로젝트 전체에서 옛한글을 표시하려면 전역 스타일에 위 폰트 설정을 추가하는 것을 권장합니다.

## API

### OldHangulInput(options)

옛한글 입력기 인스턴스를 생성합니다.

#### options

- `mode: 'modal' | 'popup' | 'inline'` - 입력기 모드
- `target?: string | HTMLElement` - 입력 대상 요소 (선택자 또는 DOM 요소). 모달 모드에서 지정하지 않으면 모달 내부 입력창에 입력됨
- `container?: string | HTMLElement` - 인라인 모드일 때 패널이 표시될 컨테이너
- `onInsert?: (text: string) => void` - 텍스트가 삽입될 때 호출되는 콜백
- `onCopy?: (text: string) => void` - 텍스트가 복사될 때 호출되는 콜백
- `modal?: ModalCustomizationOptions` - 모달 커스터마이징 옵션 (modal 모드일 때만 적용)

#### ModalCustomizationOptions

모달 모드에서 사용 가능한 커스터마이징 옵션:

- **색상**

  - `backgroundColor?: string` - 모달 배경색 (기본: `#fff`)
  - `overlayColor?: string` - 오버레이 배경색 (기본: `rgba(0, 0, 0, 0.5)`)
  - `textColor?: string` - 텍스트 색상 (기본: `#1a1a1a`)
  - `borderColor?: string` - 테두리 색상 (기본: `#ddd`)
  - `buttonColor?: string` - 버튼 배경색 (기본: `#fff`)
  - `buttonHoverColor?: string` - 버튼 hover 색상 (기본: `#f0f0f0`)

- **닫기 버튼**

  - `closeButtonPosition?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'` - 닫기 버튼 위치 (기본: `'top-right'`)
  - `closeButtonSize?: string` - 닫기 버튼 크기 (기본: `'30px'`)
  - `closeButtonColor?: string` - 닫기 버튼 색상 (기본: `#999`)

- **크기**

  - `width?: string` - 모달 너비 (기본: `'95vw'`)
  - `maxWidth?: string` - 최대 너비 (기본: `'1200px'`)
  - `height?: string` - 모달 높이
  - `maxHeight?: string` - 최대 높이 (기본: `'90vh'`)

- **글자 크기**

  - `fontSize?: string` - 기본 글자 크기 (기본: `'16px'`)
  - `titleFontSize?: string` - 섹션 제목 글자 크기 (기본: `'16px'`)
  - `buttonFontSize?: string` - 버튼 글자 크기 (기본: `'14px'`)
  - `inputFontSize?: string` - 입력창 글자 크기 (기본: `'16px'`)

- **기타**
  - `borderRadius?: string` - 모서리 둥글기 (기본: `'8px'`)
  - `padding?: string` - 패딩 (기본: `'20px'`)
  - `boxShadow?: string` - 그림자

#### 메서드

- `open()` - 모달/팝업 모드에서 입력기를 엽니다
- `close()` - 모달/팝업 모드에서 입력기를 닫습니다
- `destroy()` - 입력기 인스턴스를 제거합니다

## 조합 방식

1. 초성 → 중성 → 종성 순으로 누르면 한 음절을 조합합니다.
2. 현대 한글은 `한`처럼 완성형으로, 아래아나 확장 자모가 들어간 옛한글은 `ᄒᆞᆫ`처럼 조합형으로 입력합니다.
3. 새 초성, 단어 선택, 커서 이동 후에는 이전 음절을 덮어쓰지 않습니다. 버튼은 마우스, 터치 또는 Enter/Space로 누를 수 있습니다.

입력기 UI 없이 조합 함수만 사용할 수도 있습니다. 브라우저 DOM은 필요하지 않습니다.

```ts
import { composeHangul } from 'old-hangul-input';

composeHangul('ㅎ', 'ㅏ', 'ㄴ'); // '한'
composeHangul('ㅎ', 'ㆍ', 'ㄴ'); // 'ᄒᆞᆫ'
```

## 개발

```bash
# 의존성 설치
npm install

# 빌드
npm run build

# 테스트
npm test

# Chromium 브라우저 테스트 (최초 1회 브라우저 설치)
npx playwright-core install chromium --only-shell
npm run test:browser

# 개발 모드 (파일 변경 감지)
npm run dev

# 예제 실행
npm run serve
```

## npm 배포

```bash
# 빌드
npm run build

# npm 로그인 (처음만)
npm login

# 배포
npm publish
```

## 라이선스

Copyright (c) Padolabs. All rights reserved.
