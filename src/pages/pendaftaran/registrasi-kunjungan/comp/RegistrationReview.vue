<template>
  <div class="review-grid">
    <article v-for="section in sections" :key="section.title" class="review-card">
      <div class="review-heading">
        <q-icon :name="section.icon" /><strong>{{ section.title }}</strong>
      </div>
      <dl>
        <template v-for="row in section.rows" :key="row.label"
          ><dt>{{ row.label }}</dt>
          <dd>{{ row.value || '—' }}</dd></template
        >
      </dl>
    </article>
  </div>
</template>

<script setup>
defineProps({ sections: { type: Array, default: () => [] } })
</script>

<style scoped lang="scss">
.review-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--unik-form-gap);
}
.review-card {
  padding: var(--unik-dialog-pad-y) var(--unik-dialog-pad-x);
  border: 1px solid var(--unik-border);
  border-radius: var(--unik-radius);
}
.review-heading {
  display: flex;
  align-items: center;
  gap: 9px;
  padding-bottom: 13px;
  border-bottom: 1px solid var(--unik-border-soft);
  color: var(--unik-action);
}
.review-heading strong {
  color: var(--unik-text);
}
.review-card dl {
  display: grid;
  grid-template-columns: minmax(90px, 0.8fr) 1.2fr;
  gap: 9px 12px;
  margin: 14px 0 0;
  font-size: 0.82rem;
}
.review-card dt {
  color: var(--unik-text-muted);
}
.review-card dd {
  margin: 0;
  color: var(--unik-text);
  font-weight: 600;
  overflow-wrap: anywhere;
}
@media (max-width: 900px) {
  .review-grid {
    grid-template-columns: 1fr;
  }
}
</style>
