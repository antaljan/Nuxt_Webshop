<template>

<section
  :id="sectionKey"
  class="py-8"
>

  <!-- SECTION TITLE -->
  <div
    v-if="localContent.title"
    class="text-center mb-8"
  >
    <h2
      class="text-3xl font-bold"
      :style="{
        color: localContent.titleColor
      }"
    >
      {{ localContent.title }}
    </h2>
    <p
      v-if="localContent.description"
      class="mt-2"
      :style="{
        color: localContent.descriptionColor
      }"
    >
      {{ localContent.description }}
    </p>
  </div>

  <!-- CARDS -->
  <v-row
    v-if="localContent.cards.length > 0"
    justify="center"
  >
    <v-col
      v-for="(card,index) in localContent.cards"
      :key="index"
      cols="12"
      :md="columnWidth"
    >

<v-card
  :variant="localContent.variant"
  :rounded="
    localContent.rounded
      ? 'lg'
      : 0
  "
  :elevation="
    localContent.elevation
  "
  :style="{
    backgroundColor:
      localContent.cardColor,
    border:
      localContent.showBorder
        ? undefined
        : 'none',
    minHeight:
      cardMinHeight
  }"
  :link="!card.buttonText?.trim() && !!card.buttonUrl?.trim()"
  :to="!card.buttonText?.trim() && card.buttonUrl?.trim()
    ? card.buttonUrl.trim()
    : undefined"
  :class="[
    'h-full',
    {
      'cursor-pointer':
      !card.buttonText?.trim() && !!card.buttonUrl?.trim()
    }
  ]"
>

  <!-- TOP IMAGE -->

  <template
    v-if="
      card.imagePosition === 'top'
    "
  >
    <!-- overlay -->
    <div
      v-if="card.titlePosition === 'overlay'"
      class="position-relative"
    >
      <v-img
        v-if="card.image"
        :src="card.image"
        :height="card.imageHeight"
        cover
      />
      <div
        :style="{
          position: 'absolute',
          bottom: card.overlayPadding + 'px',
          left: card.overlayPadding + 'px',
          right: card.overlayPadding + 'px',
          background: getOverlayBackground(card.overlayBackground),
          padding:'12px',
          borderRadius:'8px'
        }"
      >
      <v-card-title
        :style="{
          textAlign: card.titleAlignment,
          color: card.titleColor
        }"
        :class="[
          'd-flex',
          'flex-column',
            getAlignmentClass(
              card.titleAlignment
            )
          ]"
      >
          {{ card.title }}
      </v-card-title>
    </div>
    </div>
    <!-- below -->
    <div
      v-if="card.titlePosition != 'overlay'"
    >

    <v-img
      v-if="card.image"
      :src="card.image"
      :height="card.imageHeight"
      cover
    />

    <v-card-title
      :style="{
        textAlign: card.titleAlignment,
        color: card.titleColor
      }"
      :class="[
        'd-flex',
        'flex-column',
        getAlignmentClass(card.titleAlignment)
      ]"
    >

      <v-icon
        v-if="card.icon"
        class="mb-3"
        :size="
          localContent.iconSize
        "
        :style="{
          color:
            card.iconColor
        }"
      >
        {{ card.icon }}
      </v-icon>

      <div
        v-if="card.title"
        :style="{
          color:
            card.titleColor
        }"
      >
        {{ card.title }}
      </div>

    </v-card-title>
    </div>

    <v-card-subtitle
      v-if="card.subtitle"
      :style="{
        textAlign:
          card.titleAlignment
      }"
    >
      {{ card.subtitle }}
    </v-card-subtitle>

    <v-card-text
      :style="{
        color:
          card.textColor
      }"
    >
      <div
        class="card-html"
        v-html="card.text"
      />
    </v-card-text>

  </template>

  <!-- LEFT / RIGHT IMAGE -->

  <template
    v-else
  >

    <div
      class="d-flex"
    >

      <!-- LEFT IMAGE -->

      <template
        v-if="
          card.imagePosition === 'left'
        "
      >

        <div
          :style="{width: card.imageWidth + '%'}"
        >
          <v-img
            v-if="card.image"
            :src="card.image"
            :height="card.imageHeight"
            cover
          />
        </div>

      </template>

      <!-- CONTENT -->

      <div
        class="flex-grow-1"
      >

        <v-card-title
          :style="{
            textAlign: card.titleAlignment,
            color: card.titleColor
          }"
          :class="[
            'd-flex',
            'flex-column',
            getAlignmentClass(card.titleAlignment)
          ]"
        >

          <v-icon
            v-if="card.icon"
            class="mb-3"
            :size="
              localContent.iconSize
            "
            :style="{
              color:
                card.iconColor
            }"
          >
            {{ card.icon }}
          </v-icon>

          <div
            v-if="card.title"
            :style="{
              color:
                card.titleColor
            }"
          >
            {{ card.title }}
          </div>

        </v-card-title>

        <v-card-subtitle
          v-if="card.subtitle"
          :style="{
            textAlign:
              card.titleAlignment
          }"
        >
          {{ card.subtitle }}
        </v-card-subtitle>

        <v-card-text
          :style="{
            color:
              card.textColor
          }"
        >
          <div
            class="card-html"
            v-html="card.text"
          />
        </v-card-text>

      </div>

      <!-- RIGHT IMAGE -->

      <template
        v-if="
          card.imagePosition === 'right'
        "
      >

        <div
          :style="{width: card.imageWidth + '%'}"
        >

          <v-img
            v-if="card.image"
            :src="card.image"
            :height="card.imageHeight"
            cover
          />
        </div>

      </template>

    </div>

  </template>

  <!-- BUTTON -->

  <template
    v-if="
      card.buttonText &&
      card.buttonUrl
    "
    #actions
  >

    <v-btn
      :to="card.buttonUrl"
      :color="
        localContent.buttonColor
      "
      :variant="
        localContent.buttonVariant
      "
    >
      {{ card.buttonText }}
    </v-btn>

  </template>

</v-card>

    </v-col>

  </v-row>
  <div
    v-else
    class="text-center py-8"
    >
        Nincs még kártya.
    </div>

</section>

<!-- ADMIN EDITOR -->

<div
  v-if="
    isAdmin &&
    editMode
  "
  class="
    mt-6
    p-4
    border
    rounded-lg
  "
>

  <h3
    class="
      text-h6
      mb-4
    "
  >
    Cards szekció szerkesztése
  </h3>
  <v-expansion-panels
  class="mb-4"
>

  <v-expansion-panel>

    <v-expansion-panel-title>
      Szekció tartalma
    </v-expansion-panel-title>

    <v-expansion-panel-text>

   <!-- SECTION -->

  <v-text-field
    v-model="localContent.title"
    label="Szekció címe"
  />

  <v-textarea
    v-model="
      localContent.description
    "
    label="Szekció leírása"
    rows="3"
  />

      </v-expansion-panel-text>

  </v-expansion-panel>

  <v-expansion-panel>

    <v-expansion-panel-title>
      Szekció megjelenése
    </v-expansion-panel-title>

    <v-expansion-panel-text>


  <!-- DESIGN -->

  <v-divider class="my-4" />

  <h4 class="mb-3">
    Megjelenés
  </h4>

  <v-select
    v-model="
      localContent.variant
    "
    :items="[
      'outlined',
      'elevated',
      'flat',
      'tonal',
      'plain',
      'text'
    ]"
    label="Kártya típus"
  />

  <v-select
    v-model="
      localContent.buttonVariant
    "
    :items="[
      'flat',
      'outlined',
      'tonal',
      'text'
    ]"
    label="Gomb típus"
  />

  <v-checkbox
    v-model="
      localContent.rounded
    "
    label="Lekerekített sarkok"
  />

  <v-checkbox
    v-model="
      localContent.showBorder
    "
    label="Keret megjelenítése"
  />

  <v-select
  v-model="
    localContent.cardHeight
  "
  :items="[
    'auto',
    'small',
    'medium',
    'large',
    'hero'
  ]"
  label="Minimális kártya magasság"
/>

<v-select
  v-model="
    localContent.cardWidth
  "
  :items="[
    'auto',
    'narrow',
    'normal',
    'wide',
    'hero'
  ]"
  label="Kártya szélesség"
/>

  <v-slider
    v-model="
      localContent.elevation
    "
    min="0"
    max="24"
    step="1"
    label="Árnyék"
  />

  <div class="mt-3">
    <label>
      Kártya háttérszín
    </label>
    <input
      type="color"
      v-model="
        localContent.cardColor
      "
    />
  </div>

  <v-slider
    v-model="localContent.iconSize"
    min="16"
    max="96"
    step="2"
    label="Ikon méret"
  />
      </v-expansion-panel-text>

  </v-expansion-panel>

</v-expansion-panels>

  <!-- CARDS -->

  <v-divider
    class="my-4"
  />

  <h4 class="mb-3">
    Kártyák
  </h4>

  <v-expansion-panels>

    <v-expansion-panel

      v-for="
        (
          card,
          index
        ) in localContent.cards
      "

      :key="index"

    >

      <v-expansion-panel-title>

        Kártya
        {{ index + 1 }}

      </v-expansion-panel-title>

      <v-expansion-panel-text>

        <ImageLibraryPicker
          v-model="card.image"
        />

        <v-spacer />

        <v-select
          v-model="card.imagePosition"
          :items="[
            'top',
            'left',
            'right'
          ]"
          label="Kép pozíció"
        />

        <v-slider
          v-model="card.imageHeight"
          min="100"
          max="500"
          step="10"
          label="Kép magasság"
        />

        <v-slider
          v-model="card.imageWidth"
          min="20"
          max="70"
          step="5"
          label="Kép szélesség (%)"
        />

        <div class="mt-3">
          <label>
            Kártya cím szín
          </label>
          <input
            type="color"
            v-model="card.titleColor"
          />
        </div>
        
        <v-select
           v-model="card.titlePosition"
          :items="[
            'below',
            'overlay'
          ]"
          label="Cím pozíció"
        />

        <v-select
          v-model="card.titleAlignment"
          :items="[
            'left',
            'center',
            'right'
          ]"
          label="Ikon és cím igazítása"
        />

        <v-slider
          v-model="card.overlayPadding"
          min="0"
          max="80"
          step="5"
          label="Overlay távolság"
        />

        <v-select
          v-model="card.overlayBackground"
          :items="[
            'none',
            'dark',
            'light'
          ]"
          label="Overlay háttér"
        />

        <div class="mb-4">
          <label
            class="
              text-sm
              font-medium
              mb-2
             block
            "
          >
            Icon szín
          </label>
        <input
          type="color"
          v-model="card.iconColor"
        />
        </div>

        <v-text-field
          v-model="card.title"
          label="Cím"
        />

        <v-text-field
          v-model="card.subtitle"
          label="Alcím"
        />

        <div class="mb-4">
          <label
            class="
              text-sm
              font-medium
              mb-2
             block
            "
          >
            Szöveg
          </label>
          <RichTextEditor
            v-model="card.text"
            minHeight="200px"
          />
        </div>

        <v-text-field
          v-model="card.icon"
          label="Ikon (mdi)"
        />

        <v-text-field
          v-model="
            card.buttonText
          "
          label="Gomb felirat"
        />

        <v-text-field
          v-model="
            card.buttonUrl
          "
          label="Gomb URL"
        />

        <v-btn

          color="error"

          variant="outlined"

          class="mt-2"

          @click="
            removeCard(index)
          "

        >

          Kártya törlése

        </v-btn>

      </v-expansion-panel-text>

    </v-expansion-panel>

  </v-expansion-panels>

  <!-- ADD CARD -->

  <v-btn

    color="primary"

    class="mt-4"

    :disabled="
      localContent.cards
        .length >= 3
    "

    @click="addCard"

  >

    Kártya hozzáadása

  </v-btn>

  <!-- SAVE -->

  <div
    class="
      mt-6
      flex
      gap-3
    "
  >

    <v-btn
      color="success"
      @click="saveContent"
    >
      Mentés
    </v-btn>

    <v-btn
      variant="outlined"
      @click="cancelEdit"
    >
      Mégse
    </v-btn>

  </div>

</div>

<!-- ADMIN BUTTON -->

<div
  v-if="
    isAdmin &&
    !editMode
  "
  class="mt-4"
>

  <v-btn
    size="small"
    @click="
      editMode = true
    "
  >
    Cards szerkesztése
  </v-btn>

</div>

</template>

<script setup lang="ts">

import {
  ref,
  computed,
  watch
} from 'vue'

import { useAuth } from '@/composables/useAuth'
import { useI18n } from 'vue-i18n'
import RichTextEditor from '@/components/editor/RichTextEditor.vue'
import ImageLibraryPicker from '@/components/admin/ImageLibraryPicker.vue'

const { locale } = useI18n()

const { user } = useAuth()

const isAdmin = computed(
  () => user.value?.role === 'admin'
)

const props = defineProps<{
  content: any
  sectionKey: string
}>()

const editMode = ref(false)

type ImagePosition =
  | 'top'
  | 'left'
  | 'right'

type TitlePosition =
  | 'below'
  | 'overlay'

type HorizontalAlignment = 
  | 'left'
  | 'center'
  | 'right'

type OverlayBackground =
  | 'none'
  | 'dark'
  | 'light'

type Card = {
  image: string
  imageHeight: number
  imageWidth: number
  imagePosition: ImagePosition
  titlePosition: TitlePosition
  titleColor: string
  titleAlignment: HorizontalAlignment
  title: string
  subtitle: string
  text: string
  textColor: string
  icon: string
  iconColor: string
  buttonText: string
  buttonUrl: string
  overlayPadding: number
  overlayBackground: OverlayBackground
}

type VuetifyVariant =
  | 'flat'
  | 'text'
  | 'elevated'
  | 'outlined'
  | 'plain'
  | 'tonal'

type CardSize = {
  width:
    | 'auto'
    | 'narrow'
    | 'normal'
    | 'wide'
    | 'hero'
  height:
    | 'auto'
    | 'small'
    | 'medium'
    | 'large'
    | 'hero'
}

type CardsSectionContent = {
  title: string
  description: string
  variant: VuetifyVariant
  rounded: boolean
  elevation: number
  showBorder: boolean
  cardColor: string
  titleColor: string
  descriptionColor: string
  buttonColor: string
  buttonVariant: VuetifyVariant
  cards: Card[]
  cardWidth: CardSize['width']
  cardHeight: CardSize['height']
  iconSize: number
}

function normalizeCard(card: Partial<Card> = {}): Card {
  return {
    image:
      card.image ?? '',
    imageHeight:
      card.imageHeight ?? 200,
    imageWidth:
      card.imageWidth ?? 30,
    imagePosition:
      card.imagePosition || 'top',
    titlePosition:
      card.titlePosition || 'below',
    titleColor:
      card.titleColor || '#222222',
    titleAlignment:
      card.titleAlignment || 'center',
    title:
      card.title || '',
    subtitle:
      card.subtitle || '',
    text:
      card.text || '',
    textColor:
      card.textColor || '#222222',
    icon:
      card.icon || '',
    iconColor:
      card.iconColor || '#000000',
    buttonText:
      card.buttonText || '',
    buttonUrl:
      card.buttonUrl || '',
    overlayPadding:
      card.overlayPadding ?? 20,
    overlayBackground:
      card.overlayBackground || 'none'
  }
}

const localContent =
  ref<CardsSectionContent>({
  title: '',
  description: '',
  variant: 'outlined',
  rounded: true,
  elevation: 2,
  showBorder: true,
  cardColor: '',
  titleColor: '#222222',
  descriptionColor: '#555555',
  buttonColor: 'primary',
  buttonVariant: 'flat',
  cards: [] as Card[],
  cardWidth: 'auto',
  cardHeight: 'auto',
  iconSize: 32,
})

watch(
  () => props.content,

  value => {

    if (!value) {
      return
    }

    localContent.value = {
      title:
        value.title || '',
      description:
        value.description || '',
      variant:
        value.variant || 'outlined',
      rounded:
        value.rounded ?? true,
      elevation:
        value.elevation ?? 2,
      showBorder:
        value.showBorder ?? true,
      cardColor:
        value.cardColor || '',
      titleColor:
        value.titleColor || '#222222',
      descriptionColor:
        value.descriptionColor || '#555555',
      buttonColor:
        value.buttonColor || 'primary',
      buttonVariant:
        value.buttonVariant || 'flat',
      cards:(value.cards || []).map(normalizeCard),
      cardWidth:
        value.cardWidth || 'auto',
      cardHeight:
        value.cardHeight || 'auto',
      iconSize:
        value.iconSize ?? 32,
    }

  },

  {
    immediate: true
  }
)

const cardMinHeight =
  computed(() => {

    switch (
      localContent.value.cardHeight
    ) {

      case 'small':
        return '220px'

      case 'medium':
        return '320px'

      case 'large':
        return '420px'

      case 'hero':
        return '600px'

      default:
        return 'auto'
    }
})

const columnWidth =
  computed(() => {
    const count =
      localContent.value.cards?.length || 1
    switch (
      localContent.value.cardWidth
    ) {
      case 'narrow':
        if (count === 1) {
          return 6
        }
        if (count === 2) {
          return 4
        }
        return 3

      case 'normal':
        if (count === 1) {
          return 8
        }
        if (count === 2) {
          return 6
        }
        return 4

      case 'wide':
        if (count === 1) {
          return 10
        }
        if (count === 2) {
          return 6
        }
        return 5

      case 'hero':
        return 12

      default:
        if (count === 1) {
          return 12
        }
        if (count === 2) {
          return 6
        }
        return 4
    }
})

function addCard() {
  if (
    localContent.value.cards.length >= 3
  ) {
    return
  }
  localContent.value.cards.push(normalizeCard())
}

function removeCard(index:number) {
  localContent.value.cards.splice(
    index,
    1
  )
}

async function saveContent() {
  try {
    await $fetch(
      `/api/content/${props.sectionKey}/${locale.value}`,
      {
        method: 'PUT',
        body: {
          ...props.content,
          ...localContent.value
        }
      }
    )
    editMode.value = false
  } catch (err) {
    console.error(err)
    alert(
      'Hiba a mentés során'
    )
  }
}

function getAlignmentClass(
  alignment: HorizontalAlignment
) {

  switch (alignment) {

    case 'center':
      return 'align-center'

    case 'right':
      return 'align-end'

    default:
      return 'align-start'

  }

}

function cancelEdit() {
  resetContent()
  editMode.value = false
}

function resetContent() {
  const value =
    props.content || {}
  localContent.value = {
    title:
      value.title || '',
    description:
      value.description || '',
    variant:
      value.variant || 'outlined',
    rounded:
      value.rounded ?? true,
    elevation:
      value.elevation ?? 2,
    showBorder:
      value.showBorder ?? true,
    cardColor:
      value.cardColor || '',
    titleColor:
      value.titleColor || '#222222',
    descriptionColor:
      value.descriptionColor || '#555555',
    buttonColor:
      value.buttonColor || 'primary',
    buttonVariant:
      value.buttonVariant || 'flat',
    cards:(value.cards || []).map(normalizeCard),
    cardWidth:
      value.cardWidth || 'auto',
    cardHeight:
      value.cardHeight || 'auto',
    iconSize:
      value.iconSize ?? 32
  }
}

function getOverlayBackground(
  background: OverlayBackground
) {

  switch (background) {

    case 'dark':
      return 'rgba(0,0,0,.45)'

    case 'light':
      return 'rgba(255,255,255,.45)'

    default:
      return 'transparent'

  }

}

</script>

<style scoped>

.card-html :deep(ul) {

  list-style-type: disc;

  padding-left: 1.5rem;

  margin-top: .5rem;

  margin-bottom: .5rem;
}

.card-html :deep(ol) {

  list-style-type: decimal;

  padding-left: 1.5rem;

  margin-top: .5rem;

  margin-bottom: .5rem;
}

.card-html :deep(li) {

  margin-bottom: .25rem;

}

</style>