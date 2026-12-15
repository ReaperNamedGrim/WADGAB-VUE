<template>
  <section class="post-view">
    <form class="post-view__card" @submit.prevent="handleUpdate">
      <h1 class="post-view__title">A Post</h1>

      <p v-if="loading" class="post-view__status">Loading post...</p>

      <template v-else>
        <div class="post-view__field">
          <label for="post-body" class="post-view__label">Body</label>
          <input
            id="post-body"
            v-model="body"
            type="text"
            class="post-view__input"
            placeholder="body"
            :readonly="!isOwner"
            required
          />
        </div>

        <p v-if="errorMsg" class="post-view__error">{{ errorMsg }}</p>

        <div v-if="isOwner" class="post-view__actions">
          <button type="submit" class="post-view__btn" :disabled="submitting">
            {{ activeAction === "update" ? "Updating..." : "Update" }}
          </button>

          <button
            type="button"
            class="post-view__btn post-view__btn--danger"
            :disabled="submitting"
            @click="handleDelete"
          >
            {{ activeAction === "delete" ? "Deleting..." : "Delete" }}
          </button>
        </div>
      </template>
    </form>
  </section>
</template>

<script>
export default {
  name: "APostView",
  data() {
    return {
      body: "",
      isOwner: false,
      loading: true,
      errorMsg: "",
      submitting: false,
      activeAction: "",
    };
  },
  computed: {
    postId() {
      return this.$route.params.id;
    },
  },
  async created() {
    await this.loadPost();
  },
  methods: {
    async loadPost() {
      this.loading = true;
      this.errorMsg = "";

      try {
        const post = await this.$store.dispatch("fetchPostById", this.postId);
        if (!post) {
          this.errorMsg = "Post not found.";
          return;
        }
        this.body = post.post ?? post.body ?? "";
        this.isOwner = post.is_owner;
      } catch (err) {
        this.errorMsg = err.message || "Could not load post.";
      } finally {
        this.loading = false;
      }
    },

    async handleUpdate() {
      const trimmed = this.body.trim();
      if (!trimmed) {
        this.errorMsg = "Please enter post body text.";
        return;
      }

      this.errorMsg = "";
      this.submitting = true;
      this.activeAction = "update";

      try {
        await this.$store.dispatch("updatePost", {
          id: this.postId,
          body: trimmed,
        });
        this.$router.push("/");
      } catch (err) {
        this.errorMsg = err.message || "Could not update post.";
      } finally {
        this.submitting = false;
        this.activeAction = "";
      }
    },

    async handleDelete() {
      this.errorMsg = "";
      this.submitting = true;
      this.activeAction = "delete";

      try {
        await this.$store.dispatch("deletePost", this.postId);
        this.$router.push("/");
      } catch (err) {
        this.errorMsg = err.message || "Could not delete post.";
      } finally {
        this.submitting = false;
        this.activeAction = "";
      }
    },
  },
};
</script>

<style scoped>
.post-view {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 60vh;
  padding: 16px;
}

.post-view__card {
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

.post-view__title {
  margin: 0;
  text-align: center;
  font-size: 1.35rem;
  color: var(--color-text-strong);
}

.post-view__status {
  margin: 0;
  text-align: center;
  color: var(--color-text-soft);
}

.post-view__field {
  display: flex;
  align-items: center;
  gap: 16px;
}

.post-view__label {
  min-width: 52px;
  color: var(--color-text-soft);
  font-weight: 500;
}

.post-view__input {
  flex: 1;
  padding: 10px 14px;
  border-radius: var(--radius-md);
  border: 1px solid var(--glass-line);
  background-color: var(--glass-bg-strong);
  color: var(--color-text-strong);
  font-family: var(--font-sans);
  font-size: 15px;
}

.post-view__input::placeholder {
  color: var(--color-text-faint);
}

.post-view__error {
  margin: 0;
  padding: 8px 12px;
  border-radius: var(--radius-md);
  background-color: var(--color-error-bg);
  border: 1px solid var(--color-error-line);
  color: var(--color-error-text);
  font-size: 0.9rem;
}

.post-view__actions {
  display: flex;
  justify-content: center;
  gap: 14px;
}

.post-view__btn {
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

.post-view__btn:hover:not(:disabled) {
  background-color: var(--color-accent-hover);
}

.post-view__btn--danger {
  background-color: var(--color-error-bg);
  border: 1px solid var(--color-error-line);
  color: var(--color-error-text);
}

.post-view__btn--danger:hover:not(:disabled) {
  filter: brightness(0.95);
}

.post-view__btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>
