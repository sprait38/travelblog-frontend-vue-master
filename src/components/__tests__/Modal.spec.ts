import { mount, type VueWrapper } from '@vue/test-utils';
import { describe, it, expect, beforeEach } from 'vitest';
import Modal from '../Modal.vue';

describe('Modal', () => {
  let wrapper: VueWrapper<any>;

  beforeEach(() => {
    wrapper = mount(Modal, {
      props: { isOpen: false },
      global: {
        stubs: { teleport: true },
      },
    });
  });

  it('renders modal when isOpen is true', async () => {
    await wrapper.setProps({ isOpen: true });
    await wrapper.vm.$nextTick();
    const overlay = wrapper.find('[data-testid="modal-overlay"]');
    expect(overlay.exists()).toBe(true);
  });

  it('does not render modal when isOpen is false', () => {
    expect(wrapper.find('[data-testid="modal-overlay"]').exists()).toBe(false);
  });

  it('closes modal when overlay is clicked', async () => {
    await wrapper.setProps({ isOpen: true });
    await wrapper.vm.$nextTick();
    await wrapper.find('[data-testid="modal-overlay"]').trigger('click');
    expect(wrapper.emitted('close')).toBeTruthy();
  });

  it('closes modal when close button is clicked', async () => {
    await wrapper.setProps({ isOpen: true });
    await wrapper.vm.$nextTick();
    await wrapper.find('[data-testid="modal-close"]').trigger('click');
    expect(wrapper.emitted('close')).toBeTruthy();
  });

  it('closes modal when escape key is pressed', async () => {
    await wrapper.setProps({ isOpen: true });
    await wrapper.vm.$nextTick();
    const event = new KeyboardEvent('keydown', { key: 'Escape' });
    window.dispatchEvent(event);
    expect(wrapper.emitted('close')).toBeTruthy();
  });

  it('does not close modal when a different key is pressed', async () => {
    await wrapper.setProps({ isOpen: true });
    await wrapper.vm.$nextTick();
    const event = new KeyboardEvent('keydown', { key: 'Enter' });
    window.dispatchEvent(event);
    expect(wrapper.emitted('close')).toBeUndefined();
  });
});