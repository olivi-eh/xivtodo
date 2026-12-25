<script setup lang="ts">
import { SITE_LINKS } from "../../shared/data/news";

const { t } = useI18n();

useSeoMeta({
  title: () => t("privacy.title"),
  description: () => t("privacy.description"),
});
</script>

<template>
  <UContainer class="py-6 sm:py-8 max-w-4xl">
    <AppPageHeader :title="t('privacy.title')" :description="t('privacy.lastUpdated')" />

    <div class="mt-6 space-y-5 text-sm text-toned leading-relaxed" lang="en">
      <UCard>
        <div class="space-y-4">
          <p>
            XIV ToDo respects your privacy and collects only the minimum data needed to run the
            application. This policy explains what information is stored when you use XIV ToDo,
            how it is protected, and how you can manage or remove it.
          </p>
          <p>
            If you have questions about this policy or want to request access to or deletion of
            your data, please reach out through our
            <a
              :href="SITE_LINKS.contact"
              target="_blank"
              rel="noopener noreferrer"
              class="text-primary underline underline-offset-2"
            >contact form</a>
            or on
            <a
              :href="SITE_LINKS.discord"
              target="_blank"
              rel="noopener noreferrer"
              class="text-primary underline underline-offset-2"
            >Discord</a>.
          </p>
        </div>
      </UCard>

      <UCard>
        <h2 class="text-lg font-semibold text-highlighted mb-3">
          Information we collect
        </h2>
        <ul class="list-disc pl-5 space-y-2">
          <li>
            <strong class="text-highlighted">Sign-in account details:</strong> When you sign in
            with Discord (or another linked OAuth provider), we store your provider user ID,
            username, and display name so we can recognize your account across devices. We do not
            request your email address or access your messages or servers.
          </li>
          <li>
            <strong class="text-highlighted">Character and progression data:</strong> When you add
            a Final Fantasy XIV character, we store its Lodestone ID and publicly visible Lodestone
            profile data (name, world, job levels, mounts, minions, and public achievements), along
            with your checklist items, manual encounter overrides, and display preferences.
          </li>
          <li>
            <strong class="text-highlighted">Session metadata:</strong> Each signed-in device
            creates a hashed session record containing a general browser/OS label, last-used
            timestamp, and expiration date so you can review and revoke active sessions in
            <NuxtLink to="/settings?tab=account" class="text-primary underline underline-offset-2">Settings</NuxtLink>.
          </li>
          <li>
            <strong class="text-highlighted">Contact inquiries:</strong> If you contact us
            directly, we receive whatever details you choose to share in order to respond.
          </li>
        </ul>
      </UCard>

      <UCard>
        <h2 class="text-lg font-semibold text-highlighted mb-3">
          Infrastructure and third-party requests
        </h2>
        <div class="space-y-3">
          <p>
            XIV ToDo is hosted on <strong class="text-highlighted">Cloudflare Workers</strong> and
            stores application data in <strong class="text-highlighted">Cloudflare D1</strong>.
            Standard edge request logs and error traces are retained briefly to protect the service
            against abuse and diagnose reliability issues.
          </p>
          <p>
            Fonts and UI icons are self-hosted from XIV ToDo directly — we do not send your IP
            address to Google Fonts, advertising networks, or third-party ad trackers. Character
            portraits and avatars are loaded directly from Square Enix's official Lodestone CDN
            (<code class="text-xs font-mono text-highlighted">img2.finalfantasyxiv.com</code>).
          </p>
        </div>
      </UCard>

      <UCard>
        <h2 class="text-lg font-semibold text-highlighted mb-3">
          Cookies and browser storage
        </h2>
        <div class="space-y-3">
          <p>XIV ToDo uses only strictly necessary cookies to operate the site:</p>
          <ul class="list-disc pl-5 space-y-1.5">
            <li>
              <strong class="text-highlighted">Session cookie:</strong> An encrypted,
              <code class="text-xs font-mono text-highlighted">httpOnly</code>,
              <code class="text-xs font-mono text-highlighted">Secure</code>,
              <code class="text-xs font-mono text-highlighted">SameSite=Lax</code> cookie holding
              an opaque session identifier (90-day rolling expiration). It is never accessible to
              browser JavaScript and is cleared immediately when you sign out.
            </li>
            <li>
              <strong class="text-highlighted">Preference cookies:</strong> Lightweight cookies
              remembering your selected UI language (<code class="text-xs font-mono text-highlighted">xivtodo_locale</code>)
              and active character (<code class="text-xs font-mono text-highlighted">xivtodo_active_char</code>),
              plus your color-mode preference.
            </li>
          </ul>
          <p>
            We do not sell your personal information, serve advertisements, or enable analytics
            beacons without consent.
          </p>
        </div>
      </UCard>

      <UCard>
        <h2 class="text-lg font-semibold text-highlighted mb-3">
          Public character profiles
        </h2>
        <p>
          Public character pages (<code class="text-xs font-mono text-highlighted">/character/:id</code>)
          are strictly opt-in. A character page is only publicly accessible if its verified owner
          confirms ownership via a Lodestone bio claim code and explicitly turns on public profile
          visibility in Settings. Public pages display only shared Lodestone summary data — private
          checklists, settings, and manual encounter overrides are never exposed.
        </p>
      </UCard>

      <UCard>
        <h2 class="text-lg font-semibold text-highlighted mb-3">
          Your privacy rights and data deletion
        </h2>
        <div class="space-y-3">
          <p>
            Whether you are covered by GDPR, CCPA, or other privacy regulations, you have the right
            to request access to, correction of, or permanent deletion of the data associated with
            your account.
          </p>
          <p>
            You can remove tracked characters, disable public profiles, and revoke active sessions
            at any time directly in
            <NuxtLink to="/settings" class="text-primary underline underline-offset-2">Settings</NuxtLink>.
            To request complete account deletion or a copy of your data, contact us via the
            <a
              :href="SITE_LINKS.contact"
              target="_blank"
              rel="noopener noreferrer"
              class="text-primary underline underline-offset-2"
            >contact form</a>
            and we will respond within 30 days.
          </p>
        </div>
      </UCard>

      <UCard>
        <h2 class="text-lg font-semibold text-highlighted mb-3">
          Children's privacy
        </h2>
        <p>
          XIV ToDo does not knowingly collect personal information from children under the age of
          13. If you believe a child has provided personal information on this site, please contact
          us immediately so we can promptly remove it.
        </p>
      </UCard>
    </div>
  </UContainer>
</template>
