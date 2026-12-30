<template>
  <section class="p-10 max-w-4xl mx-auto">
    <!-- TITLE -->
    <h1 class="text-3xl font-bold mb-8 text-blue-darken-3">
      {{ isEdit ? $t('admin.blog.editTitle') : $t('admin.blog.createTitle') }}
    </h1>

    <!-- FORM -->
    <v-form ref="form" v-model="valid" lazy-validation>
      <v-row>
        <!-- TITLE -->
        <v-col cols="12" md="8">
          <v-text-field
            v-model="post.title"
            :label="$t('admin.blog.form.title')"
            variant="outlined"
            :rules="[v => !!v || 'Title is required']"
            @input="generateSlug"
            class="mb-2"
          />
        </v-col>

        <!-- DATE PICKER -->
        <v-col cols="12" md="4">
          <v-text-field
            v-model="post.date"
            :label="$t('admin.blog.form.date')"
            type="date"
            variant="outlined"
            prepend-inner-icon="mdi-calendar"
            :rules="[v => !!v || 'Date is required']"
            class="mb-2"
          />
        </v-col>
      </v-row>

      <!-- SUBTITLE -->
      <v-text-field
        v-model="post.subtitle"
        :label="$t('admin.blog.form.subtitle')"
        variant="outlined"
        class="mb-4"
      />

      <v-row>
        <!-- AUTHOR -->
        <v-col cols="12" md="6">
          <v-text-field
            v-model="post.author"
            :label="$t('admin.blog.form.author')"
            variant="outlined"
            prepend-inner-icon="mdi-account"
            :rules="[v => !!v || 'Author is required']"
            class="mb-4"
          />
        </v-col>

        <!-- SLUG -->
        <v-col cols="12" md="6">
          <v-text-field
            v-model="post.slug"
            :label="$t('admin.blog.form.slug')"
            variant="outlined"
            prepend-inner-icon="mdi-link"
            :rules="[v => !!v || 'Slug is required']"
            class="mb-4"
          />
        </v-col>
      </v-row>

      <!-- IMAGE UPLOAD -->
      <div class="mb-6 p-4 border rounded-lg bg-grey-lighten-4">
        <label class="font-semibold block mb-2 text-subtitle-1">{{ $t('admin.blog.form.image') }}</label>
        <ImageLibraryPicker v-model="post.image"/>
        <div v-if="post.image" class="mt-4 relative">
          <v-img :src="post.image" height="250" cover class="rounded-xl shadow-lg" />
          <v-btn icon="mdi-close" size="small" color="red" class="absolute top-2 right-2" @click="post.image = ''"></v-btn>
        </div>
      </div>

      <!-- CONTENT EDITOR -->
      <label class="font-semibold block mb-2 text-subtitle-1">
        {{ $t('admin.blog.form.content') }}
      </label>
      <RichTextEditor
        v-model="post.content"
        minHeight="400px"
      />

      <!-- ACTIONS -->
      <div class="flex gap-4 mt-10">
        <v-btn
          color="blue-darken-2"
          size="large"
          elevation="2"
          @click="savePost"
          :disabled="!valid"
          prepend-icon="mdi-content-save"
        >
          {{ isEdit ?  $t('admin.blog.actions.update') : $t('admin.blog.actions.create') }}
        </v-btn>

        <v-btn
          variant="outlined"
          size="large"
          to="/admin/blog"
          prepend-icon="mdi-cancel"
        >
          {{ $t('common.cancel') }}
        </v-btn>
      </div>
    </v-form>
  </section>
</template>

<script setup>
import { useBlog } from '~/composables/useBlog'
import { useAuth } from '~/composables/useAuth'
import RichTextEditor from '@/components/editor/RichTextEditor.vue'
import ImageLibraryPicker from '@/components/admin/ImageLibraryPicker.vue'

/* ---------------------------
    i18n & AUTH
--------------------------- */
const { locale } = useI18n()
const resolvedLanguage = computed(() => {
  const language = locale.value?.toLowerCase()

  return ['hu', 'de', 'en'].includes(language)
    ? language
    : 'hu'
})
const { isAdmin, loggedIn } = useAuth()
const route = useRoute()
const router = useRouter()
const blog = useBlog()

// Client-side Guard
onMounted(() => {
  if (!loggedIn.value || !isAdmin.value) {
    navigateTo('/login')
  }
})

/* ---------------------------
    FORM STATE
--------------------------- */
const valid = ref(false)
const post = reactive({
  title: '',
  subtitle: '',
  author: '',
  slug: '',
  image: '',
  content: '',
  date: new Date().toISOString().split('T')[0] // Default: Today
})

const isEdit = computed(() => !!route.query.edit)
const postId = computed(() => route.query.edit)

/* ---------------------------
  LOAD DATA (EDIT MODE)
--------------------------- */
if (isEdit.value) {
  const { data } = await useAsyncData(`edit-post-${postId.value}`, () => 
    blog.getPost(postId.value)
  )
  if (data.value) {
    Object.assign(post, data.value)
  }
}

/* ---------------------------
    LOGIC FUNCTIONS
--------------------------- */
function generateSlug() {
  if (!isEdit.value) {
    post.slug = post.title
      .toLowerCase()
      .trim()
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "") // Eltávolítja az ékezeteket
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
  }
}

async function savePost() {
  const finalPayload = {
    ...post,
    language: resolvedLanguage.value
  }

  // Required fields
  if (
    !finalPayload.title?.trim() ||
    !finalPayload.author?.trim() ||
    !finalPayload.date ||
    !finalPayload.content?.trim()
  ) {
    alert('Kérlek, töltsd ki az összes kötelező mezőt!')
    return
  }

  try {
    if (isEdit.value) {
      await blog.updatePost(postId.value, finalPayload)
    } else {
      await blog.createPost(finalPayload)
    }

    await router.push('/admin/blog')
  } catch (error) {
    console.error(
      '[BLOG SAVE ERROR]',
      error?.data || error
    )

    alert(
      error?.data?.message ||
      error?.data?.error ||
      'Mentési hiba történt!'
    )
  }
}
</script>