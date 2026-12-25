<script setup lang="ts">
const { t } = useI18n();
const toast = useToast();
const { account, updateSettings } = useAccount();

const saving = ref(false);

const form = reactive<{
  spoilersOption: 0 | 1 | 2;
  patchNumsOption: 0 | 1 | 2;
  themeOption: 0 | 1 | 2;
}>({
  spoilersOption: account.value?.user.settings.spoilersOption ?? 0,
  patchNumsOption: account.value?.user.settings.patchNumsOption ?? 0,
  themeOption: account.value?.user.settings.themeOption ?? 0,
});

const systemPrefersDark = ref<boolean | null>(null);
let mediaQuery: MediaQueryList | null = null;

function handleSystemColorSchemeChange(event: MediaQueryListEvent) {
  systemPrefersDark.value = event.matches;
}

onMounted(() => {
  if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
    mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    systemPrefersDark.value = mediaQuery.matches;
    mediaQuery.addEventListener("change", handleSystemColorSchemeChange);
  }
});

onBeforeUnmount(() => {
  mediaQuery?.removeEventListener("change", handleSystemColorSchemeChange);
});

watch(
  () => account.value?.user.settings,
  (next) => {
    if (!next) return;
    form.spoilersOption = next.spoilersOption;
    form.patchNumsOption = next.patchNumsOption;
    form.themeOption = next.themeOption;
  },
);

const isDirty = computed(() => {
  const current = account.value?.user.settings;
  if (!current) return false;
  return (
    form.spoilersOption !== current.spoilersOption ||
    form.patchNumsOption !== current.patchNumsOption ||
    form.themeOption !== current.themeOption
  );
});

const spoilerItems = computed(() => [
  { label: t("settings.preferences.spoilers.option0"), value: 0 },
  { label: t("settings.preferences.spoilers.option1"), value: 1 },
  { label: t("settings.preferences.spoilers.option2"), value: 2 },
]);

const patchNumberItems = computed(() => [
  { label: t("settings.preferences.patchNumbers.option0"), value: 0 },
  { label: t("settings.preferences.patchNumbers.option1"), value: 1 },
  { label: t("settings.preferences.patchNumbers.option2"), value: 2 },
]);

const themeItems = computed(() => {
  const resolvedMode =
    systemPrefersDark.value === null
      ? null
      : systemPrefersDark.value
        ? t("settings.preferences.theme.darkShort")
        : t("settings.preferences.theme.lightShort");

  return [
    { label: t("settings.preferences.theme.option0"), value: 0 },
    { label: t("settings.preferences.theme.option1"), value: 1 },
    {
      label: resolvedMode
        ? t("settings.preferences.theme.option2WithResolved", { mode: resolvedMode })
        : t("settings.preferences.theme.option2"),
      value: 2,
    },
  ];
});

async function handleSave() {
  saving.value = true;
  try {
    await updateSettings({
      spoilersOption: form.spoilersOption,
      patchNumsOption: form.patchNumsOption,
      themeOption: form.themeOption,
    });
    toast.add({
      title: t("settings.messages.preferencesSaved"),
      icon: "i-fa-solid-circle-check",
      color: "success",
    });
  } catch (err) {
    const parsed = parseApiError(err, t("settings.messages.preferencesSaveError"));
    toast.add({
      title: t("settings.messages.preferencesSaveError"),
      description: parsed.message,
      icon: "i-fa-solid-circle-exclamation",
      color: "error",
    });
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <UCard>
    <template #header>
      <div>
        <h2 class="text-base font-semibold text-highlighted">
          {{ t("settings.preferences.heading") }}
        </h2>
        <p class="text-xs text-muted mt-0.5">
          {{ t("settings.preferences.description") }}
        </p>
      </div>
    </template>

    <form class="space-y-8" @submit.prevent="handleSave">
      <UFormField
        :label="t('settings.preferences.spoilers.label')"
        :description="t('settings.preferences.spoilers.hint')"
      >
        <URadioGroup
          v-model="form.spoilersOption"
          :items="spoilerItems"
          variant="card"
          color="primary"
        />
      </UFormField>

      <UFormField
        :label="t('settings.preferences.patchNumbers.label')"
        :description="t('settings.preferences.patchNumbers.hint')"
      >
        <URadioGroup
          v-model="form.patchNumsOption"
          :items="patchNumberItems"
          variant="card"
          color="primary"
        />
      </UFormField>

      <UFormField
        :label="t('settings.preferences.theme.label')"
        :description="t('settings.preferences.theme.hint')"
      >
        <URadioGroup
          v-model="form.themeOption"
          :items="themeItems"
          variant="card"
          orientation="horizontal"
          color="primary"
        />
      </UFormField>

      <div class="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-default">
        <span v-if="isDirty" class="text-xs text-warning font-medium">
          {{ t("settings.preferences.unsavedChanges") }}
        </span>
        <span v-else />

        <UButton
          type="submit"
          icon="i-fa-solid-floppy-disk"
          color="primary"
          :loading="saving"
          :disabled="!isDirty"
        >
          {{ saving ? t("settings.preferences.saving") : t("settings.preferences.save") }}
        </UButton>
      </div>
    </form>
  </UCard>
</template>
