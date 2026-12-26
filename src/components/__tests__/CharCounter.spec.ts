import { mount } from '@vue/test-utils';
import CharCounter from '../CharCounter.vue';
import { describe, it, expect } from 'vitest';

describe('CharCounter', () => {
  it('renders current and max counts', () => {
    const wrapper = mount(CharCounter, {
      props: { current: 10, max: 200 },
    });
    expect(wrapper.text()).toContain('10 / 200');
  });

  it('updates when props change', async () => {
    const wrapper = mount(CharCounter, {
      props: { current: 10, max: 200 },
    });
    await wrapper.setProps({ current: 150 });
    expect(wrapper.text()).toContain('150 / 200');
  });
});