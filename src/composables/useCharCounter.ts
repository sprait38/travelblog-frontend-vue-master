import { ref, watch, computed, type Ref } from 'vue';

export function useCharCounter(value: Ref<string>, maxLength: number) {
  const remaining = ref(maxLength - value.value.length);
  const isOverLimit = computed(() => remaining.value < 0);
  const isValid = computed(() => !isOverLimit.value);

  const trimToLimit = () => {
    if (value.value.length > maxLength) {
      value.value = value.value.slice(0, maxLength);
    }
  };

  watch(value, (newVal) => {
    remaining.value = maxLength - newVal.length;
  }, { immediate: true });

  return { remaining, isOverLimit, isValid, trimToLimit };
}