<script setup lang="ts">
import type { AccordionItem } from "@nuxt/ui";
import { SITE_LINKS } from "../../shared/data/news";

const { t } = useI18n();
const { loggedIn } = useAccount();

const billingCycle = ref<"monthly" | "yearly">("yearly");

const freeFeatures = computed(() => [
  t("pricing.free.feature1"),
  t("pricing.free.feature2"),
  t("pricing.free.feature3"),
  t("pricing.free.feature4"),
]);

const supporterFeatures = computed(() => [
  t("pricing.supporter.feature1"),
  t("pricing.supporter.feature2"),
  t("pricing.supporter.feature3"),
  t("pricing.supporter.feature4"),
  t("pricing.supporter.feature5"),
]);

const faqItems = computed<AccordionItem[]>(() => [
  {
    label: t("pricing.faq.q1"),
    content: t("pricing.faq.a1"),
  },
  {
    label: t("pricing.faq.q2"),
    content: t("pricing.faq.a2"),
  },
  {
    label: t("pricing.faq.q3"),
    content: t("pricing.faq.a3"),
  },
]);

useSeoMeta({
  title: () => t("pricing.title"),
  description: () => t("pricing.description"),
});
</script>

<template>
  <UContainer class="py-6 sm:py-10 max-w-4xl space-y-8">
    <AppPageHeader
      :title="t('pricing.title')"
      :description="t('pricing.description')"
    />

    <!-- Preview notice banner -->
    <UAlert
      color="primary"
      variant="subtle"
      icon="i-fa-solid-sparkles"
      :title="t('pricing.previewNoticeTitle')"
      :description="t('pricing.previewNoticeDescription')"
      :actions="[
        {
          label: t('footer.donate'),
          to: SITE_LINKS.kofi,
          target: '_blank',
          external: true,
          icon: 'i-fa-solid-heart',
          color: 'primary',
          variant: 'soft',
          size: 'xs',
        },
      ]"
    />

    <!-- Billing cadence toggle -->
    <div class="flex flex-col items-center gap-2">
      <div
        role="group"
        :aria-label="t('pricing.billingToggleLabel')"
        class="inline-flex items-center gap-1 rounded-full border border-default bg-elevated p-1"
      >
        <UButton
          :color="billingCycle === 'monthly' ? 'primary' : 'neutral'"
          :variant="billingCycle === 'monthly' ? 'solid' : 'ghost'"
          size="sm"
          class="rounded-full"
          :aria-pressed="billingCycle === 'monthly'"
          @click="billingCycle = 'monthly'"
        >
          {{ t("pricing.monthly") }}
        </UButton>
        <UButton
          :color="billingCycle === 'yearly' ? 'primary' : 'neutral'"
          :variant="billingCycle === 'yearly' ? 'solid' : 'ghost'"
          size="sm"
          class="rounded-full"
          :aria-pressed="billingCycle === 'yearly'"
          @click="billingCycle = 'yearly'"
        >
          <span>{{ t("pricing.yearly") }}</span>
          <UBadge
            :color="billingCycle === 'yearly' ? 'neutral' : 'primary'"
            :variant="billingCycle === 'yearly' ? 'solid' : 'subtle'"
            size="xs"
            class="ml-1.5 rounded-full"
          >
            {{ t("pricing.twoMonthsFree") }}
          </UBadge>
        </UButton>
      </div>
    </div>

    <!-- Tier comparison cards -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
      <!-- Free tier -->
      <UCard variant="outline" class="flex flex-col" :ui="{ body: 'flex-1 flex flex-col justify-between gap-6' }">
        <div class="space-y-5">
          <div class="space-y-1.5">
            <h2 class="text-xl font-bold text-highlighted">
              {{ t("pricing.free.name") }}
            </h2>
            <p class="text-sm text-toned">
              {{ t("pricing.free.tagline") }}
            </p>
          </div>

          <div class="flex items-baseline gap-1.5">
            <span class="font-display text-4xl font-bold tracking-tight text-highlighted tabular-nums">
              {{ t("pricing.free.price") }}
            </span>
            <span class="text-sm text-muted">
              {{ t("pricing.free.cadence") }}
            </span>
          </div>

          <ul class="space-y-2.5 text-sm text-toned pt-2 border-t border-default/60">
            <li v-for="(item, idx) in freeFeatures" :key="idx" class="flex items-start gap-2.5">
              <UIcon name="i-fa-solid-check" class="size-4 text-primary shrink-0 mt-0.5" />
              <span>{{ item }}</span>
            </li>
          </ul>
        </div>

        <div class="pt-2">
          <UButton
            v-if="loggedIn"
            to="/"
            color="neutral"
            variant="outline"
            block
          >
            {{ t("pricing.free.ctaSignedIn") }}
          </UButton>
          <AppSignInButton v-else size="md" align="center" />
        </div>
      </UCard>

      <!-- Supporter tier -->
      <UCard
        variant="outline"
        class="xt-card-glow ring-1 ring-primary/40 flex flex-col"
        :ui="{ body: 'flex-1 flex flex-col justify-between gap-6' }"
      >
        <div class="space-y-5">
          <div class="flex items-start justify-between gap-3">
            <div class="space-y-1.5">
              <h2 class="text-xl font-bold text-highlighted">
                {{ t("pricing.supporter.name") }}
              </h2>
              <p class="text-sm text-toned">
                {{ t("pricing.supporter.tagline") }}
              </p>
            </div>
            <UBadge color="primary" variant="soft" size="sm" icon="i-fa-solid-heart" class="shrink-0">
              {{ t("pricing.supporter.badge") }}
            </UBadge>
          </div>

          <div class="space-y-1">
            <div class="flex items-baseline gap-1.5">
              <span class="font-display text-4xl font-bold tracking-tight text-highlighted tabular-nums">
                {{ billingCycle === "yearly" ? t("pricing.supporter.priceYearly") : t("pricing.supporter.priceMonthly") }}
              </span>
              <span class="text-sm text-muted">
                {{ billingCycle === "yearly" ? t("pricing.perYear") : t("pricing.perMonth") }}
              </span>
            </div>
            <p class="text-xs text-primary font-medium min-h-4">
              <template v-if="billingCycle === 'yearly'">
                {{ t("pricing.supporter.yearlyBreakdown") }}
              </template>
              <template v-else>
                {{ t("pricing.supporter.monthlyHint") }}
              </template>
            </p>
          </div>

          <ul class="space-y-2.5 text-sm text-toned pt-2 border-t border-default/60">
            <li v-for="(item, idx) in supporterFeatures" :key="idx" class="flex items-start gap-2.5">
              <UIcon name="i-fa-solid-check" class="size-4 text-primary shrink-0 mt-0.5" />
              <span>{{ item }}</span>
            </li>
          </ul>
        </div>

        <div class="space-y-2 pt-2">
          <UButton
            color="primary"
            variant="solid"
            icon="i-fa-solid-heart"
            block
            disabled
          >
            {{ t("pricing.supporter.ctaComingSoon") }}
          </UButton>
          <p class="text-center text-xs text-muted">
            {{ t("pricing.supporter.placeholderNote") }}
          </p>
        </div>
      </UCard>
    </div>

    <!-- FAQ -->
    <section class="space-y-3 pt-4">
      <h2 class="text-lg font-semibold text-highlighted">
        {{ t("pricing.faq.heading") }}
      </h2>
      <UCard variant="outline">
        <UAccordion :items="faqItems" />
      </UCard>
    </section>
  </UContainer>
</template>
