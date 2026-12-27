<template>
  <!-- =========================================
       HEADER
  ========================================= -->
  <v-app-bar
    flat
    color="background"
    class="border-b border-text/15 text-text"
  >

    <!-- =========================================
         MOBILE NAVIGATION BUTTON
    ========================================= -->
    <v-app-bar-nav-icon
      v-if="showNavigation && mdAndDown"
      aria-label="Menü megnyitása"
      @click="mobileMenuOpen = !mobileMenuOpen"
    />

    <!-- =========================================
         DESKTOP NAVIGATION
    ========================================= -->
    <nav
      v-if="showNavigation && !mdAndDown"
      class="flex items-center gap-6"
    >
      <NuxtLink
        v-for="item in navigationItems"
        :key="item.to"
        :to="item.to"
        class="hover:text-primary"
      >
        {{ item.title }}
      </NuxtLink>
    </nav>

    <!-- =========================================
         SPACER
    ========================================= -->
    <v-spacer />

    <!-- =========================================
         CART
         Only default layout, non-admin
    ========================================= -->
    <v-btn
      v-if="layout === 'default' && mode !== 'admin'"
      icon
      aria-label="Kosár"
      @click="openCart"
    >
      <v-badge
        v-if="cart.length > 0"
        :content="cart.length"
        color="red"
      >
        <v-icon>mdi-cart</v-icon>
      </v-badge>

      <v-icon v-else>
        mdi-cart-outline
      </v-icon>
    </v-btn>

    <!-- =========================================
         LANGUAGE SWITCH
    ========================================= -->
    <v-select
      :model-value="locale"
      :items="languages"
      @update:model-value="setLocale($event)"
      density="compact"
      hide-details
      variant="plain"
      single-line
      label="Nyelvválasztás"
      :class="mdAndDown ? 'mx-1' : 'mx-4'"
      :style="{
        maxWidth: mdAndDown ? '75px' : '100px',
        minWidth: mdAndDown ? '65px' : '80px'
      }"
      item-title="title"
      item-value="value"
      aria-label="Nyelvválasztás"
    />

    <!-- =========================================
         LOGIN / LOGOUT
    ========================================= -->
    <v-btn
      :icon="mdAndDown"
      variant="text"
      :aria-label="loggedIn ? 'Kijelentkezés' : t('header.login')"
      @click="onLoginLogout"
    >
      <v-icon>
        {{ loggedIn ? 'mdi-logout' : 'mdi-login' }}
      </v-icon>

      <span
        v-if="!mdAndDown"
        class="ml-2"
      >
        {{ loggedIn ? user?.name : t('header.login') }}
      </span>
    </v-btn>

  </v-app-bar>

  <!-- =========================================
       MOBILE NAVIGATION DRAWER
  ========================================= -->
  <v-navigation-drawer
    v-if="showNavigation && mdAndDown"
    v-model="mobileMenuOpen"
    temporary
    location="start"
    :width="280"
    color="background"
    class="text-text"
  >

    <!-- Drawer header -->
    <div class="px-5 py-5">
      <div class="text-lg font-semibold">
        Menü
      </div>
    </div>

    <v-divider />

    <!-- Navigation items -->
    <v-list nav class="mt-3">

      <v-list-item
        v-for="item in navigationItems"
        :key="item.to"
        :to="item.to"
        :prepend-icon="item.icon"
        :title="item.title"
        rounded="lg"
        @click="closeMobileMenu"
      />

    </v-list>

  </v-navigation-drawer>

</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useDisplay } from 'vuetify'

import { useAuth } from '@/composables/useAuth'
import { useProducts } from '@/composables/useProducts'
import { useCartDrawer } from '@/composables/useCartDrawer'

/* =========================================
   PROPS
========================================= */
const props = withDefaults(
  defineProps<{
    mode?: 'admin' | 'user' | 'visitor'
    layout?: 'default' | 'lead' | 'maintenance'
  }>(),
  {
    mode: 'visitor',
    layout: 'default'
  }
)

/* =========================================
   ROUTER
========================================= */
const route = useRoute()

/* =========================================
   RESPONSIVE DISPLAY
========================================= */
const { mdAndDown } = useDisplay()

const mobileMenuOpen = ref(false)

function closeMobileMenu() {
  mobileMenuOpen.value = false
}

/* =========================================
   NAVIGATION VISIBILITY
========================================= */
const showNavigation = computed(() => {
  if (props.layout === 'default') {
    return true
  }

  if (
    props.layout === 'maintenance' &&
    props.mode === 'admin'
  ) {
    return true
  }

  return false
})

/* =========================================
   I18N
========================================= */
const { t, locale, setLocale, locales } = useI18n()

const languages = computed(() =>
  locales.value.map(l => ({
    title: l.code.toUpperCase(),
    value: l.code
  }))
)

/* =========================================
   NAVIGATION ITEMS
========================================= */
const navigationItems = computed(() => {

  // Maintenance: admin only
  if (props.layout === 'maintenance') {

    if (props.mode !== 'admin') {
      return []
    }

    return [
      {
        title: t('menu.home'),
        to: '/',
        icon: 'mdi-home-outline'
      },
      {
        title: t('menu.blog'),
        to: '/blog',
        icon: 'mdi-post-outline'
      },
      {
        title: t('menu.products'),
        to: '/products',
        icon: 'mdi-store-outline'
      },
      {
        title: t('header.myAccount'),
        to: '/admin',
        icon: 'mdi-account-circle-outline'
      }
    ]
  }

  // Lead layout: no navigation
  if (props.layout === 'lead') {
    return []
  }

  // Default navigation
  const items = [
    {
      title: t('menu.home'),
      to: '/',
      icon: 'mdi-home-outline'
    },
    {
      title: t('menu.about'),
      to: '/about',
      icon: 'mdi-information-outline'
    },
    {
      title: t('menu.blog'),
      to: '/blog',
      icon: 'mdi-post-outline'
    },
    {
      title: t('menu.products'),
      to: '/products',
      icon: 'mdi-cart-variant'
    }
  ]

  // Products currently hidden
  // Can be enabled later.

  // Account navigation
  if (props.mode !== 'visitor') {
    items.push({
      title: t('menu.myaccount'),
      to: props.mode === 'admin' ? '/admin' : '/user',
      icon: 'mdi-account-circle-outline'
    })
  }

  return items
})

/* =========================================
   AUTH
========================================= */
const { user, loggedIn, logout } = useAuth()

async function onLoginLogout() {

  closeMobileMenu()

  if (loggedIn.value) {
    await logout()
    return
  }

  const current = route.fullPath

  await navigateTo(
    `/login?redirect=${encodeURIComponent(current)}`
  )
}

/* =========================================
   CART
========================================= */
const { cart } = useProducts()

const { isOpen } = useCartDrawer()

function openCart() {
  closeMobileMenu()
  isOpen.value = true
}

/* =========================================
   CLOSE MENU ON ROUTE CHANGE
========================================= */
watch(
  () => route.fullPath,
  () => {
    closeMobileMenu()
  }
)

/* =========================================
   CLOSE MENU ON DESKTOP
========================================= */
watch(mdAndDown, (isMobile) => {
  if (!isMobile) {
    closeMobileMenu()
  }
})

/* =========================================
   CLOSE MENU ON LAYOUT CHANGE
========================================= */
watch(showNavigation, (visible) => {
  if (!visible) {
    closeMobileMenu()
  }
})

</script>

<style scoped>
a {
  text-decoration: none;
}
</style>