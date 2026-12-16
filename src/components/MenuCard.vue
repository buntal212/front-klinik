<template>
  <q-card
    flat
    bordered
    class="menu-card"
    :class="{ 'menu-card--list': viewMode === 'list', 'menu-card--module': variant === 'module' }"
    tabindex="0"
    role="button"
    @click="$emit('select', item)"
    @keyup.enter.prevent="$emit('select', item)"
    @keyup.space.prevent="$emit('select', item)"
  >
    <q-card-section class="menu-card__content">
      <div class="menu-card__icon" :style="iconStyle">
        <q-icon :name="item.icon" size="26px" />
      </div>
      <div class="menu-card__copy">
        <div class="menu-card__title-row">
          <h3>{{ item.nama }}</h3>
          <q-icon class="menu-card__arrow" name="chevron_right" size="22px" />
        </div>
        <p v-if="descriptionText">{{ descriptionText }}</p>
        <span v-if="showMeta && metaText" class="menu-card__meta">
          {{ metaText }}
        </span>
      </div>
    </q-card-section>
  </q-card>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  item: {
    type: Object,
    required: true,
  },
  viewMode: {
    type: String,
    default: 'grid',
  },
  color: {
    type: String,
    default: 'var(--unik-action)',
  },
  variant: {
    type: String,
    default: 'default',
  },
  showMeta: {
    type: Boolean,
    default: true,
  },
  moduleTone: {
    type: String,
    default: '',
  },
})

defineEmits(['select'])

const accentColor = computed(() => props.item.warna ?? props.item.parentColor ?? props.color)

const iconStyle = computed(() => {
  const iconColor =
    props.variant === 'module' && props.moduleTone ? props.moduleTone : accentColor.value

  return {
    backgroundColor: props.variant === 'module' ? iconColor : `${iconColor}18`,
    color: props.variant === 'module' ? 'var(--unik-surface)' : iconColor,
  }
})

const descriptionText = computed(
  () =>
    props.item.deskripsi || (props.variant === 'module' ? `Akses layanan ${props.item.nama}.` : ''),
)

const metaText = computed(() => {
  if (props.item.submenus?.length) {
    return `${props.item.submenus.length} submenu`
  }

  if (props.item.parentNama) {
    return props.item.parentNama
  }

  return 'Buka modul'
})
</script>

<style scoped lang="scss">
.menu-card {
  min-height: 156px;
  border-color: var(--unik-border);
  border-radius: 14px;
  background: var(--unik-surface);
  cursor: pointer;
  transition:
    border-color 0.18s ease,
    box-shadow 0.18s ease,
    transform 0.18s ease;

  &:hover,
  &:focus-visible {
    border-color: var(--unik-border-strong);
    box-shadow: 0 10px 24px rgba(var(--unik-text-rgb), 0.09);
    outline: 0;
    transform: translateY(-2px);
  }

  &--list {
    min-height: 0;

    .menu-card__content {
      align-items: center;
      padding: 17px 20px;
    }

    .menu-card__copy {
      display: grid;
      grid-template-columns: minmax(180px, 0.8fr) minmax(0, 1.5fr) auto auto;
      align-items: center;
      column-gap: 18px;
      width: 100%;
    }

    .menu-card__title-row {
      display: contents;
    }

    .menu-card__title-row h3 {
      grid-column: 1;
    }

    .menu-card__copy p {
      grid-column: 2;
      margin: 0;
    }

    .menu-card__meta {
      grid-column: 3;
      margin-top: 0;
      white-space: nowrap;
    }

    .menu-card__arrow {
      grid-column: 4;
      grid-row: 1;
    }
  }

  &--module {
    min-height: 145px;
    border-color: var(--unik-border);
    border-radius: 16px;
    box-shadow: 0 5px 14px rgba(var(--unik-text-rgb), 0.08);

    .menu-card__content {
      align-items: center;
      min-height: 143px;
      gap: 29px;
      padding: 24px 27px;
    }

    .menu-card__icon {
      width: 88px;
      height: 88px;
      flex-basis: 88px;
      border-radius: 19px;
    }

    h3 {
      color: var(--unik-text-strong);
      font-size: 1.45rem;
      font-weight: 800;
      letter-spacing: -0.025em;
    }
    p {
      margin-top: 7px;
      color: var(--unik-text-soft);
      font-size: 1rem;
      line-height: 1.45;
    }
    .menu-card__arrow {
      color: var(--unik-text-soft);
    }
    .menu-card__icon :deep(.q-icon) {
      font-size: 47px;
    }
  }
}

.menu-card__content {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  padding: 21px;
}

.menu-card__icon {
  display: grid;
  width: 52px;
  height: 52px;
  flex: 0 0 52px;
  place-items: center;
  border-radius: 13px;
}

.menu-card__copy {
  min-width: 0;
  width: 100%;
}

.menu-card__title-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.menu-card h3 {
  margin: 0;
  color: var(--unik-text);
  font-size: 1rem;
  font-weight: 700;
  line-height: 1.35;
}

.menu-card__arrow {
  margin-left: auto;
  color: var(--unik-text-faint);
}

.menu-card p {
  display: -webkit-box;
  overflow: hidden;
  margin: 9px 0 0;
  color: var(--unik-text-muted);
  font-size: 0.84rem;
  line-height: 1.55;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.menu-card__meta {
  display: inline-block;
  margin-top: 12px;
  color: var(--unik-action);
  font-size: 0.75rem;
  font-weight: 700;
}

@media (max-width: 700px) {
  .menu-card--list .menu-card__copy {
    display: block;
  }

  .menu-card--list .menu-card__title-row {
    display: flex;
  }

  .menu-card--list .menu-card__copy p,
  .menu-card--list .menu-card__meta {
    display: block;
    margin-top: 8px;
  }

  .menu-card--module {
    min-height: 116px;

    .menu-card__content {
      min-height: 114px;
      gap: 15px;
      padding: 17px;
    }
    .menu-card__icon {
      width: 62px;
      height: 62px;
      flex-basis: 62px;
      border-radius: 14px;
    }
    h3 {
      font-size: 1.08rem;
    }
    p {
      font-size: 0.84rem;
    }
  }
}
</style>
