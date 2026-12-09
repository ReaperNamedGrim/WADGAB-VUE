<template>
  <section class="add-post">
    <form class="add-post__card" @submit.prevent="handleSubmit">
      <h1 class="add-post__title">Add Post</h1>

      <div class="add-post__field">
        <label for="post-body" class="add-post__label">Body</label>
        <input
          id="post-body"
          v-model="body"
          type="text"
          class="add-post__input"
          placeholder="body"
          required
        />
      </div>

      <p v-if="errorMsg" class="add-post__error">{{ errorMsg }}</p>

      <button type="submit" class="add-post__btn" :disabled="submitting">
        {{ submitting ? 'Adding...' : 'Add' }}
      </button>
    </form>
  </section>
</template>

<script>
export default {
  name: 'AddPostView',
  data() {
    return {
      body: '',
      errorMsg: '',
      submitting: false
    };
  },
  methods: {
    async handleSubmit() {
      const trimmed = this.body.trim();
      if (!trimmed) {
        this.errorMsg = 'Please enter post body text.';
        return;
      }

      this.errorMsg = '';
      this.submitting = true;

      try {
        await this.$store.dispatch('addPost', trimmed);
        this.body = '';
        this.$router.push('/');
      } catch (err) {
        this.errorMsg = err.message || 'Could not add post.';
      } finally {
        this.submitting = false;
      }
    }
  }
};
</script>

<style scoped>
.add-post {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 60vh;
  padding: 16px;
}

.add-post__card {
  width: 100%;
  max-width: 480px;
  padding: 28px 24px;
  border-radius: var(--radius-lg);
  background-color: var(--glass-bg);
  backdrop-filter: var(--glass-blur);
  -webkit-backdrop-filter: var(--glass-blur);
  border: 1px solid var(--glass-line);
  box-shadow: var(--glass-shadow);
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.add-post__title {
  margin: 0;
  text-align: center;
  font-size: 1.35rem;
  color: var(--color-text-strong);
}

.add-post__field {
  display: flex;
  align-items: center;
  gap: 16px;
}

.add-post__label {
  min-width: 52px;
  color: var(--color-text-soft);
  font-weight: 500;
}

.add-post__input {
  flex: 1;
  padding: 10px 14px;
  border-radius: var(--radius-md);
  border: 1px solid var(--glass-line);
  background-color: var(--glass-bg-strong);
  color: var(--color-text-strong);
  font-family: var(--font-sans);
  font-size: 15px;
}

.add-post__input::placeholder {
  color: var(--color-text-faint);
}

.add-post__error {
  margin: 0;
  padding: 8px 12px;
  border-radius: var(--radius-md);
  background-color: var(--color-error-bg);
  border: 1px solid var(--color-error-line);
  color: var(--color-error-text);
  font-size: 0.9rem;
}

.add-post__btn {
  align-self: center;
  padding: 10px 28px;
  border: none;
  border-radius: var(--radius-pill);
  background-color: var(--color-accent);
  color: var(--color-accent-ink);
  font-weight: 600;
  font-size: 15px;
  cursor: pointer;
  transition: background-color 180ms ease, transform 120ms ease;
}

.add-post__btn:hover:not(:disabled) {
  background-color: var(--color-accent-hover);
}

.add-post__btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>