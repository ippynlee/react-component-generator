# TDD (Test-Driven Development)

React Component Generator 프로젝트의 TDD 규칙 및 실행 가이드입니다.

**⚠️ 이 규칙은 Rigid — 상황에 맞게 변형하지 마라.**

---

## 적용 기준

### TDD를 반드시 적용해야 하는 대상

- **비즈니스 로직:** 결과의 정확성이 중요한 부분 (계산, 유효성 검사, 상태 전환)
- **API/함수:** 외부 서비스 호출, 데이터 변환, 유틸리티 함수
- **Hook (React):** 상태 관리, 부수 효과 제어, 데이터 페칭 로직
- **버그 수정:** 버그를 재현하는 테스트 먼저 작성, 수정 후 통과 확인
- **엣지 케이스 처리:** null/undefined, 빈 배열, 음수 등 경계값

### TDD가 불필요한 대상

- **타입 정의:** 타입 안전성은 TypeScript 컴파일러가 담당
- **설정 파일:** vite.config.ts, eslint.config.mjs, tsconfig.json 등
- **순수 UI 컴포넌트:** 시각적 결과만 중요하고 로직이 없는 경우 (예: 아이콘, 래퍼)
- **CSS/스타일:** 스타일시트 자체 (단, 스타일 제어 로직이 있으면 테스트)

---

## RED-GREEN-REFACTOR 사이클

### RED: 실패하는 테스트 작성

**규칙:**
- **하나의 동작 = 하나의 테스트.** 여러 동작을 한 테스트에 섞지 마라.
- **반드시 실행해서 실패를 확인하라.** (눈으로 확인, 터미널 출력 확인)
- **실패 이유가 "기능 미구현"이어야 한다.** 타입 에러, import 누락 같은 신택스 에러로 실패하면 안 됨.
- 테스트를 작성했으면 `bun test` 실행해서 빨간색 실패 확인.

예:
```javascript
// ❌ 나쁜 예: 여러 동작을 한 테스트에 포함
it('input을 받아 유효성 검사하고 에러 메시지를 표시해야 한다', () => {
  // 입력 → 검사 → 메시지 표시 (셋을 동시에 테스트)
});

// ✅ 좋은 예: 하나의 동작만 테스트
it('입력값이 비어있으면 에러를 반환해야 한다', () => {
  expect(validate('')).toEqual({ valid: false, error: 'Required' });
});
```

### GREEN: 최소한의 코드만 작성

**규칙:**
- **YAGNI (You Aren't Gonna Need It).** 테스트를 통과하는 최소한의 코드만 작성.
- **신규 테스트 + 기존 테스트 모두 통과하는지 확인.** 한 테스트를 통과하려고 다른 테스트를 깨뜨리면 안 됨.

예:
```javascript
// ❌ 나쁜 예: 미래를 대비한 과도한 구현
const validate = (value) => {
  if (typeof value !== 'string') throw new TypeError('Must be string');
  if (value.trim().length === 0) return { valid: false, error: 'Required' };
  if (value.length > 100) return { valid: false, error: 'Too long' };
  // ... 10줄 더
};

// ✅ 좋은 예: 테스트를 통과하는 최소 코드
const validate = (value) => {
  if (!value) return { valid: false, error: 'Required' };
  return { valid: true };
};
```

### REFACTOR: 중복 제거 & 명확성 개선

**규칙:**
- **Green을 유지하면서만 변경.** 리팩토링 중 테스트가 깨지면 즉시 롤백.
- **새로운 동작을 추가하지 마라.** 리팩토링 단계에서 새 기능이 떠오르면 RED 단계로 돌아가라.
- 중복 코드 제거, 변수/함수 이름 명확화, 헬퍼 함수 추출.

### 반복

리팩토링이 끝나면 **다음 동작에 대한 RED로 돌아가라.**

```
[1] RED (test1 작성, 실패 확인)
    ↓
[2] GREEN (code1 최소 작성, 통과 확인)
    ↓
[3] REFACTOR (code1 정리, green 유지)
    ↓
[4] RED (test2 작성, 실패 확인) ← 다시 RED로
    ↓ [계속...]
```

---

## 삭제 강제 규칙

**테스트 전에 작성된 프로덕션 코드는 삭제 후 RED부터 재시작하라.**

상황: 구현을 먼저 했다 / 프로토타입을 만들었다 / 참고용으로 코드를 남겼다

이유:
- 테스트 없이 작성한 코드는 숨겨진 버그를 가짐.
- TDD 사이클을 건너뛴 코드는 나중에 리팩토링할 때 테스트가 깨질 확률 높음.
- "참고용"은 그대로 방치되어 기술 부채가 됨.

---

## 변명 차단표

| 변명 | 반론 |
|------|------|
| "너무 단순해서 테스트 불필요" | 단순할수록 테스트는 쉽고 빠름. 5줄짜리 함수도 테스트하는 게 맞음. |
| "나중에 테스트를 추가하겠다" | "나중"은 온다 해도 우선순위가 밀려서 영구적으로 미루어짐. RED부터 시작하는 게 빠름. |
| "시간이 없다" | TDD가 더 빠름. 버그 수정/리팩토링 시간 절약이 크며, 초반 RED-GREEN 비용은 작음. |
| "삭제하면 시간 낭비" | 이미 작성한 구현 코드는 sunk cost. 새로 쓰는 게 더 깔끔하고 테스트 가능. |
| "프로토타입이다" | 프로토타입도 프로덕션 코드가 될 수 있음. TDD로 만들지 않으면 나중에 큰 비용 발생. |

---

## 실행 가이드

### 전체 테스트 실행

```bash
# 단일 실행 (CI/CD용)
bun test

# Watch 모드 (개발 중)
bun run test:watch
```

테스트는 src/, server/ 디렉토리에서 모든 `*.test.ts`, `*.test.tsx` 파일을 발견하고 실행합니다.

## 테스트 파일 위치 및 네이밍

```
src/
├── components/
│   ├── Button.tsx
│   ├── Button.test.tsx          # 같은 디렉토리에 배치
│   ├── Form.tsx
│   └── Form.test.tsx
├── hooks/
│   ├── useComponentGenerator.ts
│   └── useComponentGenerator.test.ts
└── ...

server/
├── generator.ts
├── generator.test.ts            # 같은 디렉토리에 배치
├── fallback.ts
└── fallback.test.ts
```

**규칙:** `[파일명].test.ts(x)` 형식. 테스트는 구현 파일과 같은 디렉토리에 위치합니다.

## Frontend: React 컴포넌트 테스트

### 1단계: 테스트 작성 (Red)

```typescript
// src/components/PromptInput.test.tsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PromptInput } from './PromptInput';

describe('PromptInput', () => {
  it('입력 필드에 텍스트를 입력할 수 있어야 한다', async () => {
    const handleGenerate = vitest.fn();
    render(<PromptInput onGenerate={handleGenerate} isLoading={false} />);

    const input = screen.getByPlaceholderText('프롬프트를 입력하세요...');
    await userEvent.type(input, '버튼 컴포넌트');

    expect(input).toHaveValue('버튼 컴포넌트');
  });

  it('버튼 클릭 시 onGenerate 콜백을 호출해야 한다', async () => {
    const handleGenerate = vitest.fn();
    render(<PromptInput onGenerate={handleGenerate} isLoading={false} />);

    const input = screen.getByPlaceholderText('프롬프트를 입력하세요...');
    await userEvent.type(input, '테스트');

    const button = screen.getByRole('button', { name: /생성/i });
    await userEvent.click(button);

    expect(handleGenerate).toHaveBeenCalledWith('테스트');
  });

  it('로딩 중일 때 버튼이 비활성화되어야 한다', () => {
    render(<PromptInput onGenerate={() => {}} isLoading={true} />);

    const button = screen.getByRole('button', { name: /생성/i });
    expect(button).toBeDisabled();
  });
});
```

### 2단계: 컴포넌트 구현 (Green)

```typescript
// src/components/PromptInput.tsx
import { useState } from 'react';

export const PromptInput = ({ onGenerate, isLoading }) => {
  const [prompt, setPrompt] = useState('');

  const handleSubmit = () => {
    if (prompt.trim()) {
      onGenerate(prompt);
      setPrompt('');
    }
  };

  return (
    <div className="prompt-input">
      <input
        type="text"
        placeholder="프롬프트를 입력하세요..."
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
      />
      <button onClick={handleSubmit} disabled={isLoading}>
        {isLoading ? '생성 중...' : '생성'}
      </button>
    </div>
  );
};
```

### 3단계: 리팩토링 (Refactor)

불필요한 상태 끌어올리기, 타입 추가, 스타일 개선 등을 수행합니다. **테스트는 여전히 통과해야 합니다.**

## Backend: 함수 및 유틸리티 테스트

### 1단계: 테스트 작성 (Red)

```typescript
// server/generator.test.ts
import { describe, it, expect } from 'vitest';
import { stripCodeFences, ensureRenderCall } from './generator';

describe('stripCodeFences', () => {
  it('마크다운 펜스를 제거해야 한다', () => {
    const input = '```javascript\nconst x = 1;\n```';
    const result = stripCodeFences(input);
    expect(result).toBe('const x = 1;');
  });

  it('펜스가 없는 코드는 그대로 반환해야 한다', () => {
    const input = 'const x = 1;';
    const result = stripCodeFences(input);
    expect(result).toBe('const x = 1;');
  });
});

describe('ensureRenderCall', () => {
  it('render 호출이 없으면 추가해야 한다', () => {
    const code = 'const Button = () => <button>Click</button>;';
    const result = ensureRenderCall(code);
    expect(result).toContain('render(<Button />)');
  });

  it('render 호출이 있으면 그대로 둬야 한다', () => {
    const code = 'const Button = () => <button>Click</button>;\nrender(<Button />);';
    const result = ensureRenderCall(code);
    expect(result).toContain('render(<Button />)');
  });
});
```

### 2단계: 유틸리티 구현 (Green)

```typescript
// server/generator.ts
export const stripCodeFences = (code: string): string => {
  return code
    .replace(/^```[\w]*\n?/, '')
    .replace(/\n?```$/, '');
};

export const ensureRenderCall = (code: string): string => {
  if (code.includes('render(')) {
    return code;
  }
  // 컴포넌트명 추출 (간단한 버전)
  const match = code.match(/^const\s+(\w+)\s*=/m);
  if (match) {
    return code + `\n\nrender(<${match[1]} />);`;
  }
  return code;
};
```

### 3단계: 리팩토링 (Refactor)

엣지 케이스 처리, 성능 최적화 등을 수행합니다. **모든 테스트는 여전히 통과해야 합니다.**

## Hook 테스트

```typescript
// src/hooks/useComponentGenerator.test.ts
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { useComponentGenerator } from './useComponentGenerator';

describe('useComponentGenerator', () => {
  beforeEach(() => {
    global.fetch = vi.fn();
  });

  it('초기 상태를 반환해야 한다', () => {
    const { result } = renderHook(() => useComponentGenerator());

    expect(result.current.components).toEqual([]);
    expect(result.current.isLoading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it('generate 호출 후 컴포넌트를 추가해야 한다', async () => {
    global.fetch = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ code: 'const Button = () => <button />;' }),
    });

    const { result } = renderHook(() => useComponentGenerator());

    result.current.generate('버튼', '', 'anthropic');

    await waitFor(() => {
      expect(result.current.components).toHaveLength(1);
    });
  });
});
```

## 통합 테스트 (Optional)

전체 플로우를 테스트하려면:

```typescript
// src/App.test.tsx
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

describe('App 통합 테스트', () => {
  beforeEach(() => {
    global.fetch = vi.fn();
  });

  it('프롬프트 입력 후 컴포넌트가 생성되어야 한다', async () => {
    global.fetch = vi.fn()
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ envKeys: { anthropic: false, google: false } }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ code: 'const Button = () => <button>Test</button>;\nrender(<Button />);' }),
      });

    render(<App />);

    const input = screen.getByPlaceholderText(/프롬프트/i);
    await userEvent.type(input, '버튼');

    const button = screen.getByRole('button', { name: /생성/i });
    await userEvent.click(button);

    // 컴포넌트가 생성되었는지 확인
    await waitFor(() => {
      expect(screen.queryByText(/Test/i)).toBeInTheDocument();
    });
  });
});
```

## Mock & Stub 전략

### API Mock (fetch)

```typescript
import { vi } from 'vitest';

// 성공
global.fetch = vi.fn().mockResolvedValueOnce({
  ok: true,
  json: () => Promise.resolve({ code: '...' }),
});

// 실패
global.fetch = vi.fn().mockResolvedValueOnce({
  ok: false,
  status: 401,
});

// 네트워크 오류
global.fetch = vi.fn().mockRejectedValueOnce(new Error('Network error'));
```

### 함수 Mock

```typescript
import { vi } from 'vitest';

const mockCallback = vi.fn();
render(<Component onClick={mockCallback} />);

expect(mockCallback).toHaveBeenCalledTimes(1);
expect(mockCallback).toHaveBeenCalledWith(expectedArg);
```

## 커버리지 확인 (선택)

```bash
# HTML 리포트 생성
bun test -- --coverage
```

vite.config.ts에서 커버리지 설정을 추가할 수 있습니다 (선택사항).

## TDD 체크리스트

작성 전에 확인하세요:

- [ ] 테스트 파일명이 `*.test.ts(x)` 형식인가?
- [ ] describe + it 구조를 사용했는가?
- [ ] 각 테스트는 하나의 동작만 검증하는가?
- [ ] Mock/Stub을 올바르게 설정했는가? (특히 fetch, 콜백)
- [ ] 비동기 테스트에서 waitFor를 사용했는가?
- [ ] 테스트가 격리되어 있는가? (한 테스트가 다른 테스트에 영향을 주지 않음)
- [ ] `bun test` 실행 시 모든 테스트가 통과하는가?

## 참고 자료

- **Vitest 문서:** https://vitest.dev/
- **@testing-library/react:** https://testing-library.com/react
- **@testing-library/user-event:** https://testing-library.com/user-event

