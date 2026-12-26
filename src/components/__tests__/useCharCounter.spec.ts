import { ref } from 'vue';
import { useCharCounter } from '../../composables/useCharCounter';
import { describe, it, expect} from 'vitest';

describe('useCharCounter', () => {
  it('initializes remaining correctly', () => {
    const text = ref('hello');
    const { remaining, isValid } = useCharCounter(text, 10);
    expect(remaining.value).toBe(5);
    expect(isValid.value).toBe(true);
  });

  it('detects over limit', () => {
    const text = ref('hello world this is too long');
    const { remaining, isValid } = useCharCounter(text, 10);
    expect(remaining.value).toBe(-18);
    expect(isValid.value).toBe(false);
  });

  it('trims to limit when trimToLimit is called', () => {
    const text = ref('hello world');
    const { trimToLimit } = useCharCounter(text, 5);
    trimToLimit();
    expect(text.value).toBe('hello');
  });

  it('updates remaining when text changes', async () => {
    const text = ref('hi');
    const { remaining } = useCharCounter(text, 10);
    expect(remaining.value).toBe(8);
    text.value = 'hello';
    await new Promise(resolve => setTimeout(resolve));
    expect(remaining.value).toBe(5);
  });
});