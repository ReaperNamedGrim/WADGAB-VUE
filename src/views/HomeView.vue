<template>
  <section class="home">
    <div class="home__feed">
      <PostCard
        v-for="post in sortedPosts"
        :key="post.id"
        :post-id="post.id"
      />

      <div class="home__actions">
        <button
          type="button"
          class="home__reset-btn"
          @click="resetLikes"
        >
          Reset likes
        </button>

        <button
          type="button"
          class="home__add-btn"
          @click="$router.push('/add-post')"
        >
          Add post
        </button>

        <button
          type="button"
          class="home__delete-all-btn"
          @click="deleteAllPosts"
        >
          Delete all
        </button>
      </div>
    </div>
  </section>
</template>

<script>
import PostCard from '../components/PostCard.vue';

export default {
  name: 'HomeView',
  components: {
    PostCard
  },
  computed: {
    sortedPosts() {
      return [...this.$store.state.posts].sort(
        (a, b) => new Date(b.time_created) - new Date(a.time_created)
      );
    }
  },
  async mounted() {
    try {
      await this.$store.dispatch('fetchPosts');
    } catch (err) {
      console.error(err);
    }
  },
  methods: {
    resetLikes() {
      this.$store.commit('resetAllLikes');
    },
    async deleteAllPosts() {
      try {
        await this.$store.dispatch('deleteAllPosts');
      } catch (err) {
        console.error(err);
      }
    }
  }
};
</script>

<style scoped>
.home {
  display: flex;
  justify-content: center;
  align-items: stretch;
  gap: 24px;
  width: 100%;
}

.home__rail {
  display: none;
}

.home__feed {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  width: 100%;
  max-width: 680px;
}

.home__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
  margin-top: 8px;
}

.home__add-btn,
.home__reset-btn,
.home__delete-all-btn {
  padding: 10px 22px;
  border-radius: var(--radius-pill);
  font-weight: 600;
  font-size: 14px;
  cursor: pointer;
  box-shadow: var(--glass-shadow);
  transition: background-color 200ms ease-in-out, border-color 200ms ease-in-out, transform 150ms ease-in-out;
}

.home__add-btn,
.home__reset-btn {
  border: none;
  background-color: var(--color-accent);
  color: var(--color-accent-ink);
}

.home__reset-btn:hover {
  background-color: var(--color-accent-hover);
}

.home__delete-all-btn {
  border: 1px solid var(--color-error-line);
  background-color: var(--color-error-bg);
  color: var(--color-error-text);
}

.home__delete-all-btn:hover {
  background-color: var(--glass-bg-strong);
}

.home__reset-btn:active,
.home__delete-all-btn:active {
  transform: scale(0.98);
}

@media only screen and (width >= 900px) {
  .home__rail {
    display: block;
    flex: 0 0 150px;
    min-height: 70vh;
    border-radius: var(--radius-xl);
    background-color: var(--glass-bg);
    border: 1px solid var(--glass-line);
    backdrop-filter: var(--glass-blur);
    -webkit-backdrop-filter: var(--glass-blur);
  }
}
</style>